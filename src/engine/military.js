function tech(n){return 0.5+S.reg[n.cap].dev*(REG[n.cap].warrior?1.15:1)+techBonus(n);}
function morale(n){return 0.5+n.ap.a/200+(REG[n.cap].warrior?0.15:0);}
function eqMul(n,kind){let m=1;for(const k in n.eq)if(EQ[k])m+=n.eq[k]*EQ[k][kind];return m+(S&&S.reg?airMul(n,kind):0);}
function eliteFrac(n){return n.army>0?Math.min(1,(n.elite||0)/n.army):0;}
function attackPower(n,troops){return troops*(1+0.5*eliteFrac(n))*tech(n)*morale(n)*eqMul(n,'att')*ammoMul(n);}
function natCover(n,kind){let v=0;for(const i of owned(n.id)){const s=S.reg[i];if(!s.pj)continue;for(const k in s.pj){const ef=PROJ[k].e[kind];if(ef)v+=ef*projRamp(s,k)*(PROJ[k].nat?1:popShare(n,i));}}return v;}
function aiCommit(A){return Math.max(0,A.army-garrisonNeed(A.id))*(S&&S.opt?DIFFS[S.opt.diff].cm:0.6);}
function homeArmy(n){return Math.max(0,n.army-(n.id===S.player?S.away:0));}
function localDefense(regId){
  const s=S.reg[regId],n=nat(s.o),regs=owned(n.id);
  let pop=0;for(const i of regs)pop+=S.reg[i].pop;
  let share=regs.length===1?1:s.pop/pop*(regId===n.cap?1.6:1);
  share=Math.min(1,Math.max(share,0.1));
  let local;
  if(depOn(n.id)&&regs.length>1){const need=garrNeedReg(regId,n.id),d=s.dep||0;local=d+Math.max(0,need-d)+depReserve(n)*depWeight(n,regId,pop);}
  else local=homeArmy(n)*share+garrNeedReg(regId,n.id);
  const def=(local*(1+0.5*eliteFrac(n))*tech(n)*morale(n)*1.25*eqMul(n,'def')+s.pop*0.0015*tech(n))*REG[regId].defMul*s.fort*(regs.length===1?3:regId===n.cap?1.4:1)*(s.mob>S.month?(S.opt?DIFFS[S.opt.diff].mob:2):1)
    *ammoMul(n)*(1+projEff(regId,'def'))*lndDef(regId)*(s.occ===2?0.6:1)+allySupport(n.id)*share;
  return {local,def};
}
function winProb(att,def){const q=att/Math.max(1,def);const k=Math.pow(q,2.2);return k/(1+k);}
function playerPower(){const P=nat(S.player);return attackPower(P,P.army);}
function lootEstimate(regId){const s=S.reg[regId],o=nat(s.o);if(o.treasury<=0)return 0;let dp=0;for(const k of owned(o.id))dp+=S.reg[k].pop;return o.treasury*(dp<=s.pop*1.01?1:s.pop/dp*0.8);}

