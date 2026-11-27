// Harita bölgelerinin kıyı uzunluğunu geometriden tahmin eder (komşu bölgelerle paylaşılmayan kenarlar). Çıktı: tools/map/coast.json
// Kullanım: node tools/map/coast.cjs
const fs=require('fs');
const s=fs.readFileSync(require('path').resolve(__dirname,'../../src/data/map.js'),'utf8');const MAP=eval(s.replace('const MAP=','(').replace(/;\s*$/,'')+')');
const pts=new Map();
const parse=d=>d.split('Z').map(x=>x.trim()).filter(Boolean).map(sp=>sp.replace(/^M/,'').split('L').map(p=>p.split(',').map(Number)));
const key=p=>p[0].toFixed(1)+','+p[1].toFixed(1);
MAP.forEach(m=>{for(const r of parse(m.d))for(const p of r){const k=key(p);if(!pts.has(k))pts.set(k,new Set());pts.get(k).add(m.id);}});
const res=MAP.map(m=>{let coast=0,tot=0;for(const r of parse(m.d)){for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length];const L=Math.hypot(a[0]-b[0],a[1]-b[1]);tot+=L;
  const sa=pts.get(key(a)),sb=pts.get(key(b));const shared=sa.size>1&&sb.size>1&&[...sa].some(x=>x!==m.id&&sb.has(x));if(!shared)coast+=L;}}return {en:m.en,co:m.co,coast:coast*25,tot:tot*25};});
for(const en of ['Turkey','Greece','Italy','South Africa','Mozambique','Germany','China','United States of America','Canada','Norway','Bolivia','Belgium','Bosnia and Herz.','Palestine','Indonesia','Japan','Egypt','France','Brazil','Singapore','Iraq','Jordan','Slovenia','Russia','Chile','Croatia'])
 {const r=res.find(x=>x.en===en);console.log(en.padEnd(26),r.co?'co':'  ',Math.round(r.coast),Math.round(r.tot));}
fs.writeFileSync(require('path').resolve(__dirname,'coast.json'),JSON.stringify(res.map(r=>Math.round(r.co?r.coast:0))));
