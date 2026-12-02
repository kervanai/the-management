function tech(n){return 0.5+S.reg[n.cap].dev*(REG[n.cap].warrior?1.15:1)+techBonus(n);}
function morale(n){return 0.5+n.ap.a/200+(REG[n.cap].warrior?0.15:0);}
function eqMul(n,kind,mode){let m=1;for(const k in n.eq)if(EQ[k])m+=n.eq[k]*EQ[k][kind];if(!S||!S.reg)return m;return m+airMul(n,kind)+(mode==='sea'||mode==='air'?0:tankMul(n,kind));}
function eliteFrac(n){return n.army>0?Math.min(1,(n.elite||0)/n.army):0;}
function attackPower(n,troops,mode){return troops*(1+0.5*eliteFrac(n))*tech(n)*morale(n)*eqMul(n,'att',mode)*ammoMul(n);}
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
  if(opt.cross)for(const e of evs)e.p*=STRAIT_X;
  const p=Math.min(0.97,1-evs.reduce((a,e)=>a*(1-e.p),1));
  const sea=routes.some(r=>r.mode==='sea'||r.mode==='both');
  const cgOn=sea&&hasCG(did);
  const win=RND()<p;
  const campaign=committed*12*P_BASE*S.reg[A.cap].dev*0.3*A.pay*A.price*0.25;
  A.treasury-=campaign;
  let aLoss=0,dLoss,loot=0;const lootR=zeroRes();
  routes.forEach((r,k)=>{const qq=evs[k].q;
    r.loss=Math.round(r.troops*(win?Math.min(0.6,0.03+0.12/qq):Math.min(0.75,0.22+0.15/qq))*(r.mode==='sea'?1.15:r.mode==='both'?1.06:r.mode==='air'?1.2:1));aLoss+=r.loss;});
  dLoss=win?local*0.65:local*0.25*Math.min(1,q);
  if(cgOn)dLoss*=routes.every(r=>r.mode==='sea')?0.5:0.75;
  const eA=eliteFrac(A),eD=eliteFrac(D);
  A.ammo=Math.max(0,(A.ammo===undefined?4:A.ammo)-(0.35+0.9*committed/Math.max(1,A.army)));
  D.ammo=Math.max(0,(D.ammo===undefined?4:D.ammo)-(0.25+0.5*local/Math.max(1,D.army)));
  if(sea){if(!win&&RND()<0.4)sinkShip(aid);if(win&&RND()<0.3)sinkShip(did);}
  for(const h of helpers){const H=nat(h.id);const hl=h.tr*(win?Math.min(0.6,0.03+0.12/q):Math.min(0.75,0.22+0.15/q));H.army=Math.max(0,Math.round(H.army-hl));H.elite=Math.min(H.elite||0,H.army);setWar(h.id,did,12);}
  if(A.crew)for(const r of routes)if(r.mode==='air'&&r.troops>0){const pool=Math.max(1,crewOf(A,'jet'));loseVeh(aid,'jet',Math.round(vehOp(aid,'jet')*Math.min(1,r.troops/pool)*r.loss/r.troops*0.25));}
  A.army=Math.max(0,Math.round(A.army-aLoss));if(A.crew){for(const r of routes){if(r.mode==='sea')A.crew.war=Math.max(0,(A.crew.war||0)-r.loss);if(r.mode==='air')A.crew.jet=Math.max(0,(A.crew.jet||0)-r.loss);}crewFix(A);}
  A.elite=Math.min(A.army,Math.max(0,Math.round((A.elite||0)-aLoss*eA*0.7)));
  D.army=Math.max(0,Math.round(D.army-dLoss));D.elite=Math.min(D.army,Math.max(0,Math.round((D.elite||0)-dLoss*eD*0.7)));
  A.ww+=4;D.ww+=2;setWar(aid,did,12);S.hit[did]=S.month;S.battlesThisMonth++;
  if(s.dep)s.dep=Math.max(0,Math.round(s.dep-dLoss));
  const info={routes:routes.map((r,k)=>({mode:opt.cross?'sea':r.mode,troops:r.troops,p:evs[k].p,loss:r.loss})),naval:sea,both:routes.length>1,cg:cgOn};
  if(win&&col&&aid!==S.player){A.vict+=6;colonize(did);return {win,p,aLoss,dLoss,loot:0,lootR,campaign,elim:false,did,committed,survivors:committed-aLoss,...info,col:true};}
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
    s.col=0;delete s.ri;if(aid===S.player&&s.home!==aid){s.col=col?1:0;s.loy=col?0.3:noLoot?0.45:0.35;}else delete s.loy;
    A.vict+=10;A.conq=S.month;
    if(owned(did).length===0){
      D.alive=false;if(D.bloc>=0)leaveBloc(did);
      if(D.treasury>0){A.treasury+=D.treasury;loot+=D.treasury;}
      for(const k of RK){A.res[k]+=D.res[k];lootR[k]+=D.res[k];D.res[k]=0;}D.treasury=0;D.army=0;D.elite=0;
    } else if(regId===D.cap){const rs=owned(did).sort((a,b)=>S.reg[b].pop-S.reg[a].pop);D.cap=rs[0];}
  } else {A.vict-=8;D.vict+=6;}
  return {win,p,aLoss,dLoss,loot,lootR,campaign,elim:!D.alive,did,committed,survivors:committed-aLoss,...info,col:win&&col};
}

