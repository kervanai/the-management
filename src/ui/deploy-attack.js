// ---- konuşlanma ----
function depCard(i){
  const P=P_(),s=S.reg[i];if(!depOn(S.player)||owned(S.player).length<2)return '';
  const cap=depCap(i),cur=s.dep||0,max=Math.min(cap,cur+availableTroops()),need=garrNeedReg(i,S.player),th=depThreat(i),ld=localDefense(i);
  const rl=th.p>0.6?['neg',t('high')]:th.p>0.35?['warn',t('mid')]:['pos',t('low')];
  return `<div class="card"><h3>${t('depTitle')} <span>${hasBase(i)?'🏯 '+t('pj_base'):''}</span></h3>
   <div class="kv"><span>${t('depNow')}</span><b>${fmtN(cur)}</b></div>
   <div class="kv"><span>${t('depCap')}</span><b>${cap===Infinity?t('depCapInf'):fmtN(cap)}</b></div>
   ${need>0?`<div class="kv"><span>${t('occGarr')}</span><b class="${cur<need?'warn':'pos'}">${fmtN(need)}</b></div>`:''}
   <div class="kv"><span>${t('depLocal')}</span><b>${fmtN(ld.local)}</b></div>
   <div class="kv"><span>${t('depRisk')}${th.who!==null?' ('+natName(th.who)+')':''}</span><b class="${rl[0]}">${rl[1]} · ${pct(th.p)}</b></div>
   <div class="kv"><span>${t('depReserve')}</span><b>${fmtN(depReserve(P))}</b></div>
   <div class="numrow"><input id="dNum" type="number" inputmode="numeric" min="0" max="${max}" value="${cur}"><button class="btn small gold" id="dSet">${t('depSet')}</button></div>
   <div class="quick" id="dQ">${[['0',0],['+10K',cur+1e4],['+50K',cur+5e4],[t('max'),max]].map(([l,v])=>`<button data-v="${Math.min(max,Math.round(v))}">${l}</button>`).join('')}</div>
   <div class="note">${t('depNote')}</div></div>`;
}
function bindDep(i){if(!$('#dSet'))return;const P=P_(),s=S.reg[i];
  document.querySelectorAll('#dQ button').forEach(b=>b.onclick=()=>{$('#dNum').value=b.dataset.v;});
  $('#dSet').onclick=()=>{const cur=s.dep||0,max=Math.min(depCap(i),cur+availableTroops());const v=readNum('dNum',max);if(v===cur)return;
    const add=Math.max(0,v-cur),c=add*soldierUnitCost(P)*0.03;
    act(t('depAsk',{r:i}),[[t('depAskC1',{x:cur,y:v}),null],...(add>0?[[t('depMoveC',{m:c}),false]]:[]),[t('depAskC2'),v>cur]],()=>{setDep(i,v);refresh();});};}
function depListCard(){if(!depOn(S.player)||owned(S.player).length<2)return '';const P=P_();
  const rs=owned(S.player).map(i=>({i,d:S.reg[i].dep||0,th:depThreat(i)})).sort((a,b)=>b.th.p-a.th.p).slice(0,10);
  return `<div class="card"><h3>${t('depList')} <span>${t('depReserve')}: ${fmt(depReserve(P))}</span></h3>
   ${rs.map(x=>`<div class="row"><div class="tx"><b>${regName(x.i)}${hasBase(x.i)?' 🏯':''}${S.reg[x.i].home!==S.player?' · '+t('conquered'):''}</b><small>🪖 ${fmtN(x.d)} · ${t('depLocal')} ${fmtN(localDefense(x.i).local)}</small></div>
     <span class="odds ${x.th.p>0.6?'neg':x.th.p>0.35?'warn':'pos'}">${pct(x.th.p)}</span><button class="btn small" data-go="${x.i}">${t('select')}</button></div>`).join('')}
   <div class="note">${t('depListNote')}</div></div>`;}
