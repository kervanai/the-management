// ---------- Bildirimler (madde 7: tüm dünya olayları) ----------
function renderLog(){
  const F=['all','me','war','dip','eco'];
  const list=S.log.filter(l=>logFilter==='all'||l.cat===logFilter).slice(0,200);
  openSheet(t('notif'),`<div class="tabs" id="lTabs">${F.map(f=>`<button data-f="${f}" class="${f===logFilter?'on':''}">${t('f_'+f)}</button>`).join('')}</div>`+
    (list.map(l=>`<div class="log ${l.type}"><time>${dateStr(l.m)}</time><span>${logText(l)}</span></div>`).join('')||`<p class="note">${t('noNotif')}</p>`));
  document.querySelectorAll('#lTabs button').forEach(b=>b.onclick=()=>{logFilter=b.dataset.f;renderLog();});
}