function attack(aid,regId,committed,naval,noLoot,opt){
  opt=opt||{};const col=!!opt.col;
  const A=nat(aid),s=S.reg[regId],D=nat(s.o),did=D.id;
  const helpers=opt.helpers||[];
  // birden fazla yol: her yol ayri sans, en az biri tutarsa bolge alinir
  let left=A.army;
  const routes=(opt.routes||[{mode:opt.both?'both':naval?'sea':'land',troops:committed}])
    .map(r=>{const tr=Math.max(0,Math.min(r.troops,left));left-=tr;return {mode:r.mode,troops:tr};}).filter(r=>r.troops>0);
  if(!routes.length)routes.push({mode:naval?'sea':'land',troops:0});
  committed=routes.reduce((a,r)=>a+r.troops,0);
  const hp=helpPower(helpers);
  const evs=routes.map((r,k)=>attackEval(aid,regId,r.troops,r.mode,k?0:hp));
  const local=evs[0].local,q=Math.max(...evs.map(e=>e.q));
  const p=Math.min(0.97,1-evs.reduce((a,e)=>a*(1-e.p),1));
  const sea=routes.some(r=>r.mode==='sea'||r.mode==='both');
  const cgOn=sea&&hasCG(did);
  const win=RND()<p;
  const campaign=committed*12*P_BASE*S.reg[A.cap].dev*0.3*A.pay*A.price*0.25;
  A.treasury-=campaign;
  let aLoss=0,dLoss,loot=0;const lootR=zeroRes();
  routes.forEach((r,k)=>{const qq=evs[k].q;
    aLoss+=r.troops*(win?Math.min(0.6,0.03+0.12/qq):Math.min(0.75,0.22+0.15/qq))*(r.mode==='sea'?1.15:r.mode==='both'?1.06:r.mode==='air'?1.2:1);});
  dLoss=win?local*0.65:local*0.25*Math.min(1,q);
  if(cgOn)dLoss*=routes.every(r=>r.mode==='sea')?0.5:0.75;
  const eA=eliteFrac(A),eD=eliteFrac(D);
  if(CX()){A.ammo=Math.max(0,(A.ammo===undefined?4:A.ammo)-(0.35+0.9*committed/Math.max(1,A.army)));
  D.ammo=Math.max(0,(D.ammo===undefined?4:D.ammo)-(0.25+0.5*local/Math.max(1,D.army)));}
  if(sea){if(!win&&RND()<0.4)sinkShip(aid);if(win&&RND()<0.3)sinkShip(did);}
  for(const h of helpers){const H=nat(h.id);const hl=h.tr*(win?Math.min(0.6,0.03+0.12/q):Math.min(0.75,0.22+0.15/q));H.army=Math.max(0,Math.round(H.army-hl));H.elite=Math.min(H.elite||0,H.army);setWar(h.id,did,12);}
  A.army=Math.max(0,Math.round(A.army-aLoss));A.elite=Math.min(A.army,Math.max(0,Math.round((A.elite||0)-aLoss*eA*0.7)));
  D.army=Math.max(0,Math.round(D.army-dLoss));D.elite=Math.min(D.army,Math.max(0,Math.round((D.elite||0)-dLoss*eD*0.7)));
  A.ww+=4;D.ww+=2;setWar(aid,did,12);S.hit[did]=S.month;S.battlesThisMonth++;
  if(s.dep)s.dep=Math.max(0,Math.round(s.dep-dLoss));
  const info={routes:routes.map((r,k)=>({mode:r.mode,troops:r.troops,p:evs[k].p})),naval:sea,both:routes.length>1,cg:cgOn};
  if(win&&col){A.vict+=6;colonize(did);return {win,p,aLoss,dLoss,loot:0,lootR,campaign,elim:false,did,committed,survivors:committed-aLoss,...info,col:true};}
  if(win){
    let dpop=0;for(const i of owned(did))dpop+=S.reg[i].pop;
    const share=s.pop/dpop;
    const lm=cgOn?0.5:1;
    if(!noLoot){
      if(D.treasury>0){loot=D.treasury*share*0.8*lm;D.treasury-=loot;A.treasury+=loot;}
      for(const k of RK){const v=D.res[k]*share*0.5*lm;D.res[k]-=v;A.res[k]+=v;lootR[k]=v;}
    }
    s.o=aid;s.dep=0;facConquered(regId);s.ctrl=s.home===aid?Math.max(s.ctrl,0.7):(noLoot?0.45:0.25);s.pop*=0.97;s.fort=Math.max(1,s.fort*0.4);
    if(s.home!==aid){s.occ=0;s.integ=0;}else{s.occ=undefined;s.integ=0;}
    A.vict+=10;A.conq=S.month;
    if(owned(did).length===0){
      D.alive=false;if(D.bloc>=0)leaveBloc(did);
      if(D.treasury>0){A.treasury+=D.treasury;loot+=D.treasury;}
      for(const k of RK){A.res[k]+=D.res[k];lootR[k]+=D.res[k];D.res[k]=0;}D.treasury=0;D.army=0;D.elite=0;
    } else if(regId===D.cap){const rs=owned(did).sort((a,b)=>S.reg[b].pop-S.reg[a].pop);D.cap=rs[0];}
  } else {A.vict-=8;D.vict+=6;}
  return {win,p,aLoss,dLoss,loot,lootR,campaign,elim:!D.alive,did,committed,survivors:committed-aLoss,...info};
}

