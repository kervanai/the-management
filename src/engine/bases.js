// araclar: kara ussunde tank, deniz ussunde savas gemisi, hava ussunde savas ucagi
// old: eski sistemde bir birimin kac araca denk geldigi (guc hesaplari eski olcekte kalir)
const VEH={
 tank:{fac:'lnd',i:'🛡️',cap:[0,150,350,600,900,1300],k:0.012,uk:0.0001,crew:0,old:1},
 war: {fac:'nav',i:'🚢',cap:[0,30,60,100,150,220],k:0.05,uk:0.00025,crew:1000,old:10,fp:4000},
 jet: {fac:'afb',i:'🛩️',cap:[0,80,160,240,360,480],k:0.0125,uk:0.00006,crew:100,old:20,fp:2400},
};
const FAC_VEH={lnd:'tank',nav:'war',afb:'jet'};
const TANK_PER=200,TANK_ATT=1,TANK_DEF=0.4;
const LND_CAP=[0,1,2.2,3.6,5.2,7];
function lndBaseCap(n){return Math.max(20000,Math.round(n.army*0.08));}
function lndCapAt(i){const n=nat(S.reg[i].o);let v=0;for(const f of (S.reg[i].fac||[]))if(f.k==='lnd'&&facReady(f))v+=LND_CAP[f.lv];return v*lndBaseCap(n);}
function lndDef(i){return 1+Math.min(0.4,0.08*facLv(i,'lnd'));}

function vehCap(f){const k=FAC_VEH[f.k];return k?VEH[k].cap[f.lv]:0;}
function vehMonthCap(f){return Math.ceil(vehCap(f)/3);}
function vehBought(f){return f.bm&&f.bm.m===S.month?f.bm.c:0;}
function vehRoom(f){return facReady(f)?Math.max(0,Math.min(vehCap(f)-(f.n||0),vehMonthCap(f)-vehBought(f))):0;}
function vehCount(id,k,regs){let v=0;for(const {f} of readyFacs(id,VEH[k].fac,regs))v+=f.n||0;return v;}
function vehCapAll(id,k){let v=0;for(const {f} of natFacs(id,VEH[k].fac))v+=vehCap(f);return v;}
function vehCost(n,k,c){return revOf(n)*VEH[k].k*c;}
function buyVeh(n,i,f,c){const k=FAC_VEH[f.k];if(!k)return 0;c=Math.floor(Math.min(c,vehRoom(f)));if(c<1)return 0;
  const cost=vehCost(n,k,c);n.treasury-=cost;f.n=(f.n||0)+c;
  if(!f.bm||f.bm.m!==S.month)f.bm={m:S.month,c:0};f.bm.c+=c;
  if(n.id===S.player&&VEH[k].crew)crewSet(n,k,crewOf(n,k)+c*VEH[k].crew);
  return cost;}
// atesgucu: gemiler ve ucaklar kendi yollarindaki saldiriya asker gibi eklenir (gonderilen pay kadar)
function vehFire(id,mode,troops){if(id!==S.player||(mode!=='sea'&&mode!=='air'))return 0;const k=mode==='sea'?'war':'jet',pool=crewOf(nat(id),k);
  return pool>0?VEH[k].fp*vehOp(id,k)*Math.min(1,troops/pool):0;}
function loseVeh(id,k,c){for(const {f} of readyFacs(id,VEH[k].fac)){if(c<1)return;const t=Math.min(c,f.n||0);f.n-=t;c-=t;}}
function fitLv(f){while(f.lv<FAC_MAXLV&&vehCap(f)<(f.n||0))f.lv++;f.n=Math.min(f.n||0,vehCap(f));}

// murettebat: oyuncunun gemi ve ucaklarina atadigi askerler. bunlar deniz ve hava yolu seferlerinin askeridir
function crewOf(n,k){return n.crew?(n.crew[k]||0):0;}
function crewNeed(n,k){return vehCount(n.id,k)*VEH[k].crew;}
function crewSum(n){return n.id===S.player&&n.crew?(n.crew.war||0)+(n.crew.jet||0):0;}
function landTroops(n){return Math.max(0,n.army-crewSum(n));}
function crewSet(n,k,v){n.crew=n.crew||{war:0,jet:0};const cur=n.crew[k]||0;
  const max=Math.min(crewNeed(n,k),cur+Math.max(0,availableTroops()));n.crew[k]=Math.round(clamp(v,0,Math.max(0,max)));return n.crew[k];}
function crewInit(n){n.crew={war:0,jet:0};for(const k of ['war','jet'])n.crew[k]=Math.min(crewNeed(n,k),Math.floor(n.army*(k==='war'?0.2:0.1)));}
function crewFix(n){if(!n.crew)return;for(const k of ['war','jet'])n.crew[k]=Math.max(0,Math.min(n.crew[k]||0,crewNeed(n,k)));
  const s=(n.crew.war||0)+(n.crew.jet||0);if(s>n.army&&s>0){const q=n.army/s;for(const k of ['war','jet'])n.crew[k]=Math.floor(n.crew[k]*q);}}
