// en fazla 3 kayit yuvasi. her yuva: <id>.sav (son), <id>.bak (bir onceki), <id>.y<ay>.sav (yillik, son 3)
const MAX_SLOTS=3,KEEP_YEARLY=3,EMERG_KEY='tm-emerg',LEGACY_META='the-management-slots',LEGACY_SLOT='the-management-slot-',LEGACY_LAST='the-management-last';
let curSlot=null,PROD0=null,META=[],LAST=null,saveErr=false;
let wq=Promise.resolve();
const queue=fn=>(wq=wq.then(fn,fn));

function slotsMeta(){return META.map(x=>({...x}));}
function lastSlot(){if(!META.length)return null;return META.find(x=>x.id===LAST)||META.slice().sort((a,b)=>b.ts-a.ts)[0];}
function slotMetaOf(id){return {id,m42:1,cap:S.nat[S.player].cap,player:S.player,month:S.month,size:S.opt.size,diff:S.opt.diff,mode:S.opt.mode||'bal',cx:S.opt.cx||'c',ts:Date.now()};}
function setMeta(m){META=META.filter(x=>x.id!==m.id);META.push(m);}

async function writeIndex(){try{await Store.fs.write('index.json',JSON.stringify({v:1,last:LAST,slots:META}));}catch(e){}}

async function writeSlotText(id,text,meta,month){
  await Store.init();const fs=Store.fs;
  await fs.write(id+'.tmp',text);
  if((await fs.read(id+'.tmp'))!==text)throw new Error('kayit dogrulanamadi');
  const names=await fs.list();
  if(names.includes(id+'.sav'))await fs.move(id+'.sav',id+'.bak');
  await fs.move(id+'.tmp',id+'.sav');
  if(month>0&&month%12===0&&!names.includes(id+'.y'+month+'.sav')){
    await fs.write(id+'.y'+month+'.sav',text);
    const ys=names.concat(id+'.y'+month+'.sav').filter(n=>n.startsWith(id+'.y')).map(n=>+n.slice(id.length+2,-4)).sort((a,b)=>b-a);
    for(const m of ys.slice(KEEP_YEARLY))await fs.del(id+'.y'+m+'.sav');
  }
  setMeta(meta);await writeIndex();
}

function save(){
  if(!inGame||!S||S.over||!curSlot)return false;
  let json;try{json=JSON.stringify({S,prod:REG.map(r=>r.prod)});}catch(e){return false;}
  const id=curSlot,meta=slotMetaOf(id),month=S.month;
  LAST=id;setMeta(meta);
  try{localStorage.setItem(EMERG_KEY,JSON.stringify({id,meta,json}));}catch(e){}
  queue(async()=>{
    try{const text=await packSave(json,meta);await writeSlotText(id,text,meta,month);
      try{const e=JSON.parse(localStorage.getItem(EMERG_KEY)||'null');if(e&&e.id===id&&e.meta.ts===meta.ts)localStorage.removeItem(EMERG_KEY);}catch(e){}
      saveErr=false;cloudPush(id,text);}
    catch(e){if(!saveErr&&typeof toast==='function')toast('⚠️ '+t('saveFail'),'bad');saveErr=true;}
  });
  return true;
}
function saveMonth(){const ok=save();if(S&&S.month>0&&S.month%12===0&&!S.over)Track.ev('year',{...gameInfo(),y:S.month/12,regions:owned(S.player).length});const el=$('#saveTick');if(!el||!ok)return ok;el.querySelector('span').textContent=t('saved');el.classList.add('on');clearTimeout(saveMonth._t);saveMonth._t=setTimeout(()=>el.classList.remove('on'),2200);return ok;}
function flushSaves(){return wq.then(()=>cloudFlush());}

