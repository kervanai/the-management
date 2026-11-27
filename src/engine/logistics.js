// ===================== v4.2: TESİSLER VE LOJİSTİK =====================
// Bölge başına birden fazla tesis: ticaret limanı (port), havalimanı (apt), kara üssü (lnd), deniz üssü (nav), hava üssü (afb).
// Her tesisin seviyesi (1-5) kapasitesini belirler: liman > ticaret gemisi, havalimanı > kargo uçağı, deniz üssü > savaş gemisi, hava üssü > savaş uçağı.
// Kural (oyuncu ve botlar): her kategoride ayda 1 işlem (yeni tesis YA DA bir tesisin seviyesi). Her tesiste ayda 1 birim işlemi (yeni birim YA DA bir birimin seviyesi).
// İhracat üç kanala ayrılır: kara (tır, yalnızca kara komşularına), deniz (gemi seferleri, 3/6/12 ay), hava (kargo uçakları, her ay).
// Kendi taşıyıcın olmayan mallar yabancı taşıyıcılarla satılır (ihracat potansiyelinin %55'i).
const FAC={
 port:{i:'⚓',b:3,slots:[0,2,4,7,10,14],k:0.8,up:0.35,uk:0.002},
 apt: {i:'🛫',b:6,slots:[0,2,3,5,7,10],k:1.2,up:0.6,uk:0.003},
 lnd: {i:'🏯',b:3,k:0.6,up:0.35,uk:0.003},
 nav: {i:'🛳️',b:4,slots:[0,3,6,10,15,22],k:1.2,up:0.5,uk:0.004},
 afb: {i:'🛩️',b:4,slots:[0,4,8,12,18,24],k:1.0,up:0.45,uk:0.004},
};
const FAC_MAXLV=5,UNIT_MAXLV=5;
// birim fiyatları ve bakımları (aylık gelirin katı); ihracat gelirleri ihracat potansiyelinin (X) katı
const UNIT={
 ship: {fac:'port',i:'🚢',k:0.15,uk:0.0008},
 cargo:{fac:'apt', i:'✈️',k:0.2, up:0.06,uk:0.0004},
 war:  {fac:'nav', i:'🚢',k:0.5, up:0.25,uk:0.0025},
 jet:  {fac:'afb', i:'🛩️',k:0.25,up:0.15,uk:0.0012},
};
const FAC_UNIT={port:'ship',apt:'cargo',nav:'war',afb:'jet'};
const TRUCK_K=0.04,TRUCK_UK=0.00015,TRUCK_X=0.01;   // tır: fiyat, bakım (gelirin katı), aylık kara ihracatı (X'in katı)
const SHIP_X=0.009,CARGO_X=0.06,FOREIGN_X=0.55;       // gemi: sefer ayı başına, kargo uçağı: ay başına, yabancı taşıyıcı payı
const LAND_CAP=0.9,AIR_CAP=1.2;                      // kanal doygunluğu (X'in katı)
const PORT_SVC=[0,0.03,0.045,0.058,0.068,0.076];     // liman hizmet/gümrük geliri (vergi tabanının payı, seviyeye göre)
const APT_SVC=[0,0.012,0.02,0.027,0.033,0.038];      // havalimanı hizmet geliri (yolcu, yer hizmetleri)
const APT_TOUR=0.12;                                  // havalimanı seviyesi başına turizm artışı (en fazla +%100)
const VOY_LEN={3:1,6:1.05,12:1.12};                  // uzak pazarlar sefer ayı başına biraz daha kazandırır
let IN_TURN=false;

