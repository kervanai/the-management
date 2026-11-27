// ---------- v4 aylık çekirdek ----------
function v4WorldStep(){
  // gıda ve petrol dünya fiyatı: ortalamaya dönen rastgele yürüyüş
  for(const k of ['food','oil']){
    const vol=k==='oil'?0.05:0.03;let g=0.05*(1-S.px[k])+(RND()-0.5)*2*vol;
    S.px[k]=clamp(S.px[k]*(1+g),0.45,3);S.pxHist[k].push(S.px[k]);if(S.pxHist[k].length>120)S.pxHist[k].shift();
  }
  S.wrate=clamp((S.wrate||0.035)+(RND()-0.5)*0.002+(S.glob&&S.glob.rec>S.month?0.001:-0.0003)+(0.035+DIFFS[S.opt.diff].wr-S.wrate)*0.02,0.015,0.08);
  // ablukalar: düşmanı denizde çok güçlüyse kıyı ülkesinin ticareti kesilir
  S.blk={};
  for(const k in S.war){if(S.war[k]<=S.month)continue;const [a,b]=k.split('-').map(Number);const A=nat(a),B=nat(b);if(!A.alive||!B.alive)continue;
    const na=navalPower(A),nb=navalPower(B)+(B.cg?1:0),na2=navalPower(A)+(A.cg?1:0);
    if(na>=2&&na>=nb*1.5&&owned(b).some(i=>REG[i].coast))S.blk[b]=1;
    if(navalPower(B)>=2&&navalPower(B)>=na2*1.5&&owned(a).some(i=>REG[i].coast))S.blk[a]=1;}
  let gt=0;for(const n of S.nat)if(n.alive)gt+=n._base||0;S.gt=gt;
  if(S.strain)for(const k in S.strain)S.strain[k]=Math.max(0,S.strain[k]-0.025);
}
function v4NationStep(n,e){
  const isP=n.id===S.player;n._rev=e.revenue;n._base=e.base;
  // gıda stoğu ve kıtlık
  n.food=e.food.s2;const months=n.food/Math.max(1,e.food.cons);
  if(months<0.6){n.famine=(n.famine||0)+1;if(isP&&(n.famine===1||n.famine%3===0))addLog('L_famine',{x:n.famine},'bad','me');}
  else{if(isP&&n.famine>=1)addLog('L_famineEnd',{},'good','me');n.famine=0;}
  if(isP&&months<1.2&&months>=0.6&&S.month%3===0)addLog('L_foodLow',{},'warn','me');
  if(isP&&e.en.cov<0.999&&S.month%3===0)addLog('L_enShort',{s:e.en.cov},'bad','me');
  // mühimmat üretimi, araştırma, doğrudan yabancı yatırım
  n.ammo=Math.min(ammoCap(n),(n.ammo===undefined?4:n.ammo)+0.3+natProjEff(n.id,'ammo'));
  n.rp=(n.rp||0)+0.25+0.35*Math.min(S.reg[n.cap].dev,1.2)+natProjEff(n.id,'rp');
  const sup=isP?support(n,e):55;
  let infra=0;for(const i of owned(n.id))infra+=projEff(i,'fdi')*popShare(n,i);
  const tgt=0.06*clamp(((n.rs===undefined?70:n.rs)-35)/55,0,1)*(warsOf(n.id).length?0.5:1)*(sup>50?1:0.8)*e.ctrl*clamp((0.6+0.3*Math.min(n.edu,1.5))/1.05,0.6,1.1)*(0.75+0.25*Math.min(1,infra));
  n.fdi=CX()?(n.fdi||0)+(tgt*(cbrOn(n)?clamp(1+(cbr(n)-CBR_N)*4,0.8,1.3):1)-(n.fdi||0))*0.04:0;
  colStep(n,e);logiStep(n,e);
  if(n.invQ)n.invQ=n.invQ.filter(q=>S.month-q.m<6);if(n.trainQ)n.trainQ=n.trainQ.filter(q=>q.m>S.month);if(isP)depNormalize(n);
  // kredi notu ve borç faizinin piyasaya yaklaşması (her yıl %25 yenilenir)
  const old=ratingRow(n)[1];n.rs=ratingScore(n,e);const nw=ratingRow(n)[1];
  if(isP&&old!==nw)addLog(RATINGS.findIndex(r=>r[1]===nw)<RATINGS.findIndex(r=>r[1]===old)?'L_rateUp':'L_rateDown',{v:nw},RATINGS.findIndex(r=>r[1]===nw)<RATINGS.findIndex(r=>r[1]===old)?'good':'bad','eco');
  if(n.debt>0)n.drate=(n.drate||mktRate(n))+(mktRate(n)-(n.drate||mktRate(n)))*0.025;
  // kalkınma ve kriz kredileri
  for(const k of ['wb','imf']){const L=n[k];if(!L)continue;L.left-=L.amt/L.n;if(L.left<=1){n[k]=null;if(isP)addLog(k==='wb'?'L_wbDone':'L_imfDone',{},'good','eco');}}
  if(n.wb){const ok=n.edu>=1&&n.wel>=0.9;if(ok)n.wb.warn=0;else{n.wb.warn++;if(isP&&n.wb.warn===1)addLog('L_wbWarn',{},'warn','eco');
    if(n.wb.warn>=2){n.debt=(n.debt||0)+n.wb.left;n.drate=Math.max(n.drate||0,mktRate(n)+0.02);n.wb=null;n.rs=Math.max(0,n.rs-8);if(isP)addLog('L_wbCall',{},'bad','eco');}}}
  if(n.imf){for(const k of ['wel','pen'])n[k]=Math.min(n[k],0.9);n.adm=Math.min(n.adm,1.1);}
  // temerrüt: borç servisi gelirin %30'unu aşar ve kredi tükenirse
  const serv=(n.debt||0)*(n.drate||0)/12+loanPay(n);
  if(serv>e.revenue*0.3&&n.treasury<-creditLine(n,e)*0.95&&(n.defU||-1)<S.month){
    n.debt=(n.debt||0)*0.55;n.defU=S.month+36;n.defHist=S.month;n.seize=S.month+18;n.treasury=-creditLine(n,e)*0.5;
    if(isP){for(const m of S.nat)if(m.alive&&m.id!==n.id)S.op[m.id]=(S.op[m.id]||0)-12;addLog('L_default',{},'bad','eco');}else addLog('L_aiDefault',{n:n.id},'','eco');
  }
  // uydu devlet haracı ve sadakat
  if(n.sat>=0){const O=nat(n.sat);if(!O.alive||O.id===n.id){n.sat=-1;}else{
    (S.trib=S.trib||{})[n.id]=e.costs.trib;   // haraç econ() içinde gider/gelir olarak işlenir
    const pr=powerRatio(O.id,n.id);const lt=clamp(45+18*Math.log(Math.max(0.2,pr))+(O.id===S.player?(S.op[n.id]||0)/5:10)-(n.treasury<0?10:0),0,100);
    n.satLoy=(n.satLoy===undefined?60:n.satLoy)+(lt-(n.satLoy||60))*0.08;
    if(n.satLoy<20){const was=n.sat;n.sat=-1;delete S.trib[n.id];if(n.bloc>=0&&n.bloc===O.bloc)leaveBloc(n.id);if(was===S.player){S.op[n.id]=-40;addLog('L_satBreak',{n:n.id},'bad','me');}else addLog('L_satBreakW',{n:n.id,n2:was},'','dip');}
  }}else if(S.trib)delete S.trib[n.id];
}
function v4RegionStep(i,s,n){
  const r=REG[i];
  if(s.pj)for(const k in s.pj){if(s.pj[k].m===S.month&&n.id===S.player)addLog('L_pjDone',{i:PROJ[k].i,v:t('pj_'+k),r:i},'good','me');}
  const dv=projEff(i,'dev');if(dv)s.dev*=1+dv;
  const gw=projEff(i,'grow');if(gw)s.pop*=1+gw;
  if(s.home!==s.o){
    if(s.occ===undefined)s.occ=0;
    if(s.occ===0&&(s.ctrl>=0.55||projRamp(s,'garr')>0))s.occ=1;
    if(n.id!==S.player&&s.occ===1&&s.ctrl>0.6&&!(s.integ>0)&&S.month-(n.conq||0)>24&&RND()<0.03)s.integ=0.001;
    if(s.integ>0){
      s.integ+=integRate(i,n);
      if(s.ctrl<0.4&&RND()<0.06){s.ctrl=Math.max(0.05,s.ctrl-0.1);if(n.id===S.player){S.mods.push({key:'ap',g:'w',v:-3,t:3});addLog('L_separat',{r:i},'bad','me');}}
      if(s.integ>=1){s.home=n.id;s.occ=undefined;s.integ=0;s.ctrl=Math.max(s.ctrl,0.85);if(n.id===S.player)addLog('L_integDone',{r:i},'good','me');}
    }
  } else {s.occ=undefined;s.integ=0;}
}
function v4Stats(P){const e=econ(P);return {food:e.food.stock/Math.max(1,e.food.cons),er:e.en.er,debt:(P.debt||0)/Math.max(1,e.revenue),rating:n2r(P),fdi:P.fdi||0,ammo:P.ammo,rp:P.rp,
  botsFam:S.nat.filter(n=>n.alive&&(n.famine||0)>0).length,botsDef:S.nat.filter(n=>n.alive&&(n.defU||-1)>S.month).length,blk:Object.keys(S.blk||{}).length,
  botsProj:S.reg.filter(s=>s.pj&&Object.keys(s.pj).length&&s.o!==S.player).length,taN:Object.keys(S.ta||{}).length,embN:Object.keys(S.emb||{}).length,
  sats:S.nat.filter(n=>n.alive&&n.sat>=0).length,botRs:S.nat.filter(n=>n.alive).reduce((a,n)=>a+(n.rs||0),0)/Math.max(1,S.nat.filter(n=>n.alive).length)};}
function n2r(n){return RATINGS.findIndex(r=>r[1]===rating(n));}
