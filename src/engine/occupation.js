function garrisonNeed(id){let v=0;const dOn=depOn(id);for(const i of owned(id)){const g=garrNeedReg(i,id);if(g>0)v+=Math.max(0,g-(dOn?(S.reg[i].dep||0):0));}return v;}
function grantAutonomy(i){const s=S.reg[i];s.occ=2;s.ctrl=Math.max(s.ctrl,0.7);s.integ=0;if(s.col){s.col=0;s.loy=Math.min(1,loyOf(s)+0.1);}}
function startInteg(i){const s=S.reg[i];if(s.occ===0)s.occ=1;s.integ=Math.max(0.001,s.integ||0);}
function integRate(i,n){const s=S.reg[i];const base=1/(24+24*clamp(s.pop/2e7,0,1));return base*(s.ctrl>0.55?1:0.3)*(0.8+0.2*Math.min(n.edu,1.5));}
function makeSatellite(owner,home){
  const O=nat(owner),H=nat(home);const regs=owned(owner).filter(i=>S.reg[i].home===home);if(!regs.length)return false;
  for(const i of regs){const s=S.reg[i];s.o=home;s.occ=undefined;s.integ=0;s.dep=0;s.ctrl=Math.max(s.ctrl,0.8);s.col=0;delete s.loy;delete s.ri;}
  if(!H.alive){H.alive=true;H.cap=regs.includes(home)?home:regs[0];H.treasury=0;H.res=zeroRes();H.tax=.3;H.price=1;H.unpaid=0;H.vict=0;
    H.eq={inf:0,tank:0,ad:0,mis:0};H.inv=H.inv||{agri:0,tour:0,exp:0};H.ap={w:60,s:60,r:60,a:60};H.conq=S.month;}
  let pp=0;for(const i of regs)pp+=S.reg[i].pop;
  const tr=Math.round(pp*0.004);H.army=(H.army||0)+tr;O.army=Math.max(0,O.army-Math.min(O.army*0.2,tr*0.5));O.elite=Math.min(O.elite||0,O.army);
  H.treasury=Math.max(H.treasury,econ(H).revenue*3);H.food=undefined;
  if(O.bloc<0){const b=newBloc(owner,home);S.blocs[b].t='def';}else{H.bloc=O.bloc;}
  H.sat=owner;H.satLoy=70;S.op[home]=80;
  return true;
}
function satellitesOf(id){return S.nat.filter(n=>n.alive&&n.sat===id).map(n=>n.id);}
// halk sadakati: oyuncunun fethettigi ve somurgelestirdigi bolgelerde. dusukse ayaklanma ihtimali artar
const RINV={
 hlt: {i:'🏥',k:0.5,m:4,loy:0.12},
 road:{i:'🛣️',k:0.7,m:6,loy:0.06,ctrl:0.08},
 econ:{i:'🏭',k:0.9,m:6,loy:0.10},
 post:{i:'🚓',k:0.35,m:2,ctrl:0.12,reb:0.5},
};
const COL_HARV=0.85;
function loyOf(s){return s.loy===undefined?clamp(s.ctrl||0.4,0.2,0.7):s.loy;}
function riDone(s,k){return !!(s.ri&&s.ri[k]!==undefined&&s.ri[k]<=S.month);}
function riBusy(s,k){return !!(s.ri&&s.ri[k]!==undefined&&s.ri[k]>S.month);}
function riEff(s,f){let v=0;for(const k in RINV)if(riDone(s,k)&&RINV[k][f])v+=RINV[k][f];return v;}
function riCost(n,i,k){return revOf(n)*RINV[k].k*(0.4+4*popShare(n,i));}
function riWhy(n,i,k){const s=S.reg[i];if(s.o!==n.id||s.home===n.id)return 'rq_conq';if(s.ri&&s.ri[k]!==undefined)return riBusy(s,k)?'fq_build':'riHave';return null;}
function buildRi(n,i,k){if(riWhy(n,i,k))return 0;const s=S.reg[i],c=riCost(n,i,k);n.treasury-=c;(s.ri=s.ri||{})[k]=S.month+RINV[k].m;return c;}
function aidCost(n,i){return revOf(n)*0.15*(0.4+4*popShare(n,i));}
function aidWhy(n,i){const s=S.reg[i];if(s.o!==n.id||s.home===n.id)return 'rq_conq';if((s.aidM||-99)>S.month-3)return 'aidCd';return null;}
function giveAid(n,i){if(aidWhy(n,i))return 0;const s=S.reg[i],c=aidCost(n,i);n.treasury-=c;s.loy=Math.min(1,loyOf(s)+0.08);s.aidM=S.month;return c;}
function loyTarget(s){return (s.col?0.25:s.occ===2?0.7:s.occ===1||(s.integ||0)>0?0.45:0.38)+riEff(s,'loy');}
function loyStep(i){const s=S.reg[i],n=nat(s.o);if(n.id!==S.player||s.home===n.id){if(s.loy!==undefined&&s.home===s.o)delete s.loy;return;}
  let l=loyOf(s);l+=(loyTarget(s)-l)*0.05;if(s.col)l-=0.006;if((n.famine||0)>=2)l-=0.01;s.loy=clamp(l,0.02,1);}