// ---- statik: kıyı uzunluğu, liman kalitesi, tesis sınırları ----
function logiStatic(){
  const coastal=REG.filter(r=>r.coast);
  // deniz ticareti bağlantısı: yakındaki kıyı ekonomilerinin büyüklüğü (Akdeniz, Kuzey Denizi, Doğu Asya yüksek; uzak kıyılar düşük)
  const mass=r=>r.pop0*Math.min(r.dev,1.2);
  let mx=0;for(const r of REG){if(!r.coast){r.conn=0;continue;}let c=0;for(const q of coastal){if(q===r)continue;const d=Math.hypot(r.c[0]-q.c[0],r.c[1]-q.c[1]);c+=mass(q)*Math.exp(-d/110);}r.conn=c;if(c>mx)mx=c;}
  for(const r of REG){
    r.coastKm=r.coast?(COAST_KM[r.en]||60):0;
    r.conn=r.coast?Math.pow(r.conn/Math.max(1,mx),0.45):0;
    const strat=r.traits.includes('Stratejik Liman')?0.15:0;
    r.pqR=r.coast?clamp(0.35+0.85*r.conn+0.3*Math.min(r.dev,1.1)+strat+(r.strait?0.1:0),0.35,1.75):0;
    r.aqR=clamp(0.75+0.3*Math.min(r.dev,1.2)+(r.traits.includes('Turizm Cenneti')?0.15:0)+(r.traits.includes('Finans Merkezi')?0.15:0),0.7,1.35);
  }
}
function portQ(i){const r=REG[i];if(!r.coast)return 0;return S&&S.opt&&S.opt.mode==='real'?r.pqR:1+(r.pqR-1)*0.35;}
function airQ(i){const r=REG[i];return S&&S.opt&&S.opt.mode==='real'?r.aqR:1+(r.aqR-1)*0.35;}
function facMax(i,k){const r=REG[i];if(PWR[k])return PWR[k].max(i);
  if(k==='port')return r.coast?clamp(Math.round(Math.sqrt(r.coastKm/250)),1,8):0;
  if(k==='nav')return r.coast?clamp(Math.ceil(facMax(i,'port')/2),1,4):0;
  if(k==='apt')return clamp(1+Math.round(r.pop0/12e6)+Math.floor(r.a/100),1,6);
  if(k==='afb')return clamp(1+Math.floor(r.a/150)+Math.floor(r.pop0/40e6),1,4);
  if(k==='lnd')return clamp(1+Math.floor(r.a/120)+Math.floor(r.pop0/30e6),1,4);
  return 0;}

// ---- tesis erişimi ----
function facsOf(i){return S.reg[i].fac||(S.reg[i].fac=[]);}
function facReady(f){return f.b<=S.month;}
function facCount(i,k){let c=0;for(const f of facsOf(i))if(f.k===k)c++;return c;}
function natFacs(id,k,regs){const out=[];for(const i of regs||owned(id))for(const f of (S.reg[i].fac||[]))if(f.k===k)out.push({i,f});return out;}
function readyFacs(id,k,regs){return natFacs(id,k,regs).filter(x=>facReady(x.f));}
function hasFac(i,k){return (S.reg[i].fac||[]).some(f=>f.k===k&&facReady(f));}
function facLv(i,k){let v=0;for(const f of (S.reg[i].fac||[]))if(f.k===k&&facReady(f))v+=f.lv;return v;}
function facCat(k){return (FAC[k]&&FAC[k].cat)||k;}
function catUsed(n,k){return !!(n.act&&n.act[facCat(k)]===S.month);}
function revOf(n){return Math.max(1,n.id===S.player||n._rev===undefined?econ(n).revenue:n._rev);}
function facCost(n,k){return revOf(n)*FAC[k].k;}
// yükseltme maliyeti: santraller ilk yatırımın biraz üstünde ve yavaş artan (her seviye kâr eder); diğer tesisler seviyeyle doğrusal
function facUpCost(n,f){const F=FAC[f.k];return F.lvk?revOf(n)*F.k*(1+F.lvk*f.lv):revOf(n)*F.up*f.lv;}
function facWhy(n,i,k){const s=S.reg[i];
  if(s.o!==n.id)return 'rq_own';if((k==='port'||k==='nav')&&!REG[i].coast)return 'rq_coast';
  if(s.occ===0&&s.home!==n.id)return 'rq_occ';if(facCount(i,k)>=facMax(i,k))return 'fq_max';if(catUsed(n,k))return 'fq_month';return null;}