const SEA_PEN=0.75, CG_PEN=2/3, KM_PER_UNIT=25;
function distFactor(units){return clamp(1/(1+Math.max(0,units-60)/80),0.05,1);}
function hasCG(id){return !!nat(id).cg;}
function cgCost(n){return Math.max(1,econ(n).revenue*1.5);}
function buyCG(n){const c=cgCost(n);n.treasury-=c;n.cg=1;return c;}
function landP(regId,troops){const P=nat(S.player);return winProb(attackPower(P,troops),localDefense(regId).def);}

// kara yedegi: anayurtta bekleyen, hicbir yere atanmamis askerler
function availableTroops(exReg,exMode){const P=nat(S.player);let used=0;for(const o of S.orders)if(ordMode(o)==='land'&&!(o.reg===exReg&&exMode==='land'))used+=o.troops;
  return Math.max(0,Math.floor(P.army-S.tired-used-garrisonNeed(S.player)-depSum(S.player)-trainCount(P)-crewSum(P)));}
function orderRegs(){return [...new Set(S.orders.map(o=>o.reg))];}
function regOrders(regId){return S.orders.filter(o=>o.reg===regId);}
// anayurt: asil topraklar ve entegre edilmis bolgeler. digerleri fethedilmis, oradan ancak oraya konan askerle saldirilir
function isCore(i){const s=S.reg[i];return s.o===S.player&&(s.home===S.player||s.occ===2);}
// muttefik topraklarindan gecis: muttefik bolgesi hem hedefe hem anayurda kara komsusu ise
// uydu her zaman gecirir; muttefik ancak iliski iyiyse ve hedef onun da muttefiki degilse
function transitOK(o,tgt){const A=nat(o);if(A.sat===S.player)return null;if(!sameBloc(o,S.player))return 'x';
  if(sameBloc(o,tgt)||nat(tgt).sat===o||A.sat===tgt)return 'rw_allyAlly';if((S.op[o]||0)<20)return 'rw_allyRel';return null;}
function transitCands(regId){const out=[];for(const j of REG[regId].lnb){const o=S.reg[j].o;if(o===S.player||!REG[j].lnb.some(k=>isCore(k)))continue;const w=transitOK(o,S.reg[regId].o);if(w!=='x')out.push({j,o,w});}return out;}
function transitVia(regId){const c=transitCands(regId).find(x=>!x.w);return c?c.j:-1;}
function bordersHome(regId){return owned(S.player).some(k=>isCore(k)&&REG[k].lnb.includes(regId))||transitVia(regId)>=0;}
function stagingRegs(regId){return owned(S.player).filter(k=>!isCore(k)&&REG[k].lnb.includes(regId)).sort((a,b)=>(S.reg[b].dep||0)-(S.reg[a].dep||0));}
function landAvail(regId){const cur=S.orders.find(o=>o.reg===regId&&ordMode(o)==='land');const regs=stagingRegs(regId);
  const res=bordersHome(regId)?availableTroops(regId,'land')-(cur&&cur.from?(cur.troops-(cur.from[-1]||0)):0):0;
  let st=0;const by={};for(const k of regs){const v=(S.reg[k].dep||0)+(cur&&cur.from&&cur.from[k]||0);by[k]=v;st+=v;}
  return {res:Math.max(0,res),stage:st,by,regs,total:Math.max(0,res)+st};}
