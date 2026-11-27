// ===================== Arayüz teması (v4.4) =====================
// İki tema var: varsayılan açık tema (kırık beyaz kâğıt, koyu mürekkep, altın vurgu) ve Gece modu (koyu tonlar).
// Renklerin tamamı CSS değişkenlerinde (src/styles/theme.css); burada yalnızca html.night sınıfı açılıp kapanır.
// Eski renk seçenekleri (mavi/kırmızı/yeşil/kahverengi) v4.4'te kaldırıldı.
function isNight(){return !!SET.night;}
function applyTheme(){
  const h=document.documentElement;h.classList.toggle('night',isNight());
  const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',isNight()?'#0e131a':'#f0eee9');
  if(typeof inGame!=='undefined'&&inGame&&typeof paintMap==='function'){try{paintMap();}catch(e){}}
}
function themeSeg(){return `<div class="switch nightRow"><span class="swl">🌙 <b>${t('nightMode')}</b><small>${t('nightModeD')}</small></span><button class="toggle ${isNight()?'on':''}" id="nightT" aria-label="${t('nightMode')}"></button></div>`;}
function bindThemeSeg(){const b=$('#nightT');if(!b)return;b.onclick=()=>{SET.night=!SET.night;saveSet();applyTheme();b.classList.toggle('on',isNight());};}
