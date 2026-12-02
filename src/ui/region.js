let lootOn=true,regSeg='pop';
function selectRegion(i){selected=i;tab='region';document.querySelectorAll('nav button').forEach(b=>b.classList.remove('on'));renderRegion(i);paintMap();}
function relLabel(v){const L=t('relLbl');return L[v<-50?0:v<-20?1:v<-5?2:v<10?3:v<40?4:5];}
function renderRegion(i){
  const r=REG[i],s=S.reg[i],o=nat(s.o),mine=s.o===S.player,P=P_();
  const ally=!mine&&sameBloc(s.o,S.player);
  const adj=!mine&&isLandAdj(i);
  const sea=!mine&&!adj&&!ally&&canReachBySea(S.player,i);
  const plan=knownPlans().find(p=>p.reg===i),order=S.orders.find(x=>x.reg===i);
  const stt=regStatus(i);let html=(stt?`<div class="stbadge ${stt}">${t(stt)}</div>`:'')+(mine?`<div class="seg rgseg" id="rgSeg">${['pop','mil'].map(k=>`<button data-k="${k}" class="${regSeg===k?'on':''}">${t('rg_'+k)}</button>`).join('')}</div>`:'');
  if(mine&&regSeg==='mil'){html+=regMilHTML(i);}else{
  html+=`<div class="card"><h3>${mine?t('yourLand'):natName(s.o)}${s.home!==s.o?' · '+(mine&&regStatus(i)?t(regStatus(i)):t('conquered')):''}</h3>
   <div class="kv"><span>${t('pop')}</span><b>${fmtN(s.pop)}</b></div>
   <div class="kv"><span>${t('control')}</span><b class="${s.ctrl<0.45?'neg':''}">${pct(s.ctrl)}</b></div>
   <div class="kv"><span>${t('fort')}</span><b>×${fmtDec(s.fort,1)}${s.mob>S.month?' · '+t('mobilizedS'):''}</b></div>
   ${mine?'':`<div class="kv"><span>${natName(s.o)} ${t('army')}</span><b>${fmtN(o.army)}</b></div><div class="kv"><span>${natName(s.o)} ${t('treasury')}</span><b>${fmt(o.treasury)}</b></div>`}
   <div class="kv"><span>${r.coast?t('coastal'):t('landlocked')}</span><b>${r.coast?qStars(portQ(i)):''}${o.cg&&r.coast?' 🚤':''}</b></div>
   ${facSummary(i)}
   ${mine?`<div class="btns tight"><button class="btn small" id="rLogi">${t('goLogi')}</button><button class="btn small" id="rBases">${t('goBases')}</button></div>`:''}
   ${mine&&s.home!==s.o&&s.ctrl<0.45?`<div class="note neg">${t('rebelRisk')}</div>`:''}
   <div style="margin-top:6px">${traitChips(r)}</div></div>`;
  if(mine){html+=occCard(i)+(CX()?pjCard(i):'');}
  }
  if(!mine){
    const op=Math.round(opinionOf(s.o)),wars=warsOf(s.o),ch=allianceChance(s.o),cd=(S.dipCd[s.o]||0)-S.month,gcd=(S.dipCd['g'+s.o]||0)-S.month,acd=(S.aidCd[s.o]||0)-S.month;
    html+=`<div class="card"><h3>🤝 ${t('diplo')} <span>${ally?t('allyAlready'):relLabel(op)}</span></h3>
     <div class="relbar"><i style="left:calc(${(op+100)/2}% - 2px)"></i></div>
     <div class="kv"><span>${t('bloc')}</span><b>${o.bloc>=0?blocName(o.bloc)+' · '+t('bt_'+blocType(o.bloc)):t('none')}</b></div>
     ${o.sat>=0?`<div class="kv"><span>👑</span><b>${natName(o.sat)} · ${t('satLoy',{s:pct((o.satLoy||0)/100)})}</b></div>`:''}
     ${o.bloc>=0?`<div class="note" style="margin:0">${t('allies')}:</div>${memberList(o.bloc)}`:''}
     ${wars.length?`<div class="note">${t('atWar')}:</div><div class="mlist">${wars.map(w=>`<span style="${w===S.player?'color:var(--red);border-color:var(--red)':''}">${natName(w)}</span>`).join('')}</div>`:''}
     <div class="btns">
      ${ally?`<button class="btn gold" data-req="${s.o}" style="flex-basis:100%">${t('reqBtn')}</button><button class="btn" data-aid="money" ${acd>0?'disabled':''}>${t('aidMoney')}</button><button class="btn" data-aid="troops" ${acd>0?'disabled':''}>${t('aidTroops')}</button><button class="btn" data-aid="gold" ${acd>0||P.res.gold<1?'disabled':''}>${t('aidGold')}</button>`:
      `<button class="btn gold" id="dProp" ${cd>0||ch<=0?'disabled':''}>${t('propose')}<br><small>${cd>0?t('dipCd',{x:cd}):P.bloc>=0&&o.bloc>=0?t('joinOther'):t('chance',{s:pct(ch)})}</small></button>
       <button class="btn" id="dGift" ${gcd>0?'disabled':''}>${t('gift')}<br><small>${fmt(giftCost())}</small></button>`}
     </div>${dipExtras(s.o)}</div>`;
  }
  if(plan)html+=`<div class="card" style="border-color:#8a3c3c"><h3 class="neg">${t('threatCard')}</h3><div>${t('threatText',{n:plan.a})}</div>
     <button class="btn red" id="rMob" style="width:100%;margin-top:8px" ${s.mob>S.month?'disabled':''}>${s.mob>S.month?t('mobilized'):t('mobilize')+' · '+fmt(mobilizeCost(P))}</button>
     <div class="note">${t('threatTips')}</div></div>`;
  if(!mine&&!ally&&(orderRoutes(i).length||regOrders(i).length)){html+=orderCardHTML(i);
  } else if(!mine&&!ally)html+=`<div class="card"><h3>${t('orderCard')}</h3><div class="note" style="margin:0">${routeIssues(i).map(x=>ROUTE_IC[x.m]+' '+issueTxt(i,x)).join('<br>')}</div></div>`;
  openSheet(flagTxt(s.o)+regName(i),html);
  document.querySelectorAll('#rgSeg button').forEach(b=>b.onclick=()=>{regSeg=b.dataset.k;renderRegion(i);});
  if(mine){if(regSeg==='mil')bindRegMil(i);else{if(CX())bindPj(()=>renderRegion(i));bindOcc(i);}}else bindDip(s.o);
  if($('#rMob'))$('#rMob').onclick=()=>mobilizeAsk(i);
  if($('#rLogi'))$('#rLogi').onclick=()=>{devSeg='logi';openTab('dev');};
  if($('#rBases'))$('#rBases').onclick=()=>{regSeg='mil';renderRegion(i);};
  if($('#rCancel'))$('#rCancel').onclick=()=>{cancelOrder(i);refresh();};
  if($('#dProp'))$('#dProp').onclick=()=>{const ch=allianceChance(s.o);
    act(t('propTitle',{n:s.o}),[[t('propC1',{s:pct(ch)}),ch>0.5],[t('propC2'),true],[t('propC4'),true],[t('propC3'),false]],()=>{const ok=proposeAlliance(s.o);toast(logText(S.log[0]),ok?'good':'bad');refresh();});};
  document.querySelectorAll('[data-req]').forEach(b=>b.onclick=()=>requestAsk(+b.dataset.req));
  if($('#dGift'))$('#dGift').onclick=()=>act(t('giftTitle',{n:s.o}),[[t('giftC1',{m:giftCost()}),false],[t('giftC2'),true]],()=>{sendGift(s.o);toast(logText(S.log[0]),'good');refresh();});
  document.querySelectorAll('[data-aid]').forEach(b=>b.onclick=()=>{const ty=b.dataset.aid,o2=aidOptions(s.o);
    const v=ty==='money'?fmt(o2.money):ty==='troops'?fmtN(o2.troops)+' '+t('soldiers').toLocaleLowerCase(LANG):fmtAmt(o2.gold)+' '+t('u_t')+' '+t('res_gold').toLocaleLowerCase(LANG);
    act(t('aidTitle',{n:s.o}),[[t('aidC1',{v}),null],[t('aidC2'),true]],()=>{sendAid(s.o,ty);toast(logText(S.log[0]),'good');refresh();});});
  bindOrder(i);
}
// fethedilen ya da kendi bolgenin ordu sayfasi
function regMilHTML(i){
  const P=P_(),s=S.reg[i],core=isCore(i),av=availableTroops(),src=depSources(i).filter(j=>j!==i),cap=regRecruitCap(i),dr=core?disbandRoom(P):Math.min(disbandRoom(P),s.dep||0);
  const here=(k)=>{const rows=facRows(k,[i]),room=facCount(i,k)<facMax(i,k)&&!facWhy(P,i,k);const used=catUsed(P,k);
    return `<div class="card" data-k="${k}"><h3>${t('fac_'+k)} <span>${facCount(i,k)}/${facMax(i,k)}</span></h3>${rows||`<div class="note" style="margin:0 0 6px">${t('noBase')}</div>`}
     ${room?`<div class="newfac"><select id="nf_${k}" style="display:none"><option value="${i}"></option></select><button class="btn small ${used?'':'gold'}" data-fnew="${k}" ${used?'disabled':''}>+ ${t('fac_'+k)}<small>${used?t('fq_month'):fmt(facCost(P,k))+' · '+t('pjMonths',{x:FAC[k].b})}</small></button></div>`:facWhy(P,i,k)&&facCount(i,k)<facMax(i,k)?`<div class="note" style="margin:0">${whyTxt(facWhy(P,i,k))}</div>`:''}</div>`;};
  return `<div class="card"><h3>🪖 ${t('rgArmy')}</h3>
   ${core?`<div class="kv"><span>${t('ready')}</span><b>${fmtN(av)}</b></div>`:''}
   <div class="kv"><span>${t('rgWork')}</span><b>${fmtN(regWork(i))}</b></div>
   <div class="kv"><span>${t('rgLandNb')}</span><b>${REG[i].lnb.filter(j=>S.reg[j].o!==S.player).map(j=>flagTxt(S.reg[j].o)+regName(j)).join(', ')||'-'}</b></div>
   <div class="note">${t(core?'rgCoreNote':'rgConqNote')}</div></div>
  ${!core?depCard(i):''}
  ${!core&&src.length?`<div class="card"><h3>🔀 ${t('mvTitle')}</h3>
   <select id="mvFrom" class="full">${src.map(j=>`<option value="${j}">${j<0?'🏠 '+t('homeland')+' · '+fmtN(av):'🏳️ '+regName(j)+' · '+fmtN(S.reg[j].dep||0)}</option>`).join('')}</select>
   <div class="numrow"><input id="mvNum" type="number" inputmode="numeric" min="0" value="0"><button class="btn small gold" id="mvGo">${t('mvBtn')}</button></div>
   <div class="note">${t('mvNote')}</div></div>`:''}
  <div class="card"><h3>🎖️ ${t('rgRecTitle')}</h3>
   <div class="kv"><span>${t('rgRecCap')}</span><b>${fmtN(cap)}</b></div>
   <div class="kv"><span>${t('rgRecCost')}</span><b>${fmt(recruitCost(P,1))}</b></div>
   <div class="numrow"><input id="rrNum" type="number" inputmode="numeric" min="0" max="${cap}" value="${Math.min(cap,10000)}"><button class="btn small gold" id="rrGo" ${cap<1?'disabled':''}>${t('rgRecBtn')}</button></div>
   <div class="numrow"><input id="rdNum" type="number" inputmode="numeric" min="0" max="${dr}" value="0"><button class="btn small" id="rdGo" ${dr<1?'disabled':''}>${t('rgDisBtn')}</button></div>
   <div class="note">${t(core?'rgRecNoteCore':'rgRecNote')}</div></div>
  ${here('lnd')}${REG[i].coast?here('nav'):''}${here('afb')}`;
}
function bindRegMil(i){const P=P_();
  bindDep(i);bindFacButtons();
  if($('#mvGo'))$('#mvGo').onclick=()=>{const from=+$('#mvFrom').value,c=readNum('mvNum',1e9);if(c<1)return;
    const cost=from<0?c*soldierUnitCost(P)*0.03:0;
    act(t('mvAsk',{r:i}),[[t('mvAskC',{v:from<0?t('homeland'):regName(from),x:''+fmtN(c)}),null],...(cost>0?[[t('depMoveC',{m:cost}),false]]:[]),[t('depAskC2'),true]],()=>{const d=moveDep(from,i,c);toast(t('mvDone',{x:''+fmtN(d)}),'good');refresh();});};
  $('#rrGo').onclick=()=>{const c=Math.min(readNum('rrNum',1e9),regRecruitCap(i));if(c<1)return;
    act(t('rgRecAsk',{r:i}),[[t('pjC1',{m:recruitCost(P,c)}),false],[t('rgRecAskC',{x:''+fmtN(c)}),true],...(isCore(i)?[]:[[t('rgRecCtrl'),false]])],()=>{recruitAt(i,c);toast(t('rgRecDone',{x:''+fmtN(c)}),'good');refresh();});};
  $('#rdGo').onclick=()=>{const c=readNum('rdNum',1e9);if(c<1)return;
    act(t('rgDisAsk',{r:i}),[[t('rgDisAskC',{x:''+fmtN(c)}),null]],()=>{const d=disbandAt(i,c);toast(t('rgDisDone',{x:''+fmtN(d)}),'good');refresh();});};
}
