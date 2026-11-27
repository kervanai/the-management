// ===================== v4.2: ASKERÎ ÜSLER, DONANMA VE HAVA GÜCÜ =====================
// Kara üssü (lnd): bölgeye konuşlanabilecek asker kapasitesi ve bölge savunması (+%8/seviye, en fazla +%40).
// Deniz üssü (nav): savaş gemisi kapasitesi; denizden saldırı için en az bir hazır deniz üssü gerekir. Donanma üstünlüğü çıkarmanın şansını belirler.
// Hava üssü (afb): savaş uçağı kapasitesi; uçak puanı saldırı ve savunma çarpanına eklenir (eski "hava kuvvetleri" ekipmanının yerini alır).
const LND_CAP=[0,1,2.2,3.6,5.2,7];
function lndBaseCap(n){return Math.max(20000,Math.round(n.army*0.08));}
function lndCapAt(i){const n=nat(S.reg[i].o);let v=0;for(const f of (S.reg[i].fac||[]))if(f.k==='lnd'&&facReady(f))v+=LND_CAP[f.lv];return v*lndBaseCap(n);}
function lndDef(i){return 1+Math.min(0.4,0.08*facLv(i,'lnd'));}
function navScore(id){return unitScore(id,'nav');}
function airScore(id){return unitScore(id,'afb');}
function airMul(n,kind){const a=airScore(n.id);return kind==='att'?Math.min(0.9,0.012*a):Math.min(0.7,0.009*a);}
function navBases(id){return readyFacs(id,'nav').map(x=>x.i);}
// eski isimler korunur: denizden erişim deniz üslerinden, ticaret limanlarından değil
function portReady(i){return hasFac(i,'port');}
function readyPorts(id){return owned(id).filter(i=>hasFac(i,'port'));}
function seaDistance(id,regId){let d=1e9;for(const i of navBases(id))d=Math.min(d,Math.hypot(REG[i].c[0]-REG[regId].c[0],REG[i].c[1]-REG[regId].c[1]));return d;}
function canReachBySea(id,regId){return REG[regId].coast&&S.reg[regId].o!==id&&navBases(id).length>0;}
function navEdge(aid,did){const a=navScore(aid)*tech(nat(aid)),d=navScore(did)*tech(nat(did))+(hasCG(did)?1:0);return clamp(Math.pow((a+2)/(d+2),0.35),0.55,1.8);}
function navalMult(aid,regId){const d=seaDistance(aid,regId),o=S.reg[regId].o;return SEA_PEN*distFactor(d)*(hasCG(o)?CG_PEN:1)*navEdge(aid,o);}
function portNavBonus(id){return 1;}
function navalPower(n){return navScore(n.id)*tech(n)/1.5;}
// deniz savaşı kayıpları: kaybeden tarafın bir savaş gemisi batabilir
function sinkShip(id){const fs=readyFacs(id,'nav').filter(x=>x.f.u.length);if(!fs.length)return;const x=fs[Math.floor(RND()*fs.length)];x.f.u.splice(Math.floor(RND()*x.f.u.length),1);}

// ---- botlar: üs ve birim yatırımı ----
function aiBases(n,e,force){
  const D=DIFFS[S.opt.diff],R=e.revenue,W=pers(n);if(n.treasury<R*(force?2:5)||(!force&&e.net<R*0.04))return;
  const real=S.opt.mode==='real',dev=S.reg[n.cap].dev;
  if(!force&&RND()>0.08*D.build*W.arm*(real?clamp(0.5+dev,0.5,1.4):1))return;
  const regs=owned(n.id),coast=regs.filter(i=>REG[i].coast);
  // savaş uçağı > savaş gemisi > yeni üs > üs seviyesi
  for(const k of ['afb','nav']){
    for(const {i,f} of readyFacs(n.id,k,regs)){if(unitWhy(n,f))continue;const uk=FAC_UNIT[k];
      if(f.u.length<facSlots(f)&&unitCost(n,uk)<n.treasury*0.3){buyUnit(n,i,f);return;}
      const j=f.u.findIndex(u=>u.lv<UNIT_MAXLV);if(j>=0&&RND()<0.4&&unitUpCost(n,uk,f.u[j])<n.treasury*0.25){upUnit(n,i,f,j);return;}}
  }
  if(!natFacs(n.id,'afb',regs).length&&!facWhy(n,n.cap,'afb')&&facCost(n,'afb')<n.treasury*0.3){buildFac(n,n.cap,'afb');return;}
  if(coast.length&&!natFacs(n.id,'nav',regs).length&&(dev>=0.3||W.war>1)){const i=coast.includes(n.cap)?n.cap:coast[0];if(!facWhy(n,i,'nav')&&facCost(n,'nav')<n.treasury*0.3){buildFac(n,i,'nav');return;}}
  for(const k of ['afb','nav']){const full=natFacs(n.id,k,regs).find(x=>facReady(x.f)&&x.f.u.length>=facSlots(x.f)&&!facUpWhy(n,x.f));if(full&&RND()<0.5){upgradeFac(n,full.i,full.f);return;}}
}
