// ---------- Gelir-Gider ----------
const INC_K=['tax','agri','tour','exp','xl','xs','xa','port','food','energy','arms','trib','col'],COST_K=['wel','pen','edu','army','admin','eq','bases','pwr','port','cg','interest','food','energy','proj','debt','loan','fleet','integ','trib','col'];
const INC_COL={tax:'#6aa4e8',agri:'#7fc96b',tour:'#d8b98a',exp:'#8f9bb0',xl:'#c9a67a',xs:'#6f9fd8',xa:'#b9c4d6',port:'#3d8fd6',food:'#a8d86a',energy:'#e0a050',arms:'#b48cf0',trib:'#f2b630',col:'#c0703a'};
function netChart(arr){
  if(arr.length<2)return '';const w=300,h=60,mx=Math.max(...arr.map(Math.abs),1),bw=w/arr.length;
  return `<svg class="spark" style="height:60px" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><line x1="0" y1="${h/2}" x2="${w}" y2="${h/2}" stroke="#ffffff22"/>${arr.map((v,i)=>{const bh=Math.abs(v)/mx*(h/2-2);return `<rect x="${i*bw+1}" y="${v>=0?h/2-bh:h/2}" width="${Math.max(1,bw-2)}" height="${bh}" fill="${v>=0?'#5cbf86':'#e0605a'}"/>`;}).join('')}</svg>`;
}
function renderFinance(){
  const P=P_(),e=econ(P);
  const tot=e.revenue,tc=e.total;
  const all=[...INC_K.map(k=>e.inc[k]),...COST_K.map(k=>e.costs[k])];const mx=Math.max(...all,1);
  const row=(lab,v,base,col)=>`<div class="frow"><div class="fl"><span>${lab}</span><b>${fmt(v)}</b></div><div class="fb"><div class="bar"><i style="width:${v/mx*100}%;background:${col}"></i></div><small>${pct(v/Math.max(1,base))}</small></div></div>`;
  const big=COST_K.reduce((a,k)=>e.costs[k]>e.costs[a]?k:a,'wel');
  let mineV=0;for(const k of RK)mineV+=e.prod[k]*resPrice(P,k);
  openSheet(t('tabFinance'),`
  <div class="card"><h3>${t('fin_net')}</h3><div class="big ${e.net<0?'neg':'pos'}">${sgn(e.net)}</div>
   <div class="kv"><span>${t('income')}</span><b class="pos">${fmt(tot)}</b></div><div class="kv"><span>${t('expense')}</span><b class="neg">${fmt(tc)}</b></div>
   <div class="note">${t('fin_big',{g:t('cost_'+big),s:pct(e.costs[big]/Math.max(1,tc))})}</div></div>
  <div class="card"><h3>${t('fin_income')} <span class="pos">${fmt(tot)}</span></h3>
   <div class="note" style="margin:0">${t('revMix')}</div><div class="mix">${INC_K.filter(k=>e.inc[k]>0).map(k=>`<i style="width:${e.inc[k]/Math.max(1,tot)*100}%;background:${INC_COL[k]}"></i>`).join('')}</div>
   ${INC_K.filter(k=>e.inc[k]>0||k==='tax').map(k=>row(t('inc_'+k),e.inc[k],tot,INC_COL[k])).join('')}
   <div class="kv"><span>💼 ${t('fdiL')}</span><b class="pos">+${pct(P.fdi||0,1)}</b></div><div class="note" style="margin:0">${t('fdiNote')}</div>
   <div class="note">${t('fin_mine')}: ${fmt(mineV)}</div><div class="note">💡 ${t('fin_tip')}</div></div>
  <div class="card"><h3>${t('fin_expense')} <span class="neg">${fmt(tc)}</span></h3>${COST_K.filter(k=>e.costs[k]>0).map(k=>row(t('cost_'+k),e.costs[k],tc,'#e0605a')).join('')}</div>
  ${S.netHist&&S.netHist.length>1?`<div class="card"><h3>${t('fin_hist')}</h3>${netChart(S.netHist)}</div>`:''}
  ${ledgerCard()}
  ${cbrCard()}
  ${CX()?debtCard():''}`);
  bindDebt();bindLedger();bindCbr();
}