function rebelChance(i){const s=S.reg[i],n=nat(s.o);if(s.home===s.o)return 0;
  if(n.id!==S.player){if(s.occ===2||s.ctrl>=0.45)return 0;return (0.45-s.ctrl)*0.12*(1.4-Math.min(n.adm,1.4)*0.5)*(projRamp(s,'garr')>0?0.5:1)*((n.famine||0)>=3?1.8:1);}
  const u=(s.occ===2?0:Math.max(0,0.45-s.ctrl))+Math.max(0,(s.occ===2?0.2:0.4)-loyOf(s))*0.8;if(u<=0)return 0;
  return u*0.12*(1.4-Math.min(n.adm,1.4)*0.5)*(projRamp(s,'garr')>0?0.5:1)*(riDone(s,'post')?RINV.post.reb:1)*((n.famine||0)>=3?1.8:1);}
function decolonize(i){const s=S.reg[i];if(!s.col)return false;s.col=0;s.loy=Math.min(1,loyOf(s)+0.2);return true;}
function regStatus(i){const s=S.reg[i],o=nat(s.o);
  if(s.o===S.player){if(s.home===S.player)return null;if(s.col)return 'st_col';if(s.occ===2)return 'st_auto';if((s.integ||0)>0)return 'st_integ';return 'st_conq';}
  if(o.sat===S.player)return 'st_sat';if(o.colony===S.player)return 'st_oldcol';return null;}
// savassiz uydu teklifi: guclu oldukca kabul ihtimali artar, reddederse iliski bozulur ve savas acabilir
function satChance(id){const A=nat(id),pr=powerRatio(S.player,id);if(pr<1.2)return 0;
  return clamp(0.04+0.16*(pr-1.2)+(S.op[id]||0)/250-(A.bloc>=0?0.15:0),0,0.9);}
function satWhy(id){const A=nat(id);if(!A.alive||id===S.player)return 'co_mine';if(A.sat===S.player)return 'satAlready';if(sameBloc(id,S.player))return 'co_ally';
  if((S.satQ||[]).includes(id))return 'satPend';if((S.dipCd['s'+id]||0)>S.month)return 'satCd';if(powerRatio(S.player,id)<1.2)return 'satWeak';return null;}
// teklif ay sonunda cevaplanir
function demandSat(id){if(satWhy(id))return null;S.dipCd['s'+id]=S.month+6;(S.satQ=S.satQ||[]).push(id);addLog('L_satSent',{n:id},'','dip');return 'sent';}
function satResolve(){const q=S.satQ||[];S.satQ=[];const P=nat(S.player);
  for(const id of q){const A=nat(id);if(!A.alive||A.sat===S.player||sameBloc(id,S.player)||atWar(id,S.player))continue;
    if(RND()<satChance(id)){if(A.bloc>=0)leaveBloc(id);if(P.bloc<0){const b=newBloc(S.player,id);S.blocs[b].t='def';}else A.bloc=P.bloc;
      A.sat=S.player;A.satLoy=65;S.op[id]=Math.max(S.op[id]||0,50);if(A.colony===S.player)A.colony=-1;addLog('L_satNew',{n:id},'good','dip');continue;}
    S.op[id]=(S.op[id]||0)-25;const w=clamp(0.2+0.2*(pers(A).war-1),0.1,0.45);
    if(RND()<w){setWar(id,S.player,12);addLog('L_vasWar',{n:id},'bad','dip');}else addLog('L_vasNo',{n:id},'bad','dip');}}
// eski kayitlardaki ulke somurgeleri topraga donusur
function migrateCol50(){if(S.col50)return;S.col50=true;
  for(const n of S.nat){if(!n.alive||n.colony!==S.player)continue;
    for(const i of owned(n.id)){const s=S.reg[i];s.o=S.player;s.col=1;s.loy=0.35;s.occ=0;s.integ=0;s.dep=0;s.ctrl=Math.max(0.35,s.ctrl*0.6);}
    n.colony=-1;n.alive=false;if(n.bloc>=0)leaveBloc(n.id);if(S.colT)delete S.colT[n.id];}}
