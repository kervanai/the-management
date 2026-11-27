// Bir bölgeyi diğerine katar (çokgen birleşimi) ve harita numaralarını yeniden düzenler. v4.2'de 146 > 170 birleşmesi için kullanıldı.
// Gerekir: npm i --no-save polygon-clipping   Kullanım: node tools/map/merge.cjs (betikteki bölge adlarını düzenle)
const fs=require('fs');const pc=require('polygon-clipping');
const P=require('path').resolve(__dirname,'../../src/data/map.js');
const s=fs.readFileSync(P,'utf8');const MAP=eval(s.replace('const MAP=','(').replace(/;\s*$/,'')+')');
const parse=d=>d.split('Z').map(x=>x.trim()).filter(Boolean).map(sp=>sp.replace(/^M/,'').split('L').map(p=>p.split(',').map(Number))).filter(r=>r.length>=3).map(r=>{if(r[0][0]!==r[r.length-1][0]||r[0][1]!==r[r.length-1][1])r.push(r[0]);return [r];});
const I=MAP.find(m=>m.en==='Israel'),Pa=MAP.find(m=>m.en==='Palestine');
const u=pc.union(...parse(I.d),...parse(Pa.d));
const f=v=>Math.round(v*10)/10;
const d=u.map(poly=>poly.map(ring=>'M'+ring.slice(0,-1).map(([x,y])=>f(x)+','+f(y)).join('L')+'Z').join('')).join('');
console.log('rings',u.length,u.map(p=>p.length),'len',d.length);
const drop=I.id,into=Pa.id;
const a=I.a+Pa.a;
Pa.d=d;Pa.pop=I.pop+Pa.pop;Pa.c=[f((I.c[0]*I.a+Pa.c[0]*Pa.a)/a),f((I.c[1]*I.a+Pa.c[1]*Pa.a)/a)];Pa.a=Math.round(a*100)/100;Pa.co=Pa.co||I.co;
Pa.nb=[...new Set([...Pa.nb,...I.nb])].filter(x=>x!==drop&&x!==into);
const map=id=>id===drop?into:id;
for(const m of MAP)m.nb=[...new Set(m.nb.map(map))].filter(x=>x!==m.id);
const out=MAP.filter(m=>m.id!==drop);
const re=id=>id>drop?id-1:id;
for(const m of out){m.id=re(m.id);m.nb=m.nb.map(re);}
// tutarlılık: komşuluk simetrik mi
for(const m of out)for(const j of m.nb)if(!out[j].nb.includes(m.id))console.log('asym',m.en,out[j].en);
out.forEach((m,i)=>{if(m.id!==i)throw new Error('id '+i)});
const txt='const MAP='+JSON.stringify(out)+';\n';
fs.writeFileSync(P,txt);
console.log('Palestine',JSON.stringify({id:Pa.id,pop:Pa.pop,a:Pa.a,c:Pa.c,nb:Pa.nb.map(j=>out[j].en)}),'count',out.length);
