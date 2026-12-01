const $=s=>document.querySelector(s);
const SAVE_KEY='the-management-save-v3',SET_KEY='the-management-settings';
const fmt=fmtMoney,fmtN=fmtNum;
const pct=(x,d=0)=>pctStr(fmtDec(x*100,d));
const sgn=x=>(x>=0?'+':'')+fmt(x);
const tg=k=>t('g_'+k);
function color(id){if(id===S.player)return 'url(#meFlag)';const h=hueOf(id);
  return isNight()?`hsl(${h},${12+(id%3)*5}%,${24+(id%4)*3}%)`:`hsl(${h},${14+(id%3)*6}%,${82-(id%4)*4}%)`;}
let selected=null,tab=null,pathEls=[],mktRes='gold',logFilter='all',inGame=false;
const NS='http://www.w3.org/2000/svg';
const P_=()=>nat(S.player);
let SET={lang:'en',music:true,vol:0.6};
let _hadSet=false;try{const r=localStorage.getItem(SET_KEY);_hadSet=!!r;Object.assign(SET,JSON.parse(r)||{});}catch(e){}
if(!_hadSet)SET.lang='en';
if(!SET.mus43){SET.music=true;SET.mus43=1;}
if(!LANGS.some(l=>l.id===SET.lang))SET.lang='en';
LANG=SET.lang;
function saveSet(){try{localStorage.setItem(SET_KEY,JSON.stringify(SET));}catch(e){}}
function openSettings(){
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('settings')}</h2>
   <div class="opt"><b>${t('language')}</b><div class="seg langGrid" id="langSeg">${LANGS.map(l=>`<button data-l="${l.id}" lang="${l.id}" dir="auto" class="${LANG===l.id?'on':''}">${l.n}</button>`).join('')}</div></div>
   ${themeSeg()}
   ${inGame?`<div class="switch nightRow" style="border-top:0;margin-top:-10px"><span class="swl"><b>${t('askEnd')}</b><small>${t('askEndD')}</small></span><button class="toggle ${SET.askEnd!==false?'on':''}" id="askT"></button></div>`:''}
   <div class="opt"><b>${t('music')}</b>
    <div class="switch"><span class="mute">${musicAvailable()?t('musicOn'):t('musicNone')}</span><button class="toggle ${SET.music&&musicAvailable()?'on':''}" id="musT" ${musicAvailable()?'':'disabled'} aria-label="music"></button></div>
    <div class="sl"><div class="top"><b>🔊 ${t('volume')}</b><span id="volV">${Math.round(SET.vol*100)}</span></div><input type="range" id="vol" min="0" max="1" step="0.05" value="${SET.vol}"></div>
   </div>
   ${statsRow()}
   ${noAdsCard()}
   ${inGame?`<button class="btn" id="setTut" style="width:100%;margin-bottom:8px">${t('tutStart')}</button>`:''}
   <button class="btn gold" id="setOk" style="width:100%">${t('close')}</button><div class="note" style="text-align:center">The Management · ${t('verLbl',{v:VERSION})} · <a href="${PRIVACY_URL}" target="_blank" rel="noopener">${t('privacy')}</a></div></div></div>`;
  document.querySelectorAll('#langSeg button').forEach(b=>b.onclick=()=>{SET.lang=LANG=b.dataset.l;saveSet();applyDir();openSettings();relabel();});
  bindThemeSeg();
  if($('#askT'))$('#askT').onclick=()=>{SET.askEnd=SET.askEnd===false;saveSet();$('#askT').classList.toggle('on',SET.askEnd!==false);};
  $('#vol').oninput=e=>{SET.vol=+e.target.value;$('#volV').textContent=Math.round(SET.vol*100);saveSet();musicVol();};
  if($('#musT'))$('#musT').onclick=()=>{SET.music=!SET.music;saveSet();$('#musT').classList.toggle('on',SET.music);if(SET.music)musicPlay();else musicStop();};
  $('#setOk').onclick=()=>$('#modalRoot').innerHTML='';
  if($('#setTut'))$('#setTut').onclick=()=>{$('#modalRoot').innerHTML='';startTutorial();};
  bindNoAds();bindStats();
}
function relabel(){
  document.querySelectorAll('nav button').forEach(b=>b.querySelector('em').textContent=t({state:'tabState',budget:'tabBudget',finance:'tabFinance',dev:'tabDev',people:'tabPeople',army:'tabArmy',market:'tabMarket'}[b.dataset.t]));
  $('#endBtn').textContent=t('endMonth');
  $('#lT').textContent='💰 '+t('hTreasury');$('#lS').textContent='🗳️ '+t('hSupport');$('#lA').textContent='🪖 '+t('hArmy');$('#lP').textContent='👥 '+t('hPop');
  if(inGame){applyModeUI();refresh();}else renderScreen();
  if(splashOpen())showSplash();
}
$('#gear').onclick=openSettings;
