// ---- Devlet sekmesi kartları ----
function dashCard(){
  const P=P_(),e=econ(P),fm=e.food.stock/Math.max(1,e.food.cons);
  const cell=(ic,l,v,cls)=>`<div><small>${ic} ${l}</small><b class="${cls||''}">${v}</b></div>`;
  return `<div class="card"><h3>${t('dashTitle')}</h3><div class="dgrid">
   ${cell('🏦',t('ratingLbl'),rBadge(P))}${cell('🌾',t('foodStock'),t('foodMonths',{v:fmtDec(fm,1)}),fm<0.6?'neg':fm<1.2?'warn':'pos')}
   ${cell('⚡',t('enInd'),pct(Math.min(e.en.er,9)),e.en.cov<1?'neg':e.en.er<0.5?'warn':'pos')}${cell('💼',t('fdiL'),'+'+pct(P.fdi||0,1),'pos')}
   ${cell('🔬',t('rpPts'),fmtN(P.rp||0))}${cell('💥',t('ammoTitle').replace('💥 ',''),fmtDec(P.ammo||0,1),(P.ammo||0)<1?'neg':(P.ammo||0)<2.5?'warn':'')}
   ${cell('😩',t('wwLbl'),fmtN(P.ww||0),(P.ww||0)>20?'neg':(P.ww||0)>8?'warn':'')}${cell('🏗️',t('tabDev'),t('pjCount',{x:owned(S.player).reduce((a,i)=>a+(S.reg[i].pj?Object.keys(S.reg[i].pj).length:0),0)}))}
  </div></div>`;
}
function powCard(){
  const all=S.nat.filter(n=>n.alive).map(n=>({id:n.id,p:attackPower(n,n.army)})).sort((a,b)=>b.p-a.p);
  const rank=all.findIndex(x=>x.id===S.player)+1,mx=all[0].p||1;
  const rows=all.slice(0,8);if(rank>8)rows.push(all[rank-1]);
  return `<div class="card"><h3>${t('powTitle')} <span>${t('powRank',{x:rank})}</span></h3>
   ${rows.map(x=>`<div class="frow"><div class="fl"><span style="${x.id===S.player?'color:var(--accent);font-weight:700':''}">${flagHTML(x.id,14)} ${natName(x.id)}</span><b>${fmt(x.p)}</b></div><div class="fb"><div class="bar"><i style="width:${x.p/mx*100}%;background:${x.id===S.player?'var(--accent)':color(x.id)}"></i></div><small>${fmtN(owned(x.id).length)}</small></div></div>`).join('')}
  </div>`;
}
function warsCard(){
  const ws=warsOf(S.player),P=P_();const trs=Object.keys(S.truce||{}).filter(k=>S.truce[k]>S.month&&k.split('-').map(Number).includes(S.player));
  const sats=satellitesOf(S.player),tas=Object.keys(S.ta||{}).filter(k=>k.split('-').map(Number).includes(S.player)).map(k=>k.split('-').map(Number).find(x=>x!==S.player));
  const embs=Object.keys(S.emb||{}).map(k=>k.split('>').map(Number)).filter(([a,b])=>a===S.player||b===S.player);
  return `<div class="card"><h3>${t('warsTitle')} <span>${t('wwLbl')}: ${fmtN(P.ww||0)}</span></h3>
   ${(S.peace||[]).map(o=>`<div class="row"><div class="tx"><b class="pos">${t('peaceOfferT')}</b><small>${o.pay>0?t('peaceOfferPay',{n:o.a,m:o.pay}):t('peaceOfferTxt',{n:o.a})}</small></div><button class="btn small gold" data-pacc="${o.a}">${t('peaceAccept')}</button></div>`).join('')}
   ${ws.length?ws.map(id=>`<div class="row"><div class="tx"><b>${flagHTML(id,14)} ${natName(id)}</b><small>🪖 ${fmt(nat(id).army)} · ${pct(Math.min(1,powerRatio(S.player,id)/(1+powerRatio(S.player,id))))}</small></div><button class="btn small" data-peace="${id}" ${(S.dipCd['p'+id]||0)>S.month?'disabled':''}>${t('peaceBtn')}</button></div>`).join(''):`<div class="note" style="margin:0">${t('noWars')}</div>`}
   ${trs.length?`<div class="mlist" style="margin-top:6px">${trs.map(k=>{const o=k.split('-').map(Number).find(x=>x!==S.player);return `<span>🕊️ ${natName(o)} · ${S.truce[k]-S.month}</span>`;}).join('')}</div>`:''}
   ${sats.length?`<h3 style="margin-top:12px">${t('satTitle2')}</h3>${sats.map(id=>`<div class="kv"><span>${flagHTML(id,14)} ${natName(id)}</span><b class="${nat(id).satLoy<35?'neg':''}">${t('satLoy',{s:pct((nat(id).satLoy||0)/100)})}</b></div>`).join('')}`:''}
   ${colCardRows()}
   ${tas.length?`<h3 style="margin-top:12px">${t('taTitle2')} <span>${tas.length}</span></h3><div class="mlist">${tas.map(id=>`<span>${natName(id)}</span>`).join('')}</div>`:''}
   ${embs.length?`<h3 style="margin-top:12px">${t('embTitle2')}</h3><div class="mlist">${embs.map(([a,b])=>`<span style="color:${a===S.player?'var(--accent)':'var(--red)'}">${a===S.player?'→ '+natName(b):'← '+natName(a)}</span>`).join('')}</div>`:''}
  </div>`;
}
function bindWars(){document.querySelectorAll('[data-peace]').forEach(b=>b.onclick=()=>peaceAsk(+b.dataset.peace));
  document.querySelectorAll('[data-pacc]').forEach(b=>b.onclick=()=>{acceptPeaceOffer(+b.dataset.pacc);toast(logText(S.log[0]),'good');refresh();});}
