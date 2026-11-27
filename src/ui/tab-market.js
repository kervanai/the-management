// ---------- Piyasa (madde 6) ----------
function spark(arr,col){if(arr.length<2)return '';const mn=Math.min(...arr),mx=Math.max(...arr),w=300,h=46;
  const pts=arr.map((v,i)=>`${(i/(arr.length-1)*w).toFixed(1)},${(h-3-(v-mn)/((mx-mn)||1)*(h-6)).toFixed(1)}`).join(' ');
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polyline points="${pts}" fill="none" style="stroke:${col}" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;}
function fmtAmt(v){if(v<=0.0005)return '0';return v<0.1?fmtDec(v,3):v<1?fmtDec(v,2):v<10?fmtDec(v,1):fmtN(v);}
function resIcon(k,sz){ // her yerde aynı külçe görseli
  return RES_IMG[k]?`<img src="${RES_IMG[k]}" alt="" style="width:${sz}px;height:${sz}px;object-fit:contain;vertical-align:middle">`:`<span style="font-size:${Math.round(sz*0.8)}px;line-height:1;vertical-align:middle">💎</span>`;}

// v4.4: 12 aylık fiyat grafiği (ay adları, fiyat ekseni, en yüksek/en düşük, 12 aylık değişim)
let pxRange=12;
function pxChart(k,pr){const h=S.pxHist[k]||[1];const n=pxRange===12?Math.min(h.length,13):h.length;const a=h.slice(-n),last=a[a.length-1]||1;
  const v=a.map(x=>x/last*pr);const mn=Math.min(...v),mx=Math.max(...v),rg=(mx-mn)||mx*0.05||1;
  const W=320,H=150,L=4,R=W-46,T=10,B=H-22;const X=i=>L+(a.length<2?0:i/(a.length-1))*(R-L),Y=x=>B-(x-(mn-rg*0.08))/(rg*1.16)*(B-T);
  const pts=v.map((x,i)=>X(i).toFixed(1)+','+Y(x).toFixed(1)).join(' ');
  const m0=S.month-(a.length-1);const lab=i=>{const m=m0+i;return t('months')[((m%12)+12)%12]+' '+String(2026+Math.floor(m/12)).slice(2);};
  const xi=a.length>2?[0,Math.round((a.length-1)/2),a.length-1]:[0,a.length-1];
  const grid=[mx,(mx+mn)/2,mn].map(y=>`<line class="gl" x1="${L}" x2="${R}" y1="${Y(y).toFixed(1)}" y2="${Y(y).toFixed(1)}"/><text class="ax" x="${R+5}" y="${(Y(y)+3.5).toFixed(1)}">${fmt(y)}</text>`).join('');
  const xl=xi.map(i=>`<text class="ax" x="${X(i).toFixed(1)}" y="${H-6}" text-anchor="${i===0?'start':i===a.length-1?'end':'middle'}">${lab(i)}</text>`).join('');
  const area=`${L},${B} ${pts} ${R},${B}`;
  const chg=v.length>1?v[v.length-1]/v[0]-1:0;
  return `<div class="pxc"><div class="pxseg"><button data-pr="12" class="${pxRange===12?'on':''}">${t('last12')}</button><button data-pr="0" class="${pxRange!==12?'on':''}">${t('allTime')}</button></div>
   <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${t('priceChart')}">${grid}<polygon class="ar" points="${area}"/><polyline class="ln" points="${pts}"/><circle class="dt" cx="${X(a.length-1).toFixed(1)}" cy="${Y(v[v.length-1]).toFixed(1)}" r="4"/>${xl}</svg>
   <div class="pxstat"><div><small>${t('pxHi')}</small><b>${fmt(mx)}</b></div><div><small>${t('pxLo')}</small><b>${fmt(mn)}</b></div><div><small>${pxRange===12?t('pxChg12'):t('allTime')}</small><b class="${chg>=0?'pos':'neg'}">${chg>=0?'+':'−'}${pct(Math.abs(chg),1)}</b></div></div></div>`;}
