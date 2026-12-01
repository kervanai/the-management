// enerji: 60 ile baslar, her ay 10 gider, saatte 10 dolar (6 saatte tam). premiumda sinirsiz.
const ENERGY={max:60,cost:10,regen:10,every:3600e3,reward:30,web:true};
// yayindan sonra magaza sayfalari
const STORE_URL={ios:'',android:''};
const EN_KEY='tm-energy';

const Energy={
  on(){return (CAP||ENERGY.web)&&!Money.adFree;},
  load(){let s=null;try{s=JSON.parse(localStorage.getItem(EN_KEY));}catch(e){}
    if(!s||typeof s.e!=='number')s={e:ENERGY.max,ts:Date.now(),asked:0};return s;},
  save(s){try{localStorage.setItem(EN_KEY,JSON.stringify(s));}catch(e){}
    if(Store.fs)Store.fs.write('energy.json',JSON.stringify(s)).catch(()=>{});},
  tick(){const s=this.load(),now=Date.now();
    if(now<s.ts)s.ts=now;
    if(s.e>=ENERGY.max){s.e=ENERGY.max;s.ts=now;}
    else{const n=Math.floor((now-s.ts)/ENERGY.every);if(n>0){s.e=Math.min(ENERGY.max,s.e+n*ENERGY.regen);s.ts=s.e>=ENERGY.max?now:s.ts+n*ENERGY.every;}}
    this.save(s);return s;},
  get(){return this.tick().e;},
  has(){return !this.on()||this.get()>=ENERGY.cost;},
  spend(){if(!this.on())return true;const s=this.tick();if(s.e<ENERGY.cost)return false;
    if(s.e>=ENERGY.max)s.ts=Date.now();s.e-=ENERGY.cost;this.save(s);energyChip();
    if(s.e<ENERGY.cost)Money.prepareReward();return true;},
  add(n){const s=this.tick();s.e=Math.min(ENERGY.max,s.e+n);if(s.e>=ENERGY.max)s.ts=Date.now();this.save(s);energyChip();},
  nextIn(){const s=this.tick();return s.e>=ENERGY.max?0:Math.max(0,s.ts+ENERGY.every-Date.now());},
  fullIn(){const s=this.tick();if(s.e>=ENERGY.max)return 0;const steps=Math.ceil((ENERGY.max-s.e)/ENERGY.regen);return this.nextIn()+(steps-1)*ENERGY.every;},
  // eski kayit dosyasindan geri al (localStorage silinmisse)
  async restore(){try{if(localStorage.getItem(EN_KEY))return;const t=await Store.fs.read('energy.json');if(t)localStorage.setItem(EN_KEY,t);}catch(e){}},
};

function hms(ms){const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;
  return h?`${h}:${String(m).padStart(2,'0')}:${String(x).padStart(2,'0')}`:`${m}:${String(x).padStart(2,'0')}`;}

function energyChip(){
  let el=$('#hEnergy');
  if(!Energy.on()){if(el)el.remove();return;}
  if(!el){const d=$('.hdate');if(!d)return;el=document.createElement('button');el.id='hEnergy';el.className='echip noico';d.insertBefore(el,$('#hDate').nextSibling);el.onclick=()=>energyInfo(false);}
  const e=Energy.get();el.innerHTML=`<svg viewBox="0 0 24 24" width="14" height="14"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg><b>${e}</b>`;
  el.classList.toggle('low',e<ENERGY.cost);
}

function energyInfo(out){
  const native=!!CAP,canAd=native&&Money.adOk;
  const body=()=>{const e=Energy.get();return `<p>${t('energyD',{c:''+ENERGY.cost,r:''+ENERGY.regen,m:''+ENERGY.max})}</p>
    <div class="ebar"><i style="width:${e/ENERGY.max*100}%"></i><span>${e} / ${ENERGY.max}</span></div>
    ${e<ENERGY.max?`<p class="note" id="enT">${t('energyNext',{v:hms(Energy.nextIn())})} · ${t('energyFull',{v:hms(Energy.fullIn())})}</p>`:''}`;};
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${out?t('energyOutT'):t('energyT')}</h2>${out?`<div class="rcard"><div class="stars">★★★★★</div><b>${t('rateT')}</b><p>${t('rateD')}</p><button class="btn gold" id="enRate">★ ${t('rateGo')}</button></div>`:''}<div id="enBody">${body()}</div>
    <div class="clist" style="margin:12px 0">
     ${canAd?`<button class="btn gold" id="enAd">${t('energyAd',{n:''+ENERGY.reward})}</button>`:''}
     ${native?`<button class="btn" id="enPrem">${t('noAdsBuy',{p:Money.price||''}).replace(/\s*\(\s*\)/,'')}</button>`:''}
</div>
    <div class="btns"><button class="btn" id="enNo">${t('close')}</button></div></div></div>`;
  const tm=setInterval(()=>{const el=$('#enBody');if(!el){clearInterval(tm);return;}el.innerHTML=body();energyChip();},1000);
  $('#enNo').onclick=()=>{clearInterval(tm);$('#modalRoot').innerHTML='';};
  if($('#enAd'))$('#enAd').onclick=async()=>{const ok=await Money.reward();if(ok){Energy.add(ENERGY.reward);Track.ev('ad_reward',{});toast('⚡ '+t('energyAdOk',{n:''+ENERGY.reward}),'good');$('#enBody').innerHTML=body();}else toast(t('energyAdFail'),'warn');};
  if($('#enPrem'))$('#enPrem').onclick=async()=>{const ok=await Money.buy();clearInterval(tm);$('#modalRoot').innerHTML='';toast(ok?'✓ '+t('noAdsThanks'):'⚠️ '+t('purchFail'),ok?'good':'bad');energyChip();};
  if($('#enRate'))$('#enRate').onclick=()=>askReview(true);
  if(!out){const r=document.createElement('button');r.className='btn';r.id='enRate2';r.textContent=t('rateBtn');$('#modalRoot .clist').appendChild(r);r.onclick=()=>askReview(true);}
}

// puan istegi: enerji ilk bittiginde ve en fazla 60 gunde bir. odul verilmez (Apple 5.6.1 / Google Play kurallari)
function askReview(force){
  const s=Energy.load(),now=Date.now();
  if(!force&&now-(s.asked||0)<60*864e5)return;
  s.asked=now;Energy.save(s);
  const R=capPlugin('InAppReview');if(R){R.requestReview().catch(()=>{});return;}
  if(!force)return;
  const plat=/iPhone|iPad|Mac/.test(navigator.userAgent)?'ios':'android',u=STORE_URL[plat]||STORE_URL.ios||STORE_URL.android;
  if(u)window.open(u,'_blank','noopener');else toast(t('rateWeb'),'warn');
}

{const prev=$('#endBtn').onclick;
  $('#endBtn').onclick=()=>{
    if(busy||S.over)return;
    if(!Energy.has()){energyInfo(true);askReview(false);Track.ev('energy_out',{month:S.month});return;}
    prev();
  };}
setInterval(()=>{if(inGame)energyChip();},30e3);
