function lvPips(lv,max){return `<span class="lvp">${Array.from({length:max||5},(_,k)=>`<i class="${k<lv?'on':''}"></i>`).join('')}</span>`;}
function facName(i,f,k){return `${regName(i)} · ${t('fac_'+f.k)} ${k}`;}
function facState(f){if(!facReady(f))return `<span class="warn">${t('fq_buildN',{x:f.b-S.month})}</span>`;if(f.up!==undefined)return `<span class="warn">${t('fq_upN',{x:f.lv+1,y:f.up-S.month})}</span>`;return '';}
function whyTxt(w){return w?t(w):'';}
function facRows(k,regs){
  const P=P_(),list=natFacs(S.player,k,regs),uk=FAC_UNIT[k],seen={};
  return list.map(({i,f})=>{const fidx=seen[i]=(seen[i]===undefined?0:seen[i]+1);
    const vk=FAC_VEH[k];if(vk)return vehRowHTML(P,i,f,k,fidx);
    const upW=facUpWhy(P,f),unW=unitWhy(P,f),full=uk&&f.u.length>=facSlots(f);
    const units=uk&&uk!=='ship'?`<div class="uchips">${f.u.map((u,j)=>`<button class="uchip" data-uup="${i}:${k}:${fidx}:${j}" ${unW||u.lv>=UNIT_MAXLV?'disabled':''} aria-label="${t('u_'+uk)} ${u.lv}">${UNIT[uk].i}<b>${u.lv}</b></button>`).join('')}</div>`:'';
    const cap=PWR[k]?`⚡ +${pct(plantOut(i,f)||PWR[k].o*f.lv*PWR[k].mul(i))}`:k==='lnd'?`🪖 ${fmt(LND_CAP[f.lv]*lndBaseCap(P))}`:uk?`${UNIT[uk].i} ${f.u.length}/${facSlots(f)}`:'';
    return `<div class="frm"><div class="tx"><b>${facName(i,f,fidx+1)}</b><small>${lvPips(f.lv)} ${cap} ${facState(f)}</small></div>
      ${units}
      <div class="btns tight">
       <button class="btn small" data-fup="${i}:${fidx}:${k}" ${upW?'disabled':''}>⬆ ${f.lv>=FAC_MAXLV?t('max'):t('lvTo',{x:f.lv+1})}<small>${upW?whyTxt(upW):fmt(facUpCost(P,f))}</small></button>
       ${uk?`<button class="btn small gold" data-ubuy="${i}:${fidx}:${k}" ${unW||full?'disabled':''}>+ ${UNIT[uk].i} ${t('u_'+uk)}<small>${full?t('fq_full'):unW?whyTxt(unW):fmt(unitCost(P,uk))}</small></button>`:''}
      </div></div>`;}).join('');
}
const VEH_Q={tank:[10,50],war:[1,5],jet:[5,20]};
function vehRowHTML(P,i,f,k,fidx){const vk=FAC_VEH[k],V=VEH[vk],upW=facUpWhy(P,f),room=vehRoom(f),cap=vehCap(f);
  const qs=[...VEH_Q[vk].filter(q=>q<room),room].filter((q,j,a)=>q>0&&a.indexOf(q)===j);
  return `<div class="frm"><div class="tx"><b>${facName(i,f,fidx+1)}</b><small>${lvPips(f.lv)} ${V.i} ${fmtN(f.n||0)}/${fmtN(cap)}${k==='lnd'?` · 🪖 ${fmt(LND_CAP[f.lv]*lndBaseCap(P))}`:''} ${facState(f)}</small>
    <small class="mute">${facReady(f)?t('vehMonth',{x:''+fmtN(Math.max(0,vehMonthCap(f)-vehBought(f)))}):''}${k==='nav'?' · '+t('rangeKm',{x:''+fmtN(SEA_KM[f.lv])}):k==='afb'?' · '+t('rangeKm',{x:''+fmtN(AIR_KM[f.lv])}):''}</small></div>
    <div class="btns tight">
     <button class="btn small" data-fup="${i}:${fidx}:${k}" ${upW?'disabled':''}>⬆ ${f.lv>=FAC_MAXLV?t('max'):t('lvTo',{x:f.lv+1})}<small>${upW?whyTxt(upW):fmt(facUpCost(P,f))}</small></button>
     ${qs.length?qs.map(q=>`<button class="btn small gold" data-vbuy="${i}:${fidx}:${k}:${q}">+${fmtN(q)} ${V.i}<small>${fmt(vehCost(P,vk,q))}</small></button>`).join(''):`<button class="btn small" disabled>${V.i}<small>${(f.n||0)>=cap?t('fq_full'):!facReady(f)?t('fq_build'):t('vehMonthFull')}</small></button>`}
    </div></div>`;}
