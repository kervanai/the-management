// ===================== ARAYÜZ v4.1 EKLERİ =====================
// ---- açılış ekranı ----
function showSplash(){
  const el=$('#splash');if(!el)return;
  const paths=REG.filter(r=>r.a>=1.2).map(r=>`<path d="${r.d}"/>`).join('');
  el.innerHTML=`<svg viewBox="0 0 1600 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="spmap">${paths}</g></svg>
   <button class="hbtn spgear" id="spGear" aria-label="settings"><span class="ico">⚙️</span></button>
   ${LOGO_SRC?`<img class="sp-logo" src="${LOGO_SRC}" alt="The Management">`:''}<div class="sp-t"><small>THE</small>Management</div>
   <div class="sp-s"><b>${t('sp_slogan')}</b></div>
   <button class="btn gold sp-b" id="spPlay">${t('sp_play')}</button>
   <div class="sp-v">v${VERSION}</div>`;
  el.classList.remove('hidden','out','ready');
  clearTimeout(showSplash._t);showSplash._t=setTimeout(()=>el.classList.add('ready'),1500);
  $('#spPlay').onclick=()=>{el.classList.add('out');setTimeout(()=>el.classList.add('hidden'),450);};
  $('#spGear').onclick=openSettings;
}
function splashOpen(){const el=$('#splash');return el&&!el.classList.contains('hidden');}
function applyModeUI(){const b=document.querySelector('nav button[data-t="dev"]');if(b)b.style.display='';}   // v4.2: Basit modda da Lojistik var
// ---- politika faizi kartı ----
function cbrCard(){const P=P_();if(!cbrOn(P))return '';const [lo,hi]=cbrRange(P),v=cbr(P);
  return `<div class="card"><h3>${t('cbrTitle')}</h3>
   <div class="rwrap"><output class="rbub" id="cbrV">${pct(v,2)}</output><input type="range" id="cbr" min="${lo}" max="${hi}" step="0.0025" value="${v}"></div>
   <div class="rends"><span>${pct(lo,2)}</span><span>${pct(hi,2)}</span></div>
   <div class="kv"><span>${t('cbrInf')}</span><b id="cbrI"></b></div>
   <div class="kv"><span>${t('cbrGrow')}</span><b id="cbrG"></b></div>
   <div class="kv"><span>${t('cbrDebt')}</span><b id="cbrD"></b></div>
   <div class="kv"><span>${t('cbrApL')}</span><b id="cbrA"></b></div>
   <div class="note">${t('cbrNote')}</div><div class="note">▲ ${t('cbrE1')}</div><div class="note">▼ ${t('cbrE2')}</div></div>`;}
function cbrTexts(P,v){const inf=Math.pow(1+cbrInfl(P,v),12)-1,g=cbrProd(P,v)-1,ap=cbrAp(P,v),f=x=>(x>=0?'+':'')+fmtDec(x,1);
  return {inf:(inf>=0?'+':'-')+pct(Math.abs(inf),1)+t('perYr'),g:(g>=0?'+':'-')+pct(Math.abs(g),1),d:pct((S.wrate||0.035)*0.5+v*0.5+ratingRow(P)[2],1),a:`👷${f(ap.w)} 🎓${f(ap.s)} 👴${f(ap.r)}`};}
function bindCbr(){const P=P_(),sl=$('#cbr');if(!sl)return;
  const upd=()=>{const v=+sl.value,x=cbrTexts(P,v);rangeBubble(sl,$('#cbrV'),pct(v,2));$('#cbrI').textContent=x.inf;$('#cbrG').textContent=x.g;$('#cbrD').textContent=x.d;$('#cbrA').textContent=x.a;};
  sl.oninput=upd;upd();
  sl.onchange=()=>{const old=cbr(P),v=+sl.value;if(Math.abs(old-v)<1e-6)return;const x=cbrTexts(P,v);
    act(t('cbrTitleC',{a:pct(old,2),b:pct(v,2)}),[[t('cbrInf')+': '+x.inf,v>old],[t('cbrGrow')+': '+x.g,v<old],[t('cbrDebt')+': '+x.d,v<old],[t('cbrApL')+': '+x.a,null]],()=>{P.cbr=v;refresh();},()=>{});};}
// kaydırıcının üstünde, başparmakla birlikte hareket eden değer balonu
function rangeBubble(sl,bub,text){if(!sl||!bub)return;const mn=+sl.min,mx=+sl.max,v=+sl.value,f=mx>mn?(v-mn)/(mx-mn):0.5;
  bub.textContent=text;bub.style.left=`calc(${f*100}% + ${(0.5-f)*28}px)`;}
