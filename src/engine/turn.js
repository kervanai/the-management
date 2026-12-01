function endMonth(){
  if(S.over)return null;
  const P=nat(S.player);
  const rep={month:S.month,battles:[],defenses:[],intel:[],aid:[],start:{treasury:P.treasury,ap:{...P.ap},regs:owned(S.player).length,army:P.army},log0:S.log.length?S.log[0]:null};
  S.battlesThisMonth=0;
  let away=0;
  const byReg=new Map();for(const o of S.orders){if(!byReg.has(o.reg))byReg.set(o.reg,[]);byReg.get(o.reg).push(o);}
  const routeOK=(md,reg)=>md==='land'?isLandAdj(reg):md==='sea'?canReachBySea(S.player,reg):md==='air'?canReachByAir(S.player,reg):isLandAdj(reg)&&canReachBySea(S.player,reg);
  for(const [reg,os] of byReg){
    const s=S.reg[reg];
    if(s.o===S.player||sameBloc(s.o,S.player))continue;
    const valid=os.filter(o=>routeOK(ordMode(o),reg));if(!valid.length)continue;
    const o=valid[0];
    if(o.col&&!canColonize(s.o))continue;
    let left=P.army;
    const routes=valid.map(x=>{const tr=Math.min(x.troops,left,x.m==='air'?airLift(S.player):Infinity);left-=tr;return {mode:ordMode(x),troops:tr};}).filter(r=>r.troops>=1);
    const troops=routes.reduce((a,r)=>a+r.troops,0);if(troops<1)continue;
    const frac=troops/Math.max(1,P.army);
    const did=s.o,D=nat(did);
    if(truce(S.player,did)){delete S.truce[warKey(S.player,did)];P.truceBrk=S.month;for(const m of S.nat)if(m.alive&&m.id!==S.player)S.op[m.id]=(S.op[m.id]||0)-10;
      addLog('L_truceBrk',{n:did},'bad','me');if(P.bloc>=0&&RND()<0.4){const b=P.bloc;leaveBloc(S.player);addLog('L_expelled',{b},'bad','dip');}}
    if(D.bloc>=0&&blocType(D.bloc)==='def'){for(const m of blocMembers(D.bloc))if(m!==did&&m!==S.player){setWar(S.player,m,12);}if(!rep.pact)rep.pact=[];if(!rep.pact.includes(D.bloc)){rep.pact.push(D.bloc);addLog('L_defPact',{b:D.bloc},'bad','dip');}}
    grudge(did);
    if(o.loot===false)S.op[did]=(S.op[did]||0)+20;
    const res=attack(S.player,reg,troops,false,o.loot===false||o.col,{routes,col:o.col});
    P.ap.a=Math.max(0,P.ap.a-frac*5);
    away+=Math.max(0,res.survivors);
    rep.battles.push({reg,enemy:did,...res});
    if(res.win&&res.col)addLog('L_colony',{n:did},'warn','me');
    else if(res.win){addLog('L_conquer',{r:reg,n:did,m:res.loot},'good','me');if(res.elim)addLog('L_elim',{n:did},'good','me');}
    else addLog('L_defeat',{r:reg,x:res.aLoss},'bad','me');
  }
  if(rep.battles.length)addLog('L_grudge',{n:rep.battles[0].enemy},'bad','me');
  resolveAidRequests(rep);
  S.orders=[];S.away=away;
  S.month++;
  nextMonthCore(rep);
  S.tired=Math.round(away*0.5);S.away=0;
  rep.end={treasury:P.treasury,ap:{...P.ap},regs:owned(S.player).length,army:P.army};
  rep.news=[];for(const l of S.log){if(l===rep.log0)break;rep.news.push(l);}
  ledClose();ledOpen();P.cbr0=cbr(P);
  return rep;
}
function nextMonthCore(rep){
  IN_TURN=true;try{nextMonthCore0(rep);}finally{IN_TURN=false;}
}
function nextMonthCore0(rep){
  for(const k of RK){
    const R=RES[k];let g=R.drift+(RND()-0.5)*2*R.vol+R.war*Math.min(10,S.battlesThisMonth);
    if(RND()<0.015){g+=0.12+RND()*0.1;addLog('L_pxUp',{g:k},'good','eco');}
    if(RND()<0.012){g-=0.1+RND()*0.08;addLog('L_pxDown',{g:k},'bad','eco');}
    S.px[k]=clamp(S.px[k]*(1+g),0.3,6);
  }
  enforceOrder();
  for(const k of RK){S.pxHist[k].push(S.px[k]);if(S.pxHist[k].length>120)S.pxHist[k].shift();}
  v4WorldStep();
  S.mods=S.mods.filter(m=>--m.t>0);
  for(const n of S.nat){
    if(!n.alive)continue;
    if(n.id!==S.player&&!owned(n.id).length){n.alive=false;if(n.bloc>=0)leaveBloc(n.id);continue;}
    const e=econ(n);
    n.treasury+=e.net;for(const k of RK)n.res[k]+=e.prod[k];
    const credit=Math.max(e.revenue*6,5e6);
    n.unpaid=n.treasury<-credit?n.unpaid+1:0;
    if(n.treasury<-credit)n.treasury=-credit;
    let inf=0.0015+cbrInfl(n)+(e.net<0?Math.min(0.012,-e.net/Math.max(1,e.revenue)*0.015):0)+(n.treasury<0?0.002:0)+n.print;
    n.print*=0.5;n.price*=1+inf;n.infl=n.infl*0.85+(Math.pow(1+inf,12)-1)*0.15;
    n.ww=clamp(n.ww-1,0,40);n.vict*=0.93;
    if(n.id===S.player){n.hist.push(n.treasury);if(n.hist.length>120)n.hist.shift();(S.netHist=S.netHist||[]).push(e.net);if(S.netHist.length>24)S.netHist.shift();S.lastInc={...e.inc};S.lastCost={...e.costs};updateApprovals(n,e);}
    else{aiEconomy(n,e);n.ap.a=clamp(60+n.vict-n.unpaid*20,0,100);}
    v4NationStep(n,e);
  }
  for(let i=0;i<S.reg.length;i++){
    const s=S.reg[i],r=REG[i],n=nat(s.o);
    let gr=(r.s*0.012-r.e*0.01+0.001)*0.25*r.growth;
    if(n.treasury<0)gr-=0.0008;
    if(n.famine)gr-=0.001*Math.min(3,n.famine);
    if(n.id===S.player)gr*=modMul('pop');
    s.pop=Math.max(50,s.pop*(1+gr));
    const capC=REG[n.cap].c,dist=Math.hypot(r.c[0]-capC[0],r.c[1]-capC[1]);
    let target=r.ctrl;
    if(s.home!==n.id)target=r.ctrl*0.85*clamp(1-dist/1600,0.45,1);
    target=Math.min(1,target+projEff(i,'ctrl'));if(s.occ===2)target=Math.max(target,0.85);
    const adm=Math.min(n.adm,2);
    if(adm>=1)target=target+(1-target)*(adm-1);else target*=0.7+0.3*adm;
    const rate=0.04*(adm>1?1+(adm-1)*3:1);
    s.ctrl+=(clamp(target,0.05,1)-s.ctrl)*rate;
    if(n.id===S.player)s.dev*=1+(n.edu-0.8)*0.0006;
    s.dev=clamp(s.dev,0.05,2.5);
    if(s.home!==s.o&&s.occ!==2&&s.ctrl<0.45&&RND()<(0.45-s.ctrl)*0.12*(1.4-Math.min(n.adm,1.4)*0.5)*(projRamp(s,'garr')>0?0.5:1)*((n.famine||0)>=3?1.8:1))rebel(i);
    v4RegionStep(i,s,nat(s.o));
  }
  updateForts();
  aiWars(rep);
  aiDiplomacy(rep);
  aiDiplo4();
  director(rep);
  promStep();
  const P=nat(S.player);
  if(!P.alive){gameOver('O_wiped');return;}
  randomEvent(P);
  checkPolitics(P);
  if(owned(S.player).length===S.reg.length)win();
}
function updateForts(){
  for(let i=0;i<S.reg.length;i++){
    const s=S.reg[i];
    if(s.home!==s.o){s.fort+=(1-s.fort)*0.1;continue;}
    let thr=0;for(const j of REG[i].nb){const m=nat(S.reg[j].o);if(m.id===s.o||sameBloc(m.id,s.o))continue;thr=Math.max(thr,attackPower(m,m.army*0.6));}
    const base=localDefense(i).def/s.fort;
    const tgt=clamp(thr/Math.max(1,base)/FORT_RATIO,1,1e4);
    s.fort+=(tgt-s.fort)*(owned(s.o).length===1?0.18:0.08);
  }
}
function rebel(i){
  const s=S.reg[i],old=s.o,N=nat(s.home);
  s.o=s.home;s.ctrl=0.75;s.occ=undefined;s.integ=0;s.dep=0;
  if(!N.alive){N.alive=true;N.cap=i;N.treasury=Math.max(3e6,s.pop*300);N.army=Math.round(s.pop*0.006);N.elite=0;N.res=zeroRes();N.tax=.3;N.price=1;N.ap={w:60,s:60,r:60,a:70};N.unpaid=0;N.vict=10;N.eq={inf:0,tank:0,ad:0,mis:0};N.conq=S.month;N.bloc=-1;
    N.sat=-1;N.food=undefined;N.debt=0;N.wb=null;N.imf=null;N.ammo=3;N.trk=0;}
  else N.army+=Math.round(s.pop*0.004);
  const O=nat(old);O.army=Math.round(O.army*(1-Math.min(0.3,s.pop/Math.max(1,econ(O).pop)*0.8)));O.elite=Math.min(O.elite||0,O.army);
  if(old===S.player)addLog('L_rebelMe',{r:i,n:N.id},'bad','me');
  else addLog('L_rebel',{r:i,n:old},'','war');
}
