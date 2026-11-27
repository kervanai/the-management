// ===================== v4.1: OYUN TARZI, TEMPO, FAİZ, KONUŞLANMA, SÖMÜRGE, BİLANÇO DEFTERİ =====================
// Basit mod: v3 benzeri hızlı oyun (gıda, enerji, proje, borç, faiz, mühimmat, konuşlanma yok).
// Karışık mod: bütün sistemler açık; hamlelerin etkisi küçük ve kademeli, bu yüzden her ay daha fazla karar gerekir.
function CX(){return !S||!S.opt||S.opt.cx!=='s';}
function setTempo(){const c=CX();INV_STEP=c?0.06:0.25;INV_MAX=c?30:10;}
// ---- sektör yatırımı: Karışık modda etkisi 6 ayda oturur ----
function invEff(n,k){const lv=(n.inv||{})[k]||0;if(!CX()||!n.invQ||!n.invQ.length)return lv;let pend=0;for(const q of n.invQ)if(q.k===k)pend+=clamp(1-(S.month-q.m)/6,0,1);return Math.max(0,lv-pend);}
// ---- asker alımı, eğitim ve modernizasyon kapasitesi (Karışık mod, oyuncu) ----
// v4.2: aylık alım sınırı ordu büyüklüğüyle doğrusal değil: ordunun %12'si + çalışma çağındaki nüfusun kareköküyle büyüyen bir taban.
// Örnek: 50 bin ordu ve 10 milyon çalışan nüfus > ~53 bin/ay (küçük ordular hızla büyüyebilir); 5 milyon ordu > ~1 milyon/ay.
function recruitCap(n,e){e=e||econ(n);return Math.max(2000,Math.floor((0.12*n.army+15*Math.sqrt(Math.max(0,e.workAge)))*(CX()?1:1.5)));}
function disbandCap(n){return Math.max(1000,Math.floor(n.army*(CX()?0.2:0.3)));}
function recruitRoom(n){if(n.id!==S.player)return Infinity;const used=(n.recM&&n.recM.m===S.month)?n.recM.c:0;return Math.max(0,recruitCap(n)-used);}
function disbandRoom(n){if(n.id!==S.player)return Infinity;const used=(n.disM&&n.disM.m===S.month)?n.disM.c:0;return Math.max(0,Math.min(n.army,disbandCap(n)-used));}
function trainCount(n){if(!n.trainQ||!CX())return 0;let c=0;for(const q of n.trainQ)if(q.m>S.month)c+=q.c;return c;}
function modRoom(n){if(!CX()||n.id!==S.player)return Infinity;const used=(n.modM&&n.modM.m===S.month)?n.modM.c:0;return Math.max(0,Math.floor(n.army*0.08)-used);}
function eqLock(n,k){return CX()&&n.id===S.player&&n.eqM&&n.eqM[k]===S.month;}
// ---- politika faizi (yalnızca Karışık mod, oyuncu) ----
const CBR_MIN=0.005,CBR_MAX=0.20,CBR_STEP=0.01,CBR_N=0.03;   // v4.2: nötr faiz %3
function cbr(n){return n.cbr===undefined?CBR_N:n.cbr;}
function cbrRange(n){const b=n.cbr0===undefined?cbr(n):n.cbr0;return [Math.max(CBR_MIN,b-CBR_STEP),Math.min(CBR_MAX,b+CBR_STEP)];}
function cbrOn(n){return CX()&&n.id===S.player;}
function cbrProd(n,v){if(!cbrOn(n))return 1;v=v===undefined?cbr(n):v;return clamp(1-(v-CBR_N)*0.8,0.88,1.03);}
function cbrInfl(n,v){if(!cbrOn(n))return 0;v=v===undefined?cbr(n):v;return (CBR_N-v)*0.02;}
function cbrAp(n,v){if(!cbrOn(n))return {w:0,s:0,r:0};v=v===undefined?cbr(n):v;const d=v-CBR_N;return {w:-d*70,s:-d*20,r:d*50};}
// ---- konuşlanma ve askerî üsler (Karışık mod, oyuncu) ----
function depOn(id){return CX()&&id===S.player;}
function hasBase(i){return facLv(i,'lnd')>0;}
// v4.2: kara üsleri kapasite verir (seviyeye göre); üssü olmayan bölgeye yalnızca küçük bir birlik konuşlanır
function depCap(i){const s=S.reg[i];return Math.max(15000,Math.round(s.pop*0.003))+lndCapAt(i);}
function depSum(id){if(!depOn(id))return 0;let v=0;for(const i of owned(id))v+=S.reg[i].dep||0;return v;}
function garrNeedReg(i,id){const s=S.reg[i];if(!CX()||s.home===id||s.occ===2)return 0;return s.pop*0.002*(s.occ===1?0.5:1);}
function depReserve(n){return Math.max(0,homeArmy(n)-depSum(n.id)-garrisonNeed(n.id)-trainCount(n)*0.5);}
function depWeight(n,regId,pop){const s=S.reg[regId];const ps=s.pop/Math.max(1,pop);
  if(regId===n.cap)return 1;if(s.home===n.id)return Math.min(0.6,Math.max(0.08,ps*1.6));return Math.min(0.3,Math.max(0.04,ps*0.8));}
