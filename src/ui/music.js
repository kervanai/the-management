// ===================== Müzik çalar =====================
// Ayarlar > Müzik açıkken MUSIC listesini sırayla döngüde çalar. iOS/Android ses ancak bir dokunuştan sonra başlar,
// bu yüzden ilk dokunuşta başlatılır. Dosya bulunamazsa sessizce kapanır.
let BGM=null,bgmI=0,bgmOk=MUSIC.length>0;
function musicAvailable(){return bgmOk&&MUSIC.length>0;}
// gömülü (data:) müzik Safari'de daha güvenilir çalsın diye bir kez Blob adresine çevrilir
const _bgmUrl={};
function musicSrc(i){const s=MUSIC[i].src;if(!s.startsWith('data:'))return s;if(_bgmUrl[i])return _bgmUrl[i];
  try{const b64=s.slice(s.indexOf(',')+1),bin=atob(b64),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
    _bgmUrl[i]=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}));}catch(e){_bgmUrl[i]=s;}return _bgmUrl[i];}
function musicPlay(){
  if(!SET.music||!musicAvailable())return;
  if(!BGM){BGM=new Audio();BGM.preload='auto';BGM.onended=()=>{bgmI=(bgmI+1)%MUSIC.length;BGM.src=musicSrc(bgmI);BGM.play().catch(()=>{});};
    BGM.onerror=()=>{if(MUSIC.length>1&&bgmI<MUSIC.length-1){bgmI++;BGM.src=musicSrc(bgmI);BGM.play().catch(()=>{});}else{bgmOk=false;musicStop();}};
    BGM.loop=MUSIC.length===1;BGM.src=musicSrc(bgmI);}
  BGM.volume=SET.vol;BGM.play().catch(()=>{});
}
function musicStop(){if(BGM)BGM.pause();}
function musicVol(){if(BGM)BGM.volume=SET.vol;}
// iOS ses başlatmayı yalnızca "kullanıcı etkinleştirmesi" sayılan olaylarda izin verir: dokunmatikte pointerdown sayılmaz,
// bu yüzden touchend / pointerup / click / keydown dinlenir
const _bgmKick=()=>{if(SET.music&&(!BGM||BGM.paused))musicPlay();};
for(const ev of ['pointerup','touchend','click','keydown'])document.addEventListener(ev,_bgmKick,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicStop();else musicPlay();});
