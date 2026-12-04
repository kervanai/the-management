// enerji: her ay 10 gider. normal: en fazla 120, saatte +10, reklam +30, gunde en fazla 3 reklam.
// premium: sinirsiz enerji, reklamla enerji yok.
const ENERGY={cost:10,web:true,adsPerDay:3,
  free:{max:120,regen:10,every:3600e3,ad:30}};
// yayindan sonra magaza sayfalari
const STORE_URL={ios:'https://apps.apple.com/app/id6842404120',android:'https://play.google.com/store/apps/details?id=com.themanagement.app'};
const EN_KEY='tm-energy';

const enCfg=()=>ENERGY.free;
const enUnl=()=>!!Money.adFree;
const dayKey=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};

const Energy={
  on(){return !!(CAP||ENERGY.web);},
  load(){let s=null;try{s=JSON.parse(localStorage.getItem(EN_KEY));}catch(e){}
    if(!s||typeof s.e!=='number')s={e:ENERGY.free.max,ts:Date.now(),asked:0};return s;},
  save(s){try{localStorage.setItem(EN_KEY,JSON.stringify(s));}catch(e){}
    if(Store.fs)Store.fs.write('energy.json',JSON.stringify(s)).catch(()=>{});},
  tick(){const s=this.load(),c=enCfg(),now=Date.now();
    if(now<s.ts)s.ts=now;
    if(s.e>=c.max){s.e=Math.min(s.e,c.max);s.ts=now;}
    else{const n=Math.floor((now-s.ts)/c.every);if(n>0){s.e=Math.min(c.max,s.e+n*c.regen);s.ts=s.e>=c.max?now:s.ts+n*c.every;}}
    this.save(s);return s;},
  get(){return this.tick().e;},
  max(){return enCfg().max;},
  has(){return !this.on()||enUnl()||this.get()>=ENERGY.cost;},
  spend(){if(!this.on()||enUnl())return true;const s=this.tick();if(s.e<ENERGY.cost)return false;
    if(s.e>=enCfg().max)s.ts=Date.now();s.e-=ENERGY.cost;this.save(s);energyChip();
    if(s.e<ENERGY.cost*2)Money.prepareReward();return true;},
  add(n){const s=this.tick(),c=enCfg();s.e=Math.min(c.max,s.e+n);if(s.e>=c.max)s.ts=Date.now();this.save(s);energyChip();},
  adsLeft(){const s=this.load();return s.ad&&s.ad.d===dayKey()?Math.max(0,ENERGY.adsPerDay-s.ad.n):ENERGY.adsPerDay;},
  useAd(){const s=this.load(),d=dayKey();if(!s.ad||s.ad.d!==d)s.ad={d,n:0};s.ad.n++;this.save(s);},
  nextIn(){const s=this.tick(),c=enCfg();return s.e>=c.max?0:Math.max(0,s.ts+c.every-Date.now());},
  fullIn(){const s=this.tick(),c=enCfg();if(s.e>=c.max)return 0;const steps=Math.ceil((c.max-s.e)/c.regen);return this.nextIn()+(steps-1)*c.every;},
  // eski kayit dosyasindan geri al (localStorage silinmisse)
  async restore(){try{if(localStorage.getItem(EN_KEY))return;const t=await Store.fs.read('energy.json');if(t)localStorage.setItem(EN_KEY,t);}catch(e){}},
};

function hms(ms){const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;
  return h?`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`:`${m}:${String(x).padStart(2,'0')}`;}

function energyChip(){
  let el=$('#hEnergy');
  if(!Energy.on()){if(el)el.remove();return;}
  if(!el){const d=$('.hdate');if(!d)return;el=document.createElement('button');el.id='hEnergy';el.className='echip noico';d.insertBefore(el,$('#hDate').nextSibling);el.onclick=()=>energyInfo(false);}
  const unl=enUnl(),e=unl?'∞':Energy.get();el.innerHTML=`<svg class="ebolt" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M13.5 1.5 3.5 14h7.2l-1.7 8.5L20.5 9.5h-7.3z" fill="#f5b70a" stroke="#9a6b00" stroke-width="1.2" stroke-linejoin="round"/></svg><b>${e}</b>`;el.title=t('energyT');el.setAttribute('aria-label',t('energyT')+' '+e);
  el.classList.toggle('low',!unl&&e<ENERGY.cost);el.classList.toggle('unl',unl);
}

function energyText(){
  const c=enCfg(),hrs=c.max/c.regen*c.every/3600e3;
  return t(c.every===3600e3?'energyDh':'energyD',{c:''+ENERGY.cost,r:''+c.regen,k:''+c.every/60e3,m:''+c.max,h:Number.isInteger(hrs)?''+hrs:fmtDec(hrs,1)});
}

