let screen='menu',OPT={size:200,diff:1,mode:'bal',cx:'s'},pickQ='',pickSel=null,pickList=[];
function renderScreen(){({menu:screenMenu,slots:screenSlots,setup:screenSetup,pick:screenPick})[screen]();}
function goMenu(){inGame=false;endTutorial();closeSheet();$('#start').classList.remove('hidden');screen='menu';renderScreen();}
function topBar(back,title){return `<div class="stTop">${back?`<button class="hbtn" id="stBack" aria-label="back"><span class="ico"><svg class="lic"><use href="#i-chevl"/></svg></span></button>`:'<span style="width:38px"></span>'}<b>${title||''}</b><button class="hbtn" id="gear2" aria-label="settings"><span class="ico"><svg class="lic"><use href="#i-gear"/></svg></span></button></div>`;}
function bindTop(back){$('#gear2').onclick=openSettings;if($('#stBack'))$('#stBack').onclick=()=>{screen=back;renderScreen();};}
const plainLbl=x=>String(x).replace(/^[\s+]*(?:\p{Extended_Pictographic}\uFE0F?\s*)*/u,'').trim();
function screenMenu(){
  const m=slotsMeta(),n=m.length,ls=lastSlot();
  const ic=k=>`<svg class="lic"><use href="#i-${k}"/></svg>`;
  $('#start').innerHTML=`<div class="mhero">${LOGO_SRC?`<img class="mlogo" src="${LOGO_SRC}" alt="">`:''}<h1>The Management</h1><div class="tag">${t('tagline')}</div></div>
   <div class="mlist2">
    ${ls?`<button class="mrow primary" id="mCont"><span class="mi">${ic('resume')}</span><b>${t('resume')}<small>${regName(ls.cap)} · ${dateStr(ls.month)} · ${t('d'+ls.diff)}</small></b><span class="mr">${flagSVG(REG[ls.cap].iso,30)}</span></button>`:''}
    <button class="mrow ${ls?'':'primary'}" id="mNew"><span class="mi">${ic('globe')}</span><b>${plainLbl(t('newGameBtn'))}</b><span class="mr">${ic('chevr')}</span></button>
    <button class="mrow" id="mSlots"><span class="mi">${ic('save')}</span><b>${plainLbl(t('savedGames'))}</b><span class="mr">${n} / 3</span></button>
    <button class="mrow" id="mSet"><span class="mi">${ic('gear')}</span><b>${plainLbl(t('settings'))}</b><span class="mr">${ic('chevr')}</span></button>
    <button class="mrow" id="mFb"><span class="mi">${ic('chat')}</span><b>${t('fbBtn')}</b><span class="mr">${ic('chevr')}</span></button>
   </div>
   <div class="mnote">${t('autoSave')}</div>
   <div class="mfoot">v${APP_VER}</div>`;
  $('#mSet').onclick=openSettings;
  $('#mFb').onclick=openFeedback;
  if($('#mCont'))$('#mCont').onclick=()=>openSlot(ls.id);
  $('#mSlots').onclick=()=>{screen='slots';renderScreen();};
  $('#mNew').onclick=()=>{
    if(slotsMeta().length>=3){
      $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('savedGames')}</h2><p>${t('slotsFull')}</p>
       <div class="btns"><button class="btn" id="fNo">${t('close')}</button><button class="btn gold" id="fGo">${t('toSlots')}</button></div></div></div>`;
      $('#fNo').onclick=()=>$('#modalRoot').innerHTML='';
      $('#fGo').onclick=()=>{$('#modalRoot').innerHTML='';screen='slots';renderScreen();};return;}
    screen='setup';renderScreen();};
}
function openSlot(id){loadSlot(id).then(ok=>{if(ok){$('#start').classList.add('hidden');begin();focusRegion(S.nat[S.player].cap);}});}
function screenSlots(){
  const m=slotsMeta().sort((a,b)=>b.ts-a.ts);
  const when=ts=>new Date(ts).toLocaleString(locale(),{dateStyle:'medium',timeStyle:'short'});
  const where=Cloud.on?t('saveCloud'):Store.fs&&Store.fs.kind==='device'?t('saveDevice'):t('saveBrowser');
  $('#start').innerHTML=`${topBar('menu',t('slotsTitle'))}<div class="note" style="margin:4px 2px 10px">${t('slotCount',{x:m.length})}</div>
   <div class="clist">${m.length?m.map(s=>`<div class="slot">
     <button class="slotMain" data-load="${s.id}">${flagSVG(REG[s.cap].iso,30)}
      <span class="tx"><b>${regName(s.cap)}</b><small>${dateStr(s.month)} · ${t('cx_'+(s.cx||'c'))} · ${t('mode_'+(s.mode||'bal'))} · ${t('nCountries',{x:s.size})} · ${t('d'+s.diff)}</small><small>${t('lastPlayed',{v:when(s.ts)})}</small></span></button>
     <button class="hbtn" data-opt="${s.id}" aria-label="options"><span class="ico">⋯</span></button></div>`).join(''):`<div class="note">${t('noSlots')}</div>`}</div>
   <button class="btn big2" id="slImport" style="margin-top:12px">${t('importSave')}</button>
   <div class="note" style="margin:10px 2px">${where}</div>`;
  bindTop('menu');
  document.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>openSlot(b.dataset.load));
  document.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>slotOptions(m.find(x=>x.id===b.dataset.opt)));
  $('#slImport').onclick=async()=>{
    if(slotsMeta().length>=MAX_SLOTS){toast(t('slotsFull'),'warn');return;}
    const text=await pickSaveFile();if(!text)return;
    const r=await importSaveText(text);
    toast(r.ok?'✓ '+t('importOk'):'⚠️ '+t(r.why==='full'?'slotsFull':'importBad'),r.ok?'good':'bad');if(r.ok)renderScreen();};
}
function slotOptions(s){
  const close=()=>$('#modalRoot').innerHTML='';
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${regName(s.cap)}</h2><p class="note">${dateStr(s.month)} · ${t('d'+s.diff)}</p>
   <div class="clist" style="margin:12px 0">
    <button class="btn" id="oExp">${t('exportSave')}</button>
    <button class="btn" id="oBak">${t('backups')}</button>
    <button class="btn red" id="oDel">${plainLbl(t('delTitle'))}</button></div>
   <div class="btns"><button class="btn" id="oNo">${t('close')}</button></div></div></div>`;
  $('#oNo').onclick=close;
  $('#oExp').onclick=async()=>{close();if(!(await exportSlot(s.id)))toast('⚠️ '+t('loadFail'),'bad');};
  $('#oBak').onclick=async()=>{
    const list=await listBackups(s.id);
    $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('backups')}</h2><p>${t('backupsD')}</p>
     <div class="clist" style="margin:12px 0">${list.length?list.map(b=>`<button class="btn" data-bk="${b.name}">${b.name.endsWith('.bak')?t('prevSave')+' · ':''}${dateStr(b.month)}</button>`).join(''):`<div class="note">${t('noBackups')}</div>`}</div>
     <div class="btns"><button class="btn" id="bNo">${t('close')}</button></div></div></div>`;
    $('#bNo').onclick=close;
    document.querySelectorAll('[data-bk]').forEach(b=>b.onclick=async()=>{const ok=await restoreBackup(s.id,b.dataset.bk);close();toast(ok?'✓ '+t('restored'):'⚠️ '+t('loadFail'),ok?'good':'bad');renderScreen();});
  };
  $('#oDel').onclick=()=>{
    $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('delTitle')}</h2><p>${t('delQ',{n:regName(s.cap)})}</p>
     <div class="btns"><button class="btn" id="dNo">${t('cancel')}</button><button class="btn red" id="dYes">🗑️ ${t('delYes')}</button></div></div></div>`;
    $('#dNo').onclick=close;
    $('#dYes').onclick=()=>{deleteSlot(s.id).then(()=>renderScreen());close();renderScreen();};
  };
}
function screenSetup(){
  $('#start').innerHTML=`${topBar('menu',t('setupTitle'))}
   <div class="opt"><b>${t('cxLbl')}</b><div class="seg cxseg" id="oCx">${['s','c'].map(m=>`<button data-v="${m}" class="${OPT.cx===m?'on':''}">${t('cx_'+m)}</button>`).join('')}<button class="soon" disabled aria-disabled="true">${t('cx_x')}<small>${t('cxSoon')}</small></button></div><p>${t('cx_'+OPT.cx+'_d')}</p></div>
   <div class="opt"><b>${t('modeLbl')}</b><div class="seg" id="oMode">${['bal','real'].map(m=>`<button data-v="${m}" class="${OPT.mode===m?'on':''}">${t('mode_'+m)}</button>`).join('')}</div><p>${t('mode_'+OPT.mode+'_d')}</p></div>
   <div class="opt"><b>${t('optSize')}</b><div class="seg" id="oSize">${[50,100,200].map(n=>`<button data-v="${n}" class="${OPT.size===n?'on':''}">${t('nCountries',{x:n})}</button>`).join('')}</div><p>${t('size'+OPT.size)}</p></div>
   <div class="opt"><b>${t('optDiff')}</b><div class="seg" id="oDiff">${[0,1,2].map(i=>`<button data-v="${i}" class="${OPT.diff===i?'on':''}">${t('d'+i)}</button>`).join('')}</div><p>${t('d'+OPT.diff+'d')}</p></div>
   <button class="btn gold big2" id="sNext" style="margin-top:18px">${t('next')}</button>`;
  bindTop('menu');
  const seg=(id,key)=>document.querySelectorAll(`#${id} button`).forEach(b=>b.onclick=()=>{OPT[key]=+b.dataset.v;renderScreen();});
  document.querySelectorAll('#oMode button').forEach(b=>b.onclick=()=>{OPT.mode=b.dataset.v;renderScreen();});
  document.querySelectorAll('#oCx button[data-v]').forEach(b=>b.onclick=()=>{OPT.cx=b.dataset.v;renderScreen();});
  seg('oSize','size');seg('oDiff','diff');
  $('#sNext').onclick=()=>{pickSel=null;pickQ='';screen='pick';renderScreen();};
}
function buildPreview(){resetProd();newGame(REG.findIndex(r=>r.en==='China'),{...OPT});
  pickList=S.nat.filter(n=>n.alive).map(n=>{const e=econ(n);return {id:n.id,pop:e.pop,rev:e.revenue,lab:OPT.mode==='real'?realDifficulty(n.id):-1};}).sort((a,b)=>b.pop-a.pop);}