async function readSlotFile(name){const text=await Store.fs.read(name);if(!text)return null;const r=await unpackSave(text);return r?{...r,text}:null;}
function applyPayload(json,id){
  const d=JSON.parse(json);if(!d||!d.S)return false;
  S=d.S;if(needsMerge42(S)){migrate42(S);d.prod=mergeProd42(d.prod);}
  d.prod.forEach((p,i)=>REG[i].prod=p);normalizeState();curSlot=id;LAST=id;return true;
}
async function loadSlot(id){
  await Store.init();await wq;
  const names=await Store.fs.list();
  const order=[id+'.sav',id+'.bak',...names.filter(n=>n.startsWith(id+'.y')).sort((a,b)=>+b.slice(id.length+2,-4)-+a.slice(id.length+2,-4))];
  for(const n of order){
    if(!names.includes(n))continue;
    const r=await readSlotFile(n);
    try{if(r&&applyPayload(r.json,id)){if(n!==id+'.sav')toast('↩️ '+t('loadedBackup'),'warn');writeIndex();return true;}}catch(e){}
  }
  toast('⚠️ '+t('loadFail'),'bad');return false;
}
function deleteSlot(id){
  META=META.filter(x=>x.id!==id);if(LAST===id)LAST=null;
  return queue(async()=>{const fs=Store.fs;for(const n of await fs.list())if(n.startsWith(id+'.'))await fs.del(n);await writeIndex();await cloudForget(id);});
}
function resetProd(){REG.forEach((r,i)=>r.prod={...PROD0[i]});}

async function listBackups(id){
  const names=await Store.fs.list(),out=[];
  for(const n of names){if(n!==id+'.bak'&&!(n.startsWith(id+'.y')&&n.endsWith('.sav')))continue;
    const text=await Store.fs.read(n);let env=null;try{env=JSON.parse(text);}catch(e){}
    if(env&&env.meta)out.push({name:n,month:env.meta.month,ts:env.ts});}
  return out.sort((a,b)=>b.month-a.month);
}
async function restoreBackup(id,name){
  const r=await readSlotFile(name);if(!r)return false;
  const meta={...r.env.meta,id,ts:Date.now()};
  await queue(()=>writeSlotText(id,r.text,meta,0));return true;
}

async function exportSlot(id){
  await wq;const text=await Store.fs.read(id+'.sav');if(!text)return false;
  const m=META.find(x=>x.id===id)||{};const file=`the-management-${(REG[m.cap]||{}).iso||'save'}-${m.month||0}.tmsave`.toLowerCase();
  if(CAP){
    const F=capPlugin('Filesystem'),Sh=capPlugin('Share');
    const w=await F.writeFile({path:'export/'+file,directory:'CACHE',encoding:'utf8',data:text,recursive:true});
    try{await Sh.share({title:'The Management',files:[w.uri]});}catch(e){}
    return true;
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}));a.download=file;
  document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);return true;
}
async function importSaveText(text){
  const r=await unpackSave(text);if(!r)return {ok:false,why:'bad'};
  try{const d=JSON.parse(r.json);if(!d.S||!d.S.nat||!Array.isArray(d.prod))return {ok:false,why:'bad'};}catch(e){return {ok:false,why:'bad'};}
  if(META.length>=MAX_SLOTS)return {ok:false,why:'full'};
  const id='s'+Date.now().toString(36),meta={...r.env.meta,id,ts:Date.now()};
  await queue(()=>writeSlotText(id,text,meta,0));
  return {ok:true,id};
}
function pickSaveFile(){return new Promise(ok=>{const i=document.createElement('input');i.type='file';i.accept='.tmsave,application/json,application/octet-stream,text/plain';
  i.onchange=()=>{const f=i.files&&i.files[0];if(!f){ok(null);return;}f.text().then(ok,()=>ok(null));};i.click();});}

// iCloud esitleme: yerel kayit her zaman once yazilir, bulut ikinci kopya
const cloudWait={};
function cloudPush(id,text){if(!Cloud.on)return;clearTimeout(cloudWait[id]&&cloudWait[id].t);cloudWait[id]={text,t:setTimeout(()=>{delete cloudWait[id];Cloud.write(id+'.sav',text);},15000)};}
async function cloudFlush(){for(const id of Object.keys(cloudWait)){const w=cloudWait[id];clearTimeout(w.t);delete cloudWait[id];await Cloud.write(id+'.sav',w.text);}}
async function cloudTomb(){try{return JSON.parse(await Cloud.read('deleted.json'))||{};}catch(e){return {};}}
async function cloudForget(id){if(!Cloud.on)return;const tb=await cloudTomb();tb[id]=Date.now();await Cloud.write('deleted.json',JSON.stringify(tb));await Cloud.del(id+'.sav');}
async function cloudSync(){
  if(!Cloud.on)return false;
  let changed=false;const tb=await cloudTomb(),files=await Cloud.list();
  for(const m of META.slice())if(tb[m.id]&&tb[m.id]>=m.ts){await deleteSlot(m.id);changed=true;}
  for(const f of files){
    if(!f.name.endsWith('.sav')||f.local===false)continue;
    const id=f.name.slice(0,-4);if(tb[id])continue;
    const text=await Cloud.read(f.name);if(!text)continue;
    let env;try{env=JSON.parse(text);}catch(e){continue;}
    const mine=META.find(x=>x.id===id);
    if(!env.meta||(mine&&mine.ts>=env.meta.ts))continue;
    if(!(await unpackSave(text)))continue;
    if(!mine&&META.length>=MAX_SLOTS)continue;
    await queue(()=>writeSlotText(id,text,{...env.meta,id},0));changed=true;
  }
  const have=new Set(files.map(f=>f.name));
  for(const m of META)if(!have.has(m.id+'.sav')){const text=await Store.fs.read(m.id+'.sav');if(text)await Cloud.write(m.id+'.sav',text);}
  return changed;
}

