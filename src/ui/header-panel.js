// ---------- üst bilgi ----------
function renderHeader(){
  const P=P_(),e=econ(P);
  {const hf=$('#hFlag'),iso=isoOf(S.player);if(hf.dataset.iso!==iso){hf.dataset.iso=iso;hf.innerHTML=flagSVG(iso,40);}}
  $('#hName').textContent=natName(S.player);$('#hDate').textContent=dateStr(S.month);
  const m=$('#sMoney');m.textContent=fmt(P.treasury);m.className=P.treasury<0?'neg':'';
  const n=$('#sNet');n.textContent=sgn(e.net)+t('perMo');n.className=e.net>=0?'pos':'neg';
  const sp=support(P,e);const ss=$('#sSup');ss.textContent=pct(sp/100);ss.className=sp<50?'neg':sp<55?'warn':'pos';
  const le=S.nextElection-S.month,lc=confT()&&S.nextConf>S.month?S.nextConf-S.month:1e9,el=$('#sElec');
  if(lc<le){el.textContent=t('toConf',{x:lc});el.className=lc<=6?'warn':'mute';}else{el.textContent=t('toElection',{x:le});el.className=le<=6?'warn':'mute';}
  $('#sArmy').textContent=fmt(P.army);
  const ly=$('#sLoy');ly.textContent=t('loyalty',{s:pct(P.ap.a/100)});ly.className=P.ap.a<25?'neg':P.ap.a<45?'warn':'pos';
  $('#sPop').textContent=fmt(e.pop);$('#sTerr').textContent=t('regions',{x:e.R});
  const bn=$('#bellN');bn.textContent=S.unread>9?'9+':S.unread;bn.classList.toggle('hidden',!S.unread);
  const av=availableTroops();
  $('#turnInfo').innerHTML=S.orders.length?`<b>${t('ordersInfo',{x:S.orders.length})}</b><br>${t('ready')}: ${fmtN(av)}`:
    knownPlans().length?`<b class="neg">${t('threatInfo',{x:knownPlans().length})}</b><br>${t('threatHint')}`:
    `${t('ready')}: <b>${fmtN(av)}</b>${S.tired?' · '+t('tired')+' '+fmt(S.tired):''}<br>${t('tapRegion')}`;
}
// ---------- isim menüsü (madde 4) ----------
$('#nameBtn').onclick=()=>{
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${natName(S.player)}</h2><div class="menuList">
   <button class="btn" id="mMain">🏠 ${t('mainMenu')}</button>
   <button class="btn red" id="mEnd">🏳️ ${t('endGame')}</button>
   <button class="btn" id="mClose">${t('close')}</button></div></div></div>`;
  $('#mClose').onclick=()=>$('#modalRoot').innerHTML='';
  $('#mMain').onclick=()=>{save();$('#modalRoot').innerHTML='';goMenu();};
  $('#mEnd').onclick=()=>{
    $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>🏳️ ${t('endGame')}</h2><p>${t('endQ')}</p>
     <div class="btns"><button class="btn" id="eNo">${t('cancel')}</button><button class="btn red" id="eYes">${t('endYes')}</button></div></div></div>`;
    $('#eNo').onclick=()=>$('#modalRoot').innerHTML='';
    $('#eYes').onclick=()=>{S.over={type:'lose',k:'O_quit',p:{}};showOver();};
  };
};
// ---------- panel ----------
function openSheet(title,html){const sb=$('#sheetBody');const same=$('#sheetTitle').textContent===title&&$('#sheet').classList.contains('open');const y=sb.scrollTop;
  $('#sheetTitle').textContent=title;sb.innerHTML=html;sb.scrollTop=same?y:0;$('#sheet').classList.add('open');}
function closeSheet(){$('#sheet').classList.remove('open');tab=null;selected=null;document.querySelectorAll('nav button').forEach(b=>b.classList.remove('on'));if(S&&inGame)paintMap();}
$('#sheetClose').onclick=closeSheet;
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{if(tab===b.dataset.t){closeSheet();return;}selected=null;tab=b.dataset.t;document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x===b));renderTab();paintMap();});
$('#bell').onclick=()=>{selected=null;tab='log';document.querySelectorAll('nav button').forEach(b=>b.classList.remove('on'));S.unread=0;renderTab();renderHeader();};
function renderTab(){
  if(tab==='region'&&selected!==null)return renderRegion(selected);
  const f={state:renderState,budget:renderBudget,finance:renderFinance,dev:renderDev,people:renderPeople,army:renderArmy,market:renderMarket,log:renderLog}[tab];if(f)f();
}
function refresh(){if(!inGame)return;renderHeader();paintMap();if($('#sheet').classList.contains('open'))renderTab();save();}
function toast(msg,type){const d=document.createElement('div');d.className=type||'';d.innerHTML=msg;$('#toast').appendChild(d);setTimeout(()=>d.remove(),3500);const tt=$('#toast');while(tt.children.length>2)tt.firstChild.remove();}

// ---------- öğretici onay ----------
function tutorialOn(){return S.tut&&S.month<5;}
function act(title,lines,doIt,undo){
  if(!tutorialOn()){doIt();return;}
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${title}</h2>
   <div class="note" style="margin:0 0 6px">${t('consTitle')}</div>
   <ul class="cons">${lines.map(l=>`<li class="${l[1]===true?'g':l[1]===false?'b':''}">${l[0]}</li>`).join('')}</ul>
   <b style="display:block;margin:10px 0 4px">${t('confirmQ')}</b>
   <div class="btns"><button class="btn" id="cNo">${t('cancel')}</button><button class="btn gold" id="cYes">${t('confirm')}</button></div>
   <div class="tutline"><small>${t('tutNote')}</small><button class="linkbtn" id="cOff">${t('tutOff')}</button></div>
  </div></div>`;
  $('#cYes').onclick=()=>{$('#modalRoot').innerHTML='';doIt();};
  $('#cNo').onclick=()=>{$('#modalRoot').innerHTML='';if(undo)undo();refresh();};
  $('#cOff').onclick=()=>{S.tut=false;$('#modalRoot').innerHTML='';doIt();toast(t('tutOffDone'));};
}
function apLines(before,after){
  const out=[];for(const k of ['w','s','r','a']){const d=after[k]-before[k];if(Math.abs(d)>=0.8)out.push([t(d>0?'apUp':'apDown',{g:GI[k]+' '+tg(k),x:fmtDec(d,0)}),d>0]);}return out;}
