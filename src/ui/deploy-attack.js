function depCard(i){
  const P=P_(),s=S.reg[i];if(!depOn(S.player)||owned(S.player).length<2)return '';
  const cap=depCap(i),cur=s.dep||0,rr=resReach(i),max=rr?Math.min(cap,cur+availableTroops()):cur,need=garrNeedReg(i,S.player),th=depThreat(i),ld=localDefense(i);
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
   ${rr?'':`<div class="note warn">${t('depNoRes')}</div>`}<div class="note">${t('depNote')}</div></div>`;
}
function bindDep(i){if(!$('#dSet'))return;const P=P_(),s=S.reg[i];
  document.querySelectorAll('#dQ button').forEach(b=>b.onclick=()=>{$('#dNum').value=b.dataset.v;});
  $('#dSet').onclick=()=>{const cur=s.dep||0,max=resReach(i)?Math.min(depCap(i),cur+availableTroops()):cur;const v=readNum('dNum',max);if(v===cur)return;
    const add=Math.max(0,v-cur),c=add*soldierUnitCost(P)*0.03;
    act(t('depAsk',{r:i}),[[t('depAskC1',{x:cur,y:v}),null],...(add>0?[[t('depMoveC',{m:c}),false]]:[]),[t('depAskC2'),v>cur]],()=>{setDep(i,v);refresh();});};}
function depListCard(){if(!depOn(S.player)||owned(S.player).length<2)return '';const P=P_();
  const rs=owned(S.player).map(i=>({i,d:S.reg[i].dep||0,th:depThreat(i)})).sort((a,b)=>b.th.p-a.th.p).slice(0,10);
  return `<div class="card"><h3>${t('depList')} <span>${t('depReserve')}: ${fmt(depReserve(P))}</span></h3>
   ${rs.map(x=>`<div class="row"><div class="tx"><b>${regName(x.i)}${hasBase(x.i)?' 🏯':''}${S.reg[x.i].home!==S.player?' · '+t('conquered'):''}</b><small>🪖 ${fmtN(x.d)} · ${t('depLocal')} ${fmtN(localDefense(x.i).local)}</small></div>
     <span class="odds ${x.th.p>0.6?'neg':x.th.p>0.35?'warn':'pos'}">${pct(x.th.p)}</span><button class="btn small" data-go="${x.i}">${t('select')}</button></div>`).join('')}
   <div class="note">${t('depListNote')}</div></div>`;}
let atkMode='land',atkGoal='conq';
const ROUTE_IC={land:'🛡️',sea:'🌊',air:'✈️',both:'⚔️'};
function routeName(m){return plainLbl(t('mode_'+m));}
const GOALS=[['conq','goalConq'],['sat','goalSat'],['col','goalCol']];
function goalWhy(i,g){const s=S.reg[i];if(g==='col')return canColonize(s.o)?null:t('goalColNo',{x:fmtDec(powerRatio(S.player,s.o),1)});if(g==='sat'){const w=satWhy(s.o);return w&&w!=='satCd'?t(w):null;}return null;}
function routeInfo(i,m){const s=S.reg[i],o=nat(s.o),P=P_();
  if(m==='land'){const la=landAvail(i),tb=tankMul(P,'att');
    return `<div class="kv"><span>${t('srcLbl')}</span><b>${[la.res>0||bordersHome(i)?`🏠 ${fmtN(la.res)}`:'',...la.regs.map(k=>`🏳️ ${regName(k)} ${fmtN(la.by[k])}`)].filter(Boolean).join(' · ')}</b></div>
     ${!bordersHome(i)?`<div class="note" style="margin:0 0 4px">${t('stageNote')}</div>`:!owned(S.player).some(k=>isCore(k)&&REG[k].lnb.includes(i))?`<div class="note" style="margin:0 0 4px">🤝 ${t(nat(S.reg[transitVia(i)].o).sat===S.player?'viaSat':'viaAlly',{n:S.reg[transitVia(i)].o})}</div>`:''}
     <div class="kv"><span>🛞 ${t('tankLbl',{x:''+vehCount(S.player,'tank')})}</span><b class="${tb>0?'pos':''}">×${fmtDec(1+tb,2)}</b></div>`;}
  if(m==='sea'){const dd=seaDistance(S.player,i);
    return `<div class="kv"><span>${t('seaDist')}</span><b>${t('kmFmt',{x:dd*KM_PER_UNIT})} / ${t('kmFmt',{x:seaMaxKm(S.player,i)})}</b></div><div class="kv"><span>${t('seaPen')}</span><b class="neg">×${fmtDec(SEA_PEN,2)}</b></div><div class="kv"><span>${t('distMul')}</span><b class="${distFactor(dd)<1?'neg':''}">×${fmtDec(distFactor(dd),2)}</b></div>
     <div class="kv"><span>${t('navEdgeL')} (🚢 ${fmtN(vehOp(S.player,'war'))} / ${fmtN(vehOp(s.o,'war'))})</span><b class="${navEdge(S.player,s.o)>=1?'pos':'neg'}">×${fmtDec(navEdge(S.player,s.o),2)}</b></div>
     ${o.cg?`<div class="kv"><span>${t('cgPen')}</span><b class="neg">×0,67</b></div>`:''}`;}
  const dd=airDistance(S.player,i);
  return `<div class="kv"><span>${t('airDistL')}</span><b>${t('kmFmt',{x:dd*KM_PER_UNIT})} / ${t('kmFmt',{x:airMaxKm(S.player)})}</b></div><div class="kv"><span>${t('airPenL')}</span><b class="neg">×${fmtDec(AIR_PEN*airRangeMul(dd),2)}</b></div>
   <div class="kv"><span>${t('airEdgeL')} (🛩️ ${fmtN(vehOp(S.player,'jet'))} / ${fmtN(vehOp(s.o,'jet'))})</span><b class="${airEdge(S.player,s.o)>=1?'pos':'neg'}">×${fmtDec(airEdge(S.player,s.o),2)}</b></div>`;}
function issueTxt(i,x){const P=P_();
  if(x.w==='sw_range')return t('sw_range',{x:Math.round(seaDistance(S.player,i)*KM_PER_UNIT),y:seaMaxKm(S.player,i)});
  if(x.w==='aw_range')return t('aw_range',{x:Math.round(airDistance(S.player,i)*KM_PER_UNIT),y:airMaxKm(S.player)});
  if(x.w==='rw_allyRel'||x.w==='rw_allyAlly')return t(x.w,{n:x.n,s:pct((S.op[x.n]||0)/100)});
  return t(x.w);}
function orderCardHTML(i){
  const s=S.reg[i],o=nat(s.o),P=P_();const routes=orderRoutes(i),mine=regOrders(i);
  if(!routes.includes(atkMode))atkMode=routes[0]||'land';
  const g0=orderGoal(i);if(g0&&g0!=='sat'&&atkGoal!=='sat')atkGoal=g0;else if(goalWhy(i,atkGoal))atkGoal='conq';
  const why=canOrder(i),cur=mine.find(x=>ordMode(x)===atkMode);
  const cap=routeAvail(i,atkMode);
  const lt=lootEstimate(i)*(atkMode==='sea'&&o.cg?0.5:1);
  const v0=cur&&cap>0?Math.min(1,Math.max(0.01,cur.troops/cap)):0.75;
  const iss=routeIssues(i).filter(x=>!routes.includes(x.m));
  return `<div class="card"><h3>${t('orderCard')} <span>${t('tgtCount',{x:''+orderRegs().length})}</span></h3>
   <div class="note" style="margin:0">${t('goalLbl')}</div>
   <div class="seg gseg" id="aGoal" style="margin:4px 0 4px">${GOALS.map(([g,k])=>`<button data-g="${g}" class="${g===atkGoal?'on':''}" ${goalWhy(i,g)?'disabled':''}>${t(k)}</button>`).join('')}</div>
   <div class="note" style="margin:0 0 8px">${t('goalD_'+atkGoal)}${GOALS.map(([g])=>goalWhy(i,g)).filter(Boolean).map(w=>'<br><span class="mute">'+w+'</span>').join('')}</div>
   ${atkGoal==='col'?`<div class="note warn" style="margin:0 0 4px">${t('colNote')}</div>`:''}
   ${atkGoal==='sat'?satPanel(s.o)+'</div>':`${routes.length?`<div class="note" style="margin:0">${t('atkModeLbl')}</div>
   <div class="seg rseg" id="aMode" style="margin:4px 0 8px">${routes.map(m=>{const ox=mine.find(x=>ordMode(x)===m);
     return `<button data-m="${m}" class="${m===atkMode?'on':''}${ox?' has':''}">${t('mode_'+m)}${ox?`<small>✓ ${fmtN(ox.troops)}</small>`:''}</button>`;}).join('')}</div>`:''}
   ${routes.length&&!why?routeInfo(i,atkMode):''}
   ${iss.length?`<div class="note" style="margin:4px 0 6px">${iss.map(x=>`${ROUTE_IC[x.m]} ${issueTxt(i,x)}`).join('<br>')}</div>`:''}
   ${why?`<div class="note warn" style="margin:0">${t(why)}</div>`:cap<1&&!cur?`<div class="note warn" style="margin:0">${t(atkMode==='land'&&!bordersHome(i)?'co_stage':atkMode==='land'?'co_none':'co_crew_'+atkMode)}</div>`:`
   <div class="sl"><div class="top"><b>${t('sendTroops')} · ${routeName(atkMode)}</b><span id="aCnt"></span></div><input type="range" id="aSl" min="0.01" max="1" step="0.01" value="${v0}"><div class="sub">${t(atkMode==='land'?'ready':'readyPool_'+atkMode)}: ${fmtN(cap)}</div></div>
   <div class="homebox" id="aHome"></div>
   <div class="kv"><span>${t('routeWin',{v:routeName(atkMode)})}</span><b id="aP"></b></div>
   <div class="whybox" id="aWhy"></div>
   <div class="combo" id="aCombo"></div>
   ${atkGoal==='col'?`<div class="kv"><span>${t('colInc')}</span><b class="pos">+${fmt(econ(o).base0*COL_SH)}${t('perMo')}</b></div>`:atkGoal==='sat'?`<div class="kv"><span>${t('satInc')}</span><b class="pos">${t('satIncV')}</b></div>`:`
   <div class="kv"><span>${t('ifWin')}</span><b class="pos">${lt>0&&lootOn?fmt(lt):lootOn?t('emptyTreasury'):'-'}</b></div>
   <div class="switch"><span>${t('lootLbl')}<br><small class="mute">${t(lootOn?'lootOn':'lootOff')}</small></span><button class="toggle ${lootOn?'on':''}" id="aLoot" aria-label="loot"></button></div>`}
   ${atkGoal==='conq'?`<div class="note" style="margin:2px 0 4px">${t('garrHint')}</div>`:''}
   <button class="btn red" id="aGo" style="width:100%;margin-top:6px">${cur?t('updOrder'):t('giveOrder')}</button>
   ${cur?`<button class="btn" id="aCancel" style="width:100%;margin-top:6px">${t('cancelRoute',{v:routeName(atkMode)})}</button>`:''}`}
   ${mine.length?`<div class="note">${t('battleOnEnd')}</div>`:''}</div>`}`;
}
function satPanel(id){const w=satWhy(id),ch=satChance(id),cd=(S.dipCd['s'+id]||0)-S.month;
  return `<div class="kv"><span>${t('satPow')}</span><b>×${fmtDec(powerRatio(S.player,id),1)}</b></div>
   <div class="kv"><span>${t('satAccept')}</span><b class="${ch>0.5?'pos':ch>0.25?'warn':'neg'}">${pct(ch)}</b></div>
   <div class="note" style="margin:0 0 6px">${t('satPanelNote',{n:id})}</div>
   ${w?`<div class="note warn" style="margin:0">${w==='satCd'?t('satCd',{x:''+cd}):t(w)}</div>`:`<button class="btn gold" data-satd="${id}" style="width:100%">${t('satAsk')}</button>`}`;}
function satAsk(id){const ch=satChance(id);act(t('satAskTitle',{n:id}),[[t('vasC1',{s:pct(ch)}),ch>0.4],[t('satAskC2',{n:id}),true],[t('satAskC3'),false]],()=>{const r=demandSat(id);toast(logText(S.log[0]),r==='ok'?'good':'bad');refresh();});}
function comboHTML(i,c){
  const cb=comboEstimate(i,atkMode,c);if(cb.ps.length<2)return '';
  return `<div class="kv"><span>${t('comboLbl')}</span><b class="${cb.p>0.7?'pos':cb.p>0.4?'warn':'neg'}">${pct(cb.p)}</b></div>
   <div class="note" style="margin:2px 0 6px">${cb.ps.map(x=>`${ROUTE_IC[x.mode]} ${routeName(x.mode)} ${fmtN(x.troops)} · ${pct(x.p)}`).join('<br>')}<br>${t('comboNote')}</div>`;
}
function homeHTML(i,c){
  const P=P_(),sent=regOrders(i).filter(o=>ordMode(o)!==atkMode).reduce((a,o)=>a+o.troops,0)+S.orders.filter(o=>o.reg!==i).reduce((a,o)=>a+o.troops,0)+c;
  const home=Math.max(0,P.army-sent),sh=sent/Math.max(1,P.army);
  const r0=borderRisk(0),r1=borderRisk(sent);
  const cls=p=>p>0.6?'neg':p>0.35?'warn':'pos';
  return `<div class="kv"><span>🏠 ${t('homeLeft')}</span><b class="${sh>0.5?'neg':sh>0.3?'warn':''}">${fmtN(home)} · ${pct(1-sh)}</b></div>
   ${r1.who!==null?`<div class="kv"><span>⚠️ ${t('homeRisk',{n:r1.who})}</span><b><span class="${cls(r0.p)}">${pct(r0.p)}</span> → <span class="${cls(r1.p)}">${pct(r1.p)}</span></b></div>`:''}
   <div class="note ${sh>0.5?'warn':''}" style="margin:0 0 6px">${t(sh>0.5?'homeWarnHi':'homeWarnLo')}</div>`;
}
const WHY_IC={more:'🪖',army:'🪖',navy:'🚢',airf:'🛩️',dist:'📏',adist:'📏',nav:'⚓',air:'✈️',cg:'🚤',tank:'🛞',tech:'🔬',mor:'😟',ammo:'💣',deq:'🧱',home:'🏠',cap:'🏛️',fort:'🏰',terr:'⛰️',base:'🏯',mob:'📣',ally:'🤝'};
function whyHTML(i,m,c,p){if(p>=0.5||c<1)return '';const ws=oddsWhy(i,m,c);if(!ws.length)return '';
  return `<div class="wyh">${t('whyLow')}</div>${ws.map(w=>`<div class="wy"><span>${WHY_IC[w.k]||'•'}</span><div>${t('wy_'+w.k,w.v)}</div></div>`).join('')}`;}
function bindOrder(i){
  const s=S.reg[i],P=P_();
  document.querySelectorAll('#aMode button').forEach(b=>b.onclick=()=>{atkMode=b.dataset.m;renderRegion(i);});
  document.querySelectorAll('#aGoal button').forEach(b=>b.onclick=()=>{atkGoal=b.dataset.g;if(atkGoal!=='sat')for(const o of regOrders(i)){o.col=atkGoal==='col';o.sat=false;o.loot=atkGoal==='conq'&&lootOn;}renderRegion(i);});
  document.querySelectorAll('[data-satd]').forEach(b=>b.onclick=()=>satAsk(+b.dataset.satd));
  if($('#aLoot'))$('#aLoot').onclick=()=>{lootOn=!lootOn;for(const o of regOrders(i))if(!o.col&&!o.sat)o.loot=lootOn;renderRegion(i);};
  if($('#aCancel'))$('#aCancel').onclick=()=>{cancelOrder(i,atkMode);refresh();};
  if(!$('#aGo'))return;
  const sl=$('#aSl'),cap=()=>routeAvail(i,atkMode);
  const cnt=()=>{const cur=regOrders(i).find(x=>ordMode(x)===atkMode),v=+sl.value;return cur&&!sl.dataset.moved?cur.troops:Math.floor(cap()*v);};
  const upd=()=>{const c=cnt();const p=orderEstimate(i,c,atkMode);$('#aCnt').textContent=fmtN(c);
    const ap=$('#aP');ap.textContent=pct(p);ap.className=p>0.7?'pos':p>0.4?'warn':'neg';
    $('#aCombo').innerHTML=comboHTML(i,c);$('#aHome').innerHTML=homeHTML(i,c);$('#aWhy').innerHTML=whyHTML(i,atkMode,c,p);};
  sl.oninput=()=>{sl.dataset.moved=1;upd();};upd();
  $('#aGo').onclick=()=>{const c=cnt();if(c<1)return;const p=orderEstimate(i,c,atkMode),cb=comboEstimate(i,atkMode,c),lt=lootEstimate(i),col=atkGoal==='col',sat=atkGoal==='sat';
    const sent=S.orders.filter(o=>!(o.reg===i&&ordMode(o)===atkMode)).reduce((a,o)=>a+o.troops,0)+c,sh=sent/Math.max(1,P.army);
    act(t('ordTitle',{r:i}),[[t('ordC1',{x:c}),false],[t('ordRoute',{v:routeName(atkMode),s:pct(p)}),p>0.6],...(cb.ps.length>1?[[t('ordCombo',{s:pct(cb.p)}),cb.p>0.6]]:[]),[t('ordC3',{m:c*soldierUnitCost(P)*0.25}),false],
      col?[t('ordCol'),null]:sat?[t('ordSat'),true]:[lt>0&&lootOn?t('ordC4',{m:lt}):t('ordC4b'),true],...(col?[[t('colRepWarn'),false]]:[]),...(atkMode==='sea'?[[t('ordNaval'),false]]:atkMode==='air'?[[t('ordAir'),false]]:[]),
      [t('ordC5'),false],[t('ordGrudge',{n:s.o}),false],[t('ordHome',{x:Math.max(0,P.army-sent)}),sh>0.5?false:null],[t('ordC7'),null]],
      ()=>{addOrder(i,c,lootOn,atkMode,atkGoal);toast(t('ordDone',{r:i}));refresh();});};
}
