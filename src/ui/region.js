// ---------- Bölge + diplomasi ----------
let lootOn=true;
function selectRegion(i){selected=i;tab='region';document.querySelectorAll('nav button').forEach(b=>b.classList.remove('on'));renderRegion(i);paintMap();}
function relLabel(v){const L=t('relLbl');return L[v<-50?0:v<-20?1:v<-5?2:v<10?3:v<40?4:5];}
function renderRegion(i){
  const r=REG[i],s=S.reg[i],o=nat(s.o),mine=s.o===S.player,P=P_();
  const ally=!mine&&sameBloc(s.o,S.player);
  const adj=!mine&&owned(S.player).some(k=>REG[k].nb.includes(i));
  const sea=!mine&&!adj&&!ally&&canReachBySea(S.player,i);
  const plan=knownPlans().find(p=>p.reg===i),order=S.orders.find(x=>x.reg===i);
  let html=`<div class="card"><h3>${mine?t('yourLand'):natName(s.o)}${s.home!==s.o?' · '+t('conquered'):''}</h3>
   <div class="kv"><span>${t('pop')}</span><b>${fmtN(s.pop)}</b></div>
   <div class="kv"><span>${t('control')}</span><b class="${s.ctrl<0.45?'neg':''}">${pct(s.ctrl)}</b></div>
   <div class="kv"><span>${t('fort')}</span><b>×${fmtDec(s.fort,1)}${s.mob>S.month?' · '+t('mobilizedS'):''}</b></div>
   ${mine?'':`<div class="kv"><span>${natName(s.o)} ${t('army')}</span><b>${fmtN(o.army)}</b></div><div class="kv"><span>${natName(s.o)} ${t('treasury')}</span><b>${fmt(o.treasury)}</b></div>`}
   <div class="kv"><span>${r.coast?t('coastal'):t('landlocked')}</span><b>${r.coast?qStars(portQ(i)):''}${o.cg&&r.coast?' 🚤':''}</b></div>
   ${facSummary(i)}
   ${mine?`<div class="btns tight"><button class="btn small" id="rLogi">${t('goLogi')}</button><button class="btn small" id="rBases">${t('goBases')}</button></div>`:''}
   ${mine&&s.home!==s.o&&s.ctrl<0.45?`<div class="note neg">${t('rebelRisk')}</div>`:''}
   <div style="margin-top:6px">${traitChips(r)}</div></div>`;
  if(mine&&CX()){html+=depCard(i)+occCard(i)+pjCard(i);}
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
  if(order)html+=`<div class="card"><h3>${t('orderGiven')}${order.both?' · '+t('navalTagBoth'):order.naval?' · '+t('navalTag'):''}${order.col?' · '+t('colTag'):''}</h3><div class="kv"><span>${t('soldiers')}</span><b>${fmtN(order.troops)}</b></div><div class="kv"><span>${t('estWin')}</span><b>${pct(orderEstimate(i,order.troops,ordMode(order)))}</b></div><button class="btn" id="rCancel" style="width:100%;margin-top:6px">${t('cancelOrderBtn')}</button><div class="note">${t('battleOnEnd')}</div></div>`;
  else if((adj||canReachBySea(S.player,i))&&!ally){html+=orderCardHTML(i);
  } else if(!mine&&!ally)html+=`<div class="note">${r.coast?t('co_sea'):t('notBorder')}</div>`;
  openSheet(flagTxt(s.o)+regName(i),html);
  if(mine){if(CX()){bindPj(()=>renderRegion(i));bindOcc(i);bindDep(i);}}else bindDip(s.o);
  if($('#rMob'))$('#rMob').onclick=()=>mobilizeAsk(i);
  if($('#rLogi'))$('#rLogi').onclick=()=>{devSeg='logi';openTab('dev');};
  if($('#rBases'))$('#rBases').onclick=()=>{armySeg='us';openTab('army');};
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
