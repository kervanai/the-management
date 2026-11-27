// ===================== v4.2: ENERJİ SANTRALLERİ =====================
// Santraller ulusal enerji talebinin bir payını üretir: ithalat faturasını düşürür, %100'ü aşınca ihracat geliri getirir,
// enerji bağımsızlığını artırır. Seviye (1-5) üretimi artırır. Kategori kuralı: ayda 1 santral işlemi (yeni santral ya da bir santralin seviyesi).
// Ekonomi (Orta, tipik ülke, petrol fiyatı 1): geri ödeme yaklaşık hidroelektrik ~30 ay, güneş/rüzgâr ~40 ay, nükleer ~60 ay (inşaat hariç).
// o: seviye başına üretim (talebin payı), k: maliyet (aylık gelirin katı), lvk: seviye başına maliyet artışı, uk: seviye başına aylık bakım (gelirin payı)
const PWR={
 sol:{i:'☀️',o:0.035,k:0.12,lvk:0.12,uk:0.00025,b:4, upm:2, max:i=>clamp(1+Math.floor(REG[i].a/60),1,4), mul:i=>clamp(1.35-Math.abs(REG[i].lat)/55,0.6,1.3)},
 wnd:{i:'🌬️',o:0.045,k:0.15,lvk:0.12,uk:0.00045,b:5, upm:2, max:i=>clamp(1+Math.floor(REG[i].a/60),1,4), mul:i=>REG[i].coast?1.15:0.9},
 hyd:{i:'🌊',o:0.11, k:0.33,lvk:0.15,uk:0.0006, b:12,upm:4, max:i=>REG[i].arable<0.3||REG[i].a<3?0:clamp(Math.floor(REG[i].a/80)+1,1,3), mul:i=>1},
 nuc:{i:'⚛️',o:0.3,  k:1.3, lvk:0.15,uk:0.005,  b:24,upm:8, max:i=>1, mul:i=>1, req:(n,i)=>S.reg[i].dev<0.5?'rq_dev':(n.rp||0)<60?'rq_rp':natFacs(n.id,'nuc').length>=2?'rq_one':null},
};
for(const k in PWR){const P=PWR[k];FAC[k]={i:P.i,b:P.b,k:P.k,lvk:P.lvk,upm:P.upm,uk:P.uk,cat:'pwr'};}
const PWR_K=Object.keys(PWR);
function plantOut(i,f){return facReady(f)?PWR[f.k].o*f.lv*PWR[f.k].mul(i):0;}
// ulusal üretim (talep payı) ve aylık bakım (gelirin payı)
function pwrNat(id,regs){let out=0,uk=0;for(const i of regs||owned(id))for(const f of (S.reg[i].fac||[]))if(PWR[f.k]){out+=plantOut(i,f);uk+=PWR[f.k].uk*f.lv;}return {out,uk};}
// tahmini aylık kazanç: üretimin ithalat/ihracat değeri (economy.js energy kuralıyla aynı)
function plantGain(n,e,dOut){const ev=EN_SH*e.base0*S.px.oil,er=e.en.er;const imp=Math.max(0,Math.min(1,er+dOut)-er)*ev*1.06,ex=Math.max(0,Math.min(er+dOut-1,2.5)-Math.max(er-1,0))*ev*0.9;return imp+ex;}
function plantWhy(n,i,k){const w=facWhy(n,i,k);if(w)return w;return PWR[k].req?PWR[k].req(n,i):null;}
function plantPayback(n,i,k,f){const e=econ(n),R=revOf(n);const lv=f?f.lv:0,dOut=PWR[k].o*PWR[k].mul(i);const c=f?facUpCost(n,f):facCost(n,k);
  const g=plantGain(n,e,dOut)-PWR[k].uk*R;return g>0?Math.ceil(c/g):0;}
// botlar: enerji ithalatçısıysa ya da hazinesi rahatsa santral kurar/yükseltir
function aiPower(n,e){
  const D=DIFFS[S.opt.diff];if(!CX()||n.treasury<e.revenue*4||e.net<e.revenue*0.02)return;
  const need=e.en.er<0.9;if(RND()>0.06*D.build*(need?2:0.6))return;
  const regs=owned(n.id);let best=null;
  for(const i of regs.slice(0,8))for(const k of PWR_K){if(plantWhy(n,i,k))continue;const pb=plantPayback(n,i,k);if(pb>0&&(!best||pb<best.pb))best={i,k,pb};}
  for(const {i,f} of regs.flatMap(i=>(S.reg[i].fac||[]).filter(f=>PWR[f.k]).map(f=>({i,f})))){if(facUpWhy(n,f))continue;const pb=plantPayback(n,i,f.k,f);if(pb>0&&(!best||pb<best.pb))best={i,k:f.k,f,pb};}
  if(!best||best.pb>80)return;const c=best.f?facUpCost(n,best.f):facCost(n,best.k);if(c>n.treasury*0.35)return;
  if(best.f)upgradeFac(n,best.i,best.f);else buildFac(n,best.i,best.k);
}
