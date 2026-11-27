// ---- bilanço defteri ----
let ledSel=null;
function ledgerCard(){
  const L=S.led||[];
  if(!L.length)return `<div class="card"><h3>${t('ledTitle')}</h3><div class="note" style="margin:0">${t('ledNone')}</div></div>`;
  const idx=ledSel===null||ledSel>=L.length?L.length-1:ledSel,x=L[idx];
  const tabs=L.map((q,k)=>({q,k})).slice(-12).reverse();
  const r=(lab,v,cls)=>`<div class="kv"><span>${lab}</span><b class="${cls||(v>=0?'pos':'neg')}">${v>=0?'+':''}${fmt(v)}</b></div>`;
  let ti=0,tc=0;for(const k in x.inc)ti+=x.inc[k];for(const k in x.cost)tc+=x.cost[k];
  const one=Object.entries(x.one).filter(([k,v])=>Math.abs(v)>0.5).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
  return `<div class="card"><h3>${t('ledTitle')} <span>${dateStr(x.m)}</span></h3>
   <div class="tabs" id="ledT">${tabs.map(({q,k})=>{const d=q.t1-q.t0;return `<button data-l="${k}" class="${k===idx?'on':''}">${dateStr(q.m)} <span class="${k===idx?'':d>=0?'pos':'neg'}">${d>=0?'▲':'▼'}</span></button>`;}).join('')}</div>
   <div class="kv"><span>${t('ledStart')}</span><b>${fmt(x.t0)}</b></div>
   <div class="rsec"><h4>${t('ledInc')} <span class="pos">+${fmt(ti)}</span></h4>${INC_K.filter(k=>(x.inc[k]||0)>0.5).map(k=>r(t('inc_'+k),x.inc[k])).join('')}</div>
   <div class="rsec"><h4>${t('ledCost')} <span class="neg">-${fmt(tc)}</span></h4>${COST_K.filter(k=>(x.cost[k]||0)>0.5).sort((a,b)=>x.cost[b]-x.cost[a]).map(k=>r(t('cost_'+k),-x.cost[k])).join('')}</div>
   ${one.length?`<div class="rsec"><h4>${t('ledOne')}</h4>${one.map(([k,v])=>r(t('one_'+k),v)).join('')}</div>`:''}
   ${Math.abs(x.oth)>0.5?r(t('ledOth'),x.oth):''}
   <div class="kv" style="border-top:1px solid var(--line);margin-top:6px;padding-top:8px"><span>${t('ledEnd')}</span><b>${fmt(x.t1)} <span class="${x.t1-x.t0>=0?'pos':'neg'}">(${sgn(x.t1-x.t0)})</span></b></div>
  </div>`;
}
function bindLedger(){document.querySelectorAll('#ledT button').forEach(b=>b.onclick=()=>{ledSel=+b.dataset.l;renderFinance();});}
// ---- sömürge satırı (Devlet sekmesi) ----
function colCardRows(){const cs=coloniesOf(S.player);if(!cs.length&&!(S.colRep>0))return '';
  return `<h3 style="margin-top:12px">${t('colTitle')} <span>${t('colRepL')}: ${fmtDec(colPenalty(),1)}</span></h3>
   ${cs.map(id=>{const n=nat(id);return `<div class="row"><div class="tx"><b>${flagHTML(id,14)} ${natName(id)}</b><small>+${fmt((S.colT||{})[id]||0)}${t('perMo')} · ${t('colRes',{s:pct(Math.min(1,(n.colRes||0)/100))})}</small></div><button class="btn small" data-colrel="${id}">${t('colRelease')}</button></div>`;}).join('')}`;}
function bindCol(){document.querySelectorAll('[data-colrel]').forEach(b=>b.onclick=()=>{const id=+b.dataset.colrel;
  act(t('colRelT',{n:id}),[[t('colRelC1'),false],[t('colRelC2'),true]],()=>{releaseColony(id);addLog('L_colFree',{n:id},'good','dip');refresh();});});}
function tutSkipStep(st){return !CX()&&((st.tab==='dev'&&st.seg!=='logi')||['fin_debt','a_ammo','s_dash','b_cbr','a_dep'].includes(st.k));}