// ---- sefer kartı: kara / deniz / kara+deniz, fetih / sömürge ----
let atkMode='land',atkGoal='conq';
function orderModes(i){const adj=isLandAdj(i),sea=canReachBySea(S.player,i);return [...(adj?['land']:[]),...(sea?['sea']:[]),...(adj&&sea?['both']:[])];}
function orderCardHTML(i){
  const s=S.reg[i],o=nat(s.o),P=P_();const modes=orderModes(i);
  if(!modes.includes(atkMode))atkMode=modes[0]||'land';
  const colOK=canColonize(s.o);if(!colOK)atkGoal='conq';
  const why=canOrder(i),av=availableTroops(),sea=atkMode!=='land',dd=sea?seaDistance(S.player,i):0;
  const lt=lootEstimate(i)*(sea&&o.cg?0.5:1);
  return `<div class="card"><h3>${atkMode==='sea'?t('navalCard'):t('orderCard')} <span>${S.orders.length}/3</span></h3>
   ${modes.length>1?`<div class="note" style="margin:0">${t('atkModeLbl')}</div><div class="seg" id="aMode" style="margin:4px 0 8px">${modes.map(m=>`<button data-m="${m}" class="${m===atkMode?'on':''}">${t('mode_'+m)}</button>`).join('')}</div>`:''}
   ${atkMode==='both'?`<div class="note" style="margin:0 0 6px">${t('bothNote')}</div>`:''}
   ${sea&&!why?`<div class="kv"><span>${t('seaDist')}</span><b>${t('kmFmt',{x:dd*KM_PER_UNIT})}</b></div><div class="kv"><span>${t('seaPen')}</span><b class="neg">×${fmtDec(SEA_PEN,2)}</b></div><div class="kv"><span>${t('distMul')}</span><b class="${distFactor(dd)<1?'neg':''}">×${fmtDec(distFactor(dd),2)}</b></div>
     <div class="kv"><span>${t('navEdgeL')} (🛳️ ${fmtDec(navScore(S.player),0)} / ${fmtDec(navScore(s.o),0)})</span><b class="${navEdge(S.player,s.o)>=1?'pos':'neg'}">×${fmtDec(navEdge(S.player,s.o),2)}</b></div>
     ${o.cg?`<div class="kv"><span>${t('cgPen')}</span><b class="neg">×0,67</b></div>`:''}${isLandAdj(i)||atkMode==='sea'?`<div class="kv"><span>${t('landWould')}</span><b id="aLand"></b></div>`:''}`:''}
   ${colOK?`<div class="note" style="margin:6px 0 0">${t('goalLbl')}</div><div class="seg" id="aGoal" style="margin:4px 0 6px"><button data-g="conq" class="${atkGoal==='conq'?'on':''}">${t('goalConq')}</button><button data-g="col" class="${atkGoal==='col'?'on':''}">${t('goalCol')}</button></div>
     ${atkGoal==='col'?`<div class="note warn" style="margin:0 0 4px">${t('colNote')}</div>`:''}`:''}
   ${why?`<div class="note warn" style="margin:0">${t(why)}</div>`:`
   <div class="sl"><div class="top"><b>${t('sendTroops')}</b><span id="aCnt"></span></div><input type="range" id="aSl" min="0.05" max="1" step="0.05" value="0.75"><div class="sub">${t('ready')}: ${fmtN(av)}</div></div>
   <div class="kv"><span>${t('estWin')}</span><b id="aP"></b></div>
   ${atkGoal==='col'?`<div class="kv"><span>${t('colInc')}</span><b class="pos">+${fmt(econ(o).base0*COL_SH)}${t('perMo')}</b></div>`:`
   <div class="kv"><span>${t('ifWin')}</span><b class="pos">${lt>0&&lootOn?fmt(lt):lootOn?t('emptyTreasury'):'-'}</b></div>
   <div class="switch"><span>${t('lootLbl')}<br><small class="mute">${t(lootOn?'lootOn':'lootOff')}</small></span><button class="toggle ${lootOn?'on':''}" id="aLoot" aria-label="loot"></button></div>`}
   <button class="btn red" id="aGo" style="width:100%;margin-top:6px">${t('giveOrder')}</button>`}</div>`;
}
function bindOrder(i){
  const s=S.reg[i],P=P_();
  document.querySelectorAll('#aMode button').forEach(b=>b.onclick=()=>{atkMode=b.dataset.m;renderRegion(i);});
  document.querySelectorAll('#aGoal button').forEach(b=>b.onclick=()=>{atkGoal=b.dataset.g;renderRegion(i);});
  if($('#aLoot'))$('#aLoot').onclick=()=>{lootOn=!lootOn;renderRegion(i);};
  if(!$('#aGo'))return;
  const sl=$('#aSl');
  const upd=()=>{const c=Math.floor(availableTroops()*+sl.value);const p=orderEstimate(i,c,atkMode);$('#aCnt').textContent=fmtN(c);if($('#aLand'))$('#aLand').textContent=isLandAdj(i)?pct(landP(i,c)):'-';
    const ap=$('#aP');ap.textContent=pct(p);ap.className=p>0.7?'pos':p>0.4?'warn':'neg';};
  sl.oninput=upd;upd();
  $('#aGo').onclick=()=>{const c=Math.floor(availableTroops()*+sl.value);if(c<1)return;const p=orderEstimate(i,c,atkMode),lt=lootEstimate(i),col=atkGoal==='col';
    act(t('ordTitle',{r:i}),[[t('ordC1',{x:c}),false],[t('ordC2',{s:pct(p)}),p>0.6],[t('ordC3',{m:c*soldierUnitCost(P)*0.25}),false],
      col?[t('ordCol'),null]:[lt>0&&lootOn?t('ordC4',{m:lt}):t('ordC4b'),true],...(col?[[t('colRepWarn'),false]]:[]),...(atkMode==='sea'?[[t('ordNaval'),false]]:atkMode==='both'?[[t('bothNote'),true]]:[]),
      [t('ordC5'),false],[t('ordGrudge',{n:s.o}),false],[t('ordC6',{x:availableTroops()-c}),null],[t('ordC7'),null]],
      ()=>{addOrder(i,c,lootOn,atkMode,col);toast(t('ordDone',{r:i}));refresh();});};
}