function energyInfo(out){
  const native=!!CAP;
  if(enUnl()){energyInfoPrem();return;}
  if(native)Money.prepareReward();
  energyChip();
  const timer=()=>`${t('energyNext',{v:hms(Energy.nextIn())})} · ${t('energyFull',{v:hms(Energy.fullIn())})}`;
  let last='';
  const body=()=>{const e=Energy.get(),mx=Energy.max(),left=Energy.adsLeft(),c=enCfg();
    return `<p>${energyText()}</p>
    <div class="ebar"><i style="width:${e/mx*100}%"></i><span>${e} / ${mx}</span></div>
    ${e<mx?`<p class="note" id="enT">${timer()}</p>`:''}
    ${e<mx?(left>0?`<button class="btn gold eadbtn" id="enAd"><span>▶ ${t('energyAd',{n:''+c.ad})}</span><small>${t('energyAdLeft',{v:''+left,x:''+ENERGY.adsPerDay})}</small></button>`
      :(e<ENERGY.cost?`<div class="eUpsell"><p>${t('energyUpsell')}</p><button class="btn pmGlow" id="enBuy">${CROWN_S}<span>${premBuyLbl()}</span></button>${premPriceHtml()}</div>`
        :`<p class="note eadmax">${t('energyAdMax',{x:''+ENERGY.adsPerDay})}</p>`)):''}`;};
  const upsell=()=>Energy.adsLeft()<=0&&Energy.get()<ENERGY.cost;
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>⚡ ${out?t('energyOutT'):t('energyT')}</h2><div id="enBody">${body()}</div>
    <div class="clist" style="margin:12px 0">
     ${!Money.adFree?`<div class="pmEnBox" id="enBox"${upsell()?' hidden':''}><b>👑 ${t('premEnT')}</b><p>${t('premEnD')}</p><button class="btn pmEn" id="enPrem">${premBuyLbl()}</button>${premPriceHtml()}</div>`:''}</div>
    <div class="btns"><button class="btn" id="enNo">${t('close')}</button></div>
    <button class="elink" id="enRate">${t('rateBtn')}</button></div></div>`;
  premPriceFill();
  let busyAd=false,busyBuy=false;
  const bind=()=>{if($('#enBox'))$('#enBox').hidden=upsell();
    if($('#enBuy'))$('#enBuy').onclick=async e=>{
      if(busyBuy)return;if(!native){toast(t('premWeb'),'warn');return;}
      if(!Money.price)await Money.loadPrice();
      busyBuy=true;e.currentTarget.disabled=true;Track.ev('upsell_tap',{});
      const ok=await Money.buy();busyBuy=false;
      if(ok){clearInterval(tm);toast('✓ '+t('noAdsThanks'),'good');energyInfo(out);return;}
      if($('#enBuy'))$('#enBuy').disabled=false;
      toast('⚠️ '+t('purchFail')+(ADS.test&&Money.err?' ['+Money.err+']':''),'bad');};
    if($('#enAd'))$('#enAd').onclick=async()=>{
    if(busyAd)return;
    if(!native){toast(t('energyAdWeb'),'warn');return;}
    if(Energy.adsLeft()<=0)return;
    busyAd=true;const ok=await Money.reward();busyAd=false;
    if(ok){const n=enCfg().ad;Energy.useAd();Energy.add(n);Track.ev('ad_reward',{});toast('⚡ '+t('energyAdOk',{n:''+n}),'good');}
    else toast(t('energyAdFail')+(ADS.test&&Money.err?' ['+Money.err+']':''),'warn');
    if($('#enBody')){last='';$('#enBody').innerHTML=body();bind();premPriceFill();}};};
  bind();
  const sig=()=>Energy.get()+'/'+Energy.max()+'/'+Energy.adsLeft();last=sig();
  const tm=setInterval(()=>{const el=$('#enBody');if(!el){clearInterval(tm);return;}if(busyAd)return;
    const k=sig();if(k!==last){last=k;el.innerHTML=body();bind();premPriceFill();energyChip();}else if($('#enT'))$('#enT').textContent=timer();},1000);
  $('#enNo').onclick=()=>{clearInterval(tm);$('#modalRoot').innerHTML='';};
  if($('#enPrem'))$('#enPrem').onclick=()=>{clearInterval(tm);openPremium(()=>energyInfo(out));};
  $('#enRate').onclick=()=>askReview();
}

// premium: sinirsiz enerji penceresi
function energyInfoPrem(){
  energyChip();
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>⚡ ${t('energyT')}</h2>
    <div class="eUnl">${CROWN_S}<b>${t('energyUnlT')}</b><p>${t('energyUnlD')}</p></div>
    <div class="btns"><button class="btn" id="enNo">${t('close')}</button></div>
    <button class="elink" id="enRate">${t('rateBtn')}</button></div></div>`;
  $('#enNo').onclick=()=>{$('#modalRoot').innerHTML='';};
  $('#enRate').onclick=()=>askReview();
}

// puan istegi oyuncu isteyince ya da 3. fetihten sonra bir kez (engage.js); odul verilmez (Apple ve Google kurallari)
function askReview(){
  const R=capPlugin('InAppReview');if(R){R.requestReview().catch(()=>{});return;}
  const plat=/iPhone|iPad|Mac/.test(navigator.userAgent)?'ios':'android',u=STORE_URL[plat]||STORE_URL.ios||STORE_URL.android;
  if(u)window.open(u,'_blank','noopener');else toast(t('rateWeb'),'warn');
}

{const prev=$('#endBtn').onclick;
  $('#endBtn').onclick=()=>{
    if(busy||S.over)return;
    if(!Energy.has()){if(Engage.giftOnce())return;energyInfo(true);Track.ev('energy_out',{month:S.month});return;}
    prev();
  };}
setInterval(()=>{if(inGame)energyChip();},30e3);
