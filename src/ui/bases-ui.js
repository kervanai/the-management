function basesCards(){
  const P=P_(),regs=owned(S.player),coast=regs.some(i=>REG[i].coast);
  const nbs=nbNations(S.player).filter(id=>!sameBloc(id,S.player)).sort((a,b)=>navScore(b)+airScore(b)-navScore(a)-airScore(a)).slice(0,3);
  const mx=(k)=>regs.reduce((a,i)=>a+facMax(i,k),0);
  const am=airMul(P,'att'),dm=airMul(P,'def'),tk=vehCount(S.player,'tank'),tr=tankRatio(P);
  return `
  <div class="card"><h3>${t('bsPower')}</h3>
   <div class="dgrid">
    <div><small>🛡️ ${t('vehN_tank')}</small><b>${fmtN(tk)}</b></div>
    <div><small>🚢 ${t('vehN_war')}</small><b>${fmtN(vehOp(S.player,'war'))}<span class="mute">/${fmtN(vehCount(S.player,'war'))}</span></b></div>
    <div><small>🛩️ ${t('vehN_jet')}</small><b>${fmtN(vehOp(S.player,'jet'))}<span class="mute">/${fmtN(vehCount(S.player,'jet'))}</span></b></div>
    <div><small>⚔️ ${t('tankAtt')}</small><b class="pos">+${pct(tankMul(P,'att'))}</b></div>
    <div><small>⚔️ ${t('airAtt')}</small><b class="pos">+${pct(am)}</b></div>
    <div><small>🛡️ ${t('airDef')}</small><b class="pos">+${pct(dm)}</b></div>
   </div>
   <div class="kv" style="margin-top:6px"><span>${t('tankRatioL')}</span><b>${pct(tr)} · ${t('tankFull',{x:''+fmtN(tanksFor(P,1))})}</b></div>
   ${nbs.length?`<div class="note" style="margin-top:8px">${t('bsRivals')}</div>${nbs.map(id=>`<div class="kv"><span>${flagHTML(id,14)} ${natName(id)}</span><b>🛡️ ${fmtN(vehCount(id,'tank'))} · 🚢 ${fmtN(vehCount(id,'war'))} · 🛩️ ${fmtN(vehCount(id,'jet'))}</b></div>`).join('')}`:''}
   <div class="note">${t('bsNote2')}</div></div>
  ${crewCard()}
  <div class="card" data-k="lnd"><h3>${t('bsLand')} <span>${natFacs(S.player,'lnd').length}/${mx('lnd')} ${catLine('lnd')}</span></h3>
   ${facRows('lnd')||`<div class="note" style="margin:0 0 6px">${t('noBase')}</div>`}
   ${newFacRow('lnd')}
   <div class="note">${t('bsLandNote2')}</div></div>
  <div class="card" data-k="nav"><h3>${t('bsNav')} <span>${natFacs(S.player,'nav').length}/${mx('nav')} ${coast?catLine('nav'):''}</span></h3>
   ${coast?`${facRows('nav')||`<div class="note" style="margin:0 0 6px">${t('noBase')}</div>`}${newFacRow('nav')}
   <div class="row"><span class="ic">🚤</span><div class="tx"><b>${t('cg')}</b><small>${t('cgNote')}</small></div>
    ${P.cg?`<span class="pos" style="font-weight:700">${t('cgHave')}</span>`:`<button class="btn small" id="aCG">${t('cgBuy',{m:cgCost(P)})}</button>`}</div>
   <div class="note">${t('bsNavNote2')}</div>`:`<div class="note" style="margin:0">${t('lgLandlocked')}</div>`}</div>
  <div class="card" data-k="afb"><h3>${t('bsAir')} <span>${natFacs(S.player,'afb').length}/${mx('afb')} ${catLine('afb')}</span></h3>
   ${facRows('afb')||`<div class="note" style="margin:0 0 6px">${t('noBase')}</div>`}
   ${newFacRow('afb')}
   <div class="note">${t('bsAirNote2')}</div></div>`;
}
// murettebat: gemi ve ucaklara atanan askerler
function crewCard(){const P=P_();const rows=['war','jet'].filter(k=>vehCount(S.player,k)>0);if(!rows.length)return '';
  const av=availableTroops();
  return `<div class="card"><h3>${t('crewTitle')} <span>🪖 ${t('ready')}: ${fmtN(av)}</span></h3>
   ${rows.map(k=>{const need=crewNeed(P,k),cur=crewOf(P,k),max=Math.min(need,cur+av);
     return `<div class="frm"><div class="tx"><b>${VEH[k].i} ${t('crew_'+k)}</b><small>${t('crewLine',{x:''+fmtN(cur),y:''+fmtN(need),z:''+fmtN(vehOp(S.player,k)),w:''+fmtN(vehCount(S.player,k)),v:''+fmtN(VEH[k].crew)})}</small></div>
      ${prog(need>0?cur/need:0,cur>=need?'var(--green)':'var(--warn)')}
      <div class="numrow"><input id="cr_${k}" type="number" inputmode="numeric" min="0" max="${max}" value="${cur}"><button class="btn small gold" data-crew="${k}">${t('crewSet')}</button></div>
      <div class="quick" data-cq="${k}"><button data-v="0">0</button><button data-v="${Math.round(max/2)}">%50</button><button data-v="${max}">${t('max')}</button></div></div>`;}).join('')}
   <div class="note">${t('crewNote')}</div></div>`;}
function bindBases(){bindFacButtons();if($('#aCG'))$('#aCG').onclick=()=>cgAsk();const P=P_();
  document.querySelectorAll('[data-cq] button').forEach(b=>b.onclick=()=>{$('#cr_'+b.parentNode.dataset.cq).value=b.dataset.v;});
  document.querySelectorAll('[data-crew]').forEach(b=>b.onclick=()=>{const k=b.dataset.crew,v=readNum('cr_'+k,1e12),cur=crewOf(P,k);if(v===cur)return;
    act(t('crewAsk',{v:t('crew_'+k)}),[[t('crewAskC1',{x:''+fmtN(cur),y:''+fmtN(v)}),null],[t(v>cur?'crewAskUp':'crewAskDn'),v>cur]],()=>{crewSet(P,k,v);toast(t('crewDone',{v:t('crew_'+k),x:''+fmtN(crewOf(P,k))}),'good');refresh();});});}