function setDep(i,v){const P=nat(S.player),s=S.reg[i];const cur=s.dep||0;const max=Math.min(depCap(i),cur+availableTroops());v=Math.round(clamp(v,0,max));
  const add=Math.max(0,v-cur);if(add>0)P.treasury-=add*soldierUnitCost(P)*0.03;s.dep=v;return v;}
function depThreat(i){let thr=0,who=null;for(const j of REG[i].nb){const m=nat(S.reg[j].o);if(m.id===S.player||sameBloc(m.id,S.player))continue;const p=winProb(attackPower(m,aiCommit(m))*DIFFS[S.opt.diff].edge,localDefense(i).def);if(p>thr){thr=p;who=m.id;}}return {p:thr,who};}
function depNormalize(n){const t=depSum(n.id);if(t>n.army&&t>0){const k=n.army/t;for(const i of owned(n.id))if(S.reg[i].dep)S.reg[i].dep=Math.floor(S.reg[i].dep*k);}}
// ---- sömürgeler ----
const COL_SH=0.22;
function canColonize(id){const D=nat(id);return D.alive&&id!==S.player&&D.colony!==S.player&&D.sat!==S.player&&!sameBloc(id,S.player)&&powerRatio(S.player,id)>=1.8;}
function coloniesOf(id){return S.nat.filter(n=>n.alive&&n.colony===id).map(n=>n.id);}
function colPenalty(){return coloniesOf(S.player).length+0.5*(S.colRep||0);}
function colonize(did){const D=nat(did);D.colony=S.player;D.colSince=S.month;D.colRes=8;if(D.bloc>=0)leaveBloc(did);
  for(const m of S.nat)if(m.alive&&m.id!==S.player&&m.id!==did)S.op[m.id]=(S.op[m.id]||0)-8;
  for(const m of nbNations(did))if(m!==S.player)S.op[m]=(S.op[m]||0)-8;
  S.op[did]=-70;S.colRep=(S.colRep||0)+1;}
function releaseColony(did){const D=nat(did);D.colony=-1;if(S.colT)delete S.colT[did];S.op[did]=(S.op[did]||0)+25;
  for(const m of S.nat)if(m.alive&&m.id!==S.player)S.op[m.id]=(S.op[m.id]||0)+2;S.colRep=Math.max(0,(S.colRep||0)-0.5);}