function buildFac(n,i,k){if(facWhy(n,i,k))return 0;const c=facCost(n,k);n.treasury-=c;facsOf(i).push({k,lv:1,b:S.month+FAC[k].b,u:[],um:-1,iv:c});(n.act=n.act||{})[facCat(k)]=S.month;return c;}
function facUpWhy(n,f){if(!facReady(f))return 'fq_build';if(f.up!==undefined)return 'fq_up';if(f.lv>=FAC_MAXLV)return 'fq_maxlv';if(catUsed(n,f.k))return 'fq_month';return null;}
function upgradeFac(n,i,f){if(facUpWhy(n,f))return 0;const c=facUpCost(n,f);n.treasury-=c;f.up=S.month+(FAC[f.k].upm||(1+f.lv));f.iv=(f.iv||0)+c;(n.act=n.act||{})[facCat(f.k)]=S.month;return c;}
function facSlots(f){const s=FAC[f.k].slots;return s?s[f.lv]:0;}
// birimler (gemi, uçak): her tesiste ayda 1 işlem
function unitWhy(n,f){if(!facReady(f))return 'fq_build';if(f.um===S.month)return 'fq_unit';return null;}
function unitCost(n,uk){return revOf(n)*UNIT[uk].k;}
function unitUpCost(n,uk,u){return revOf(n)*UNIT[uk].up*u.lv;}
function buyUnit(n,i,f){const uk=FAC_UNIT[f.k];if(!uk||unitWhy(n,f)||f.u.length>=facSlots(f))return 0;const c=unitCost(n,uk);n.treasury-=c;
  f.u.push(uk==='ship'?{v:null}:{lv:1});f.um=S.month;return c;}
function upUnit(n,i,f,j){const uk=FAC_UNIT[f.k],u=f.u[j];if(!u||!UNIT[uk].up||unitWhy(n,f)||u.lv>=UNIT_MAXLV)return 0;const c=unitUpCost(n,uk,u);n.treasury-=c;u.lv++;f.um=S.month;return c;}
function unitScore(id,k,regs){let v=0;for(const {f} of readyFacs(id,k,regs))for(const u of f.u)v+=1+0.5*((u.lv||1)-1);return v;}

// ---- tırlar ----
function landPartners(id){return nbNations(id).filter(m=>!atWar(m,id)&&!(S.emb&&(S.emb[m+'>'+id]||S.emb[id+'>'+m])));}
function truckCap(n){let pj=0;for(const i of owned(n.id)){const s=S.reg[i];if(s.pj){if(s.pj.road)pj++;if(s.pj.rail)pj+=2;}}return landPartners(n.id).length?6+5*nbNations(n.id).length+3*pj:0;}
function truckRoom(n){const used=(n.trkM&&n.trkM.m===S.month)?n.trkM.c:0;return Math.max(0,Math.min(truckCap(n)-(n.trk||0),Math.max(3,Math.ceil(truckCap(n)/4))-used));}
function truckCost(n,c){return revOf(n)*TRUCK_K*c;}
function buyTrucks(n,c){c=Math.floor(Math.min(c,truckRoom(n)));if(c<1)return 0;const cost=truckCost(n,c);n.treasury-=cost;n.trk=(n.trk||0)+c;
  if(!n.trkM||n.trkM.m!==S.month)n.trkM={m:S.month,c:0};n.trkM.c+=c;return cost;}
// ilişkiye göre ticaret çarpanı: ittifak > ticaret anlaşması > nötr > düşmanca
function relMul(id,m){if(sameBloc(id,m))return 1.25;if(hasTA(id,m))return 1.15;const op=id===S.player?(S.op[m]||0):(m===S.player?(S.op[id]||0):0);return op<-30?0.7:1;}
function landMulOf(n){const ps=landPartners(n.id);if(!ps.length)return 0;let v=0;for(const m of ps)v+=relMul(n.id,m);return v/ps.length*Math.min(1.4,0.8+0.1*ps.length);}

