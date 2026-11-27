// ---------- kayıt yuvaları (en fazla 3) ----------
const SLOTS_KEY='the-management-slots',SLOT_PREFIX='the-management-slot-',LAST_KEY='the-management-last';
let curSlot=null,PROD0=null;
function slotsMeta(){let m=[];try{m=JSON.parse(localStorage.getItem(SLOTS_KEY))||[];}catch(e){return [];}
  // v4.2 öncesi kayıtların ülke numaraları yeni haritaya çevrilir
  if(m.some(x=>!x.m42)){m.forEach(x=>{if(!x.m42){x.cap=mapId42(x.cap);x.player=mapId42(x.player);x.m42=1;}});writeMeta(m);}
  return m;}
function writeMeta(m){try{localStorage.setItem(SLOTS_KEY,JSON.stringify(m));}catch(e){}}
function save(){
  if(!inGame||!S||S.over||!curSlot)return false;
  try{localStorage.setItem(SLOT_PREFIX+curSlot,JSON.stringify({S,prod:REG.map(r=>r.prod)}));
    const m=slotsMeta().filter(x=>x.id!==curSlot);
    m.push({id:curSlot,m42:1,cap:S.nat[S.player].cap,player:S.player,month:S.month,size:S.opt.size,diff:S.opt.diff,mode:S.opt.mode||'bal',cx:S.opt.cx||'c',ts:Date.now()});writeMeta(m);
    try{localStorage.setItem(LAST_KEY,curSlot);}catch(e){}
    save.failed=false;return true;}
  catch(e){if(!save.failed&&typeof toast==='function')toast('⚠️ '+t('saveFail'),'bad');save.failed=true;return false;}
}
// v4.4: ay sonu kaydı başlıkta kısa bir onayla gösterilir
function saveMonth(){const ok=save();const el=$('#saveTick');if(!el||!ok)return ok;el.querySelector('span').textContent=t('saved');el.classList.add('on');clearTimeout(saveMonth._t);saveMonth._t=setTimeout(()=>el.classList.remove('on'),2200);return ok;}
// en son oynanan kayıt (ana menüdeki "Devam et")
function lastSlot(){const m=slotsMeta();if(!m.length)return null;let id=null;try{id=localStorage.getItem(LAST_KEY);}catch(e){}
  return m.find(x=>x.id===id)||m.slice().sort((a,b)=>b.ts-a.ts)[0];}
// uygulama arka plana alınınca ya da kapanırken kaydet (telefonda oyun aniden kapanabilir)
addEventListener('pagehide',()=>{try{save();}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){try{save();}catch(e){}}});
function loadSlot(id){try{const d=JSON.parse(localStorage.getItem(SLOT_PREFIX+id));if(d&&d.S){S=d.S;if(needsMerge42(S)){migrate42(S);d.prod=mergeProd42(d.prod);}d.prod.forEach((p,i)=>REG[i].prod=p);normalizeState();curSlot=id;return true;}}catch(e){}return false;}
function deleteSlot(id){try{localStorage.removeItem(SLOT_PREFIX+id);}catch(e){}writeMeta(slotsMeta().filter(x=>x.id!==id));}
function resetProd(){REG.forEach((r,i)=>r.prod={...PROD0[i]});}
function migrateOld(){
  try{const old=localStorage.getItem('the-management-save-v3');
    if(old&&!slotsMeta().length){const d=JSON.parse(old);
      if(d&&d.S&&!d.S.over){const id='s'+Date.now().toString(36);localStorage.setItem(SLOT_PREFIX+id,old);
        writeMeta([{id,cap:d.S.nat[d.S.player].cap,player:d.S.player,month:d.S.month,size:d.S.opt.size,diff:d.S.opt.diff,ts:Date.now()}]);}}
    localStorage.removeItem('the-management-save-v3');}catch(e){}
}