function poolAvail(regId,k){const P=nat(S.player),m=k==='war'?'sea':'air';let used=0;for(const o of S.orders)if(ordMode(o)===m&&o.reg!==regId)used+=o.troops;return Math.max(0,crewOf(P,k)-used);}
function routeAvail(regId,mode){return mode==='land'?landAvail(regId).total:mode==='sea'?poolAvail(regId,'war'):mode==='air'?poolAvail(regId,'jet'):0;}
function orderRoutes(regId){return [...(isLandAdj(regId)?['land']:[]),...(canReachBySea(S.player,regId)?['sea']:[]),...(canReachByAir(S.player,regId)?['air']:[])];}
function routeIssues(regId){const o=[];if(!isLandAdj(regId)){const tc=transitCands(regId).find(x=>x.w);o.push(tc?{m:'land',w:tc.w,n:tc.o}:{m:'land',w:REG[regId].lnb.length?'rw_land':'rw_island'});}
  const sw=seaWhy(S.player,regId);if(sw&&sw!=='sw_land')o.push({m:'sea',w:sw});const aw=airWhy(S.player,regId);if(aw)o.push({m:'air',w:aw});return o;}
function canOrder(regId){
  if(S.reg[regId].o===S.player)return 'co_mine';
  if(sameBloc(S.reg[regId].o,S.player))return 'co_ally';
  const has=S.orders.some(o=>o.reg===regId);
  if(!has&&orderRegs().length>=3)return 'co_max3';
  if(nat(S.reg[regId].o).colony===S.player)return 'co_col';
  const rs=orderRoutes(regId);if(!rs.length)return REG[regId].coast?'co_sea':'co_nb';
  if(!has&&!rs.some(m=>routeAvail(regId,m)>=1))return rs.length===1&&rs[0]==='land'&&!bordersHome(regId)?'co_stage':'co_none';
  return null;
}
// yapay zekanin bogaz/kisa deniz gecisi: kara siniri yoksa sans biraz duser
const STRAIT_X=0.9;
function crossMul(aid,regId){return owned(aid).some(k=>REG[k].lnb.includes(regId))?1:STRAIT_X;}
function isLandAdj(regId){return owned(S.player).some(k=>REG[k].lnb.includes(regId))||transitVia(regId)>=0;}
function addOrder(regId,troops,loot,mode,goal){mode=mode||orderRoutes(regId)[0]||'land';if(goal===true)goal='col';goal=goal||'conq';
  cancelOrder(regId,mode);
  const tr=Math.min(Math.floor(troops),routeAvail(regId,mode));if(tr<1)return;
  const lt=loot!==false&&goal==='conq';
  for(const o of S.orders)if(o.reg===regId){o.loot=lt;o.col=goal==='col';o.sat=goal==='sat';}
  const o={reg:regId,troops:tr,m:mode,naval:mode==='sea',both:false,loot:lt,col:goal==='col',sat:goal==='sat'};
  if(mode==='land'){const la=landAvail(regId);let rest=tr;o.from={};
    for(const k of la.regs){if(rest<1)break;const d=S.reg[k].dep||0,take=Math.min(rest,d);if(take>0){S.reg[k].dep=d-take;o.from[k]=take;rest-=take;}}
    if(rest>0)o.from[-1]=rest;}
  S.orders.push(o);}
