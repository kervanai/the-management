// ---------- Barış ve ateşkes ----------
function truce(a,b){return ((S.truce||{})[warKey(a,b)]||0)>S.month;}
function powerRatio(a,b){const A=nat(a),B=nat(b);return attackPower(A,A.army)/Math.max(1,attackPower(B,B.army));}
function peaceChance(id,type){
  const A=nat(id),P=nat(S.player);const pr=powerRatio(S.player,id);
  let p=0.35+clamp(Math.log(pr)*0.25,-0.3,0.35)+(A.ww||0)/60-(P.ww||0)/120+(S.op[id]||0)/300;
  if(type==='rep')p-=0.25;if(type==='land')p-=0.4;if(type==='pay')p+=0.3;
  return clamp(p,0.02,0.95);
}
function repAmount(id){const A=nat(id);return Math.max(0,Math.min(A.treasury*0.5,econ(A).revenue*3));}
function payAmount(id){return econ(nat(S.player)).revenue*2;}
function landCandidate(id){const mine=new Set(owned(S.player));let best=null;
  for(const i of owned(id)){if(i===nat(id).cap)continue;if(!REG[i].nb.some(j=>mine.has(j)))continue;if(!best||S.reg[i].pop<S.reg[best].pop)best=i;}return best;}
function endWar(a,b,mo){delete S.war[warKey(a,b)];(S.truce=S.truce||{})[warKey(a,b)]=S.month+(mo||24);S.plans=S.plans.filter(p=>!(p.a===b&&a===S.player)&&!(p.a===a&&b===S.player));}
function makePeace(id,type){
  const p=peaceChance(id,type);S.dipCd['p'+id]=S.month+3;
  if(RND()>=p){S.op[id]=(S.op[id]||0)-3;addLog('L_peaceNo',{n:id},'bad','dip');return false;}
  const A=nat(id),P=nat(S.player);
  if(type==='rep'){const m=repAmount(id);A.treasury-=m;P.treasury+=m;}
  if(type==='pay'){const m=payAmount(id);P.treasury-=m;A.treasury+=m;}
  if(type==='land'){const r=landCandidate(id);if(r!==null){const s=S.reg[r];s.o=S.player;s.ctrl=0.5;s.occ=1;s.integ=0;}}
  endWar(S.player,id,24);S.op[id]=(S.op[id]||0)+(type==='white'||type==='pay'?12:0);P.ww=Math.max(0,(P.ww||0)-8);
  addLog('L_peaceOk',{n:id},'good','dip');return true;
}
function personality(n,rr){const r=REG[n.cap];if(r.traits.includes('Finans Merkezi')||r.traits.includes('Güçlü Devlet Geleneği'))return rr()<0.6?'eco':'opp';
  if(r.traits.includes('Az Nüfus')||r.traits.includes('Doğal Kale'))return rr()<0.5?'iso':'dove';
  if(n.aggr>0.68)return 'hawk';if(n.aggr<0.22)return 'dove';const x=rr();return x<0.45?'eco':x<0.85?'opp':'iso';}
const PERS={eco:{war:0.7,inv:2,arm:0.8,ally:1,emb:0.8},hawk:{war:1.5,inv:0.7,arm:1.6,ally:0.9,emb:1.2},dove:{war:0.45,inv:1.3,arm:0.7,ally:1.4,emb:0.6},
 opp:{war:1.15,inv:1,arm:1,ally:1,emb:1},iso:{war:0.7,inv:1.1,arm:1.2,ally:0.3,emb:0.5}};
function pers(n){return PERS[n.pers]||PERS.opp;}
// ---------- Ticaret anlaşması ve ambargo ----------
function hasTA(a,b){return !!(S.ta&&S.ta[warKey(a,b)]);}
function taChance(id){if(atWar(id,S.player))return 0;const op=S.op[id]||0;let p=0.3+op/120+(sameBloc(id,S.player)?0.25:0)-0.05*colPenalty();if(S.emb&&(S.emb[S.player+'>'+id]||S.emb[id+'>'+S.player]))p=0;return clamp(p,0,0.92);}
function proposeTA(id){const p=taChance(id);S.dipCd['t'+id]=S.month+6;if(RND()<p){(S.ta=S.ta||{})[warKey(id,S.player)]=S.month;S.op[id]=(S.op[id]||0)+5;addLog('L_taOk',{n:id},'good','dip');return true;}addLog('L_taNo',{n:id},'bad','dip');return false;}
function econSize(n){return (n._base||1);}
function setEmbargo(a,b,on){S.emb=S.emb||{};const k=a+'>'+b;if(on){S.emb[k]=0.06+0.14*Math.min(1,econSize(nat(a))/Math.max(1,econSize(nat(b))));if(S.ta)delete S.ta[warKey(a,b)];}else delete S.emb[k];}
