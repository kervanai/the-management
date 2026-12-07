// reklamlar (AdMob) ve premium satin alimi. tarayicida hicbiri calismaz.
// ios kimlikleri gercek. test:true iken gercek birimlerle de test reklami gelir, magaza surumunden once false yap. android sonra
const ADS={
  test:false,
  ios:{inter:'ca-app-pub-7465306088930850/3205294867',reward:'ca-app-pub-7465306088930850/2283307464'},
  android:{inter:'ca-app-pub-3940256099942544/1033173712',reward:'ca-app-pub-3940256099942544/5224354917'},
  everyMonths:6,  // en az bu kadar oyun ayinda bir
  minGap:240,     // iki reklam arasi en az saniye
  grace:300,      // uygulama acildiktan sonra ilk reklama kadar saniye
};
// premium (omur boyu): gecis reklami yok, 150 enerji, yarim saatte +10, odullu reklam +30
const NOADS={id:'premium_lifetime',type:'inapp'};
const PRIVACY_URL='https://kervanai.github.io/the-management/public/privacy.html';

const Money={err:'',ready:false,adOk:false,loaded:false,rwLoaded:false,lastAd:0,months:0,start:Date.now(),price:null,AdMob:null,IAP:null,
  get adFree(){return !!SET.adFree;},
  async init(){
    if(!CAP)return;
    this.AdMob=capPlugin('AdMob');this.IAP=capPlugin('NativePurchases');
    await this.refresh();
    this.loadPrice();
    await this.startAds();if(Energy.get()<ENERGY.cost*2)this.prepareReward();
    this.ready=true;if(inGame)energyChip();
  },
  async refresh(){
    try{const {purchases}=await this.IAP.getPurchases({productType:NOADS.type});
      const own=(purchases||[]).some(p=>p.productIdentifier===NOADS.id&&(p.purchaseState===undefined||p.purchaseState==='PURCHASED'||p.purchaseState==='1')&&(NOADS.type!=='subs'||p.isActive!==false));
      if(own!==!!SET.adFree){SET.adFree=own;saveSet();}
    }catch(e){}
  },
  async loadPrice(){try{const {products}=await this.IAP.getProducts({productIdentifiers:[NOADS.id],productType:NOADS.type});if(products&&products[0])this.price=products[0].priceString;else this.err='price: urun yok';}catch(e){this.err='price: '+(e&&e.message||e);}},
  async startAds(){
    const A=this.AdMob;
    try{
      try{
        let c=await A.requestConsentInfo();
        if(c.isConsentFormAvailable&&c.status==='REQUIRED')c=await A.showConsentForm();
        if(c&&c.canRequestAds===false){this.err='consent';return;}
      }catch(e){this.err='consent: '+(e&&e.message||e);}
      if(CAP.getPlatform()==='ios'){try{const s=await A.trackingAuthorizationStatus();if(s.status==='notDetermined')await A.requestTrackingAuthorization();}catch(e){}}
      await A.initialize({initializeForTesting:ADS.test});
      this.adOk=true;this.prepare();
    }catch(e){this.adOk=false;this.err='init: '+(e&&e.message||e);}
  },
  async prepare(){
    if(!this.adOk||this.adFree)return;
    try{await this.AdMob.prepareInterstitial({adId:ADS[CAP.getPlatform()].inter,isTesting:ADS.test});this.loaded=true;}catch(e){this.loaded=false;}
  },
  // ay raporu kapaninca cagrilir
  async adBreak(){
    this.months++;
    if(!this.adOk||this.adFree||!this.loaded||S.tut)return;
    const now=Date.now();
    if(this.months<ADS.everyMonths||now-this.start<ADS.grace*1000||now-this.lastAd<ADS.minGap*1000)return;
    this.loaded=false;this.months=0;this.lastAd=now;
    const wasOn=typeof BGM!=='undefined'&&BGM&&!BGM.paused;if(wasOn)musicStop();
    try{await this.AdMob.showInterstitial();}catch(e){}
    if(wasOn&&SET.music)musicPlay();
    this.prepare();
  },
  async prepareReward(){
    if(this.adFree)return;
    if(!this.adOk||this.rwLoaded)return;
    try{await this.AdMob.prepareRewardVideoAd({adId:ADS[CAP.getPlatform()].reward,isTesting:ADS.test});this.rwLoaded=true;}catch(e){this.rwLoaded=false;this.err='reward: '+(e&&e.message||e);}
  },
  async reward(){
    if(!this.adOk&&this.AdMob)await this.startAds();
    if(!this.adOk)return false;
    if(!this.rwLoaded)await this.prepareReward();
    if(!this.rwLoaded)return false;
    this.rwLoaded=false;
    const wasOn=typeof BGM!=='undefined'&&BGM&&!BGM.paused;if(wasOn)musicStop();
    let ok=false;try{const r=await this.AdMob.showRewardVideoAd();ok=!!r;}catch(e){}
    if(wasOn&&SET.music)musicPlay();
    this.prepareReward();return ok;
  },
  async buy(){
    if(!CAP)return false;
    try{await this.IAP.purchaseProduct({productIdentifier:NOADS.id,productType:NOADS.type,quantity:1});SET.adFree=true;saveSet();energyChip();Track.ev('purchase',{p:this.price||''});return true;}
    catch(e){this.err='buy: '+(e&&e.message||e);return false;}
  },
  async restore(){
    if(!CAP)return false;
    try{await this.IAP.restorePurchases();}catch(e){}
    await this.refresh();energyChip();return this.adFree;
  },
};

