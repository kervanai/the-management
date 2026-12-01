let REG=[];
function buildStatic(MAP){
  const rank={};[...MAP].sort((a,b)=>b.a-a.a).forEach((m,i)=>rank[m.id]=i);
  REG=MAP.map(m=>{
    const r=rng(m.id*7919+13);
    const D=D26[m.en]||[];
    const dev0=D[1]!=null?clamp(Math.pow(D[1]/40,0.5),0.07,1.2):HIGH.has(m.en)?1:UPMID.has(m.en)?.5:LOW.has(m.en)?.1:.25;
    const dq=clamp((Math.min(dev0,1)-0.1)/0.9,0,1);
    const x={id:m.id,en:m.en,name:m.n,d:m.d,c:m.c,a:m.a,nb:m.nb,pop0:m.pop*1000,r,
      size:rank[m.id]<40?'L':rank[m.id]<140?'M':'S',dev:dev0*(D[1]!=null?0.95+0.1*r():0.88+0.24*r()),
      e:OLD[m.en]??(0.03+0.14*dq),s:0.32-0.16*dq,
      ctrl:0,arable:0.35+0.45*r(),prodMul:1,adminMul:1,defMul:1,apMod:0,flat:0,growth:1,warrior:0,risk:1,
      mineral:MIN[m.en]??(r()*r()*2.5*(rank[m.id]<40?2:1))};
    x.ctrl=x.size==='L'?.88:x.size==='M'?.95:.99;
    let tr=OVR[m.en];
    if(!tr){
      const pick=(arr,k)=>{const a=[...arr],o=[];while(o.length<k&&a.length)o.push(a.splice(Math.floor(r()*a.length),1)[0]);return o;};
      if(x.size==='L') tr=[...pick(L_DIS,2),...pick(L_ADV,1)];
      else if(x.size==='M') tr=[...pick(M_DIS,1),...pick(M_ADV,1)];
      else tr=[...pick(S_DIS,1),...pick(S_ADV,2)];
      if(m.pop*1000<1.5e6 && !tr.includes('Az Nüfus')) tr.unshift('Az Nüfus');
      if(x.e>=.19 && !tr.includes('Yaşlanan Nüfus') && r()<.5) tr.push('Yaşlanan Nüfus');
    }
    const pf=clamp(m.pop*1000/3e7,0.01,2);
    if(MIN[m.en]===undefined)x.mineral*=Math.max(pf,0.05);
    x.prod={gold:0,silver:SILVER[m.en]??r()*r()*20*pf,diamond:DIAMOND[m.en]??(r()<0.12?r()*40*pf:0),copper:COPPER[m.en]??r()*r()*8*pf};
    x.traits=tr; tr.forEach(t=>TRAITS[t].f(x));
    x.prod.gold=x.mineral;
    if(tr.includes('Zengin Maden Yatakları')){x.prod.silver*=2.5;x.prod.diamond=Math.max(x.prod.diamond*2.5,30);x.prod.copper*=2.5;}
    x.prod.silver*=8e5/1.2e7;x.prod.diamond*=3e5/5.5e7;x.prod.copper*=3e6/2e6;
    x.nameTR=m.n;x.nameEN=EN_SHORT[m.en]||m.en;
    x.coast=!!m.co;
    x.wA=0.15+0.75*x.arable+(tr.includes('Verimli Topraklar')?0.3:0)-(tr.includes('Çorak Topraklar')?0.05:0);
    x.wT=0.2+(x.coast?0.15:0)+(tr.includes('Turizm Cenneti')?0.6:0)+(tr.includes('Doğal Kale')?0.1:0);
    x.wE=0.15+0.25*Math.min(x.dev,1.2)+(x.coast?0.1:0)+(tr.includes('Stratejik Liman')?0.35:0)+(tr.includes('Finans Merkezi')?0.35:0)+(tr.includes('Zengin Maden Yatakları')?0.15:0);
    x.e=clamp(x.e,.02,.6); x.s=clamp(x.s,.05,.4);
    x.iso=D[0]||'';x.def0=D[3]||0;
    x.armyR=D[2]!=null?clamp(D[2]*1000/Math.max(1,m.pop*1000),0.0003,0.05):(ARMY[m.en]??0.0025);
    x.er=D[4]!=null?D[4]:(dev0>0.6?0.5:0.85);
    let fs=D[5]!=null?D[5]:clamp(0.55+0.75*x.arable,0.2,1.6);
    if(tr.includes('Verimli Topraklar'))fs=Math.max(fs,1.1);if(tr.includes('Çorak Topraklar'))fs*=0.85;
    x.fs=clamp(fs,0.05,2.6);x.lat=(462-m.c[1])/4.9;x.strait=STRAITS[m.en]?STRAITS[m.en][0]:0;
    if(x.traits.includes('Turizm Cenneti')) x.flat+=x.pop0*500*x.dev;
    delete x.r; return x;
  });
  landNb();
  logiStatic();
}
// gercek kara siniri: haritada ortak sinir noktasi olan komsular. adalar ve bogazlar deniz komsusu sayilir
const LAND_PLUS=[['Somalia','Djibouti'],['Malaysia','Singapore'],['Mauritania','Morocco']];
function landNb(){
  const key=(x,y)=>Math.round(x*10)+','+Math.round(y*10);
  const pts=REG.map(r=>{const a=[],re=/(-?\d+\.?\d*),(-?\d+\.?\d*)/g;let m;while((m=re.exec(r.d)))a.push(key(+m[1],+m[2]));return a;});
  const sets=pts.map(a=>new Set(a));
  const touch=(a,b)=>{let c=0;for(const k of pts[a])if(sets[b].has(k)&&++c>=2)return true;return false;};
  const by={};REG.forEach(r=>by[r.en]=r.id);
  for(const r of REG)r.lnb=r.nb.filter(j=>touch(r.id,j));
  for(const [a,b] of LAND_PLUS){const x=by[a],y=by[b];if(x===undefined||y===undefined)continue;if(!REG[x].lnb.includes(y))REG[x].lnb.push(y);if(!REG[y].lnb.includes(x))REG[y].lnb.push(x);}
}
