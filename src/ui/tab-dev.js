// ---- Kalkınma sekmesi ----
function renderDevRes(){
  const P=P_(),e=econ(P),f=e.food,fm=f.stock/Math.max(1,f.cons),cap=P.cap;
  const sf=seasonF(cap,S.month),sea=sf>1.15?t('seasonHi'):sf<0.85?t('seasonLo'):t('seasonMid');
  const fst=P.famine?`<span class="neg">${t('foodBad')}</span>`:fm<1.2?`<span class="warn">${t('foodWarn')}</span>`:`<span class="pos">${t('foodOk')}</span>`;
  // önerilen projeler
  const sug=[];const regs=owned(S.player).sort((a,b)=>S.reg[b].pop-S.reg[a].pop).slice(0,30);
  for(const i of regs)for(const k in PROJ){if(projCanBuild(P,i,k))continue;const pb=pjPayback(P,i,k,e);if(pb>0)sug.push({i,k,pb,c:projCost(P,i,k,e)});}
  sug.sort((a,b)=>a.pb-b.pb);
  const act0=[],done={};for(const i of owned(S.player)){const s=S.reg[i];if(!s.pj)continue;for(const k in s.pj){if(s.pj[k].m>S.month)act0.push({i,k,q:s.pj[k]});else done[PROJ[k].cat]=(done[PROJ[k].cat]||0)+1;}}
  return [`
  <div class="card"><h3>${t('foodTitle')} ${fst}</h3>
   <div class="kv"><span>${t('foodProd')}</span><b>${fmtT(f.prod)}</b></div>
   <div class="kv"><span>${t('foodCons')}</span><b>${fmtT(f.cons)}</b></div>
   <div class="kv"><span>${t('selfSuf')}</span><b class="${f.prodA<f.cons?'warn':'pos'}">${pct(f.prodA/Math.max(1,f.cons))}</b></div>
   <div class="kv"><span>${t('foodStock')}</span><b class="${fm<0.6?'neg':fm<1.2?'warn':''}">${fmtT(f.stock)} · ${t('foodMonths',{v:fmtDec(fm,1)})}</b></div>
   ${prog(fm/8,fm<0.6?'var(--red)':fm<1.2?'var(--warn)':'var(--green)')}
   <div class="kv" style="margin-top:6px"><span>${f.ex>0?t('foodEx'):t('foodIm')}</span><b class="${f.ex>0?'pos':'neg'}">${f.ex>0?'+'+fmt(e.inc.food):f.im>0?'-'+fmt(e.costs.food):'0'}${t('perMo')}</b></div>
   <div class="kv"><span>${t('foodSeason')}</span><b>${sea} ×${fmtDec(sf,2)}</b></div>
   <div class="kv"><span>${t('foodPx')}</span><b>${pct(S.px.food)}</b></div>
   <div class="sl"><div class="top"><b>${t('foodTarget')}</b><span id="fresV">${t('foodMonths',{v:fmtDec(P.fres||4,1)})}</span></div><input type="range" id="fres" min="2" max="8" step="0.5" value="${P.fres||4}"><div class="sub">${t('foodTargetD')}</div></div>
  </div>
  <div class="card"><h3>${t('enTitle')} ${e.en.cov<1?`<span class="neg">${t('enShortS')}</span>`:''}</h3>
   <div class="kv"><span>${t('enInd')}</span><b class="${e.en.er<0.5?'warn':'pos'}">${pct(Math.min(e.en.er,9))}</b></div>
   ${prog(Math.min(1,e.en.er),e.en.er<0.5?'var(--warn)':'var(--green)')}
   <div class="kv" style="margin-top:6px"><span>${e.inc.energy>0?t('enExp'):t('enImp')}</span><b class="${e.inc.energy>0?'pos':'neg'}">${e.inc.energy>0?'+'+fmt(e.inc.energy):'-'+fmt(e.costs.energy)}${t('perMo')}</b></div>
   <div class="kv"><span>${t('oilPx')}</span><b class="${S.px.oil>1.3?'neg':''}">${pct(S.px.oil)}</b></div>
   ${spark(S.pxHist.oil||[1,1],'#e0a050')}
   <div class="note">${t('enNote')}</div></div>
  ${pwrCard()}
`,`  <div class="card"><h3>${t('sugTitle')}</h3><div class="note" style="margin:0 0 4px">${t('sugNote')}</div>
   ${sug.slice(0,6).map(x=>`<div class="row"><span class="ic">${PROJ[x.k].i}</span><div class="tx"><b>${t('pj_'+x.k)}</b><small>${regName(x.i)} · ${projEffText(x.k)}</small><small>${t('pjMonths',{x:PROJ[x.k].m})} · ${t('pjPay',{x:x.pb})}</small></div><button class="btn small gold" data-pjb="${x.i}:${x.k}">${fmt(x.c)}</button></div>`).join('')||`<div class="note">${t('pjNone')}</div>`}
  </div>
  <div class="card"><h3>${t('pjActive')} <span>${act0.length}</span></h3>
   ${act0.length?act0.map(x=>`<div class="row"><span class="ic">${PROJ[x.k].i}</span><div class="tx"><b>${t('pj_'+x.k)}</b><small>${regName(x.i)} · ${t('pjBuilding',{x:x.q.m-S.month})}</small>${prog(1-(x.q.m-S.month)/PROJ[x.k].m)}</div></div>`).join(''):`<div class="note" style="margin:0">${t('pjNoneYet')}</div>`}
   ${Object.keys(done).length?`<h3 style="margin-top:12px">${t('pjDoneList')}</h3><div class="mlist">${Object.entries(done).map(([c,v])=>`<span>${PCAT_I[c]} ${t('pc_'+c)} ×${v}</span>`).join('')}</div>`:''}
  </div>
  <div class="card"><h3>${t('rpTitle')}</h3>
   <div class="kv"><span>${t('rpPts')}</span><b>${fmtN(P.rp||0)}</b></div>
   <div class="kv"><span>${t('rpBonus')}</span><b class="pos">+${pct(techBonus(P)/Math.max(0.1,tech(P)-techBonus(P)),1)}</b></div>
   <div class="note">${t('rpNote')}</div></div>`];
}
function bindDevRes(){const P=P_();bindPwr();
  const fr=$('#fres');if(fr){fr.oninput=()=>{$('#fresV').textContent=t('foodMonths',{v:fmtDec(+fr.value,1)});};fr.onchange=()=>{P.fres=+fr.value;refresh();};}
  bindPj(renderDev);
}

// ---- v4.2: Kalkınma sekmesi bölümleri: Lojistik | Kaynaklar | Projeler ----
let devSeg='logi';
function renderDev(){
  const cx=CX(),segs=cx?['logi','res','proj']:['logi'];if(!segs.includes(devSeg))devSeg=segs[0];
  let body='';
  if(devSeg==='logi')body=logiCards();
  else{const [res,proj]=renderDevRes();body=devSeg==='res'?res:proj;}
  openSheet(t('tabDev'),(segs.length>1?`<div class="seg segTop" id="devSeg">${segs.map(k=>`<button data-s="${k}" class="${k===devSeg?'on':''}">${t('dseg_'+k)}</button>`).join('')}</div>`:'')+body);
  document.querySelectorAll('#devSeg button').forEach(b=>b.onclick=()=>{devSeg=b.dataset.s;renderDev();$('#sheetBody').scrollTop=0;});
  if(devSeg==='logi')bindLogi();else bindDevRes();
}
