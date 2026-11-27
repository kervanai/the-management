// ===================== v4.2 ARAYÜZ: ASKERÎ ÜSLER (Ordu > Üsler) =====================
function basesCards(){
  const P=P_(),regs=owned(S.player),coast=regs.some(i=>REG[i].coast);
  const nbs=nbNations(S.player).filter(id=>!sameBloc(id,S.player)).sort((a,b)=>navScore(b)+airScore(b)-navScore(a)-airScore(a)).slice(0,3);
  const mx=(k)=>regs.reduce((a,i)=>a+facMax(i,k),0);
  const am=airMul(P,'att'),dm=airMul(P,'def');
  return `
  <div class="card"><h3>${t('bsPower')}</h3>
   <div class="dgrid">
    <div><small>🛳️ ${t('navScore')}</small><b>${fmtDec(navScore(S.player),0)}</b></div>
    <div><small>🛩️ ${t('airScore')}</small><b>${fmtDec(airScore(S.player),0)}</b></div>
    <div><small>⚔️ ${t('airAtt')}</small><b class="pos">+${pct(am)}</b></div>
    <div><small>🛡️ ${t('airDef')}</small><b class="pos">+${pct(dm)}</b></div>
   </div>
   ${nbs.length?`<div class="note" style="margin-top:8px">${t('bsRivals')}</div>${nbs.map(id=>`<div class="kv"><span>${flagHTML(id,14)} ${natName(id)}</span><b>🛳️ ${fmtDec(navScore(id),0)} · 🛩️ ${fmtDec(airScore(id),0)}</b></div>`).join('')}`:''}
   <div class="note">${t('bsNote')}</div></div>
  <div class="card" data-k="lnd"><h3>${t('bsLand')} <span>${natFacs(S.player,'lnd').length}/${mx('lnd')} ${catLine('lnd')}</span></h3>
   ${facRows('lnd')||`<div class="note" style="margin:0 0 6px">${t('noBase')}</div>`}
   ${newFacRow('lnd')}
   <div class="note">${t('bsLandNote')}</div></div>
  <div class="card" data-k="nav"><h3>${t('bsNav')} <span>${natFacs(S.player,'nav').length}/${mx('nav')} ${coast?catLine('nav'):''}</span></h3>
   ${coast?`${facRows('nav')||`<div class="note" style="margin:0 0 6px">${t('noBase')}</div>`}${newFacRow('nav')}
   <div class="row"><span class="ic">🚤</span><div class="tx"><b>${t('cg')}</b><small>${t('cgNote')}</small></div>
    ${P.cg?`<span class="pos" style="font-weight:700">${t('cgHave')}</span>`:`<button class="btn small" id="aCG">${t('cgBuy',{m:cgCost(P)})}</button>`}</div>
   <div class="note">${t('bsNavNote')}</div>`:`<div class="note" style="margin:0">${t('lgLandlocked')}</div>`}</div>
  <div class="card" data-k="afb"><h3>${t('bsAir')} <span>${natFacs(S.player,'afb').length}/${mx('afb')} ${catLine('afb')}</span></h3>
   ${facRows('afb')||`<div class="note" style="margin:0 0 6px">${t('noBase')}</div>`}
   ${newFacRow('afb')}
   <div class="note">${t('bsAirNote')}</div></div>`;
}
function bindBases(){bindFacButtons();if($('#aCG'))$('#aCG').onclick=()=>cgAsk();}
