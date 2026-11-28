// ---------- İttifaklar ----------
function dirKey(c){const y=c[1]<330?'N':c[1]>520?'S':'';const x=c[0]<520?'W':c[0]>1050?'E':'';return y+x||'C';}
function blocName(id){const b=S.blocs[id];if(!b)return '?';if(b.nm)return b.nm[LANG]||(STR[LANG]&&STR[LANG]['bn:'+b.nm.en])||b.nm.en||b.nm.tr;if(b.co)return t('coalName',{n:b.tgt});return t('bt'+b.tpl).replace('{L}',natName(b.L)).replace('{D}',t('dir'+b.D));}
function blocMax(id){const b=S.blocs[id];return (b&&b.max)||BLOC_MAX;}
function blocType(id){const b=S.blocs[id];return (b&&b.t)||'def';}
function blocMembers(id){return id<0?[]:S.nat.filter(n=>n.alive&&n.bloc===id).map(n=>n.id);}
function sameBloc(a,b){const A=nat(a),B=nat(b);return A.bloc>=0&&A.bloc===B.bloc;}
function newBloc(a,b){
  const id=S.blocs.length;const c=REG[nat(a).cap].c;
  S.blocs.push({id,tpl:Math.floor(RND()*6),L:a,D:dirKey(c),born:S.month,alive:true,t:RND()<0.6?'def':'eco'});
  nat(a).bloc=id;nat(b).bloc=id;return id;
}
function leaveBloc(id){const n=nat(id),b=n.bloc;if(b<0)return;n.bloc=-1;if(blocMembers(b).length<2){for(const m of blocMembers(b))nat(m).bloc=-1;S.blocs[b].alive=false;return 'end';}return 'left';}
// v4.4: oyuncu dış ilişkilere sıfırdan başlar: ittifak, savaş, ambargo, ticaret anlaşması yok; bütün ülkelerin görüşü nötr.
// Dünyadaki diğer ittifaklar olduğu gibi kalır.
function freshStart(pid){
  const P=nat(pid);if(!P)return;
  if(P.bloc>=0){const b=P.bloc;const r=leaveBloc(pid);if(r==='left'&&S.blocs[b].L===pid)S.blocs[b].L=blocMembers(b)[0];}
  const has=k=>k.split(/[->]/).map(Number).includes(pid);
  for(const k in S.war)if(has(k))delete S.war[k];
  for(const o of ['emb','ta','truce'])if(S[o])for(const k in S[o])if(has(k))delete S[o][k];
  for(const n of S.nat){S.op[n.id]=0;if(n.sat===pid)n.sat=-1;if(n.colony===pid)n.colony=-1;}
  P.sat=-1;P.colony=-1;if(S.blk)delete S.blk[pid];if(S.trib)delete S.trib[pid];
}
function nbNations(id){const s=new Set();for(const i of owned(id))for(const j of REG[i].nb){const o=S.reg[j].o;if(o!==id)s.add(o);}return [...s];}
function seedBlocs(){
  if(S.opt.mode==='real'){
    for(const B of REAL_BLOCS){
      const ms=[];for(const nm of B.m){const i=REG.findIndex(r=>r.en===nm);if(i<0)continue;const o=S.reg[i].o;if(nat(o).alive&&nat(o).bloc<0&&!ms.includes(o))ms.push(o);}
      if(ms.length<2)continue;const id=S.blocs.length;
      S.blocs.push({id,tpl:0,L:ms[0],D:'C',born:0,alive:true,t:B.t,nm:{tr:B.tr,en:B.en},max:Math.max(BLOC_MAX,ms.length+2)});
      for(const m of ms)nat(m).bloc=id;
    }
    for(const n of S.nat)if(n.bloc>=0&&n.id!==S.player)for(const m of blocMembers(n.bloc))if(m===S.player)S.op[n.id]=Math.max(S.op[n.id],35);
    return;
  }
  const k=Math.max(2,Math.round(S.opt.size/22));
  const order=S.nat.filter(n=>n.alive).sort((a,b)=>attackPower(b,b.army)-attackPower(a,a.army));
  let made=0;
  for(const L of order){
    if(made>=k)break;if(L.bloc>=0)continue;
    if(RND()<0.3)continue;
    const cand=nbNations(L.id).filter(id=>nat(id).bloc<0);
    if(!cand.length)continue;
    const first=cand.splice(Math.floor(RND()*cand.length),1)[0];
    const b=newBloc(L.id,first);made++;
    const extra=Math.floor(RND()*4);
    for(let x=0;x<extra&&cand.length;x++){const m=cand.splice(Math.floor(RND()*cand.length),1)[0];nat(m).bloc=b;}
  }
  for(const n of S.nat)if(n.bloc>=0&&n.id!==S.player)for(const m of blocMembers(n.bloc))if(m===S.player)S.op[n.id]=Math.max(S.op[n.id],35);
}
function warKey(a,b){return a<b?a+'-'+b:b+'-'+a;}
function setWar(a,b,mo){S.war[warKey(a,b)]=S.month+(mo||12);}
function atWar(a,b){return (S.war[warKey(a,b)]||0)>S.month;}
function warsOf(id){const out=[];for(const k in S.war){if(S.war[k]<=S.month)continue;const [a,b]=k.split('-').map(Number);if(a===id&&nat(b).alive)out.push(b);else if(b===id&&nat(a).alive)out.push(a);}return out;}
function allySupport(id){
  const n=nat(id);if(n.bloc<0)return 0;let s=0;
  const tm=({def:1,eco:0.5,car:0.6})[blocType(n.bloc)]||1;
  for(const m of blocMembers(n.bloc)){if(m===id)continue;const M=nat(m);s+=M.army*0.06*tech(M)*eqMul(M,'def')*tm;}
  return s;
}
function opinionOf(id){const n=nat(id);if(n.bloc<0)return S.op[id]||0;const ms=blocMembers(n.bloc).filter(m=>m!==S.player);if(!ms.length)return S.op[id]||0;return ms.reduce((a,m)=>a+(S.op[m]||0),0)/ms.length;}
function allianceChance(id){
  const T=nat(id),P=nat(S.player);
  if(sameBloc(id,S.player))return 0;
  if(P.bloc>=0&&T.bloc>=0)return 0;
  const target=T.bloc>=0?T.bloc:P.bloc;
  if(target>=0&&blocMembers(target).length>=blocMax(target))return 0;
  const op=T.bloc>=0?opinionOf(id):(S.op[id]||0);
  let p=0.3+op/110;
  const tp=attackPower(T,T.army);
  if(nbNations(id).some(m=>m!==S.player&&!sameBloc(m,id)&&attackPower(nat(m),nat(m).army)>tp*1.5))p+=0.15;
  p+=clamp((attackPower(P,P.army)/Math.max(1,tp)-1)*0.08,-0.1,0.2);
  if(atWar(id,S.player))p-=0.4;
  // v4: gıda/enerji ihracatçısı olmak yumuşak güçtür; kişilik izolasyoncuysa ittifak zor
  if((S.allyCold||-1)>S.month)p-=0.2;if(S.coldBy&&(S.coldBy[id]||-1)>S.month)p-=0.5;p-=0.07*colPenalty();
  {const eP=econ(P),eT=econ(T);if(eP.inc.food>0&&eT.costs.food>0)p+=0.08;if(eP.inc.energy>0&&eT.costs.energy>0)p+=0.05;p*=T.pers==='iso'?0.5:T.pers==='dove'?1.1:1;if(S.emb&&(S.emb[S.player+'>'+id]||S.emb[id+'>'+S.player]))p-=0.3;}
  return clamp(p,0,0.92);
}
function proposeAlliance(id){
  const T=nat(id),P=nat(S.player),p=allianceChance(id);S.dipCd[id]=S.month+6;
  if(RND()<p){
    let b;
    if(T.bloc>=0){b=T.bloc;P.bloc=b;}else if(P.bloc>=0){b=P.bloc;T.bloc=b;}else b=newBloc(id,S.player);
    for(const m of blocMembers(b))if(m!==S.player)S.op[m]=Math.max((S.op[m]||0)+20,30);
    addLog('L_allyOk',{n:id,b},'good','dip');return true;
  }
  S.op[id]=(S.op[id]||0)-5;addLog('L_allyNo',{n:id},'bad','dip');return false;
}
function giftCost(){return Math.max(1,econ(nat(S.player)).revenue*0.5);}
function sendGift(id){const P=nat(S.player);P.treasury-=giftCost();const o=S.op[id]||0;S.op[id]=Math.min(100,o+(o>50?8:18));S.dipCd['g'+id]=S.month+3;addLog('L_gift',{n:id},'good','dip');}
function playerLeaveBloc(){const P=nat(S.player),b=P.bloc;if(b<0)return;const ms=blocMembers(b);const r=leaveBloc(S.player);for(const m of ms)if(m!==S.player)S.op[m]=(S.op[m]||0)-25;addLog('L_left',{b},'bad','dip');}
function aidOptions(id){const P=nat(S.player),e=econ(P);return {money:e.revenue,troops:Math.floor(P.army*0.05),gold:Math.round(P.res.gold*0.1*10)/10};}
function sendAid(id,type){
  const P=nat(S.player),T=nat(id),o=aidOptions(id);
  if(type==='money'){P.treasury-=o.money;T.treasury+=o.money;}
  if(type==='troops'){P.army-=o.troops;P.elite=Math.min(P.elite,P.army);T.army+=o.troops;}
  if(type==='gold'){P.res.gold-=o.gold;T.res.gold+=o.gold;}
  S.op[id]=Math.min(100,(S.op[id]||0)+12);for(const m of blocMembers(T.bloc))if(m!==id&&m!==S.player)S.op[m]=Math.min(100,(S.op[m]||0)+4);
  S.aidCd[id]=S.month+2;addLog('L_youAid',{n:id},'good','dip');
}
// ---- Müttefikten yardım talebi ----
// Kapasite: müttefikin rahatça verebileceği üst sınır. Şans, istenen miktarın kapasiteye oranına göre düşer:
// kapasitenin %20'si kadar ~%90, yarısı ~%68, tamamı ~%11. İlişki, tehdit altında olmak ve son 12 aydaki talepler şansı etkiler.
const AID_TYPES=['money','troops','gold','silver','diamond','copper'];
// v4.1: kapasite hem müttefikin hem senin büyüklüğünle sınırlı; her müttefikten yılda bir talep; sık talep ittifakı yıpratır
function aidCapacity(id,type){
  const A=nat(id),e=econ(A),eP=econ(nat(S.player));
  if(type==='money')return Math.max(0,Math.min(A.treasury-e.revenue*4,e.revenue*1.5,eP.revenue*1.5));
  if(type==='troops')return Math.max(0,Math.floor(Math.min(A.army*0.06,nat(S.player).army*0.25+1000)));
  return Math.max(0,(A.res[type]||0)*0.15);
}
function recentRequests(id){return (S.reqLog||[]).filter(r=>r.a===id&&r.m>S.month-24).length;}
function aidChance(id,type,amt){
  const cap=aidCapacity(id,type);if(cap<=0||amt<=0)return 0;
  const r=Math.min(1,amt/cap);
  let p=0.72-0.75*Math.pow(r,1.3);   // kapasitenin %20'si ~%60, yarısı ~%41, tamamı yok denecek kadar az
  p+=(S.op[id]||0)/300;
  if(type==='troops'&&S.plans.length)p+=0.08;
  p-=0.2*recentRequests(id)+0.3*aidStrain(id)+((S.allyCold||-1)>S.month?0.1:0);
  return clamp(p,0.02,0.85);
}
// v4.2: talep hemen sonuçlanmaz; müttefik ay sonunda cevap verir (bildirim + ay raporu)
function requestAid(id,type,amt){
  const p=aidChance(id,type,amt);
  const cap0=Math.max(1,aidCapacity(id,type));
  (S.reqLog=S.reqLog||[]).push({a:id,m:S.month});S.dipCd['r'+id]=S.month+12;
  (S.strain=S.strain||{})[id]=aidStrain(id)+0.35+0.5*Math.min(1,amt/cap0);
  (S.aidQ=S.aidQ||[]).push({a:id,ty:type,amt,p});
  addLog('L_reqSent',{n:id},'','dip');
  return null;
}
function aidPending(id){return (S.aidQ||[]).some(q=>q.a===id);}
function resolveAidRequests(rep){
  const Q=S.aidQ||[];S.aidQ=[];const P=nat(S.player);
  for(const q of Q){
    const id=q.a,A=nat(id);if(!A.alive||!sameBloc(id,S.player)){addLog('L_reqVoid',{n:id},'bad','me');continue;}
    const t0=P.treasury;
    // istenen miktar o arada müttefikin kapasitesini aşarsa kapasiteyle sınırlanır
    const amt=Math.min(q.amt,Math.max(0,aidCapacity(id,q.ty)*1.0001));
    const dump=()=>{if(aidStrain(id)>1&&RND()<(aidStrain(id)-0.9)*0.8)allyDump(id);};
    let ok=amt>0&&RND()<q.p;
    if(ok){
      if(q.ty==='money'){A.treasury-=amt;P.treasury+=amt;addLog('L_reqOkM',{n:id,m:amt},'good','me');}
      else if(q.ty==='troops'){const x=Math.floor(amt);A.army-=x;A.elite=Math.min(A.elite||0,A.army);P.army+=x;addLog('L_reqOkT',{n:id,x},'good','me');}
      else{A.res[q.ty]-=amt;P.res[q.ty]+=amt;addLog('L_reqOkR',{n:id,v:fmtAmtE(amt),g:q.ty},'good','me');}
      S.op[id]=(S.op[id]||0)-4;
    } else {S.op[id]=(S.op[id]||0)-6;addLog('L_reqNo',{n:id},'bad','me');}
    if(rep)(rep.aidRes=rep.aidRes||[]).push({a:id,ok,ty:q.ty,amt});
    if(P.treasury!==t0)book('aidIn',P.treasury-t0);
    dump();
  }
}
function fmtAmtE(v){return v<0.1?fmtDec(v,3):v<1?fmtDec(v,2):v<10?fmtDec(v,1):fmtNum(v);}
function normalizeState(){
  if(S.nextConf===undefined)S.nextConf=S.month>=48&&S.nextElection-24>S.month?S.nextElection-24:0;
  if(S.pcls===undefined)S.pcls=S.opt&&S.opt.mode==='real'?realDifficulty(S.player):1;
  S.opt.mode=S.opt.mode||'bal';FORT_RATIO=S.opt.mode==='real'?2.6:1.6;
  for(const n of S.nat){n.inv=n.inv||{agri:0,tour:0,exp:0};}
  S.reqLog=S.reqLog||[];S.netHist=S.netHist||[];
  // v3 > v4 göçü: yeni alanlar varsayılanlarla doldurulur
  if((S.v||3)<4){
    S.px.food=S.px.food||1;S.px.oil=S.px.oil||1;S.pxHist.food=S.pxHist.food||[1];S.pxHist.oil=S.pxHist.oil||[1];
    S.wrate=S.wrate||0.035;S.truce=S.truce||{};S.ta=S.ta||{};S.emb=S.emb||{};S.peace=S.peace||[];S.dir=S.dir||{coal:-99,aid:{}};S.glob=S.glob||{rec:-1};S.blk=S.blk||{};S.trib=S.trib||{};
    const rr=rng(S.month*13+7);
    for(const n of S.nat){if(n.fres===undefined){n.fres=4;n.fleet=0;n.debt=0;n.drate=0;n.rp=0;n.fdi=0;n.ammo=4;n.sat=-1;n.wb=null;n.imf=null;n.rs=70;n.famine=0;}if(!n.pers)n.pers=personality(n,rr);}
    for(const s of S.reg){if(s.port!==undefined&&!s.pl)s.pl=1;if(s.home!==s.o&&s.occ===undefined)s.occ=s.ctrl>=0.55?1:0;}
    for(const b of S.blocs)if(!b.t)b.t='def';
    for(const n of S.nat)if(n.alive){const e=econ(n);n.food=n.fres*e.food.cons;n._rev=e.revenue;n._base=e.base;n.rs=ratingScore(n,e);}
    let gt=0;for(const n of S.nat)if(n.alive)gt+=n._base||0;S.gt=gt;
    S.v=4;
  }
  S.opt.cx=S.opt.cx||'c';setTempo();S.strain=S.strain||{};S.colT=S.colT||{};S.led=S.led||[];
  for(const n of S.nat){if(n.cbr===undefined){n.cbr=CBR_N;n.cbr0=CBR_N;}if(n.colony===undefined)n.colony=-1;}
  for(const n of S.nat)if(n.alive&&n._base===undefined){const e=econ(n);n._rev=e.revenue;n._base=e.base;}
  migratePwr42();migrateFac42();
  if(!S.ledCur)ledOpen();
}
function grudge(did){
  const D=nat(did);S.op[did]=Math.max(-100,(S.op[did]||0)-40);
  for(const m of blocMembers(D.bloc))if(m!==did&&m!==S.player)S.op[m]=Math.max(-100,(S.op[m]||0)-30);
  for(const m of nbNations(did))if(m!==S.player&&!sameBloc(m,did))S.op[m]=Math.max(-100,(S.op[m]||0)-5);
}
function aiDiplomacy(rep){
  // ittifak kurma / katılma
  for(const n of S.nat){
    if(!n.alive||n.id===S.player)continue;
    if(n.bloc>=0){if(n.sat>=0||S.blocs[n.bloc].nm)continue;if(RND()<0.0015){const b=n.bloc;const r=leaveBloc(n.id);addLog(r==='end'?'L_blocEnd':'L_blocLeave',{n:n.id,b},'','dip');}continue;}
    const nbs=nbNations(n.id);const myP=attackPower(n,n.army);
    const threatened=nbs.some(m=>!sameBloc(m,n.id)&&attackPower(nat(m),nat(m).army)>myP*2);
    if(RND()>(threatened?0.015:0.003)*pers(n).ally)continue;
    const cands=nbs.filter(m=>m!==S.player&&!atWar(m,n.id)&&nat(m).alive);
    if(!cands.length)continue;
    const m=cands[Math.floor(RND()*cands.length)],M=nat(m);
    if(M.bloc>=0){if(blocMembers(M.bloc).length<blocMax(M.bloc)&&RND()<0.6){n.bloc=M.bloc;addLog('L_blocJoin',{n:n.id,b:M.bloc},'','dip');}}
    else if(RND()<0.5){const b=newBloc(m,n.id);addLog('L_blocNew',{n:m,n2:n.id,b},'','dip');}
  }
  // yardımlar
  for(const b of S.blocs){
    if(!b.alive)continue;const ms=blocMembers(b.id);if(ms.length<2){b.alive=false;for(const m of ms)nat(m).bloc=-1;continue;}
    for(const rid of ms){
      if(rid===S.player)continue;            // oyuncu yardımı kendisi talep eder (requestAid)
      const R=nat(rid);if((S.aidCd[rid]||0)>S.month)continue;
      const threatened=S.plans.some(p=>S.reg[p.reg].o===rid)||(S.hit[rid]||-9)>=S.month-1;
      const broke=R.treasury<0;
      if(!threatened&&!broke)continue;
      const donors=ms.filter(d=>d!==rid&&d!==S.player).map(nat).filter(D=>D.treasury>econ(D).revenue*6).sort((a,c)=>c.treasury-a.treasury);
      if(!donors.length)continue;
      const D=donors[0],eD=econ(D);
      if(rid===S.player&&(S.op[D.id]||0)<-10)continue;
      let k,amt;
      if(broke){amt=eD.revenue;D.treasury-=amt;R.treasury+=amt;addLog('L_aidMoney',{n:D.id,n2:rid,m:amt},rid===S.player?'good':'','dip');}
      else{
        const roll=RND();
        if(roll<0.45&&D.army>R.army*0.05){amt=Math.round(D.army*0.04);D.army-=amt;D.elite=Math.min(D.elite,D.army);R.army+=amt;addLog('L_aidTroops',{n:D.id,n2:rid,x:amt},rid===S.player?'good':'','dip');}
        else if(roll<0.8){const ks=['tank','ad','mis'].filter(q=>D.eq[q]>R.eq[q]&&R.eq[q]<EQ_MAX);if(ks.length){k=ks[Math.floor(RND()*ks.length)];D.treasury-=eqCost(R,k)*0.5;R.eq[k]++;addLog('L_aidEq',{n:D.id,n2:rid,e:k},rid===S.player?'good':'','dip');}
          else{amt=eD.revenue*0.8;D.treasury-=amt;R.treasury+=amt;addLog('L_aidMoney',{n:D.id,n2:rid,m:amt},rid===S.player?'good':'','dip');}}
        else if(D.res.gold>1){amt=Math.round(D.res.gold*0.05*10)/10;D.res.gold-=amt;R.res.gold+=amt;addLog('L_aidGold',{n:D.id,n2:rid,x:amt},rid===S.player?'good':'','dip');}
      }
      if(rid===S.player&&rep)rep.aid.push(D.id);
      S.aidCd[rid]=S.month+2;
    }
  }
  // kin zamanla söner
  for(const id in S.op){const v=S.op[id];if(v<0)S.op[id]=Math.min(0,v+1);else if(v>0&&!sameBloc(+id,S.player))S.op[id]=Math.max(0,v-0.3);}
}