function pickFlagDefs(){const out=[];for(const r of REG){const b=terrBox(r);const k=flagSym(REG[S.nat[S.reg[r.id].o].cap].iso)||flagSym(r.iso);
  out.push(flagPattern('pf'+r.id,b,k,'#8a8f99'));}
  return `<defs>${out.join('')}</defs>`;}
function screenPick(){
  buildPreview();
  $('#start').innerHTML=`<div class="pick"><div class="pinner">${topBar('setup',t('pickTitle'))}
   <div class="pmap2"><svg id="pmap" viewBox="0 0 1600 820" preserveAspectRatio="xMidYMid meet" xmlns="${NS}">${pickFlagDefs()}${REG.map(q=>q.a<1.2?`<circle cx="${q.c[0]}" cy="${q.c[1]}" r="${q.a<0.2?3:4}" data-id="${q.id}"/>`:`<path d="${q.d}" data-id="${q.id}"/>`).join('')}</svg>
    <div class="pmapHint">${t('pickHint')}</div></div>
   <div class="plistWrap" id="plw"><input class="search" id="q" placeholder="${t('search')}" value="${pickQ}">
    <div class="pdetWrap" id="pDet"></div>
    <div id="pl"></div></div>
   <div class="pfoot" id="pFoot"><button class="btn gold big2" id="pTake">${t('takeoverBtn')}</button></div></div></div>`;
  bindTop('setup');
  $('#q').oninput=e=>{pickQ=e.target.value;drawPickList();};
  $('#pmap').addEventListener('click',e=>{if(pickGest.moved)return;let el=e.target;if(!(el.dataset&&el.dataset.id!==undefined))el=document.elementFromPoint(e.clientX,e.clientY);const id=el&&el.dataset&&el.dataset.id;if(id===undefined)return;togglePick(S.reg[+id].o,true);});
  bindPickZoom();
  $('#pTake').onclick=takeOver;
  drawPickList();drawPickDetails();paintPick();
}
function togglePick(id,scroll){
  pickSel=pickSel===id?null:id;drawPickList();drawPickDetails();paintPick();
  if(pickSel!==null&&scroll){const w=$('#plw');if(w)w.scrollTop=0;}
}
function drawPickDetails(){
  const box=$('#pDet');$('#pFoot').classList.toggle('show',pickSel!==null);
  if(pickSel===null){box.innerHTML='';box.classList.remove('show');return;}
  const id=pickSel,n=nat(id),e=econ(n),regs=owned(id),cash=DIFFS[OPT.diff].cash;
  const cell=(ic,l,v,cls)=>`<div><small>${ic} ${l}</small><b class="${cls||''}">${v}</b></div>`;
  box.classList.add('show');
  const lab=OPT.mode==='real'?realDifficulty(id):-1;
  box.innerHTML=`<div class="pdHead"><b>${flagHTML(id,26)} ${regName(id)}${lab>=0?` <span class="diff d${lab===0?0:lab===1?2:3}">${t('d'+lab)}</span>`:''}</b>${regs.length>1?`<span class="mute">${t('regions',{x:regs.length})}</span>`:''}</div>
   <div class="dgrid">
    ${cell('👥',t('startPop'),fmt(e.pop))}${cell('💰',t('startTreasury'),fmt(n.treasury*cash))}${cell('📥',t('startRev'),fmt(e.revenue))}
    ${cell('📊',t('startNet'),sgn(e.net),e.net<0?'neg':'pos')}${cell('🪖',t('startArmy'),fmt(n.army))}${cell('🧭',t('startNb'),nbNations(id).length)}
    ${cell('🌊',regs.some(i=>REG[i].coast)?t('coastal').replace('🌊 ',''):t('landlocked'),(regs.some(i=>hasFac(i,'port'))?'⚓':'')+(regs.some(i=>hasFac(i,'apt'))?' 🛫':'')+(n.cg?' 🚤':'')||'-')}
    ${cell('🤝',t('startBloc'),t('none'))}
   </div>
   <div class="res4" style="margin-top:8px">${RK.map(q=>`<div>${resIcon(q,22)}<b>${fmtAmt(n.res[q])}</b>${t('u_t')}</div>`).join('')}</div>
   <div style="margin-top:8px">${traitChips(REG[id])}</div>`;
}
function drawPickList(){
  const ql=pickQ.toLocaleLowerCase(LANG);
  $('#pl').innerHTML=pickList.filter(x=>regName(x.id).toLocaleLowerCase(LANG).includes(ql)).map(x=>`<button class="prow ${x.id===pickSel?'on':''}" data-p="${x.id}">${flagHTML(x.id,36)}<span class="pn"><b>${regName(x.id)}</b><small>${fmt(x.pop)} · ${fmt(x.rev)}${t('perMo')}</small></span>${x.lab>=0?`<span class="diff d${x.lab===0?0:x.lab===1?2:3}">${t('d'+x.lab)}</span>`:''}</button>`).join('');
  document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>togglePick(+b.dataset.p,false));
}
function paintPick(){
  const svg=$('#pmap');if(!svg)return;
  svg.querySelectorAll('[data-id]').forEach(el=>{const i=+el.dataset.id,o=S.reg[i].o;
    el.style.fill=`url(#pf${i})`;el.classList.toggle('psel',o===pickSel);el.style.opacity=pickSel===null||o===pickSel?'1':'.55';});
  if(pickSel===null){setPickVB(0,0,1600,820);return;}
  const mine=[...svg.querySelectorAll('[data-id]')].filter(el=>S.reg[+el.dataset.id].o===pickSel);
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  mine.forEach(el=>{const b=el.getBBox();x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);y1=Math.max(y1,b.y+b.height);});
  const ar=Math.max(0.5,svg.clientWidth/Math.max(1,svg.clientHeight));
  let w=Math.max((x1-x0)*4,(y1-y0)*4*ar,560);w=Math.min(w,1600);const h=w/ar;
  let cx=(x0+x1)/2,cy=(y0+y1)/2;cx=clamp(cx,w/2,1600-w/2);
  setPickVB(cx-w/2,cy-h/2,w,h);
  mine.forEach(el=>el.parentNode.appendChild(el));
}
addEventListener('resize',()=>{if(screen==='pick'&&!inGame)paintPick();});
function takeOver(){
  if(pickSel===null)return;const id=pickSel;
  resetProd();newGame(id,{...OPT});curSlot='s'+Date.now().toString(36);
  $('#start').classList.add('hidden');begin();focusRegion(id);save();startTutorial();Track.ev('game_start',gameInfo());
}
function begin(){inGame=true;initMap();applyVB();relabel();applyModeUI();}
