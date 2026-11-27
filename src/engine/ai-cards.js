// ---------- AI kararları (kişilik + karar kartları) ----------
function aiCards(n,e){
  if(!CX())return;
  const W=pers(n),R=e.revenue;
  // borçlanma: kasası eksideyse tahvil, zenginse geri ödeme
  if(n.treasury<0){const lim=bondLimit(n,e);if(lim>R)issueBonds(n,Math.min(lim*0.5,-n.treasury+R));else if(n.unpaid>=1&&imfOk(n))takeIMF(n);}
  else if(n.debt>0&&n.treasury>R*10)repayBonds(n,Math.min(n.debt,n.treasury-R*8));
  // mühimmat
  if((n.ammo||0)<2&&n.treasury>R*3&&RND()<0.5)buyAmmo(n);
  // proje
  if(n.treasury>R*(W.inv>1.5?8:12)&&RND()<0.07*W.inv){
    let best=null;const regs=owned(n.id);if(!regs.length)return;
    for(let tries=0;tries<6;tries++){const i=regs[Math.floor(RND()*regs.length)];const ks=Object.keys(PROJ);const k=ks[Math.floor(RND()*ks.length)];
      if(projCanBuild(n,i,k))continue;const c=projCost(n,i,k,e);if(c>n.treasury*0.35)continue;
      let sc=projGain(n,i,k,e)/c+(PROJ[k].e.ap?0.01:0)+(k==='arms'||k==='ammo'?0.01*W.arm:0)+(k==='garr'?0.05:0)+((k==='solar'||k==='hydro')&&e.en.er<0.6?0.02:0)+((PROJ[k].e.food)&&e.food.prod<e.food.cons*0.8?0.02:0);
      if(!best||sc>best.sc)best={i,k,sc,c};}
    if(best&&best.sc>0.012){buildProj(n,best.i,best.k,e);if(isNotable(n.id)&&RND()<0.2)addLog('L_aiProj',{n:n.id,i:PROJ[best.k].i,v:t('pj_'+best.k),w:aiWhy(n,e,best.k)},'','eco');}
  }
}
function isNotable(id){if(id===S.player)return false;const P=nat(S.player);if(nbNations(S.player).includes(id)||(P.bloc>=0&&nat(id).bloc===P.bloc))return true;return (S.top||[]).includes(id);}
function aiWhy(n,e,k){if(PROJ[k]&&PROJ[k].cat==='en')return t('why_en');if(PROJ[k]&&PROJ[k].cat==='agri')return t('why_food');if(PROJ[k]&&PROJ[k].cat==='def')return t('why_def');if(k==='garr')return t('why_ctl');return t('why_eco');}
function aiDiplo4(){
  const P=nat(S.player);
  for(const n of S.nat){
    if(!n.alive||n.id===S.player)continue;const W=pers(n);
    // bot-bot ticaret anlaşmaları
    if(RND()<0.004*W.ally){const nbs=nbNations(n.id).filter(m=>m!==S.player&&!atWar(m,n.id)&&!hasTA(m,n.id));
      if(nbs.length){const m=nbs[Math.floor(RND()*nbs.length)];(S.ta=S.ta||{})[warKey(n.id,m)]=S.month;if(isNotable(n.id)||isNotable(m))addLog('L_aiTrade',{n:n.id,n2:m,w:shipsAll(n.id).length>0||e4(n).en.er<0.7?t('why_en'):t('why_eco')},'','dip');}}
    // oyuncuya ambargo: düşmanca ve ekonomik olarak büyükse
    const op=S.op[n.id]||0,k=n.id+'>'+S.player,on=S.emb&&S.emb[k];
    if(!on&&op<-60&&!sameBloc(n.id,S.player)&&(n._base||0)>(P._base||0)*0.4&&RND()<0.02*W.emb){setEmbargo(n.id,S.player,true);addLog('L_embMe',{n:n.id},'bad','dip');}
    else if(on&&op>-20&&RND()<0.15){setEmbargo(n.id,S.player,false);addLog('L_embLift',{n:n.id},'good','dip');}
    // barış teklifi: oyuncuyla savaşta ve kaybediyorsa
    if(atWar(n.id,S.player)&&!(S.peace||[]).some(o=>o.a===n.id)){const pr=powerRatio(S.player,n.id);
      if((pr>1.4||(n.ww||0)>12)&&RND()<0.12*(W===PERS.dove?1.6:1)){const pay=pr>2.5?Math.min(Math.max(0,n.treasury)*0.3,econ(n).revenue*2):0;(S.peace=S.peace||[]).push({a:n.id,pay,until:S.month+3});addLog(pay>0?'L_peaceOfferPay':'L_peaceOffer',{n:n.id,m:pay},'good','dip');}}
  }
  S.peace=(S.peace||[]).filter(o=>o.until>S.month&&nat(o.a).alive&&atWar(o.a,S.player));
}
function e4(n){return econ(n);}
function acceptPeaceOffer(a){const o=(S.peace||[]).find(x=>x.a===a);if(!o)return;const A=nat(a),P=nat(S.player);if(o.pay>0){A.treasury-=o.pay;P.treasury+=o.pay;}
  endWar(S.player,a,24);P.ww=Math.max(0,(P.ww||0)-8);S.peace=S.peace.filter(x=>x!==o);addLog('L_peaceOk',{n:a},'good','dip');}
