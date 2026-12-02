let BGM=null,bgmI=-1,bgmOk=MUSIC.length>0;
function musicAvailable(){return bgmOk&&MUSIC.length>0;}
const _bgmUrl={};
function musicSrc(i){const s=MUSIC[i].src;if(!s.startsWith('data:'))return s;if(_bgmUrl[i])return _bgmUrl[i];
  try{const b64=s.slice(s.indexOf(',')+1),bin=atob(b64),u=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)u[k]=bin.charCodeAt(k);
    _bgmUrl[i]=URL.createObjectURL(new Blob([u],{type:'audio/mpeg'}));}catch(e){_bgmUrl[i]=s;}return _bgmUrl[i];}
function trkName(id){return t('mus_'+id.replace(/-/g,'_'));}
function mixIds(){const ok=MUSIC.map(m=>m.id);const sel=(SET.mixSel||ok).filter(id=>ok.includes(id));return sel.length?sel:ok;}
function isMix(){return !SET.track||SET.track==='mix'||!MUSIC.some(m=>m.id===SET.track);}
// mixte ayni sarki arka arkaya gelmez
function nextTrack(){if(!isMix())return MUSIC.findIndex(m=>m.id===SET.track);
  const ids=mixIds();let c=ids;if(ids.length>1&&bgmI>=0)c=ids.filter(id=>id!==MUSIC[bgmI].id);
  const id=c[Math.floor(Math.random()*c.length)];return MUSIC.findIndex(m=>m.id===id);}
function bgmLoad(i){bgmI=i;BGM.loop=!isMix()||mixIds().length===1;BGM.src=musicSrc(i);}
function musicPlay(){
  if(!SET.music||!musicAvailable())return;
  if(!BGM){BGM=new Audio();BGM.preload='auto';
    BGM.onended=()=>{bgmLoad(nextTrack());BGM.play().catch(()=>{});};
    BGM.onerror=()=>{const bad=bgmI;const alt=MUSIC.findIndex((m,k)=>k!==bad&&!m.bad);MUSIC[bad].bad=1;
      if(alt>=0){bgmLoad(alt);BGM.play().catch(()=>{});}else{bgmOk=false;musicStop();}};
    bgmLoad(nextTrack());}
  BGM.volume=SET.vol;BGM.play().catch(()=>{});
}
function musicStop(){if(BGM)BGM.pause();}
function musicVol(){if(BGM)BGM.volume=SET.vol;}
// ayarlardan secim degisince
function musicPick(){if(!BGM)return musicPlay();
  const cur=bgmI>=0?MUSIC[bgmI].id:null,keep=isMix()?mixIds().includes(cur):SET.track===cur;
  if(keep){BGM.loop=!isMix()||mixIds().length===1;return;}
  bgmI=-1;bgmLoad(nextTrack());if(SET.music)BGM.play().catch(()=>{});}
const _bgmKick=()=>{if(SET.music&&(!BGM||BGM.paused))musicPlay();};
for(const ev of ['pointerup','touchend','click','keydown'])document.addEventListener(ev,_bgmKick,{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)musicStop();else musicPlay();});
