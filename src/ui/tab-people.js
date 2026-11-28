// ---------- Halk ----------
function effChips(eff){return Object.entries(eff).map(([g,v])=>`<span class="${v>0?'pos':'neg'}">${GI[g]}${v>0?'+':''}${v}</span>`).join(' ');}
function renderPeople(){
  const P=P_(),e=econ(P),tt=P.target||apTargets(P,e),sup=support(P,e),le=S.nextElection-S.month;
  const active={};for(const m of S.mods)if(m.src){active[m.src]=Math.max(active[m.src]||0,m.t);}
  openSheet(t('tabPeople'),`
  <div class="card"><h3>${t('approval')} <span class="${sup<50?'neg':'pos'}">${t('poll',{s:pct(sup/100,1)})}</span></h3>
   ${['w','s','r','a'].map(k=>apBar(k,P.ap[k],tt[k])).join('')}
   <div class="note">${t('peopleNote',{x:le})}</div>${(()=>{const ct=confT(),lc=ct&&S.nextConf>S.month?S.nextConf-S.month:1e9,rp=BAL.riot.p[S.opt.diff]||0;
     const a=[];if(lc<le)a.push(t('confNote',{x:lc,t:ct}));if(rp>0)a.push(t('riotNote',{t:BAL.riot.t}));if(BAL.fat[S.opt.diff]>0)a.push(t('fatigueNote'));a.push(t('voteNoise'));return `<div class="note">${a.join(' · ')}</div>`;})()}
  </div>
  <div class="card"><h3>${t('campaigns')} <span>${t('campNote')}</span></h3>
   <div class="mgrid">${MEDIA.map(m=>{const rd=mediaReady(m);const cd=(S.cool[m.id]||0)-S.month;
     return `<button class="mcard" data-m="${m.id}" ${rd?'':'disabled'}><span class="ic">${m.i}</span><b>${t('m_'+m.id)}</b><span class="ef">${effChips(m.eff)}</span>
     <small>${t('lasts',{x:m.t})} · ${fmt(mediaCost(P,m))}</small>${active[m.id]?`<small class="pos">${t('active',{x:active[m.id]})}</small>`:!rd?`<small>${t('cooldown',{x:cd})}</small>`:''}</button>`}).join('')}</div>
  </div>
  ${CX()?promCard():''}`);
  bindProm();
  document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{
    const m=MEDIA.find(x=>x.id===b.dataset.m);const c=mediaCost(P,m);
    const lines=[[t('campCost',{m:c}),false],...Object.entries(m.eff).map(([g,v])=>[t('campEff',{g:GI[g]+' '+tg(g),x:m.t,v:(v>0?'+':'')+v}),v>0]),[t('campCd',{x:m.cd}),null]];
    if(m.clear)lines.push([t('campClear'),true]);
    act(`${m.i} ${t('m_'+m.id)}`,lines,()=>{useMedia(P,m);toast(t('campStarted',{i:m.i,n:t('m_'+m.id)}),'good');refresh();});
  });
}