async function rebuildIndex(){
  const names=await Store.fs.list();META=[];
  for(const n of names){if(!/^s[0-9a-z]+\.sav$/.test(n))continue;try{const env=JSON.parse(await Store.fs.read(n));if(env&&env.meta)setMeta({...env.meta,id:n.slice(0,-4)});}catch(e){}}
}
async function migrateOld(){
  let m=[];try{m=JSON.parse(localStorage.getItem(LEGACY_META))||[];}catch(e){}
  try{const old=localStorage.getItem('the-management-save-v3');if(old&&!m.length){const d=JSON.parse(old);if(d&&d.S&&!d.S.over){const id='s'+Date.now().toString(36);localStorage.setItem(LEGACY_SLOT+id,old);m=[{id,cap:d.S.nat[d.S.player].cap,player:d.S.player,month:d.S.month,size:d.S.opt.size,diff:d.S.opt.diff,ts:Date.now()}];}}
    localStorage.removeItem('the-management-save-v3');}catch(e){}
  if(!m.length)return;
  let last=null;try{last=localStorage.getItem(LEGACY_LAST);}catch(e){}
  for(const x of m){
    if(!x.m42){x.cap=mapId42(x.cap);x.player=mapId42(x.player);x.m42=1;}
    if(META.some(y=>y.id===x.id))continue;
    const json=localStorage.getItem(LEGACY_SLOT+x.id);if(!json)continue;
    try{const text=await packSave(json,x);await queue(()=>writeSlotText(x.id,text,x,0));}catch(e){continue;}
  }
  if(m.every(x=>META.some(y=>y.id===x.id))){for(const x of m)localStorage.removeItem(LEGACY_SLOT+x.id);localStorage.removeItem(LEGACY_META);localStorage.removeItem(LEGACY_LAST);}
  if(last&&META.some(y=>y.id===last))LAST=last;
  await writeIndex();
}
async function recoverEmergency(){
  let e=null;try{e=JSON.parse(localStorage.getItem(EMERG_KEY)||'null');}catch(x){}
  if(!e||!e.id||!e.json)return;
  const mine=META.find(x=>x.id===e.id);
  if(!mine||mine.ts<e.meta.ts){try{const text=await packSave(e.json,e.meta);await queue(()=>writeSlotText(e.id,text,e.meta,0));LAST=e.id;await writeIndex();}catch(x){return;}}
  try{localStorage.removeItem(EMERG_KEY);}catch(x){}
}

async function savesInit(){
  await Store.init();
  try{const ix=JSON.parse(await Store.fs.read('index.json'));if(ix&&Array.isArray(ix.slots)){META=ix.slots;LAST=ix.last||null;}else await rebuildIndex();}
  catch(e){await rebuildIndex();}
  await migrateOld();
  await recoverEmergency();
  await Energy.restore();
  await cloudSync().catch(()=>false);
}

addEventListener('pagehide',()=>{try{save();}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){try{save();flushSaves();}catch(e){}}});
if(CAP){const A=capPlugin('App');if(A){A.addListener('pause',()=>{try{save();flushSaves();}catch(e){}});
  A.addListener('resume',()=>{if(!inGame&&Cloud.on)cloudSync().then(c=>{if(c&&screen!=='pick'&&screen!=='setup')renderScreen();}).catch(()=>{});});}}
