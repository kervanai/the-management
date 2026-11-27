// ---------- Bütçe ----------
const POL=[['tax','💸',0.1,0.6,0.01],['wel','👷',0,2,0.05],['edu','🎓',0,2,0.05],['pen','👴',0,2,0.05],['pay','🪖',0.3,2,0.05],['adm','🏛️',0.3,2,0.05]];
const COSTK={wel:'wel',edu:'edu',pen:'pen',pay:'army',adm:'admin'};
function renderBudget(){
  const P=P_(),e=econ(P);
  openSheet(t('tabBudget'),`
  <div class="card"><h3>${t('monthly')}</h3>
   <div class="kv"><span>${t('income')}</span><b class="pos" id="bRev">${fmt(e.revenue)}</b></div>
   <div class="kv"><span>${t('expense')}</span><b class="neg" id="bCost">${fmt(e.total)}</b></div>
   <div class="kv"><span>${t('net')}</span><b class="big ${e.net<0?'neg':'pos'}" id="bNet">${sgn(e.net)}</b></div>
  </div>
  <div class="card"><h3>${t('invTitle')}</h3><div class="note" style="margin:0 0 4px">${t(CX()?'invNoteC':'invNote')}</div>
   ${Object.keys(INV).map(k=>{const lv=P.inv[k],le=invEff(P,k),cur=e.inc[k],gain=cur/(1+INV_STEP*le)*INV_STEP,c=invCost(P,k);
     return `<div class="row"><span class="ic">${INV[k].i}</span><div class="tx"><b>${t('inv_'+k)}</b><small>${t('invNow',{m:cur})}${lv>le+0.01?` · <span class="warn">${t('invRampNow')}</span>`:''} · ${lv<INV_MAX?`<span class="pos">${t('invNext',{m:gain})}</span> · ${t('invPayback',{x:Math.ceil(c/Math.max(1,gain))})}`:''}</small>
      <div class="pips">${Array.from({length:INV_MAX},(_,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</div></div>
      <button class="btn small gold" data-inv="${k}" ${lv>=INV_MAX?'disabled':''}>${lv>=INV_MAX?t('invMax'):fmt(c)}</button></div>`;}).join('')}
  </div>
  <div class="card"><h3>${t('policies')}</h3>
   ${POL.map(([k,ic,mn,mx,st])=>`<div class="sl"><div class="top"><b>${ic} ${t('pol_'+k)}</b><span id="v_${k}">${pct(P[k])}</span></div>
     <input type="range" min="${mn}" max="${imfCap(P,k)??mx}" step="${st}" value="${P[k]}" data-k="${k}">
     <div class="sub">${imfCap(P,k)!==undefined?`<span class="warn">${t('imfCapNote',{s:pct(imfCap(P,k))})}</span> · `:''}${t('pold_'+k)}${COSTK[k]?` · <span id="c_${k}">${fmt(e.costs[COSTK[k]])}</span>${t('perMo')}`:''}</div></div>`).join('')}
  </div>`);
  document.querySelectorAll('[data-inv]').forEach(btn=>btn.onclick=()=>{const k=btn.dataset.inv,lv=P.inv[k],c=invCost(P,k),e0=econ(P),gain=e0.inc[k]/(1+INV_STEP*invEff(P,k))*INV_STEP;
    act(t('invTitleC',{i:INV[k].i,n:t('inv_'+k),x:lv+1}),[[t('invC1',{m:c}),false],[t('invC2',{m:gain}),true],...(CX()?[[t('invRampC'),null]]:[]),[t('invC3',{x:Math.ceil(c/Math.max(1,gain))+(CX()?3:0)}),null]],
      ()=>{invest(P,k);toast(t('invDone',{i:INV[k].i,n:t('inv_'+k),x:P.inv[k]}),'good');refresh();});});
  document.querySelectorAll('#sheetBody input[type=range][data-k]').forEach(inp=>{
    let start=null;
    const live=()=>{const k=inp.dataset.k;const e2=econ(P,{[k]:+inp.value});$('#v_'+k).textContent=pct(+inp.value);
      $('#bRev').textContent=fmt(e2.revenue);$('#bCost').textContent=fmt(e2.total);const bn=$('#bNet');bn.textContent=sgn(e2.net);bn.className='big '+(e2.net<0?'neg':'pos');
      for(const kk in COSTK){const c=$('#c_'+kk);if(c)c.textContent=fmt(e2.costs[COSTK[kk]]);}};
    inp.addEventListener('pointerdown',()=>{if(start===null)start=P[inp.dataset.k];});
    inp.oninput=()=>{if(start===null)start=P[inp.dataset.k];live();};
    inp.onchange=()=>{
      const k=inp.dataset.k,old=start??P[k],nv=+inp.value;start=null;if(old===nv)return;
      const b=econ(P),tb=apTargets(P,b);const a=econ(P,{[k]:nv});const ta=apTargets(Object.assign({},P,{[k]:nv}),a);
      const d=a.net-b.net;const lines=[];
      if(Math.abs(d)>1)lines.push([t('budgetDelta',{a:sgn(d),b:sgn(a.net)}),d>0]);
      lines.push(...apLines(tb,ta));
      if(k==='tax'&&nv>0.3)lines.push([t('taxSlow'),false]);
      if(k==='adm')lines.push([t(nv>old?'admUp':'admDown'),nv>old]);
      if(k==='edu'&&nv>old)lines.push([t('eduUp'),true]);
      if(!lines.length)lines.push([t('smallEffect'),null]);
      P[k]=nv;
      act(`${t('pol_'+k)}: ${pct(old)} > ${pct(nv)}`,lines,()=>refresh(),()=>{P[k]=old;});
    };
  });
}