function newFacRow(k){
  const P=P_(),regs=owned(S.player).filter(i=>!facWhy(P,i,k)||facWhy(P,i,k)==='fq_month').filter(i=>(k!=='port'&&k!=='nav')||REG[i].coast).filter(i=>facCount(i,k)<facMax(i,k));
  const used=catUsed(P,k);
  if(!regs.length)return `<div class="note">${t('fq_noRoom')}</div>`;
  return `<div class="newfac"><select id="nf_${k}">${regs.map(i=>`<option value="${i}">${regName(i)} (${facCount(i,k)}/${facMax(i,k)})</option>`).join('')}</select>
    <button class="btn small ${used?'':'gold'}" data-fnew="${k}" ${used?'disabled':''}>+ ${t('fac_'+k)}<small>${used?t('fq_month'):fmt(facCost(P,k))+' · '+t('pjMonths',{x:FAC[k].b})}</small></button></div>`;
}
function catLine(k){const P=P_();return catUsed(P,k)?`<span class="chip n">${t('catDone')}</span>`:`<span class="chip p">${t('catFree')}</span>`;}
function logiCards(){
  const P=P_(),e=econ(P),X=e.X||0,regs=owned(S.player);
  const ch=[['exp',e.inc.exp,'#8f9bb0'],['xl',e.inc.xl,'#c9a67a'],['xs',e.inc.xs,'#6f9fd8'],['xa',e.inc.xa,'#b9c4d6']];
  const tot=ch.reduce((a,c)=>a+c[1],0)||1;
  const ships=shipsAll(S.player),sea=ships.filter(x=>x.u.v),avgS=sea.reduce((a,x)=>a+x.u.v.pay/x.u.v.mo,0);
  const coast=regs.some(i=>REG[i].coast),pq=natPortQ(S.player),cap=truckCap(P),strait=straitIncome(P,regs,e.base)*Math.pow(P.price,0.95);
  const maxPorts=regs.reduce((a,i)=>a+facMax(i,'port'),0),maxApt=regs.reduce((a,i)=>a+facMax(i,'apt'),0);
  const bestQ=regs.filter(i=>REG[i].coast).reduce((a,i)=>Math.max(a,portQ(i)),0);
  return `
  <div class="card"><h3>${t('lgTitle')} <span class="pos">+${fmt(tot)}${t('perMo')}</span></h3>
   <div class="mix">${ch.filter(c=>c[1]>0).map(c=>`<i style="width:${c[1]/tot*100}%;background:${c[2]}"></i>`).join('')}</div>
   ${ch.map(c=>`<div class="kv"><span><b class="dot" style="background:${c[2]}"></b>${t('inc_'+c[0])}</span><b>${fmt(c[1])} <small class="mute">${pct(c[1]/tot)}</small></b></div>`).join('')}
   ${sea.length?`<div class="kv"><span>${t('lgSeaAvg')}</span><b class="pos">~${fmt(avgS)}${t('perMo')}</b></div>`:''}
   <div class="kv"><span>${t('lgPot')}</span><b>${fmt(X)}</b></div>
   ${coast?`<div class="kv"><span>${t('lgPortQ')}</span><b>${qStars(pq||bestQ)}</b></div><div class="kv"><span>${t('lgQEffL')}</span><b class="${(pq||bestQ)>=1?'pos':'neg'}">${((pq||bestQ)>=1?'+':'-')+pct(Math.abs((pq||bestQ)-1))}</b></div>`:''}
   <div class="kv"><span>${t('inc_port')}</span><b class="pos">+${fmt(e.inc.port)}</b></div>
   ${strait>0?`<div class="kv"><span>${t('straitInc')}</span><b class="pos">+${fmt(strait)}</b></div>`:''}
   ${blockFactor(S.player)?`<div class="note neg">${t('blkWarn')}</div>`:''}
   <div class="note">${t('lgNote')}</div></div>
  ${coast?`<div class="card"><h3>${t('lgPorts')} <span>${natFacs(S.player,'port').length}/${maxPorts} ${catLine('port')}</span></h3>
   ${facRows('port')||`<div class="note" style="margin:0 0 6px">${t('noPortYet')}</div>`}
   ${newFacRow('port')}
   <div class="note">${t('lgPortNote')}</div></div>
  <div class="card"><h3>${t('lgShips')} <span>${sea.length}/${ships.length} ${t('atSea')}</span></h3>
   <div class="switch"><span>${t('autoShip')}<br><small class="mute">${t(P.autoShip!==false?'autoShipOn':'autoShipOff')}</small></span><button class="toggle ${P.autoShip!==false?'on':''}" id="lgAuto" aria-label="auto"></button></div>
   ${ships.length?ships.slice(0,24).map((x,j)=>`<div class="row"><span class="ic">🚢</span><div class="tx">${x.u.v?`<b>→ ${flagHTML(x.u.v.to,14)} ${natName(x.u.v.to)}</b><small>${t('voyLeft',{x:Math.max(0,x.u.v.back-S.month)})} · <span class="pos">+${fmt(x.u.v.pay)}</span></small>${prog(1-(x.u.v.back-S.month)/x.u.v.mo,'var(--accent)')}`:`<b>${t('shipIdle')}</b><small>${regName(x.i)}${facReady(x.f)?'':' · '+t('fq_build')}</small>`}</div>
     ${!x.u.v&&facReady(x.f)?`<button class="btn small" data-route="${j}">${t('routePick')}</button>`:''}</div>`).join('')+(ships.length>24?`<div class="note">+${ships.length-24}</div>`:''):`<div class="note" style="margin:0">${t('noShips')}</div>`}
   <div class="note">${t('shipNote')}</div></div>`:`<div class="card"><h3>${t('lgPorts')}</h3><div class="note" style="margin:0">${t('lgLandlocked')}</div></div>`}
  <div class="card"><h3>${t('lgAir')} <span>${natFacs(S.player,'apt').length}/${maxApt} ${catLine('apt')}</span></h3>
   ${facRows('apt')||`<div class="note" style="margin:0 0 6px">${t('noAptYet')}</div>`}
   ${newFacRow('apt')}
   <div class="kv"><span>${t('lgTourB')}</span><b class="pos">+${pct(Math.min(1,regs.reduce((a,i)=>a+(S.reg[i].fac||[]).filter(f=>f.k==='apt'&&facReady(f)).reduce((b,f)=>b+f.lv*APT_TOUR*airQ(i),0),0)))}</b></div>
   <div class="note">${t('lgAirNote')}</div></div>
  <div class="card"><h3>${t('lgTrucks')} <span>${fmtN(P.trk||0)}/${fmtN(cap)}</span></h3>
   ${cap?`<div class="kv"><span>${t('inc_xl')}</span><b class="pos">+${fmt(e.inc.xl)}</b></div>
   <div class="mlist" style="margin:4px 0 6px">${landPartners(S.player).map(m=>`<span>${flagHTML(m,13)} ${natName(m)}${sameBloc(m,S.player)?' 🤝':hasTA(m,S.player)?' 📜':''}</span>`).join('')}</div>
   <div class="btns tight">${[1,5,10].map(c=>`<button class="btn small" data-trk="${c}" ${truckRoom(P)<c?'disabled':''}>+${c} 🚚<small>${fmt(truckCost(P,c))}</small></button>`).join('')}</div>
   <div class="note">${t('trkRoom',{x:truckRoom(P)})}</div>`:`<div class="note" style="margin:0">${t('noLandNb')}</div>`}
   <div class="note">${t('trkNote')}</div></div>`;
}
function qStars(q){const n=q>=1.45?5:q>=1.2?4:q>=0.95?3:q>=0.7?2:1;return '★'.repeat(n)+'☆'.repeat(5-n);}
function facAt(i,k,idx){return (S.reg[i].fac||[]).filter(f=>f.k===k)[idx];}
function bindFacButtons(){
  const P=P_();
  document.querySelectorAll('[data-fup]').forEach(b=>b.onclick=()=>{const [i,idx,k]=b.dataset.fup.split(':');const f=facAt(+i,k,+idx);if(!f)return;const c=facUpCost(P,f);
    act(t('fupTitle',{v:t('fac_'+k),r:+i,x:f.lv+1}),[[t('pjC1',{m:c}),false],[t('fupC2',{x:FAC[k].upm||(f.lv+1)}),null],[t('fupC3_'+k),true],...(PWR[k]?[[t('pbLine',{x:plantPayback(P,+i,k,f)}),null]]:[]),[t('catRule'),null]],()=>{upgradeFac(P,+i,f);toast(t('fupDone',{v:t('fac_'+k)}),'good');refresh();});});
  document.querySelectorAll('[data-ubuy]').forEach(b=>b.onclick=()=>{const [i,idx,k]=b.dataset.ubuy.split(':');const f=facAt(+i,k,+idx);if(!f)return;const uk=FAC_UNIT[k],c=unitCost(P,uk);
    act(t('ubuyTitle',{v:t('u_'+uk)}),[[t('pjC1',{m:c}),false],[t('ubuyC_'+uk),true],[t('unitRule'),null]],()=>{buyUnit(P,+i,f);toast(t('ubuyDone',{v:t('u_'+uk)}),'good');refresh();});});
  document.querySelectorAll('[data-uup]').forEach(b=>b.onclick=()=>{const [i,k,idx,j]=b.dataset.uup.split(':');const f=facAt(+i,k,+idx);if(!f)return;const uk=FAC_UNIT[k],u=f.u[+j],c=unitUpCost(P,uk,u);
    act(t('uupTitle',{v:t('u_'+uk),x:u.lv+1}),[[t('pjC1',{m:c}),false],[t('uupC_'+uk),true],[t('unitRule'),null]],()=>{upUnit(P,+i,f,+j);toast(t('uupDone',{v:t('u_'+uk)}),'good');refresh();});});
  document.querySelectorAll('[data-vbuy]').forEach(b=>b.onclick=()=>{const [i,idx,k,q]=b.dataset.vbuy.split(':');const f=facAt(+i,k,+idx);if(!f)return;const vk=FAC_VEH[k],c=+q,cost=vehCost(P,vk,c);
    act(t('vbuyTitle',{x:''+fmtN(c),v:t('vehN_'+vk)}),[[t('pjC1',{m:cost}),false],[t('vbuyC_'+vk),true],...(VEH[vk].crew?[[t('vbuyCrew',{x:''+fmtN(c*VEH[vk].crew)}),null]]:[]),[t('vbuyUk',{m:revOf(P)*VEH[vk].uk*c}),false]],
      ()=>{buyVeh(P,+i,f,c);toast(t('vbuyDone',{x:''+fmtN(c),v:t('vehN_'+vk)}),'good');refresh();});});
  document.querySelectorAll('[data-fnew]').forEach(b=>b.onclick=()=>{const k=b.dataset.fnew,sel=$('#nf_'+k);if(!sel)return;const i=+sel.value,c=facCost(P,k);
    act(t('fnewTitle',{v:t('fac_'+k),r:i}),[[t('pjC1',{m:c}),false],[t('pjMonths',{x:FAC[k].b}),null],[t('fnewC_'+k),true],[t('catRule'),null]],()=>{buildFac(P,i,k);toast(t('fnewDone',{v:t('fac_'+k),r:i}),'good');refresh();});});
}
function bindLogi(){
  const P=P_();bindFacButtons();
  if($('#lgAuto'))$('#lgAuto').onclick=()=>{P.autoShip=P.autoShip===false?true:false;if(P.autoShip)autoShips(P);refresh();};
  document.querySelectorAll('[data-trk]').forEach(b=>b.onclick=()=>{const c=+b.dataset.trk,cost=truckCost(P,c);
    act(t('trkTitle',{x:c}),[[t('pjC1',{m:cost}),false],[t('trkC2'),true],[t('trkC3',{x:truckRoom(P)}),null]],()=>{buyTrucks(P,c);toast(t('trkDone',{x:c}),'good');refresh();});});
  document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>routeAsk(+b.dataset.route));
}
function routeAsk(j){
  const P=P_(),x=shipsAll(S.player)[j];if(!x||x.u.v)return;
  {const e0=econ(P);P._X=tradeBase(e0.X,e0.base);}const ds=shipDests(P).slice(0,30),sat=seaSat(P);
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('routeTitle')}</h2><div class="note" style="margin:0 0 8px">${t('routeNote')}</div>
   <div class="rlist">${ds.map(d=>{const load=destLoad(S.player,d.id),full=load>=d.cap;return `<button class="rbtn" data-dest="${d.id}" ${full?'disabled':''}>
     <span class="rn">${flagHTML(d.id,16)} <b>${natName(d.id)}</b>${sameBloc(d.id,S.player)?' 🤝':hasTA(d.id,S.player)?' 📜':''}</span>
     <span class="rm">${t('kmFmt',{x:Math.round(d.km/100)*100})} · ${t('voyMo',{x:d.mo})} · ${load}/${d.cap}</span>
     <span class="rp pos">+${fmt(d.pay*sat)}<small>${fmt(d.pay*sat/d.mo)}${t('perMo')}</small></span></button>`;}).join('')||`<div class="note">${t('noDest')}</div>`}</div>
   <button class="btn" id="rtNo" style="width:100%;margin-top:8px">${t('cancel')}</button></div></div>`;
  $('#rtNo').onclick=()=>$('#modalRoot').innerHTML='';
  document.querySelectorAll('[data-dest]').forEach(b=>b.onclick=()=>{const d=ds.find(z=>z.id===+b.dataset.dest);if(sendShip(P,x.u,d)){addLog('L_shipOut',{n:d.id,x:d.mo},'','eco');toast(t('shipSent',{n:d.id,x:d.mo}),'good');}$('#modalRoot').innerHTML='';refresh();});
}
function facSummary(i){const fs=S.reg[i].fac||[];if(!fs.length)return '';const g={};for(const f of fs){g[f.k]=g[f.k]||{c:0,lv:0,b:0};g[f.k].c++;g[f.k].lv=Math.max(g[f.k].lv,f.lv);if(!facReady(f))g[f.k].b++;}
  return `<div class="mlist">${['port','apt','lnd','nav','afb'].filter(k=>g[k]).map(k=>`<span>${FAC[k].i} ${t('fac_'+k)} ×${g[k].c}${g[k].b?' ⏳':''}</span>`).join('')}</div>`;}

function pwrCard(){
  const P=P_(),e=econ(P),regs=owned(S.player),pn=pwrNat(S.player,regs);
  const rows=PWR_K.map(k=>facRows(k)).join('');
  const types=PWR_K.map(k=>{const cand=regs.filter(i=>facCount(i,k)<facMax(i,k));const why=cand.length?plantWhy(P,cand[0],k):'fq_max';const blocked=why&&why!=='fq_month';
    const pb=cand.length&&!blocked?plantPayback(P,cand[0],k):0;
    return `<div class="frm"><div class="tx"><b>${PWR[k].i} ${t('fac_'+k)}</b><small>${t('pwPer',{s:pct(PWR[k].o*(cand.length?PWR[k].mul(cand[0]):1))})}${pb?' · '+t('pbLine',{x:pb}):''}${blocked?' · <span class="warn">'+t(why)+'</span>':''}</small></div>
     ${cand.length&&!blocked?`<div class="newfac">${cand.length>1?`<select id="np_${k}">${cand.map(i=>`<option value="${i}">${regName(i)} (${facCount(i,k)}/${facMax(i,k)})</option>`).join('')}</select>`:`<input type="hidden" id="np_${k}" value="${cand[0]}">`}
      <button class="btn small gold" data-pnew="${k}" ${catUsed(P,k)?'disabled':''}>+ ${t('pwBuild')}<small>${catUsed(P,k)?t('fq_month'):fmt(facCost(P,k))+' · '+t('pjMonths',{x:PWR[k].b})}</small></button></div>`:''}</div>`;}).join('');
  return `<div class="card"><h3>${t('pwTitle')} <span>${catLine('sol')}</span></h3>
   <div class="kv"><span>${t('pwOut')}</span><b class="pos">${pct(pn.out)}</b></div>
   <div class="kv"><span>${t('enInd')}</span><b>${pct(Math.min(e.en.er,9))}</b></div>
   ${e.costs.pwr>0?`<div class="kv"><span>${t('cost_pwr')}</span><b class="neg">-${fmt(e.costs.pwr)}</b></div>`:''}
   ${rows?`<div class="subh">${t('pwMine')}</div>${rows}`:''}
   <div class="subh">${t('pwNew')}</div>${types}
   <div class="note">${t('pwNote')}</div></div>`;
}
function bindPwr(){
  const P=P_();bindFacButtons();
  document.querySelectorAll('[data-pnew]').forEach(b=>b.onclick=()=>{const k=b.dataset.pnew,i=+$('#np_'+k).value,c=facCost(P,k);
    act(t('fnewTitle',{v:t('fac_'+k),r:i}),[[t('pjC1',{m:c}),false],[t('pjMonths',{x:PWR[k].b}),null],[t('pwPer',{s:pct(PWR[k].o*PWR[k].mul(i))}),true],[t('pbLine',{x:plantPayback(P,i,k)}),null],[t('catRuleP'),null]],
      ()=>{buildFac(P,i,k);toast(t('fnewDone',{v:t('fac_'+k),r:i}),'good');refresh();});});
}
