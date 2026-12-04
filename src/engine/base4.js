const VERSION='4.11.2';
// oyuncuya gorunen surum, magazadaki surumle ayni tutulur (Xcode MARKETING_VERSION)
const APP_VER='1.0.0';
const FOOD_PC=0.03;
const FOOD_SH=0.09;
const EN_SH=0.10;
const SEAS=[0.6,0.6,0.75,0.9,1.0,1.25,1.45,1.5,1.4,1.15,0.8,0.6];
const AMMO_BASE_CAP=6;
let CALIB=false;

function flagSupport(){return true;}
function isoOf(id){const n=S&&S.nat[id];return REG[n?n.cap:id].iso||'';}
function flagEmoji(iso){if(!iso||iso.length!==2||iso==='XK')return '';return String.fromCodePoint(...[...iso].map(c=>0x1F1E6+c.charCodeAt(0)-65));}
function flagTxt(id){const f=flagEmoji(isoOf(id));return f?f+' ':'';}
function flagHTML(id,sz){return typeof flagSVG==='function'?flagSVG(isoOf(id),sz||16):'';}
function flagReg(regId,sz){return typeof flagSVG==='function'?flagSVG(REG[regId].iso,sz||16):'';}
