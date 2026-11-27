// ---- Ordu: mühimmat ----
function ammoCard(){const P=P_(),am=P.ammo||0,cp=ammoCap(P),ind=indLevel(P),war=warsOf(S.player).length>0;
  return `<div class="card"><h3>${t('ammoTitle')} <span class="${am<1?'neg':am<2.5?'warn':''}">${fmtDec(am,1)} / ${fmtDec(cp,0)}</span></h3>
   ${prog(am/cp,am<1?'var(--red)':am<2.5?'var(--warn)':'var(--green)')}
   <div class="kv" style="margin-top:6px"><span>${t('ammoProd')}</span><b>+${fmtDec(0.3+natProjEff(S.player,'ammo'),1)}</b></div>
   ${am<1?`<div class="note neg">${t('ammoLowW',{v:fmtDec(ammoMul(P),2)})}</div>`:''}
   <button class="btn" id="aAmmo" style="width:100%;margin-top:6px" ${am>=cp?'disabled':''}>${t('ammoBuy',{m:ammoCost(P)})}</button>
   <div class="kv" style="margin-top:8px"><span>${t('indLine')}</span><b>${fmtDec(ind,1)} / 5</b></div>
   ${war&&ind<3?`<div class="note warn">${t('warSur',{x:ind<1?25:10})}</div>`:''}
   <div class="note">${t('ammoNote')} ${t('indNote')}</div></div>`;}
function bindAmmo(){const P=P_();if($('#aAmmo'))$('#aAmmo').onclick=()=>{const c=ammoCost(P);act(t('ammoTitleC'),[[t('ammoC1',{m:c}),false],[t('ammoC2',{x:fmtDec(ammoCap(P),0)}),true]],()=>{buyAmmo(P);refresh();});};}
// ---- Halk: seçim vaatleri ----
function promCard(){const left=S.nextElection-S.month,pr=S.prom;
  if(left>12&&!pr)return `<div class="card"><h3>${t('promTitle')}</h3><div class="note" style="margin:0">${t('promWhen')}</div></div>`;
  const open=left<=12&&(!pr||pr.due<0);
  return `<div class="card"><h3>${t('promTitle')} ${pr&&pr.due>0?`<span>${t('promTrack',{x:pr.due-S.month})}</span>`:''}</h3>
   ${Object.keys(PROMS).map(k=>{const made=pr&&pr.list.includes(k);if(!open&&!made)return '';
     return `<div class="row"><span class="ic">${PROMS[k].i}</span><div class="tx"><b>${t('pr_'+k)}</b><small>${Object.entries(PROMS[k].g).map(([g,v])=>`${GI[g]}+${v}`).join(' ')}${made&&pr.due>0?' · '+(promOk(k)?t('promOkS'):t('promBadS')):''}</small></div>
      ${made?`<span class="chip p">${t('promMade')}</span>`:`<button class="btn small" data-prom="${k}" ${pr&&pr.list.length>=2?'disabled':''}>${t('promGive')}</button>`}</div>`;}).join('')}
   <div class="note">${t('promNote')}</div></div>`;}
function bindProm(){document.querySelectorAll('[data-prom]').forEach(b=>b.onclick=()=>{makePromise(b.dataset.prom);refresh();});}
// ---- Piyasa: emtialar ----
function commodityCard(){return `<div class="card"><h3>${t('commTitle')}</h3>
  <div class="kv"><span>🌾 ${t('foodPx')}</span><b>${pct(S.px.food)}</b></div>${spark(S.pxHist.food||[1,1],'#7fc96b')}
  <div class="kv"><span>🛢️ ${t('oilPx')}</span><b>${pct(S.px.oil)}</b></div>${spark(S.pxHist.oil||[1,1],'#e0a050')}</div>`;}