function renderMarket(){
  const P=P_(),e=econ(P),k=mktRes,R=RES[k],pr=resPrice(P,k),h=S.pxHist[k];
  const ch=h.length>1?h[h.length-1]/h[h.length-2]-1:0;
  let tot=0;for(const q of RK)tot+=P.res[q]*resPrice(P,q);
  openSheet(t('market'),`
  <div class="tabs" id="rTabs">${RK.map(q=>`<button data-r="${q}" class="${q===k?'on':''}">${resIcon(q,20)} ${t('res_'+q)}</button>`).join('')}</div>
  <div class="card"><h3><span style="display:flex;align-items:center;gap:6px">${resIcon(k,28)} ${t('res_'+k)}</span> <span class="${ch>=0?'pos':'neg'}">${ch>=0?'▲':'▼'} ${pct(Math.abs(ch),1)} ${t('thisMonth')}</span></h3>
   <div class="kv"><span>${t('unitPrice',{u:t(R.u)})}</span><b>${fmt(pr)}</b></div>
   <div class="kv"><span>${t('holdings')}</span><b>${fmtAmt(P.res[k])} ${t(R.u)}</b></div>
   <div class="kv"><span>${t('value')}</span><b class="pos">${fmt(P.res[k]*pr)}</b></div>
   <div class="kv"><span>${t('production')}</span><b>${fmtAmt(e.prod[k])} ${t(R.u)}</b></div>
   ${pxChart(k,pr)}
   <div class="btns"><button class="btn" data-sg="0.25">${t('sell25')}</button><button class="btn" data-sg="1">${t('sellAll')}</button><button class="btn gold" id="bBuy">${t('buy')}</button></div>
  </div>
  <div class="card"><h3>${t('holdings')} <span>${fmt(tot)}</span></h3>
   <div class="res4">${RK.map(q=>`<div>${resIcon(q,26)}<b>${fmtAmt(P.res[q])}</b>${fmt(P.res[q]*resPrice(P,q))}</div>`).join('')}</div>
  </div>
  <div class="card"><h3>${t('currency')}</h3>
   <div class="kv"><span>${t('curValue')}</span><b>${pct(1/P.price)}</b></div>
   <div class="kv"><span>${t('inflation')}</span><b class="${P.infl>0.1?'neg':''}">${pct(P.infl,1)}</b></div>
   <button class="btn red" id="bPrint" style="width:100%;margin-top:8px">${t('print',{m:e.revenue*3})}</button>
  </div>
  ${CX()?commodityCard():''}
  <div class="card"><h3>${t('treasuryHist')}</h3>${spark(P.hist.length>1?P.hist:[P.treasury,P.treasury],'var(--blue)')}</div>`);
  document.querySelectorAll('#rTabs button').forEach(b=>b.onclick=()=>{mktRes=b.dataset.r;renderMarket();});
  document.querySelectorAll('[data-pr]').forEach(b=>b.onclick=()=>{pxRange=+b.dataset.pr||0;renderMarket();});
  $('#bPrint').onclick=()=>act(t('printTitle'),[[t('printC1',{m:e.revenue*3}),true],[t('printC2'),false],[t('printC3'),false],[t('printC4'),false]],()=>{printMoney(P);toast(t('printDone'),'bad');refresh();});
  const nm=t('res_'+k),u=t(R.u);
  document.querySelectorAll('[data-sg]').forEach(b=>b.onclick=()=>{const amt=P.res[k]*+b.dataset.sg;if(amt<=0)return;
    act(t('sellTitle',{n:nm}),[[t('sellC1',{x:fmtAmt(amt),u,m:amt*pr*0.98}),true],[t('sellC2'),false],[t('sellC3'),null]],()=>{sellRes(P,k,amt);toast(t('sold',{n:nm}),'good');refresh();});});
  $('#bBuy').onclick=()=>{const money=Math.max(0,P.treasury)*0.1;const amt=Math.floor(money/(pr*1.02)*10)/10;if(amt<=0){toast(t('noMoney'),'bad');return;}
    act(t('buyTitle',{n:nm}),[[t('buyC1',{m:amt*pr*1.02,x:fmtAmt(amt),u}),null],[t('buyC2'),true],[t('buyC3'),false]],()=>{buyRes(P,k,amt);toast(t('bought',{n:nm}),'good');refresh();});};
}