function colStep(n,e){
  if(n.colony>=0){const O=nat(n.colony);if(!O.alive){n.colony=-1;return;}
    (S.colT=S.colT||{})[n.id]=e.costs.col;
    n.colRes=(n.colRes||0)+1.5+(warsOf(O.id).length?1.5:0);
    const pr=powerRatio(O.id,n.id);const ch=pr<1.2?1:clamp((n.colRes-30)/250-0.04*Math.log(pr),0,0.25);
    if(RND()<ch){n.colony=-1;delete S.colT[n.id];setWar(n.id,O.id,12);if(O.id===S.player){S.op[n.id]=-60;addLog('L_colRevolt',{n:n.id},'bad','me');}}
  } else if(S.colT&&S.colT[n.id]!==undefined)delete S.colT[n.id];
}
// ---- saldırı değerlendirmesi: kara, deniz, kara+deniz ----
function ordMode(o){return o.both?'both':o.naval?'sea':'land';}
function attackEval(aid,regId,committed,mode,help){
  const A=nat(aid);const {local,def:def0}=localDefense(regId);help=help||0;
  // zorluk: botların oyuncuya karşı saldırı üstünlüğü savunmayı göreli olarak düşürür
  const def=(aid!==S.player&&S.reg[regId].o===S.player&&S.opt)?def0/DIFFS[S.opt.diff].edge:def0;
  if(mode==='both'){const nm=navalMult(aid,regId);const att=attackPower(A,committed*0.6)+attackPower(A,committed*0.4)*nm+help;return {att,def,local,nm,q:att/Math.max(1,def),p:Math.min(0.97,winProb(att*1.12,def))};}
  const att=attackPower(A,committed)+help;const nm=mode==='sea'?navalMult(aid,regId):1;
  return {att,def,local,nm,q:att/Math.max(1,def),p:Math.min(0.97,winProb(att,def)*nm)};
}
// ---- aylık bilanço defteri ----
function book(k,v){if(!S||!S.ledCur)return;S.ledCur.one[k]=(S.ledCur.one[k]||0)+v;}
function ledOpen(){const P=nat(S.player);S.ledCur={m:S.month,t0:P.treasury,one:{}};}
function ledClose(){const P=nat(S.player),c=S.ledCur;if(!c)return;const inc={...(S.lastInc||{})},cost={...(S.lastCost||{})};let rec=0;for(const k in inc)rec+=inc[k];for(const k in cost)rec-=cost[k];
  let one=0;for(const k in c.one)one+=c.one[k];(S.led=S.led||[]).push({m:c.m,t0:c.t0,t1:P.treasury,inc,cost,one:c.one,oth:P.treasury-c.t0-rec-one});if(S.led.length>36)S.led.shift();}
function wrapBook(name,key){const f=window[name];if(typeof f!=='function'||f._bk)return;const g=function(){const P=S&&S.nat&&S.nat[S.player];const t0=P?P.treasury:0;const r=f.apply(this,arguments);
  if(P&&S.ledCur){const d=P.treasury-t0;if(Math.abs(d)>0.5)book(key,d);}return r;};g._bk=1;window[name]=g;}
function installBooks(){[['buildProj','proj'],['invest','inv'],['recruit','recruit'],['modernize','modern'],['buyEq','eq'],['buildFac','fac'],['upgradeFac','fac'],['buyCG','cg'],
  ['buyUnit','units'],['upUnit','units'],['buyTrucks','trucks'],['buyAmmo','ammo'],['useMedia','media'],['sendGift','gift'],['sendAid','aid'],['mobilize','mob'],['printMoney','print'],['sellRes','market'],['buyRes','market'],
  ['issueBonds','bond'],['repayBonds','bond'],['takeWB','loan'],['takeIMF','loan'],['makePeace','peace'],['acceptPeaceOffer','peace'],['attack','war'],
  ['randomEvent','event'],['setDep','deploy']].forEach(([a,b])=>wrapBook(a,b));}
// ---- ittifak yardımı: yılda bir, düşük şans, istismar ittifakı bitirir ----
function aidStrain(id){return (S.strain&&S.strain[id])||0;}
function allyDump(id){const P=nat(S.player);if(P.bloc>=0&&P.bloc===nat(id).bloc){const b=P.bloc;if(blocMembers(b).length<=2){for(const m of blocMembers(b))nat(m).bloc=-1;S.blocs[b].alive=false;}else leaveBloc(S.player);}
  S.op[id]=Math.min(S.op[id]||0,-30);for(const m of blocMembers(nat(id).bloc))if(m!==S.player&&m!==id)S.op[m]=(S.op[m]||0)-15;
  S.allyCold=S.month+36;(S.coldBy=S.coldBy||{})[id]=S.month+60;addLog('L_allyDump',{n:id},'bad','dip');}