function vehOp(id,k){const c=vehCount(id,k);if(id!==S.player||!VEH[k].crew)return c;return Math.min(c,Math.floor(crewOf(nat(id),k)/VEH[k].crew));}

function navScore(id){return vehOp(id,'war')/VEH.war.old;}
function airScore(id){return vehOp(id,'jet')/VEH.jet.old;}
function airMul(n,kind){const a=airScore(n.id);return kind==='att'?Math.min(0.9,0.012*a):Math.min(0.7,0.009*a);}
// tank: kara ordusundaki asker basina tank orani. 200 askere 1 tank tam katki (en fazla 2 kat)
function tankRatio(n){const tr=landTroops(n);return tr>0?Math.min(1,vehCount(n.id,'tank')*TANK_PER/tr):0;}
function tankMul(n,kind){return (kind==='att'?TANK_ATT:TANK_DEF)*tankRatio(n);}
function tanksFor(n,ratio){return Math.ceil(ratio*landTroops(n)/TANK_PER);}

// denizler: Hazar kapali bir deniz, oradaki kiyilar okyanusa acilmaz
const CASPIAN=new Set(['Azerbaijan','Kazakhstan','Turkmenistan']),CASP_BOTH=new Set(['Russia','Iran']);
function seasOf(i){const r=REG[i];if(!r.coast)return 0;if(r.seas===undefined)r.seas=CASPIAN.has(r.en)?2:CASP_BOTH.has(r.en)?3:1;return r.seas;}
function sameSea(a,b){return (seasOf(a)&seasOf(b))!==0;}
const SEA_KM=[0,4000,5000,6000,7000,8000],AIR_KM=[0,3000,3600,4200,4800,5500];
function seaRange(f){return SEA_KM[f.lv]/KM_PER_UNIT;}
function airRange(f){return AIR_KM[f.lv]/KM_PER_UNIT;}
function regDist(a,b){return Math.hypot(REG[a].c[0]-REG[b].c[0],REG[a].c[1]-REG[b].c[1]);}
function navBases(id){return readyFacs(id,'nav').map(x=>x.i);}
function portReady(i){return hasFac(i,'port');}
function readyPorts(id){return owned(id).filter(i=>hasFac(i,'port'));}
function seaDistance(id,regId){let d=1e9;for(const {i} of readyFacs(id,'nav'))if(sameSea(i,regId))d=Math.min(d,regDist(i,regId));return d;}
function seaReachF(id,regId){for(const {i,f} of readyFacs(id,'nav'))if(sameSea(i,regId)&&regDist(i,regId)<=seaRange(f))return true;return false;}
function seaMaxKm(id,regId){let r=0;for(const {i,f} of readyFacs(id,'nav'))if(sameSea(i,regId))r=Math.max(r,SEA_KM[f.lv]);return r;}
function seaWhy(id,regId){
  if(!REG[regId].coast)return 'sw_land';
  const fs=readyFacs(id,'nav');if(!fs.length)return 'sw_base';
  if(!fs.some(x=>sameSea(x.i,regId)))return 'sw_basin';
  if(!seaReachF(id,regId))return 'sw_range';
  if(vehOp(id,'war')<1)return id===S.player&&vehCount(id,'war')>0?'sw_crew':'sw_ship';
  return null;}
function canReachBySea(id,regId){return S.reg[regId].o!==id&&!seaWhy(id,regId);}

// hava yolu: savas ucagi olan bir hava ussunun menzilinde
const AIR_PEN=0.7;
function airBases(id){return readyFacs(id,'afb').map(x=>x.i);}
function airDistance(id,regId){let d=1e9;for(const {i} of readyFacs(id,'afb'))d=Math.min(d,regDist(i,regId));return d;}
function airMaxKm(id){let r=0;for(const {f} of readyFacs(id,'afb'))r=Math.max(r,AIR_KM[f.lv]);return r;}
function airWhy(id,regId){
  const fs=readyFacs(id,'afb');if(!fs.length)return 'aw_base';
  if(!fs.some(x=>regDist(x.i,regId)<=airRange(x.f)))return 'aw_range';
  if(vehOp(id,'jet')<1)return id===S.player&&vehCount(id,'jet')>0?'aw_crew':'aw_jet';
  return null;}
