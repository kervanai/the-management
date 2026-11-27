// ===================== Ülke seçimi haritası: iki parmakla yakınlaştırma, sürükleme, fare tekerleği =====================
// Yalnızca haritanın kendisi dokunmayı yakalar (touch-action:none); üstteki ülke şeridi kendi yatay kaydırmasını korur.
let pickVB=[0,0,1600,820];
const pickGest={pts:new Map(),moved:false,start:null};
function setPickVB(x,y,w,h){const svg=$('#pmap');if(!svg)return;
  w=clamp(w,90,1600);
  const ar=Math.max(0.3,svg.clientWidth/Math.max(1,svg.clientHeight));h=w/ar;
  // harita görüş alanından büyükse ortala, değilse kenarlardan en fazla çeyrek ekran dışarı taşabilsin
  x=w>=1600?(1600-w)/2:clamp(x,-w*0.25,1600-w*0.75);y=h>=820?(820-h)/2:clamp(y,-h*0.25,820-h*0.75);
  pickVB=[x,y,w,h];svg.setAttribute('viewBox',pickVB.map(v=>v.toFixed(1)).join(' '));}
function pickPt(svg,cx,cy){const r=svg.getBoundingClientRect();return [pickVB[0]+(cx-r.left)/r.width*pickVB[2],pickVB[1]+(cy-r.top)/r.height*pickVB[3]];}
function pickZoomAt(f,cx,cy){const svg=$('#pmap');if(!svg)return;const [px,py]=pickPt(svg,cx,cy);const w=clamp(pickVB[2]/f,90,1600),k=w/pickVB[2];
  setPickVB(px-(px-pickVB[0])*k,py-(py-pickVB[1])*k,w,pickVB[3]*k);}
function bindPickZoom(){
  const svg=$('#pmap');if(!svg)return;const G=pickGest;G.pts.clear();
  const mid=()=>{const a=[...G.pts.values()];return a.length>1?[(a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])]:[a[0][0],a[0][1],0];};
  // işaretçi yakalama yalnızca sürükleme başlayınca: aksi halde tıklamanın hedefi ülke değil harita olur
  svg.addEventListener('pointerdown',e=>{G.pts.set(e.pointerId,[e.clientX,e.clientY]);if(G.pts.size===1)G.moved=false;G.start={vb:[...pickVB],m:mid()};});
  svg.addEventListener('pointermove',e=>{if(!G.pts.has(e.pointerId))return;G.pts.set(e.pointerId,[e.clientX,e.clientY]);const m=mid(),s=G.start;if(!s)return;
    if(!G.moved&&(Math.hypot(m[0]-s.m[0],m[1]-s.m[1])>6||(s.m[2]&&Math.abs(m[2]-s.m[2])>6))){G.moved=true;for(const id of G.pts.keys())try{svg.setPointerCapture(id);}catch(_){}}if(!G.moved)return;
    const r=svg.getBoundingClientRect();let w=s.vb[2];
    if(G.pts.size>1&&s.m[2]>0)w=clamp(s.vb[2]*s.m[2]/Math.max(1,m[2]),90,1600);
    const k=w/s.vb[2],h=s.vb[3]*k;
    // başlangıç orta noktasının altındaki harita noktası parmakların altında kalır
    const ax=s.vb[0]+(s.m[0]-r.left)/r.width*s.vb[2],ay=s.vb[1]+(s.m[1]-r.top)/r.height*s.vb[3];
    setPickVB(ax-(m[0]-r.left)/r.width*w,ay-(m[1]-r.top)/r.height*h,w,h);});
  const up=e=>{G.pts.delete(e.pointerId);G.start=G.pts.size?{vb:[...pickVB],m:mid()}:null;if(G.moved)setTimeout(()=>{if(!G.pts.size)G.moved=false;},60);};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('wheel',e=>{e.preventDefault();pickZoomAt(e.deltaY<0?1.2:1/1.2,e.clientX,e.clientY);},{passive:false});
  const ctr=f=>{const r=svg.getBoundingClientRect();pickZoomAt(f,r.left+r.width/2,r.top+r.height/2);};
  if($('#pzIn')){$('#pzIn').onclick=()=>ctr(1.4);$('#pzOut').onclick=()=>ctr(1/1.4);$('#pzHome').onclick=()=>paintPick();}
}
