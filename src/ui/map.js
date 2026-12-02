function initMap(){
  const g=$('#gLand');g.innerHTML='';REG.forEach(r=>{r._shape=null;});
  pathEls=REG.map(r=>{let el;
    if(r.a<1.2){el=document.createElementNS(NS,'circle');el.setAttribute('cx',r.c[0]);el.setAttribute('cy',r.c[1]);el.setAttribute('r',r.a<0.2?2.6:3.2);}
    else{el=document.createElementNS(NS,'path');el.setAttribute('d',r.d);}
    el.dataset.id=r.id;g.appendChild(el);return el;});
  REG.forEach(r=>{if(r.a<1.2&&r.d){const p=document.createElementNS(NS,'path');p.setAttribute('d',r.d);p.dataset.id=r.id;g.insertBefore(p,g.firstChild);r._shape=p;}});
}
function meFlagDefs(){const svg=$('#map');if(!svg)return;let d=svg.querySelector('defs.me');if(!d){d=document.createElementNS(NS,'defs');d.setAttribute('class','me');svg.prepend(d);}
  const cap=S.nat[S.player].cap,iso=REG[cap].iso,key=iso+':'+cap;if(d.dataset.k===key)return;d.dataset.k=key;
  const b=terrBox(REG[cap]),k=flagSym(iso);
  d.innerHTML=flagPattern('meFlag',b,k,'#c9a56a');}
function paintMap(){
  meFlagDefs();
  const tgs=new Set(),ord=new Set(S.orders.map(o=>o.reg)),thr=new Set(knownPlans().map(p=>p.reg));
  if(tab==='army')for(const i of owned(S.player))for(const j of REG[i].lnb)if(S.reg[j].o!==S.player&&!sameBloc(S.reg[j].o,S.player))tgs.add(j);
  REG.forEach((r,i)=>{const o=S.reg[i].o,el=pathEls[i],c=color(o);el.setAttribute('fill',c);if(r._shape)r._shape.setAttribute('fill',c);
    el.classList.toggle('mine',o===S.player&&!thr.has(i));el.classList.toggle('sel',i===selected);el.classList.toggle('tgt',tgs.has(i)&&!ord.has(i));
    el.classList.toggle('ord',ord.has(i));el.classList.toggle('thr',thr.has(i));});
  const top=[...ord,...thr];if(selected!==null)top.push(selected);
  for(const i of top)pathEls[i].parentNode.appendChild(pathEls[i]);
  armyLabels();
}
// fetih modunda ulkelerin asker sayisi haritada silik ve kucuk yazilir
function armyLabels(){const g=$('#gArmy');if(!g)return;if(!S||S.opt.cx==='c'){if(g.childNodes.length)g.innerHTML='';return;}
  const r=$('#map').getBoundingClientRect(),ppu=Math.min(r.width/vb.w,r.height/vb.h)||0.25,fs=10/ppu,P=S.player;
  const rows=[];S.reg.forEach((s,i)=>{const n=nat(s.o);if(!n.alive)return;let v=0;
    if(i===n.cap)v=n.id===P?Math.max(0,n.army-depSum(P)):n.army;else if(n.id===P)v=s.dep||0;if(v<500)return;
    const c=REG[i].c;if(c[0]<vb.x-50||c[0]>vb.x+vb.w+50||c[1]<vb.y-30||c[1]>vb.y+vb.h+30)return;
    const sz=Math.sqrt(Math.max(REG[i].a,1))*ppu;if(n.id!==P&&sz<(i===n.cap?7:14))return;rows.push([i,v,n.id===P?1e12:v]);});
  rows.sort((a,b)=>b[2]-a[2]);const box=[],out=[];
  for(const [i,v] of rows){const tx=fmt(v),w=tx.length*fs*0.58,c=REG[i].c,b=[c[0]-w/2,c[1]-fs*0.6,c[0]+w/2,c[1]+fs*0.5];
    if(box.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]))continue;box.push(b);
    out.push(`<text x="${c[0]}" y="${c[1]+fs*0.35}" font-size="${fs.toFixed(2)}" stroke-width="${(fs*0.22).toFixed(2)}">${tx}</text>`);}
  g.innerHTML=out.join('');}

const VB0={x:0,y:0,w:1600,h:820};let vb={...VB0};
function applyVB(){$('#map').setAttribute('viewBox',`${vb.x} ${vb.y} ${vb.w} ${vb.h}`);if(typeof S!=='undefined'&&S&&S.reg&&!lblRaf)lblRaf=requestAnimationFrame(()=>{lblRaf=0;armyLabels();});}
let lblRaf=0;
function svgPt(cx,cy){const r=$('#map').getBoundingClientRect();const s=Math.max(vb.w/r.width,vb.h/r.height);
  const ox=(r.width*s-vb.w)/2,oy=(r.height*s-vb.h)/2;return {x:vb.x-ox+(cx-r.left)*s,y:vb.y-oy+(cy-r.top)*s,s};}
function zoomAt(cx,cy,f){const p=svgPt(cx,cy);const nw=clamp(vb.w*f,40,1800),k=nw/vb.w;vb.x=p.x-(p.x-vb.x)*k;vb.y=p.y-(p.y-vb.y)*k;vb.w=nw;vb.h=vb.h*k;applyVB();}
function focusRegion(i){const r=REG[i];vb.w=Math.min(520,vb.w);vb.h=vb.w*820/1600;vb.x=r.c[0]-vb.w/2;vb.y=r.c[1]-vb.h*0.35;applyVB();}
(function(){
  const el=$('#mapWrap');const pts=new Map();const sheetOpen=()=>$('#sheet').classList.contains('open');let moved=0,last=null,pinch=null;
  el.addEventListener('pointerdown',e=>{if(e.target.closest('#sheet'))return;el.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;last={x:e.clientX,y:e.clientY};
    if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)};}});
  el.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(sheetOpen()){const d=Math.hypot(e.clientX-last.x,e.clientY-last.y);if(d>8)moved=99;return;}
    if(pts.size===2&&pinch){const [a,b]=[...pts.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt((a.x+b.x)/2,(a.y+b.y)/2,pinch.d/d);pinch.d=d;moved=99;return;}
    if(pts.size===1&&last){const dx=e.clientX-last.x,dy=e.clientY-last.y;moved+=Math.abs(dx)+Math.abs(dy);const s=svgPt(0,0).s;vb.x-=dx*s;vb.y-=dy*s;applyVB();last={x:e.clientX,y:e.clientY};}});
  const up=e=>{if(!pts.has(e.pointerId))return;pts.delete(e.pointerId);if(pts.size<2)pinch=null;
    if(pts.size===0&&moved<8){const tt=document.elementFromPoint(e.clientX,e.clientY);if(tt&&tt.dataset&&tt.dataset.id!==undefined)selectRegion(+tt.dataset.id);}
    if(pts.size===1)last=[...pts.values()][0];};
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('wheel',e=>{if(sheetOpen()||e.target.closest('#sheet,#zoomBtns'))return;e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY>0?1.15:0.87);},{passive:false});
  const mid=f=>{const r=$('#map').getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,f);};
  if($('#zIn')){$('#zIn').onclick=()=>mid(0.7);$('#zOut').onclick=()=>mid(1.4);$('#zHome').onclick=()=>{vb={...VB0};applyVB();};}
})();
