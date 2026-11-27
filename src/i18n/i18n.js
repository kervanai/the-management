function t(k,p){
  let s=(STR[LANG]&&STR[LANG][k]);if(s===undefined&&LANG!=='tr')s=STR.en[k];if(s===undefined)s=STR.tr[k];if(s===undefined)return k;
  if(typeof s!=='string')return s;
  if(p)s=s.replace(/\{(\w+)\}/g,(m,key)=>p[key]!==undefined?fmtParam(key,p[key]):m);
  return resEmoji(s);
}
// metinlerdeki maden emojileri, Piyasa sayfasındaki külçe görselleriyle değiştirilir (her sayfada aynı görsel)
const RES_EMOJI={'🪙':'gold','🥈':'silver','🥉':'copper'};
function resEmoji(s){if(typeof RES_IMG==='undefined'||!/[🪙🥈🥉]/u.test(s))return s;
  return s.replace(/🪙|🥈|🥉/gu,m=>RES_IMG[RES_EMOJI[m]]?`<img class="ri" src="${RES_IMG[RES_EMOJI[m]]}" alt="">`:m);}
function fmtParam(k,v){
  const c=k[0];
  // emtia (g) ve ekipman (e) anahtarları metin olarak saklanır; çevrilerek gösterilir
  if(c==='g'&&typeof v==='string'&&STR.tr['res_'+v]!==undefined)return t('res_'+v);
  if(c==='e'&&typeof v==='string'&&STR.tr['eq_'+v]!==undefined)return t('eq_'+v);
  if(typeof v==='string')return v;
  if(c==='n')return flagTxt(v)+natName(v);
  if(c==='r')return regName(v);
  if(c==='m')return fmtMoney(v);
  if(c==='x'||c==='y')return fmtNum(v);
  if(c==='b')return blocName(v);
  if(c==='g')return t('res_'+v);
  if(c==='e')return t('eq_'+v);
  if(c==='d')return dateStr(v);
  if(c==='s')return fmtDec(v,1);
  return String(v);
}
// Dil > yerel ayar (sayı, tarih). Arapça ve Hintçede rakamlar Latin kalır (oyun içi okunurluk).
const LOCALE={tr:'tr-TR',en:'en-US',zh:'zh-CN',es:'es-ES',it:'it-IT',ru:'ru-RU',de:'de-DE',pt:'pt-BR',fr:'fr-FR',hi:'hi-IN-u-nu-latn',ar:'ar-u-nu-latn'};
const RTL_LANGS=new Set(['ar']);
function locale(){return LOCALE[LANG]||'en-US';}
const _decSep={};
function decSep(){const l=locale();if(_decSep[l]===undefined){try{_decSep[l]=(1.5).toLocaleString(l).replace(/\d/g,'')||'.';}catch(e){_decSep[l]='.';}}return _decSep[l];}
function fmtNum(x){return Math.round(x).toLocaleString(locale());}
function fmtDec(x,d){const s=(+x).toFixed(d),c=decSep();return c==='.'?s:s.replace('.',c);}
// yüzde işareti: Türkçede başta (%12), diğerlerinde sonda (12%)
function pctStr(v){return LANG==='tr'?'%'+v:v+'%';}
function applyDir(){const h=document.documentElement;h.lang=LANG;h.dir=RTL_LANGS.has(LANG)?'rtl':'ltr';}
function fmtMoney(x){const a=Math.abs(x),s=x<0?'-':'',U=t('units');
  const f=(v,d)=>fmtDec(v,d);
  // sağdan sola dillerde sayı (eksi işaretiyle) soldan sağa yalıtılır: "-2.1 مليار"
  const n=v=>RTL_LANGS.has(LANG)?'\u2066'+s+v+'\u2069':s+v;
  if(a>=1e12)return n(f(a/1e12,2))+' '+U.T;
  if(a>=1e9)return n(f(a/1e9,a>=1e11?0:1))+' '+U.B;
  if(a>=1e6)return n(f(a/1e6,a>=1e8?0:1))+' '+U.M;
  if(a>=1e3)return n(f(a/1e3,a>=1e5?0:1))+' '+U.K;
  return n(Math.round(a));}
// Ters isimler: "Türkiye" > "Eyikrüt", "Çin" > "Niç"
const EN_SHORT={'United States of America':'USA','United Kingdom':'UK','United Arab Emirates':'UAE','Dem. Rep. Congo':'DR Congo','Central African Rep.':'Central African Republic','Dominican Rep.':'Dominican Republic','Bosnia and Herz.':'Bosnia','S. Sudan':'South Sudan','Eq. Guinea':'Equatorial Guinea','St. Vin. and Gren.':'Saint Vincent','N. Mariana Is.':'Mariana Islands'};
const SMALLW=new Set(['ve','and','of','the']);
function reverseName(s,lang){
  const L=lang==='tr'?'tr':'en';
  return s.split(/\s+/).reverse().map(w=>{
    const clean=w.replace(/[.,'’()]/g,'');if(!clean)return '';
    const rev=[...clean].reverse().join('');
    if(clean.length>1&&clean===clean.toLocaleUpperCase(L))return rev;
    const low=rev.toLocaleLowerCase(L);
    if(SMALLW.has(clean.toLocaleLowerCase(L)))return low;
    return low.charAt(0).toLocaleUpperCase(L)+low.slice(1);
  }).filter(Boolean).join(' ');
}
function regName(i){const r=REG[i];if(LANG==='tr')return r.nameTR;if(LANG==='en')return r.nameEN;
  const X=typeof REG_I18N!=='undefined'&&REG_I18N[LANG];return (X&&X[r.en])||r.nameEN;}
function dateStr(m){return t('months')[((m%12)+12)%12]+' '+(2026+Math.floor(m/12));}