// ---- gemi seferleri ----
let COASTC={m:-1,map:null};
function coastRegsOf(id){if(COASTC.m!==S.month||!COASTC.map){const mp={};S.reg.forEach((s,i)=>{if(REG[i].coast)(mp[s.o]=mp[s.o]||[]).push(i);});COASTC={m:S.month,map:mp};}return COASTC.map[id]||[];}
function voyMonths(km){return km<=2000?3:km<=6000?6:12;}
function shipsAll(id,regs){const out=[];for(const {i,f} of natFacs(id,'port',regs))for(const u of f.u)out.push({i,f,u});return out;}
function natPortQ(id,regs){let w=0,q=0;for(const {i,f} of readyFacs(id,'port',regs)){w+=f.lv;q+=f.lv*portQ(i);}return w?q/w:0;}
function natAirQ(id,regs){let w=0,q=0;for(const {i,f} of readyFacs(id,'apt',regs)){w+=f.lv;q+=f.lv*airQ(i);}return w?q/w:0;}
function shipDests(n,regs){
  const ports=readyFacs(n.id,'port',regs).map(x=>x.i);if(!ports.length)return [];
  const out=[],X=n._X||0;const q=natPortQ(n.id,regs),tm=tradeMul(n);
  for(const m of S.nat){
    if(!m.alive||m.id===n.id||atWar(m.id,n.id)||(S.emb&&(S.emb[m.id+'>'+n.id]||S.emb[n.id+'>'+m.id])))continue;
    const cr=coastRegsOf(m.id);if(!cr.length)continue;
    let d=1e18;for(const a of ports){const ca=REG[a].c;for(const b of cr){const cb=REG[b].c,dx=ca[0]-cb[0],dy=ca[1]-cb[1],v=dx*dx+dy*dy;if(v<d)d=v;}}d=Math.sqrt(d);
    const km=d*KM_PER_UNIT,mo=voyMonths(km),rel=relMul(n.id,m.id);
    const mkt=clamp(Math.pow((m._base||1)/Math.max(1,n._base||1),0.2),0.6,1.3);
    const cap=(sameBloc(n.id,m.id)?4:hasTA(n.id,m.id)?3:1)+((m._base||0)>(n._base||0)*1.5?1:0);
    out.push({id:m.id,km,mo,rel,cap,pay:SHIP_X*X*mo*VOY_LEN[mo]*rel*mkt*q*tm});
  }
  return out.sort((a,b)=>b.pay/b.mo-a.pay/a.mo);
}
function shipsAtSea(id){return shipsAll(id).filter(x=>x.u.v).length;}
function seaSat(n){const k=20*Math.max(0.5,natPortQ(n.id));return k/(k+shipsAtSea(n.id));}
function destLoad(id,to,ships){let c=0;for(const x of ships||shipsAll(id))if(x.u.v&&x.u.v.to===to)c++;return c;}
function sendShip(n,u,dest,sat){if(u.v||!dest)return false;u.v={to:dest.id,mo:dest.mo,back:S.month+dest.mo,pay:dest.pay*(sat===undefined?seaSat(n):sat)};return true;}
function autoShips(n,regs){
  const all=shipsAll(n.id,regs),idle=all.filter(x=>!x.u.v&&facReady(x.f));if(!idle.length)return 0;
  const ds=shipDests(n,regs);let sent=0,atSea=all.length-idle.length;const k=20*Math.max(0.5,natPortQ(n.id,regs));
  for(const x of idle){const d=ds.find(z=>destLoad(n.id,z.id,all)<z.cap);if(!d)break;if(sendShip(n,x.u,d,k/(k+atSea))){sent++;atSea++;}}
  return sent;
}
function shipArrivals(id,regs,mo){let v=0;for(const {f} of natFacs(id,'port',regs))for(const u of f.u)if(u.v&&u.v.back===mo)v+=u.v.pay;return v;}

