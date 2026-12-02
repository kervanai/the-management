function numInput(id,max,def){return `<div class="numrow"><input id="${id}" type="number" inputmode="numeric" min="0" max="${max}" step="1" value="${Math.min(def,max)}"></div>
  <div class="quick" data-for="${id}">${[0.01,0.05,0.1,0.25].map(f=>`<button data-f="${f}">${Math.round(f*100)}%</button>`).join('')}<button data-f="1">Max</button></div>`;}
function readNum(id,max){const v=Math.floor(+($('#'+id).value||0));return clamp(isFinite(v)?v:0,0,max);}
let armySeg='ordu';
function renderArmy(){
  const P=P_(),e=econ(P),av=availableTroops(),mr=maxRecruit(P),dr=disbandRoom(P),mm=modernizable(P);
  const ef=eliteFrac(P);
  const tgl=[...new Set(owned(S.player).flatMap(i=>REG[i].lnb))].filter(j=>S.reg[j].o!==S.player&&!sameBloc(S.reg[j].o,S.player)&&!S.orders.some(o=>o.reg===j))
    .map(j=>{const la=landAvail(j).total;return {j,p:la>0?orderEstimate(j,la*0.75,'land'):0};}).sort((a,b)=>b.p-a.p).slice(0,10);
  const sv=crewOf(P,'war'),seaT=navBases(S.player).length?REG.filter(r=>r.coast&&S.reg[r.id].o!==S.player&&!sameBloc(S.reg[r.id].o,S.player)&&!isLandAdj(r.id)&&!S.orders.some(o=>o.reg===r.id)&&canReachBySea(S.player,r.id))
    .map(r=>({j:r.id,d:seaDistance(S.player,r.id),p:sv>0?orderEstimate(r.id,sv*0.9,'sea'):0})).sort((a,b)=>b.p-a.p).slice(0,8):[];
  const nbN=nbNations(S.player).filter(id=>!sameBloc(id,S.player));
  const threats=nbN.map(id=>{const A=nat(id);let worst=0;for(const i of owned(S.player))if(REG[i].nb.some(j=>S.reg[j].o===id)){const p=winProb(attackPower(A,aiCommit(A))*DIFFS[S.opt.diff].edge,localDefense(i).def);if(p>worst)worst=p;}return {id,p:worst,plan:knownPlans().find(x=>x.a===id)};}).concat(knownPlans().filter(pl=>!nbN.includes(pl.a)).map(pl=>({id:pl.a,p:1,plan:pl}))).sort((a,b)=>(b.plan?2:0)+b.p-(a.plan?2:0)-a.p).slice(0,6);
  const parts={ordu:`
  <div class="card">
   <div class="soldier">
    <button class="pm minus" id="aDis">-<small>${t('disband')}</small></button>
    <div class="mid"><div class="ic noico">🪖</div><div class="num">${fmtN(P.army)}</div><div class="note" style="margin:0">⭐ ${fmtN(P.elite||0)} ${t('elite')} · ${t('ofPop',{s:pct(P.army/e.pop,2)})}</div></div>
    <button class="pm plus" id="aRec">+<small>${t('recruit')}</small></button>
   </div>
   <div class="capline"><span>➖ ${t('disCapL',{x:dr})}</span><span>➕ ${t('recCapL',{x:mr})}</span></div>
   ${numInput('aNum',Math.max(mr,dr),Math.min(Math.max(mr,dr),Math.max(100,Math.round(e.pop*0.001))))}
   <div class="note">${t('recCapNote')}${CX()&&trainCount(P)>0?' · '+t('trainN',{x:trainCount(P)}):''}</div>
   <div class="kv" style="margin-top:8px"><span>${t('forceSplit')}</span><b>🪖 ${fmtN(landTroops(P))} · ⚓ ${fmtN(crewOf(P,'war'))} · ✈️ ${fmtN(crewOf(P,'jet'))}</b></div>
   <div class="kv"><span>${t('ready')}</span><b>${fmtN(av)}</b></div>
   ${depSum(S.player)>0?`<div class="kv"><span>🏳️ ${t('depTotal')}</span><b>${fmtN(depSum(S.player))}</b></div>`:''}
   <div class="kv"><span>${t('monthlyCost')}</span><b class="neg">${fmt(e.costs.army)} · ${t('ofRev',{s:pct(e.costs.army/Math.max(1,e.revenue))})}</b></div>
   <div class="kv"><span>${t('attackPower')}</span><b>${fmt(attackPower(P,P.army))}</b></div>
   ${garrisonNeed(S.player)>0?`<div class="kv"><span>🏰 ${t('garrLine')}</span><b class="warn">${fmtN(garrisonNeed(S.player))}</b></div>`:''}
  </div>
  <div class="card"><h3>${t('modern')} <span>${pct(ef)} ${t('elite')}</span></h3>
   <div class="note" style="margin:0 0 4px">${t('modernNote')}</div>
   <div class="note">${t('modernMax',{x:mm})}${CX()?' · '+t('modCapN',{x:modRoom(P)}):''}</div>
   ${numInput('mNum',mm,Math.min(mm,Math.max(1000,Math.round(P.army*0.1))))}
   <button class="btn gold" id="aMod" style="width:100%;margin-top:8px" ${mm<1?'disabled':''}></button>
  </div>
  <div class="card"><h3>${t('industry')} <span>⚔️×${fmtDec(eqMul(P,'att'),2)} 🛡️×${fmtDec(eqMul(P,'def'),2)}</span></h3>
   <div class="note" style="margin:0 0 4px">${t('eqAirMoved')}</div>
   ${Object.entries(EQ).map(([k,q])=>`<div class="row"><span class="ic">${q.i}</span><div class="tx"><b>${t('eq_'+k)}</b><small>${q.att?'⚔️ +'+Math.round(q.att*100)+'% ':''}${q.def?'🛡️ +'+Math.round(q.def*100)+'%':''} ${t('perLevel')}</small>
     <div class="pips">${Array.from({length:EQ_MAX},(_,i)=>`<i class="${i<P.eq[k]?'on':''}"></i>`).join('')}</div></div>
     <button class="btn small" data-eq="${k}" ${P.eq[k]>=EQ_MAX||eqLock(P,k)?'disabled':''}>${P.eq[k]>=EQ_MAX?t('max'):eqLock(P,k)?t('eqOnce'):fmt(eqCost(P,k))}</button></div>`).join('')}
  </div>
  ${ammoCard()}`,
  us:`${basesCards()}${depListCard()}`,
  sefer:`
  <div class="card"><h3>${t('threats')}</h3>
   ${threats.length?threats.map(x=>`<div class="row"><div class="tx"><b>${natName(x.id)}</b><small>${x.plan?`<span class="badge">${x.plan.naval?'🌊 ':''}${t('preparing',{r:x.plan.reg})}</span>`:t('threatLine',{m:nat(x.id).army,s:pct(x.p)})}</small></div>
     ${x.plan?`<button class="btn small red" data-mob="${x.plan.reg}" ${S.reg[x.plan.reg].mob>S.month?'disabled':''}>${S.reg[x.plan.reg].mob>S.month?t('mobilized'):t('mobilize')}</button>`:`<span class="odds ${x.p>0.6?'neg':x.p>0.4?'warn':'pos'}">${t(x.p>0.6?'high':x.p>0.4?'mid':'low')}</span>`}</div>`).join(''):`<div class="note">${t('noNb')}</div>`}
  </div>
  <div class="card"><h3>${t('orders')} <span>${t('tgtCount',{x:''+orderRegs().length})}</span></h3>
   ${orderRegs().map(r=>{const os=regOrders(r),cb=comboEstimate(r);
     return `<div class="row"><div class="tx"><b>${regName(r)}${os[0].col?' · '+t('colTag'):os[0].sat?' · '+t('satTag'):''}</b><small>${os.map(o=>`${ROUTE_IC[ordMode(o)]} ${fmtN(o.troops)}`).join(' + ')} · ${pct(cb.p)}</small></div><button class="btn small" data-go="${r}">${t('select')}</button><button class="btn small" data-cancel="${r}">${t('cancelOrder')}</button></div>`;}).join('')||`<div class="note">${t('noOrders')}</div>`}
  </div>
  <div class="card"><h3>${t('targets')} <span>${t('targetsNote')}</span></h3>
   ${tgl.map(x=>{const s=S.reg[x.j],o=nat(s.o),ld=localDefense(x.j),lt=lootEstimate(x.j);
     return `<div class="row"><div class="tx"><b>${regName(x.j)}</b>${natName(s.o)!==regName(x.j)||o.bloc>=0?`<small>${natName(s.o)!==regName(x.j)?natName(s.o):''}${o.bloc>=0?(natName(s.o)!==regName(x.j)?' · ':'')+t('tgAlly'):''}</small>`:''}
      <small>${t('tgPop',{x:s.pop})} · ${t('tgArmy',{x:ld.local,y:o.army})}</small><small class="${lt>0?'pos':''}">${lt>0?t('tgLoot',{m:lt}):t('tgLootNone')}</small></div>
      <span class="odds ${x.p>0.7?'pos':x.p>0.4?'warn':'neg'}">${pct(x.p)}</span><button class="btn small" data-go="${x.j}">${t('select')}</button></div>`}).join('')||`<div class="note">${t('noTargets')}</div>`}
  </div>
  <div class="card"><h3>${t('seaTargets')} <span>${t('seaNote')}</span></h3>
   ${!navBases(S.player).length||sv<1?`<div class="note">${t(navBases(S.player).length?'co_crew_sea':'noSeaTargets')}</div>`:seaT.map(x=>{const s=S.reg[x.j],o=nat(s.o);
     return `<div class="row"><div class="tx"><b>${regName(x.j)}</b><small>${natName(s.o)!==regName(x.j)?natName(s.o)+' · ':''}${t('kmFmt',{x:x.d*KM_PER_UNIT})}${o.cg?' · 🚤':''}</small>
      <small>${t('tgPop',{x:s.pop})} · ${t('tgArmy',{x:localDefense(x.j).local,y:o.army})}</small></div>
      <span class="odds ${x.p>0.6?'pos':x.p>0.3?'warn':'neg'}">${pct(x.p)}</span><button class="btn small" data-go="${x.j}">${t('select')}</button></div>`}).join('')||`<div class="note">${t('noTargets')}</div>`}
  </div>
  `};
  const segs=['ordu','us','sefer'];if(!segs.includes(armySeg))armySeg='ordu';
  openSheet(t('tabArmy'),`<div class="seg segTop" id="armySeg">${segs.map(k=>`<button data-s="${k}" class="${k===armySeg?'on':''}"><svg class="lic"><use href="#i-${{ordu:'helmet',us:'castle',sefer:'horse'}[k]}"/></svg><span>${plainLbl(t('aseg_'+k))}</span></button>`).join('')}</div>`+parts[armySeg]);
  document.querySelectorAll('#armySeg button').forEach(b=>b.onclick=()=>{armySeg=b.dataset.s;renderArmy();$('#sheetBody').scrollTop=0;});
  if(armySeg==='us')bindBases();
  if(armySeg!=='ordu'){document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{focusRegion(+b.dataset.go);selectRegion(+b.dataset.go);});document.querySelectorAll('[data-mob]').forEach(b=>b.onclick=()=>mobilizeAsk(+b.dataset.mob));document.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>{cancelOrder(+b.dataset.cancel);refresh();});return;}
  const updMod=()=>{const c=readNum('mNum',mm);$('#aMod').textContent=t('modernBtn',{x:c,m:modernizeCost(P,c)});};
  document.querySelectorAll('.quick').forEach(q=>q.querySelectorAll('button').forEach(b=>b.onclick=()=>{const id=q.dataset.for;const max=id==='mNum'?mm:Math.max(mr,dr);
    $('#'+id).value=Math.floor((id==='mNum'?mm:(+b.dataset.f===1?Math.max(mr,dr):P.army))*+b.dataset.f);if(id==='mNum')updMod();}));
  $('#mNum').oninput=updMod;updMod();
  $('#aRec').onclick=()=>{const c=readNum('aNum',mr);if(c<1){toast(t('maxRec',{x:mr}),'bad');return;}const cost=recruitCost(P,c);const e0=econ(P),e1=econ(P,{army:P.army+c});
    act(t('recTitle',{x:c}),[[t('recC1',{m:cost}),false],[t('recC2',{m:e1.net-e0.net}),false],[t('recC3',{x:c}),false],[t('recC4'),true]],
      ()=>{recruit(P,c);toast(t('recDone',{x:c}),'good');refresh();});};
  $('#aDis').onclick=()=>{const c=Math.min(readNum('aNum',P.army),dr);if(c<1){toast(t('disCapL',{x:dr}),'bad');return;}const e0=econ(P),e1=econ(P,{army:P.army-c});
    act(t('disTitle',{x:c}),[[t('disC1',{m:e1.net-e0.net}),true],[t('disC2',{x:c}),true],[t('disC3'),null],[t('disC4'),false]],
      ()=>{disband(P,c);toast(t('disDone',{x:c}));refresh();});};
  $('#aMod').onclick=()=>{const c=readNum('mNum',mm);if(c<1)return;const cost=modernizeCost(P,c);
    act(t('modTitle'),[[t('modC1',{m:cost}),false],[t('modC2',{x:c}),true],[t('modC3'),false],[t('modC4'),true]],
      ()=>{modernize(P,c);toast(t('modDone',{x:c}),'good');refresh();});};
  document.querySelectorAll('[data-eq]').forEach(b=>b.onclick=()=>{const k=b.dataset.eq,q=EQ[k],c=eqCost(P,k);
    act(t('eqTitle',{i:q.i,n:t('eq_'+k),x:P.eq[k]+1}),[[t('modC1',{m:c}),false],...(q.att?[[t('eqAtt',{x:Math.round(q.att*100)}),true]]:[]),...(q.def?[[t('eqDef',{x:Math.round(q.def*100)}),true]]:[]),[t('eqUp',{m:econ(P).revenue*0.006*q.mul}),false]],
      ()=>{buyEq(P,k);toast(t('eqDone',{i:q.i,n:t('eq_'+k),x:P.eq[k]}),'good');refresh();});});
  document.querySelectorAll('[data-mob]').forEach(b=>b.onclick=()=>mobilizeAsk(+b.dataset.mob));
  bindAmmo();
  document.querySelectorAll('[data-cancel]').forEach(b=>b.onclick=()=>{cancelOrder(+b.dataset.cancel);refresh();});
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{focusRegion(+b.dataset.go);selectRegion(+b.dataset.go);});
}
function requestAsk(id){
  let type='money',amt=null;
  const unitOf=ty=>ty==='money'?'':ty==='troops'?' '+t('soldiers').toLocaleLowerCase(LANG):' '+t('u_t');
  const fmtV=(ty,v)=>ty==='money'?fmt(v):ty==='troops'?fmtN(v)+unitOf(ty):fmtAmt(v)+unitOf(ty);
  const draw=()=>{
    const cd=(S.dipCd['r'+id]||0)-S.month,cap=aidCapacity(id,type),pend=aidPending(id);
    if(amt===null||amt>cap)amt=type==='troops'?Math.floor(cap*0.2):cap*0.2;
    const ch=aidChance(id,type,amt),vi=ch>=0.8?0:ch>=0.5?1:ch>=0.2?2:3;
    $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('reqTitle',{n:id})}</h2>
     <div class="note" style="margin:0 0 6px">${t('reqType')}</div>
     <div class="tabs" id="rqT">${AID_TYPES.map(ty=>`<button data-ty="${ty}" class="${ty===type?'on':''}">${ty==='money'?t('req_money'):ty==='troops'?t('req_troops'):resIcon(ty,16)+' '+t('res_'+ty)}</button>`).join('')}</div>
     ${pend?`<p class="warn">${t('reqPending')}</p>`:cd>0?`<p class="warn">${t('reqCd',{x:cd})}</p>`:cap<=0.0001?`<p class="note">${t('reqNone')}</p>`:`
     <div class="sl"><div class="top"><b>${t('reqAmt')}</b><span id="rqA">${fmtV(type,amt)}</span></div>
      <input type="range" id="rqS" min="0" max="${cap}" step="${type==='troops'?1:cap/200}" value="${amt}">
      <div class="sub">${t('reqCap',{n:id,v:fmtV(type,cap)})}</div></div>
     <div class="kv"><span>${t('reqChance')}</span><b id="rqC" class="${ch>=0.8?'pos':ch>=0.5?'warn':'neg'}">${pct(ch)}</b></div>
     <div class="note" id="rqV" style="margin:0">${t('reqV'+vi)}</div>`}
     <div class="note">${t('reqNote')}</div>
     <div class="btns"><button class="btn" id="rqNo">${t('cancel')}</button><button class="btn gold" id="rqGo" ${cd>0||cap<=0.0001?'disabled':''}>${t('reqSend')}</button></div></div></div>`;
    document.querySelectorAll('#rqT button').forEach(b=>b.onclick=()=>{type=b.dataset.ty;amt=null;draw();});
    $('#rqNo').onclick=()=>$('#modalRoot').innerHTML='';
    const sl=$('#rqS');if(sl)sl.oninput=()=>{amt=type==='troops'?Math.floor(+sl.value):+sl.value;const c=aidChance(id,type,amt),v=c>=0.8?0:c>=0.5?1:c>=0.2?2:3;
      $('#rqA').textContent=fmtV(type,amt);const el=$('#rqC');el.textContent=pct(c);el.className=c>=0.8?'pos':c>=0.5?'warn':'neg';$('#rqV').textContent=t('reqV'+v);};
    $('#rqGo').onclick=()=>{if(amt<=0)return;requestAid(id,type,amt);$('#modalRoot').innerHTML='';toast(t('reqSentToast',{n:id}));refresh();};
  };
  draw();
}
function cgAsk(){const P=P_(),c=cgCost(P);
  act(t('cgTitle'),[[t('cgC1',{m:c}),false],[t('cgC2'),true],[t('cgC3'),true],[t('cgC4')+' '+fmt(econ(P).revenue*0.01),false]],()=>{buyCG(P);toast(t('cgDone'),'good');refresh();});}
function mobilizeAsk(reg){const P=P_(),c=mobilizeCost(P);
  act(t('mobTitle',{r:reg}),[[t('mobC1',{m:c}),false],[t('mobC2'),true],[t('mobC3'),true]],()=>{mobilize(reg);toast(t('mobDone',{r:reg}),'good');refresh();});}