function orderBack(o){if(!o.from)return;for(const k in o.from){const i=+k;if(i>=0&&S.reg[i]&&S.reg[i].o===S.player)S.reg[i].dep=(S.reg[i].dep||0)+o.from[k];}}
function cancelOrder(regId,mode){S.orders=S.orders.filter(o=>{const hit=o.reg===regId&&(!mode||ordMode(o)===mode);if(hit)orderBack(o);return !hit;});}
function orderGoal(regId){const o=S.orders.find(x=>x.reg===regId);return !o?null:o.col?'col':o.sat?'sat':'conq';}
function canSatGoal(regId){const s=S.reg[regId];return s.home===s.o&&s.home!==S.player&&nat(s.o).colony!==S.player;}
// fetihten sonra bolgede kalacak asker: varsayilan, oyuncu rapordan sonra degistirebilir
function garrDefault(reg,surv){return Math.max(0,Math.min(surv,depCap(reg),Math.max(Math.round(garrNeedReg(reg,S.player)*1.5),Math.round(surv*0.35))));}
function garrAdjust(q,v){const s=S.reg[q.reg],P=nat(S.player);if(s.o!==S.player)return q.keep;
  v=Math.round(clamp(v,0,Math.min(q.max,depCap(q.reg))));let d=v-q.keep;
  if(d>0){
    for(const k of Object.keys(q.back)){if(d<1)break;const i=+k;let tk=Math.min(d,q.back[k]);if(i>=0){const r=S.reg[i];if(r.o!==S.player)continue;tk=Math.min(tk,r.dep||0);r.dep=(r.dep||0)-tk;}q.back[k]-=tk;d-=tk;}
    for(const m of ['war','jet']){if(d<1)break;const tk=Math.min(d,q[m]||0,crewOf(P,m));if(tk>0){P.crew[m]-=tk;q[m]-=tk;d-=tk;}}
    v-=Math.max(0,d);
  }else if(d<0){let r=-d;const ks=Object.keys(q.from);const tot=ks.reduce((a,k)=>a+q.from[k],0)||1;
    ks.forEach((k,j)=>{const part=j===ks.length-1?r:Math.min(r,Math.round(-d*q.from[k]/tot));r-=part;q.back[k]=(q.back[k]||0)+part;
      const i=+k;if(i>=0&&S.reg[i].o===S.player)S.reg[i].dep=(S.reg[i].dep||0)+part;});}
  s.dep=Math.max(0,(s.dep||0)+(v-q.keep));q.keep=v;return v;}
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
      const p=winProb(attackPower(A,aiCommit(A))*D.edge,localDefense(i).def)*crossMul(A.id,i);if(p>best.p)best={p,who:A.id,reg:i};}
  }finally{S.away=keep;}
  return best;
}
// zayif sefer nedenleri: neyi gelistirirsen sans artar
function oddsWhy(regId,mode,troops){
  const P=nat(S.player),s=S.reg[regId],D=nat(s.o),regs=owned(D.id),e=attackEval(S.player,regId,troops,mode),out=[];
  const add=(k,w,v)=>{if(w>1.04)out.push({k,w,v:v||{}});};
  const q=e.att*e.nm/Math.max(1,e.def),full=routeAvail(regId,mode);
  if(mode==='land')add(troops<full*0.95?'more':'army',1/Math.min(1,q),{x:''+Math.round(q*100),y:fmtNum(full)});
  else if(mode==='sea')add('navy',1/Math.min(1,q),{x:''+Math.round(q*100),y:fmtNum(crewOf(P,'war')),z:fmtNum(vehOp(S.player,'war'))});
  else add('airf',1/Math.min(1,q),{x:''+Math.round(q*100),y:fmtNum(crewOf(P,'jet')),z:fmtNum(vehOp(S.player,'jet'))});
  if(mode==='sea'){const d=seaDistance(S.player,regId),f=distFactor(d);add('dist',1/f,{x:fmtNum(Math.round(d*KM_PER_UNIT)),y:fmtDec(f,2)});
    const ne=navEdge(S.player,D.id);add('nav',1/ne,{x:fmtNum(vehOp(S.player,'war')),y:fmtNum(vehOp(D.id,'war'))});
    if(hasCG(D.id))add('cg',1/CG_PEN);}
  if(mode==='air'){const f=airRangeMul(airDistance(S.player,regId));add('adist',1/f,{x:fmtNum(Math.round(airDistance(S.player,regId)*KM_PER_UNIT))});
    const ae=airEdge(S.player,D.id);add('air',1/ae,{x:fmtNum(vehOp(S.player,'jet')),y:fmtNum(vehOp(D.id,'jet'))});}
  if(mode==='land'&&tankRatio(P)<0.6)add('tank',(1+TANK_ATT)/(1+tankMul(P,'att')),{x:''+Math.round(tankRatio(P)*100),y:fmtNum(tanksFor(P,1))});
  add('tech',tech(D)/tech(P));add('mor',0.85/Math.min(0.85,morale(P)));add('ammo',1/ammoMul(P));
  add('deq',eqMul(D,'def')/eqMul(P,'att',mode),{x:fmtDec(eqMul(D,'def'),2),y:fmtDec(eqMul(P,'att',mode),2)});
  if(regs.length===1)add('home',3);else if(regId===D.cap)add('cap',1.4);
  add('fort',s.fort||1,{x:fmtDec(s.fort||1,1)});add('terr',REG[regId].defMul);add('base',lndDef(regId));
  if(s.mob>S.month)add('mob',DIFFS[S.opt.diff].mob||2);
  const al=allySupport(D.id);if(al>0)add('ally',1+al/Math.max(1,e.def-al),{n:D.id});
  return out.sort((a,b)=>b.w-a.w).slice(0,5);
}