function canReachByAir(id,regId){return S.reg[regId].o!==id&&!airWhy(id,regId);}
function airEdge(aid,did){const a=airScore(aid)*tech(nat(aid)),d=airScore(did)*tech(nat(did));return clamp(Math.pow((a+2)/(d+2),0.4),0.5,1.8);}
function airRangeMul(d){return clamp(1-Math.max(0,d-80)/300,0.4,1);}
function airMult(aid,regId){return AIR_PEN*airRangeMul(airDistance(aid,regId))*airEdge(aid,S.reg[regId].o);}
function navEdge(aid,did){const a=navScore(aid)*tech(nat(aid)),d=navScore(did)*tech(nat(did))+(hasCG(did)?1:0);return clamp(Math.pow((a+2)/(d+2),0.35),0.55,1.8);}
function navalMult(aid,regId){const d=seaDistance(aid,regId),o=S.reg[regId].o;return SEA_PEN*distFactor(d)*(hasCG(o)?CG_PEN:1)*navEdge(aid,o);}
function portNavBonus(id){return 1;}
function navalPower(n){return navScore(n.id)*tech(n)/1.5;}
function sinkShip(id){const fs=readyFacs(id,'nav').filter(x=>x.f.n>0);if(!fs.length)return 0;const x=fs[Math.floor(RND()*fs.length)];
  const k=Math.max(1,Math.round(x.f.n*(0.05+0.1*RND())));x.f.n-=k;return k;}

// tanklari kara uslerine yerlestir; yer yoksa us seviyesi artar ya da yeni us kurulur
function placeTanks(n,c){
  if(c<1)return;let fs=natFacs(n.id,'lnd');
  if(!fs.length){facsOf(n.cap).push({k:'lnd',lv:1,b:-1,u:[],um:-1,iv:0,n:0});fs=natFacs(n.id,'lnd');}
  for(const {f} of fs){const r=Math.min(c,vehCap(f)-(f.n||0));if(r>0){f.n=(f.n||0)+r;c-=r;}if(c<=0)return;}
  for(const {f} of fs){f.n=(f.n||0)+c;fitLv(f);return;}
}
function seedTanks(){
  for(const n of S.nat){if(!n.alive||!n.eq)continue;const L=n.eq.tank||0;n.eq.tank=0;
    if(L>0)placeTanks(n,Math.round(L*0.09/TANK_ATT*landTroops(n)/TANK_PER));}
}
// AI: bir donanim seviyesi kadar tank orani artisi
function aiTanks(n,step){
  if(tankRatio(n)>=1)return 0;const want=tanksFor(n,Math.min(1,tankRatio(n)+step))-vehCount(n.id,'tank');if(want<1)return 0;
  const regs=owned(n.id);let spent=0,left=want;
  for(const {i,f} of readyFacs(n.id,'lnd',regs)){if(left<1)break;const c=Math.min(left,vehRoom(f));if(c>0&&vehCost(n,'tank',c)<n.treasury*0.4){spent+=buyVeh(n,i,f,c);left-=c;}}
  if(left>0){const full=natFacs(n.id,'lnd',regs).find(x=>facReady(x.f)&&(x.f.n||0)>=vehCap(x.f)&&!facUpWhy(n,x.f));
    if(full&&facUpCost(n,full.f)<n.treasury*0.3)spent+=upgradeFac(n,full.i,full.f);
    else if(!natFacs(n.id,'lnd',regs).length&&!facWhy(n,n.cap,'lnd'))spent+=buildFac(n,n.cap,'lnd');}
  return spent;
}

function aiBases(n,e,force){
  const D=DIFFS[S.opt.diff],R=e.revenue,W=pers(n);if(n.treasury<R*(force?2:5)||(!force&&e.net<R*0.04))return;
  const real=S.opt.mode==='real',dev=S.reg[n.cap].dev;
  if(!force&&RND()>0.08*D.build*W.arm*(real?clamp(0.5+dev,0.5,1.4):1))return;
  const regs=owned(n.id),coast=regs.filter(i=>REG[i].coast);
  for(const k of ['afb','nav']){const vk=FAC_VEH[k];
    for(const {i,f} of readyFacs(n.id,k,regs)){const c=Math.min(vehRoom(f),Math.round(VEH[vk].old*1.4));
      if(c>=1&&vehCost(n,vk,c)<n.treasury*0.3){buyVeh(n,i,f,c);return;}}
  }
  if(!natFacs(n.id,'afb',regs).length&&!facWhy(n,n.cap,'afb')&&facCost(n,'afb')<n.treasury*0.3){buildFac(n,n.cap,'afb');return;}
  if(coast.length&&!natFacs(n.id,'nav',regs).length&&(dev>=0.3||W.war>1)){const i=coast.includes(n.cap)?n.cap:coast[0];if(!facWhy(n,i,'nav')&&facCost(n,'nav')<n.treasury*0.3){buildFac(n,i,'nav');return;}}
  for(const k of ['afb','nav']){const full=natFacs(n.id,k,regs).find(x=>facReady(x.f)&&(x.f.n||0)>=vehCap(x.f)&&!facUpWhy(n,x.f));if(full&&RND()<0.5){upgradeFac(n,full.i,full.f);return;}}
}