function noAdsCard(){
  if(Money.adFree)return `<div class="opt"><b>${t('noAdsT')}</b><p>✓ ${t('noAdsOwned')}</p></div>`;
  return `<div class="opt"><b>${t('noAdsT')}</b><p>${t('noAdsD')}</p>
   <button class="btn gold" id="naBuy" style="width:100%;margin-bottom:6px">${premBuyLbl()}</button>
   ${CAP?`<button class="btn" id="naRes" style="width:100%">${t('restorePurch')}</button>`:''}</div>`;
}
function bindNoAds(){
  if($('#naBuy'))$('#naBuy').onclick=()=>openPremium(openSettings);
  if($('#naRes'))$('#naRes').onclick=async()=>{const ok=await Money.restore();toast(ok?'✓ '+t('noAdsOwned'):t('restoreNone'),ok?'good':'warn');openSettings();};
}

const XICON='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';
const TERMS_URL='https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const premRegionTR=()=>SET.lang==='tr'||/-TR\b/i.test(navigator.language||'');
const premPrice=()=>Money.price||(premRegionTR()?'₺199,99':'');
const premPriceHtml=()=>{const p=premPrice();return `<div class="pmPriceLn">${p?t('premPriceLn',{p}):''}</div>`;};
const premPriceFill=()=>{const put=()=>{const p=premPrice();document.querySelectorAll('.pmPriceLn').forEach(el=>{el.textContent=p?t('premPriceLn',{p}):'';});};put();
  if(CAP&&!Money.price&&Money.IAP)Money.loadPrice().then(put);};
const premBuyLbl=()=>t('noAdsBuy',{p:Money.price||''}).replace(/\s*\(\s*\)/,'');
const CROWN_S='<svg class="crS" viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path d="M7 34 4 14l11 8 9-13 9 13 11-8-3 20z" fill="#fff3c4" stroke="#6b4a00" stroke-width="3" stroke-linejoin="round"/><rect x="7" y="36" width="34" height="5" rx="2" fill="#fff3c4" stroke="#6b4a00" stroke-width="3"/></svg>';
const CROWN='<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M7 34 4 14l11 8 9-13 9 13 11-8-3 20z" fill="#f5b70a" stroke="#9a6b00" stroke-width="2" stroke-linejoin="round"/><rect x="7" y="36" width="34" height="5" rx="2" fill="#d99a06" stroke="#9a6b00" stroke-width="2"/><circle cx="24" cy="25" r="3" fill="#fff6d6"/></svg>';

// premium ekrani. ayarlardan ve enerji penceresinden acilir, back kapaninca donulecek ekran
function openPremium(back){
  const F=ENERGY.free,own=Money.adFree,U=t('premUnl');
  const rate=c=>t('premRate',{v:''+c.regen,k:''+c.every/60e3});
  const row=(k,a,b)=>`<tr><th>${t(k)}</th><td>${a}</td><td class="pmOn">${b}</td></tr>`;
  $('#modalRoot').innerHTML=`<div class="modal prem"><div class="box">
   <button class="xBtn pmX" id="pmX" aria-label="${t('close')}">${XICON}</button>
   <div class="pmHead"><div class="pmBadge">${CROWN}</div><h2>Premium</h2><p>${t('premSub')}</p></div>
   ${CAP?'':`<p class="pmNote">${t('premWebPrice',{p:'₺199,99'})}</p>`}
   <table class="pmTab"><thead><tr><th></th><th>${t('premFree')}</th><th class="pmOn">Premium</th></tr></thead><tbody>
    ${row('premRowAds',t('premYes'),t('premNo'))}
    ${row('premRowEn',''+F.max,'∞ '+U)}
    ${row('premRowRegen',rate(F),t('premNoNeed'))}
    ${row('premRowWait',t('premYes'),t('premNo'))}
   </tbody></table>
   <p class="pmNote">${t('premAdNote')}</p>
   <p class="pmMsg" id="pmMsg" role="status" hidden></p>
   ${own?`<p class="pmOwn">✓ ${t('noAdsOwned')}</p>`:`<button class="btn gold pmBuy" id="pmBuy">${premBuyLbl()}</button>
   <button class="btn pmRes" id="pmRes">${t('restorePurch')}</button>`}
   <p class="pmFine">${t('premOnce')}</p>
   <p class="pmLinks"><a href="${PRIVACY_URL}" target="_blank" rel="noopener">${t('privacy')}</a> · <a href="${TERMS_URL}" target="_blank" rel="noopener">${t('premTerms')}</a></p>
  </div></div>`;
  const close=()=>{$('#modalRoot').innerHTML='';if(back)back();};
  $('#pmX').onclick=close;
  if(!Money.price&&CAP&&!own)Money.loadPrice().then(()=>{if($('#pmBuy'))$('#pmBuy').textContent=premBuyLbl();});
  let busy=false;
  const run=async(btn,fn,okMsg,failMsg,failType)=>{
    if(busy)return;if(!CAP){toast(t('premWeb'),'warn');return;}
    busy=true;btn.disabled=true;const ok=await fn();busy=false;
    energyChip();const msg=ok?'✓ '+okMsg:failMsg+(ADS.test&&Money.err?' ['+Money.err+']':'');
    toast(msg,ok?'good':failType);
    const pm=$('#pmMsg');if(pm){pm.hidden=false;pm.className='pmMsg '+(ok?'good':failType);pm.textContent=msg;}
    if(ok)close();else btn.disabled=false;};
  if($('#pmBuy'))$('#pmBuy').onclick=e=>run(e.currentTarget,()=>Money.buy(),t('noAdsThanks'),'⚠️ '+t('purchFail'),'bad');
  if($('#pmRes'))$('#pmRes').onclick=e=>run(e.currentTarget,()=>Money.restore(),t('noAdsOwned'),t('restoreNone'),'warn');
}
