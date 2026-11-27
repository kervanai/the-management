// ---------- Devlet ----------
const GCOL={w:'#6f9fd8',s:'#a78bd6',r:'#d8b98a',a:'#e06a63',u:'#4c5a70'};
function apBar(k,v,tt){const c=v<30?'var(--red)':v<50?'var(--warn)':'var(--green)';const ar=tt===undefined?'':tt>v+1?' ↑':tt<v-1?' ↓':'';
  return `<div class="grp"><span>${GI[k]}</span><div><small>${tg(k)}</small><div class="bar"><i style="width:${v}%;background:${c}"></i></div></div><em>${v.toFixed(0)}${ar}</em></div>`;}
const trN=k=>t(k)[0],trD=k=>t(k)[1];
function traitChips(r){return r.traits.map(k=>`<span class="chip ${TRAITS[k].t>0?'p':'n'}">${TRAITS[k].t>0?'▲':'▼'} ${trN(k)}</span>`).join('');}
function traitList(r){return r.traits.map(k=>`<div class="note" style="color:var(--text)"><b style="color:${TRAITS[k].t>0?'var(--green)':'var(--red)'}">${TRAITS[k].t>0?'▲':'▼'} ${trN(k)}:</b> ${trD(k)}</div>`).join('');}
function memberList(b){return `<div class="mlist">${blocMembers(b).map(m=>`<span style="${m===S.player?'color:var(--accent);border-color:var(--accent)':''}">${natName(m)}</span>`).join('')}</div>`;}
function renderState(){
  const P=P_(),e=econ(P),tot=e.pop;
  const segs=[[t('worker'),Math.max(0,e.work-e.unc*e.work/tot),GCOL.w],[t('youth'),e.students,GCOL.s],[t('retiree'),e.elderly,GCOL.r],[t('soldier'),e.army,GCOL.a],[t('uncontrolled'),e.unc,GCOL.u]];
  const blocs=S.blocs.filter(b=>b.alive&&blocMembers(b.id).length>1).sort((a,b)=>blocMembers(b.id).length-blocMembers(a.id).length);
  openSheet(natName(S.player),`
  ${CX()?dashCard():''}
  <div class="card"><h3>${t('popCard')} <span>${fmtN(tot)}</span></h3>
   <div class="stack">${segs.map(s=>`<i style="width:${s[1]/tot*100}%;background:${s[2]}"></i>`).join('')}</div>
   <div class="leg">${segs.map(s=>`<span><b style="background:${s[2]}"></b>${s[0]} ${pct(s[1]/tot)}</span>`).join('')}</div>
  </div>
  <div class="card"><h3>🤝 ${t('diplo')}</h3>
   ${P.bloc>=0?`<div><b>${blocName(P.bloc)}</b> <span class="chip p">${t('bt_'+blocType(P.bloc))}</span></div><div class="note" style="margin:0 0 4px">${t('btNote_'+blocType(P.bloc))}</div>${blocMembers(P.bloc).filter(m=>m!==S.player).map(m=>`<div class="row"><div class="tx"><b>${natName(m)}</b><small>🪖 ${fmt(nat(m).army)} · 💰 ${fmt(nat(m).treasury)}${aidPending(m)?' · ⏳ '+t('reqPendingS'):''}</small></div><button class="btn small" data-req="${m}">${t('reqBtn')}</button></div>`).join('')}<button class="btn red" id="leaveB" style="width:100%;margin-top:10px">${t('leaveBloc')}</button>`:`<div class="note" style="margin:0">${t('noBloc')}</div>`}
   <h3 style="margin-top:14px">${t('worldBlocs')}</h3>
   ${blocs.slice(0,12).map(b=>`<div class="row"><div class="tx"><b>${blocName(b.id)}</b><small>${t('bt_'+blocType(b.id))} · ${t('members',{x:blocMembers(b.id).length})}: ${blocMembers(b.id).slice(0,5).map(natName).join(', ')}${blocMembers(b.id).length>5?'…':''}</small></div></div>`).join('')}
  </div>
  ${warsCard()}
  ${powCard()}
  <div class="card"><h3>${t('admin')}</h3>
   <div class="kv"><span>${t('regionCount')}</span><b>${e.R}</b></div>
   <div class="kv"><span>${t('efficiency')}</span><b class="${e.eff<0.75?'neg':''}">${pct(e.eff)}</b></div>
   <div class="kv"><span>${t('control')}</span><b class="${e.ctrl<0.7?'warn':''}">${pct(e.ctrl)}</b></div>
   <div class="kv"><span>${t('inflation')}</span><b class="${P.infl>0.1?'neg':''}">${pct(P.infl,1)}</b></div>
  </div>
  <div class="card"><h3>${t('countryTraits')}</h3>${traitList(REG[P.cap])}</div>`);
  document.querySelectorAll('[data-req]').forEach(b=>b.onclick=()=>requestAsk(+b.dataset.req));
  bindWars();bindCol();
  if($('#leaveB'))$('#leaveB').onclick=()=>act(t('leaveTitle'),[[t('leaveC1'),false],[t('leaveC2'),false]],()=>{playerLeaveBloc();refresh();});
}