// ---- aylık ekonomi payı (econ() içinden çağrılır) ----
// X: ihracat potansiyeli (sektör geliri). Dönen değerler para birimi cinsinden aylık akış.
// Xt: kendi taşıyıcılarının ticaret tabanı; ihracat sektörü küçük ülkelerde de araçlar kâr etsin diye vergi tabanının %6'sından az olmaz
function tradeBase(X,base){return Math.max(X,0.06*base);}
function logiEcon(n,regs,X,base){
  const Xt=tradeBase(X,base);
  const o={exp:X*FOREIGN_X,xl:0,xs:0,xa:0,tourMul:1,port:0,ukPort:0,ukFleet:0,ukBase:0};
  if(!S.reg)return o;
  // kara
  const trk=n.trk||0;
  if(trk>0&&Xt>0){const raw=trk*TRUCK_X*Xt*landMulOf(n);const cap=LAND_CAP*Xt;o.xl=cap*(1-Math.exp(-raw/Math.max(1,cap)));}
  // hava ve deniz, tesis bakımları
  let rawA=0,aptLv=0,aptSvc=0;const ports=[];
  for(const i of regs){const fs=S.reg[i].fac;if(!fs)continue;
    for(const f of fs){
      const rd=facReady(f),lvc=rd?f.lv:0;
      if(f.k==='port'){o.ukPort+=FAC.port.uk*Math.max(1,lvc);if(rd)ports.push({lv:f.lv,u:0.8+0.2*Math.min(1,f.u.length/Math.max(1,facSlots(f))),q:portQ(i)});o.ukFleet+=UNIT.ship.uk*f.u.length;}
      else if(f.k==='apt'){o.ukPort+=FAC.apt.uk*Math.max(1,lvc);if(rd){aptLv+=f.lv*airQ(i);aptSvc+=APT_SVC[f.lv]*airQ(i);for(const u of f.u){rawA+=CARGO_X*Xt*(1+0.35*(u.lv-1))*airQ(i);}}for(const u of f.u)o.ukFleet+=UNIT.cargo.uk*(1+0.3*(u.lv-1));}
      else if(f.k==='nav'){o.ukBase+=FAC.nav.uk*Math.max(1,lvc);for(const u of f.u)o.ukBase+=UNIT.war.uk*(1+0.3*(u.lv-1));}
      else if(f.k==='afb'){o.ukBase+=FAC.afb.uk*Math.max(1,lvc);for(const u of f.u)o.ukBase+=UNIT.jet.uk*(1+0.3*(u.lv-1));}
      else if(f.k==='lnd'){o.ukBase+=FAC.lnd.uk*Math.max(1,lvc);}
    }}
  o.ukFleet+=TRUCK_UK*trk;
  if(rawA>0){const cap=AIR_CAP*Xt;o.xa=cap*(1-Math.exp(-rawA/Math.max(1,cap)));}
  o.tourMul=1+Math.min(1,APT_TOUR*aptLv);
  o.xs=shipArrivals(n.id,regs,IN_TURN?S.month:S.month+1)*(blockFactor(n.id)?0.5:1);
  // liman hizmet geliri: her liman kendi doluluğu ve kalitesiyle; sonraki limanlar azalan katkı (ülke ticaret hacmi sınırlı)
  if(ports.length){ports.sort((a,b)=>b.lv-a.lv);let w=0;ports.forEach((p,k)=>w+=PORT_SVC[p.lv]*p.u*p.q/Math.pow(k+1,0.5));o.port=base*w*tradeMul(n);}
  o.port+=base*aptSvc*tradeMul(n);
  return o;
}

// ---- aylık adım: tesis inşaatı/yükseltmesi, sefer dönüşü, otomatik rota ----
function logiStep(n,e){
  const isP=n.id===S.player;n._X=tradeBase(e.X||0,e.base||0)||n._X||0;const regs=owned(n.id);
  for(const i of regs){const fs=S.reg[i].fac;if(!fs)continue;
    for(const f of fs){
      if(f.b===S.month&&isP)addLog('L_facDone',{i:FAC[f.k].i,v:t('fac_'+f.k),r:i},'good','me');
      if(f.up!==undefined&&f.up<=S.month){f.lv=Math.min(FAC_MAXLV,f.lv+1);f.up=undefined;if(isP)addLog('L_facUp',{i:FAC[f.k].i,v:t('fac_'+f.k),r:i,x:f.lv},'good','me');}
      if(f.k==='port')for(const u of f.u)if(u.v&&u.v.back<=S.month){if(isP)addLog('L_shipBack',{n:u.v.to,m:u.v.pay*(blockFactor(n.id)?0.5:1)},'good','eco');u.v=null;}
    }}
  if(!isP||n.autoShip!==false)autoShips(n,regs);
}
// fetih: tesisler yeni sahibine geçer, birer seviye hasar alır, birimlerin yarısı kaybolur, seferdeki gemiler geri döner
function facConquered(i){const fs=S.reg[i].fac;if(!fs)return;
  for(const f of fs){f.lv=Math.max(1,f.lv-1);f.up=undefined;f.u=f.u.filter(()=>RND()<0.5);for(const u of f.u){if(u.v)u.v=null;if(u.lv)u.lv=Math.max(1,u.lv-1);}}}