// ---- Finans: borç kartı ----
function debtCard(){
  const P=P_(),e=econ(P),lim=bondLimit(P,e),rr=mktRate(P),def=(P.defU||-1)>S.month;
  const rep=Math.min(P.debt||0,Math.max(0,P.treasury));
  return `<div class="card"><h3>${t('debtTitle')} <span>${rBadge(P)}</span></h3>
   ${def?`<div class="note neg" style="margin:0 0 6px">${t('defaulted')}</div>`:''}
   <div class="kv"><span>${t('debtStock')}</span><b>${fmt(P.debt||0)}</b></div>
   <div class="kv"><span>${t('debtRate')}</span><b>${pct(P.drate||0,1)}</b></div>
   <div class="kv"><span>${t('debtServ')}</span><b class="neg">${fmt(e.costs.debt)}</b></div>
   <div class="kv"><span>${t('mktRateL')}</span><b>${pct(rr,1)}</b></div>
   <div class="kv"><span>${t('worldRate')}</span><b>${pct(S.wrate||0.035,1)}</b></div>
   <div class="kv"><span>${t('bondLim')}</span><b>${fmt(lim)}</b></div>
   ${lim>1&&!def?`<div class="sl"><div class="top"><b>${t('issue')}</b><span id="bIv">${fmt(Math.min(lim,e.revenue*2))}</span></div><input type="range" id="bIs" min="0" max="${lim}" step="${lim/100}" value="${Math.min(lim,e.revenue*2)}"></div>
   <button class="btn gold" id="bIss" style="width:100%">${t('issue')}</button>`:''}
   ${rep>1?`<div class="sl"><div class="top"><b>${t('repay')}</b><span id="bRv">${fmt(rep)}</span></div><input type="range" id="bRs" min="0" max="${rep}" step="${rep/100}" value="${rep}"></div>
   <button class="btn" id="bRep" style="width:100%">${t('repay')}</button>`:''}
   <div class="note">${t('ratingNote')}</div></div>
  <div class="card"><h3>${t('wbTitle')}</h3>
   ${P.wb?`<div class="note" style="margin:0">${t('wbActive',{m:P.wb.left,v:P.edu>=1&&P.wel>=0.9?t('condOk'):t('condBad')})}</div>`:wbOk(P)?`<button class="btn gold" id="bWB" style="width:100%">${t('wbBtn',{m:e.revenue*3})}</button>`:`<div class="note" style="margin:0">${t('wbNo')}</div>`}
   <div class="note">${t('wbNote')}</div></div>
  <div class="card"><h3>${t('imfTitle')}</h3>
   ${P.imf?`<div class="note" style="margin:0">${t('imfActive',{m:P.imf.left})}</div>`:imfOk(P)?`<button class="btn red" id="bIMF" style="width:100%">${t('imfBtn',{m:e.revenue*4})}</button>`:`<div class="note" style="margin:0">${t('imfNo')}</div>`}
   <div class="note">${t('imfNote')}</div></div>`;
}
function bindDebt(){
  const P=P_();
  if($('#bIs')){const sl=$('#bIs');sl.oninput=()=>$('#bIv').textContent=fmt(+sl.value);
    $('#bIss').onclick=()=>{const a=+sl.value;if(a<=0)return;const r=mktRate(P);act(t('issueTitle'),[[t('issueC1',{m:a}),true],[t('issueC2',{s:pct(r,1),m:a*r/12}),false],[t('issueC3'),false]],()=>{issueBonds(P,a);refresh();});};}
  if($('#bRs')){const sl=$('#bRs');sl.oninput=()=>$('#bRv').textContent=fmt(+sl.value);
    $('#bRep').onclick=()=>{const a=+sl.value;if(a<=0)return;act(t('repayTitle'),[[t('repayC1',{m:a}),false],[t('repayC2',{m:a*(P.drate||0)/12}),true],[t('repayC3'),true]],()=>{repayBonds(P,a);refresh();});};}
  if($('#bWB'))$('#bWB').onclick=()=>{const a=econ(P).revenue*3;act(t('wbAsk'),[[t('wbC1',{m:a}),true],[t('wbC2',{m:a/60+a*0.015/12}),false],[t('wbC3'),null]],()=>{takeWB(P);addLog('L_wbTake',{},'good','eco');refresh();});};
  if($('#bIMF'))$('#bIMF').onclick=()=>{const a=econ(P).revenue*4;act(t('imfAsk'),[[t('imfC1',{m:a}),true],[t('imfC2',{m:a/36+a*0.03/12}),false],[t('imfC3'),false],[t('imfC4'),false]],()=>{takeIMF(P);addLog('L_imfTake',{},'warn','eco');refresh();});};
}
