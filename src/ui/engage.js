// oyuncuyu geri getiren uc kucuk sey:
// 1) 3. fetihten sonra sistemin puanlama penceresi (bir kez; Apple yilda en fazla 3 kez gosterir, bazen hic)
// 2) enerji ilk kez bitince odulsuz hos geldin hediyesi (puanla iliskisi yok)
// 3) oyuncu birkac gun girmezse yerel hatirlatma bildirimi (sunucu yok, izin ilk aydan sonra istenir)
// puan ya da yorum karsiligi odul vermek Apple ve Google kurallarina aykiri; burada hicbir odul puana bagli degil.
const ENGAGE={reviewAfter:3,gift:30,remindDays:[3,7],ids:[701,702]};
const ENG_KEY='tm-engage';

const Engage={
  quiet:false,
  get(){let s=null;try{s=JSON.parse(localStorage.getItem(ENG_KEY));}catch(e){}
    return s&&typeof s==='object'?s:{wins:0,rev:0,gift:0,ask:0};},
  set(s){try{localStorage.setItem(ENG_KEY,JSON.stringify(s));}catch(e){}},
  N(){return CAP?capPlugin('LocalNotifications'):null;},

  // modal kapaninca calistir (garnizon pencereleri de bitsin)
  whenFree(fn,delay){let n=0;const iv=setInterval(()=>{n++;
    if(n>60){clearInterval(iv);return;}
    if($('#modalRoot').innerHTML===''&&!busy){clearInterval(iv);setTimeout(fn,delay||600);}},500);},

  addWins(rep){const w=(rep&&rep.battles||[]).filter(b=>b.win&&!b.sat).length;if(!w)return;
    const s=this.get();s.wins=(s.wins||0)+w;this.set(s);},
  reviewDue(){const s=this.get();return !!CAP&&!s.rev&&(s.wins||0)>=ENGAGE.reviewAfter&&!!capPlugin('InAppReview');},
  review(){const s=this.get();s.rev=Date.now();this.set(s);
    const R=capPlugin('InAppReview');if(R)R.requestReview().catch(()=>{});Track.ev('review_ask',{wins:s.wins});},

  // enerji ilk kez bitince: odulsuz hediye, sonra her zamanki reklam penceresi
  giftOnce(){const s=this.get();if(s.gift)return false;
    s.gift=Date.now();this.set(s);Energy.add(ENGAGE.gift);Track.ev('energy_gift',{month:S.month});
    $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('giftT')}</h2>
      <p>${t('giftD',{n:''+ENGAGE.gift})}</p>
      <div class="ebar"><i style="width:${Energy.get()/Energy.max()*100}%"></i><span>${Energy.get()} / ${Energy.max()}</span></div>
      <div class="btns" style="margin-top:12px"><button class="btn gold" id="giftOk">${t('giftOk')}</button></div></div></div>`;
    $('#giftOk').onclick=()=>{$('#modalRoot').innerHTML='';};
    return true;},

  // hatirlatma izni: ilk ay raporu kapandiktan sonra bir kez
  async askPerm(){const N=this.N(),s=this.get();if(!N||s.ask||SET.remind===false)return;
    s.ask=Date.now();this.set(s);
    try{const r=await N.requestPermissions();Track.ev('remind_perm',{v:r.display});}catch(e){}},
  async granted(){const N=this.N();if(!N)return false;try{return (await N.checkPermissions()).display==='granted';}catch(e){return false;}},
  async clear(){const N=this.N();if(!N)return;try{await N.cancel({notifications:ENGAGE.ids.map(id=>({id}))});}catch(e){}},
  async plan(){const N=this.N();if(!N)return;await this.clear();
    if(SET.remind===false||!(await this.granted()))return;
    const at=d=>{const x=new Date(Date.now()+d*864e5);if(x.getHours()<10||x.getHours()>=21)x.setHours(19,0,0,0);return x;};
    try{await N.schedule({notifications:ENGAGE.remindDays.map((d,i)=>({id:ENGAGE.ids[i],title:'The Management',
      body:t(i?'remindB2':'remindB1'),schedule:{at:at(d),allowWhileIdle:false}}))});}catch(e){}},
};

// rapor: fetihleri say; kapaninca sirayla puan istegi ya da bildirim izni (ayni anda tek pencere)
{const _sr=showReport;
  showReport=function(rep){Engage.addWins(rep);_sr(rep);
    const b=$('#rOk');if(!b)return;const prev=b.onclick;
    b.onclick=()=>{const rv=Engage.reviewDue();if(rv)Engage.quiet=true;prev();
      if(S.over)return;
      if(rv)Engage.whenFree(()=>Engage.review(),900);
      else if(CAP&&!Engage.get().ask)Engage.whenFree(()=>Engage.askPerm(),700);};};}
// puan istegiyle ayni anda gecis reklami gosterme
{const _ab=Money.adBreak.bind(Money);
  Money.adBreak=function(){if(Engage.quiet){Engage.quiet=false;this.months++;return Promise.resolve();}return _ab();};}

// ayar satiri (yalnizca uygulamada)
function remindRow(){return CAP?`<div class="switch nightRow" style="border-top:0;margin-top:-10px"><span class="swl"><b>${t('remindT')}</b><small>${t('remindD')}</small></span><button class="toggle ${SET.remind!==false?'on':''}" id="remT" aria-label="${t('remindT')}"></button></div>`:'';}
function bindRemind(){const b=$('#remT');if(!b)return;b.onclick=async()=>{
  SET.remind=SET.remind===false;saveSet();b.classList.toggle('on',SET.remind!==false);
  if(SET.remind===false){Engage.clear();return;}
  const N=Engage.N();if(!N)return;
  try{let r=await N.checkPermissions();if(r.display!=='granted')r=await N.requestPermissions();
    if(r.display!=='granted')toast(t('remindNo'),'warn');}catch(e){}};}

// uygulama arka plana gidince hatirlatmalari kur, geri gelince iptal et
if(CAP){const A=capPlugin('App');Engage.clear();
  if(A){A.addListener('pause',()=>{Engage.plan();});A.addListener('resume',()=>{Engage.clear();});}}
