// ===================== THE MANAGEMENT - OYUN MOTORU v4 EKLERİ =====================
// Tasarım ilkesi: her yeni gelir kalemi bir maliyet, bakım ya da risk ile dengelenir; başlangıç dengesi calibrate() ile korunur.
const VERSION='4.4.1';
const FOOD_PC=0.03;            // kişi başı aylık gıda tüketimi (ton)
const FOOD_SH=0.09;            // tam gıda ithalatçısı için ithalat faturası ≈ temel gelirin %9'u
const EN_SH=0.10;              // tam enerji ithalatçısı için ithalat faturası ≈ temel gelirin %10'u
const SEAS=[0.6,0.6,0.75,0.9,1.0,1.25,1.45,1.5,1.4,1.15,0.8,0.6];   // kuzey yarımküre hasat takvimi (ortalama 1)
const AMMO_BASE_CAP=6;
let CALIB=false;

// ---------- Bayraklar ----------
// v4.4: bayraklar vektör (src/data/flags.js). Emoji bayrak yalnızca düz metin bağlamında kalır;
// arayüzde ikon modülü onu da vektör bayrağa çevirir.
function flagSupport(){return true;}
function isoOf(id){const n=S&&S.nat[id];return REG[n?n.cap:id].iso||'';}
function flagEmoji(iso){if(!iso||iso.length!==2||iso==='XK')return '';return String.fromCodePoint(...[...iso].map(c=>0x1F1E6+c.charCodeAt(0)-65));}
function flagTxt(id){const f=flagEmoji(isoOf(id));return f?f+' ':'';}
function flagHTML(id,sz){return typeof flagSVG==='function'?flagSVG(isoOf(id),sz||16):'';}
function flagReg(regId,sz){return typeof flagSVG==='function'?flagSVG(REG[regId].iso,sz||16):'';}