const SEA_PEN=0.75, CG_PEN=2/3, KM_PER_UNIT=25;
function distFactor(units){return clamp(1/(1+Math.max(0,units-60)/80),0.05,1);}
function hasCG(id){return !!nat(id).cg;}
function cgCost(n){return Math.max(1,econ(n).revenue*1.5);}
function buyCG(n){const c=cgCost(n);n.treasury-=c;n.cg=1;return c;}
function landP(regId,troops){const P=nat(S.player);return winProb(attackPower(P,troops),localDefense(regId).def);}

function availableTroops(exReg,exMode){const P=nat(S.player);let used=0;for(const o of S.orders)if(!(o.reg===exReg&&ordMode(o)===exMode))used+=o.troops;return Math.max(0,Math.floor(P.army-S.tired-used-garrisonNeed(S.player)-depSum(S.player)-trainCount(P)));}
function orderRegs(){return [...new Set(S.orders.map(o=>o.reg))];}
function regOrders(regId){return S.orders.filter(o=>o.reg===regId);}
function orderRoutes(regId){return [...(isLandAdj(regId)?['land']:[]),...(canReachBySea(S.player,regId)?['sea']:[]),...(canReachByAir(S.player,regId)?['air']:[])];}
function canOrder(regId){
  if(S.reg[regId].o===S.player)return 'co_mine';
  if(sameBloc(S.reg[regId].o,S.player))return 'co_ally';
  const has=S.orders.some(o=>o.reg===regId);
  if(!has&&orderRegs().length>=3)return 'co_max3';
  if(nat(S.reg[regId].o).colony===S.player)return 'co_col';
  if(!orderRoutes(regId).length)return REG[regId].coast?'co_sea':'co_nb';
  if(!has&&availableTroops()<1)return 'co_none';
  return null;
}
function isLandAdj(regId){return owned(S.player).some(k=>REG[k].nb.includes(regId));}
function addOrder(regId,troops,loot,mode,col){mode=mode||orderRoutes(regId)[0]||'land';
  S.orders=S.orders.filter(o=>!(o.reg===regId&&ordMode(o)===mode));
  let tr=Math.min(Math.floor(troops),availableTroops());if(mode==='air')tr=Math.min(tr,airLift(S.player));
  if(tr<1)return;
  const lt=loot!==false&&!col;
  for(const o of S.orders)if(o.reg===regId){o.loot=lt;o.col=!!col;}
  S.orders.push({reg:regId,troops:tr,m:mode,naval:mode==='sea'||mode==='both',both:mode==='both',loot:lt,col:!!col});}
function cancelOrder(regId,mode){S.orders=S.orders.filter(o=>!(o.reg===regId&&(!mode||ordMode(o)===mode)));}
function orderEstimate(regId,troops,mode){if(mode===undefined)mode=isLandAdj(regId)?'land':'sea';else if(mode===true)mode='sea';else if(mode===false)mode='land';return attackEval(S.player,regId,troops,mode).p;}
// bolgedeki butun yollar birlikte: 1 - (kaybetme ihtimallerinin carpimi)
function comboEstimate(regId,mode,troops){
  const rs=regOrders(regId).filter(o=>ordMode(o)!==mode).map(o=>({mode:ordMode(o),troops:o.troops}));
  if(mode&&troops>0)rs.push({mode,troops});
  const ord=['land','sea','air','both'];rs.sort((a,b)=>ord.indexOf(a.mode)-ord.indexOf(b.mode));
  const ps=rs.map(r=>({mode:r.mode,troops:r.troops,p:attackEval(S.player,regId,r.troops,r.mode).p}));
  return {ps,p:Math.min(0.97,1-ps.reduce((a,x)=>a*(1-x.p),1))};
}
// sefere giden asker o ay savunmaya katilmaz: en tehlikeli kara komsusu
function borderRisk(away){
  const keep=S.away;S.away=Math.max(0,away);let best={p:0,who:null,reg:null};
  try{const D=DIFFS[S.opt.diff];
    for(const i of owned(S.player))for(const j of REG[i].nb){const A=nat(S.reg[j].o);if(A.id===S.player||sameBloc(A.id,S.player)||truce(A.id,S.player))continue;
      const p=winProb(attackPower(A,aiCommit(A))*D.edge,localDefense(i).def);if(p>best.p)best={p,who:A.id,reg:i};}
  }finally{S.away=keep;}
  return best;
}