// ---- botlar ----
function aiLogistics(n,e){
  const D=DIFFS[S.opt.diff],R=e.revenue,W=pers(n);if(n.treasury<R*3||e.net<R*0.03)return;
  const real=S.opt.mode==='real',dev=S.reg[n.cap].dev;
  const pr=0.1*D.build*W.inv*(real?clamp(0.4+dev,0.4,1.4):1);if(RND()>pr)return;
  const regs=owned(n.id);
  // 1) boş liman yuvasına gemi
  for(const {i,f} of readyFacs(n.id,'port',regs))if(f.u.length<facSlots(f)&&!unitWhy(n,f)&&unitCost(n,'ship')<n.treasury*0.3){buyUnit(n,i,f);return;}
  // 2) tır
  if(truckRoom(n)>0&&truckCost(n,1)*3<n.treasury*0.2&&RND()<0.6){buyTrucks(n,Math.min(truckRoom(n),3+Math.floor(RND()*4)));return;}
  // 3) liman: yoksa kur, varsa ve doluysa yükselt ya da yenisini kur
  const coast=regs.filter(i=>REG[i].coast);
  if(coast.length&&facCost(n,'port')<n.treasury*0.35){
    const ps=natFacs(n.id,'port',regs);
    if(!ps.length){const i=coast.includes(n.cap)?n.cap:coast[0];if(!facWhy(n,i,'port')){buildFac(n,i,'port');return;}}
    else if(ps.every(x=>x.f.u.length>=facSlots(x.f))&&RND()<0.5){const up=ps.find(x=>!facUpWhy(n,x.f));if(up&&RND()<0.6){upgradeFac(n,up.i,up.f);return;}
      const i=coast.find(j=>!facWhy(n,j,'port'));if(i!==undefined){buildFac(n,i,'port');return;}}
  }
  // 4) havalimanı ve kargo uçağı (daha pahalı; zengin botlar)
  if(dev>=0.35&&RND()<0.5){const as=natFacs(n.id,'apt',regs);
    if(!as.length){if(facCost(n,'apt')<n.treasury*0.3&&!facWhy(n,n.cap,'apt'))buildFac(n,n.cap,'apt');return;}
    for(const {i,f} of as.filter(x=>facReady(x.f))){if(unitWhy(n,f))continue;if(f.u.length<facSlots(f)&&unitCost(n,'cargo')<n.treasury*0.25){buyUnit(n,i,f);return;}
      const j=f.u.findIndex(u=>u.lv<3);if(j>=0&&RND()<0.5){upUnit(n,i,f,j);return;}}
    const up=as.find(x=>!facUpWhy(n,x.f)&&x.f.u.length>=facSlots(x.f));if(up)upgradeFac(n,up.i,up.f);
  }
}
// başlangıç tesisleri. Gerçekçi mod: gelişmişliğe göre en az düzeyde. Dengeli mod: herkese eşit küçük bir başlangıç.
function seedFacilities(){
  const real=S.opt.mode==='real';
  for(const n of S.nat){if(!n.alive)continue;
    const regs=owned(n.id),cap=n.cap,dev=S.reg[cap].dev,coast=regs.filter(i=>REG[i].coast),pc=coast.includes(cap)?cap:coast[0];
    const add=(i,k,lv,units)=>{const f={k,lv,b:-1,u:[],um:-1,iv:0};for(let j=0;j<Math.min(units||0,facSlots(f));j++)f.u.push(k==='port'?{v:null}:{lv:1});facsOf(i).push(f);return f;};
    const nbs=nbNations(n.id).length;
    add(cap,'lnd',1);
    if(!real){if(pc!==undefined)add(pc,'port',1,1);add(cap,'apt',1,0);n.trk=2*nbs;continue;}
    const rr=rng(n.id*97+5);
    if(pc!==undefined&&rr()<(dev>=0.9?1:dev>=0.5?0.7:dev>=0.25?0.4:0.2))add(pc,'port',dev>=1?2:1,Math.round(1+dev));
    if(dev>=0.5||rr()<(dev>=0.2?0.5:0.15))add(cap,'apt',1,dev>=0.8?1:0);
    n.trk=Math.round(2*nbs*Math.min(1,dev+0.3));
    const L=clamp(Math.round(Math.log10(Math.max(REG[cap].def0,0.01))*1.8),0,5);
    if(L>=2){const f=add(cap,'afb',L>=4?2:1,(L-1)*2);if(L>=4)f.u.forEach((u,j)=>{if(j%2===0)u.lv=2;});}
    if(L>=2&&pc!==undefined)add(pc,'nav',L>=4?2:1,L-1+(L>=4?1:0));
  }
}
