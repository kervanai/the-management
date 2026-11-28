// ---------- Durum ----------
let S=null;
function hueOf(i){return (i*137.508)%360}
function importance(r){return r.pop0*(0.3+r.dev);}
function pickCores(N){
  if(N>=REG.length)return REG.map(r=>r.id);
  const order=[...REG].sort((a,b)=>importance(b)-importance(a));
  const chosen=[],set=new Set();
  for(const r of order){if(chosen.length>=N)break;if(N<=50&&r.nb.some(j=>set.has(j)))continue;chosen.push(r.id);set.add(r.id);}
  for(const r of order){if(chosen.length>=N)break;if(!set.has(r.id)){chosen.push(r.id);set.add(r.id);}}
  return chosen;
}
function assignOwners(cores){
  const n=REG.length,own=new Array(n).fill(-1),best=new Array(n).fill(1e9),bd=new Array(n).fill(1e9);
  for(const c of cores){
    const d=new Array(n).fill(-1);d[c]=0;const q=[c];
    while(q.length){const i=q.shift();for(const j of REG[i].nb)if(d[j]<0){d[j]=d[i]+1;q.push(j);}}
    for(let i=0;i<n;i++){if(d[i]<0)continue;const geo=Math.hypot(REG[c].c[0]-REG[i].c[0],REG[c].c[1]-REG[i].c[1])/(1+Math.sqrt(REG[c].a)/10);
      if(d[i]<best[i]||(d[i]===best[i]&&geo<bd[i])){best[i]=d[i];bd[i]=geo;own[i]=c;}}
  }
  for(let i=0;i<n;i++)if(own[i]<0){let bc=cores[0],bg=1e9;for(const c of cores){const g=Math.hypot(REG[c].c[0]-REG[i].c[0],REG[c].c[1]-REG[i].c[1]);if(g<bg){bg=g;bc=c;}}own[i]=bc;}
  for(const c of cores)own[c]=c;
  return own;
}
function zeroRes(){return {gold:0,silver:0,diamond:0,copper:0};}
function newGame(playerId,opt){
  opt=Object.assign({size:200,diff:1,mode:'bal',cx:'c'},opt||{});
  FORT_RATIO=opt.mode==='real'?2.6:1.6;
  RND=rng(opt.size*131+opt.diff*17+(opt.mode==='real'?911:5)); // kurulum her önizlemede aynı dünyayı üretir
  const cores=pickCores(opt.size),own=assignOwners([...cores]);
  S={v:4,fac42:true,pwr42:true,opt,month:0,player:playerId,px:{gold:1,silver:1,diamond:1,copper:1,food:1,oil:1},pxHist:{gold:[1],silver:[1],diamond:[1],copper:[1],food:[1],oil:[1]},
     log:[],over:null,orders:[],tired:0,away:0,nextElection:48,nextConf:0,mods:[],cool:{},plans:[],tut:true,unread:0,
     blocs:[],op:{},war:{},dipCd:{},aidCd:{},hit:{},battlesThisMonth:0,
     wrate:0.035+DIFFS[opt.diff].wr,truce:{},ta:{},emb:{},peace:[],prom:null,dir:{coal:-99,aid:{}},glob:{rec:-1},blk:{},gt:0,trib:{},
     reg:REG.map((r,i)=>({o:own[i],home:own[i],pop:r.pop0,ctrl:r.ctrl,dev:r.dev,fort:1})),nat:[]};
  const coreSet=new Set(cores);
  REG.forEach(r=>{
    const rr=rng(r.id*31+7);
    S.nat.push({id:r.id,alive:coreSet.has(r.id),cap:r.id,treasury:0,res:zeroRes(),army:0,elite:0,bloc:-1,
      eq:{inf:0,tank:0,ad:0,mis:0},trk:0,act:{},inv:{agri:0,tour:0,exp:0},tax:.3,edu:1,pen:1,wel:1,pay:1,adm:1,price:1,infl:.02,
      ap:{w:57,s:57,r:57,a:60},apOff:{w:0,s:0,r:0,a:0},kRev:1,aggr:clamp(rr()*0.8+(r.armyR>0.007?0.3:0),0,1),
      ww:0,vict:0,unpaid:0,lowLoy:0,print:0,hist:[],conq:-99,target:null,
      fres:4,fleet:0,debt:0,drate:0,rp:0,fdi:0,ammo:4,sat:-1,wb:null,imf:null,rs:70,famine:0,cbr:CBR_N,cbr0:CBR_N,colony:-1});
    const nn=S.nat[S.nat.length-1];nn.pers=personality(nn,rr);
    S.op[r.id]=Math.round((rr()-0.5)*30);
  });
  setTempo();S.strain={};S.colT={};S.led=[];
  // Gerçekçi mod: başlangıç ekipmanı gerçek savunma bütçesine göre (log ölçek)
  if(opt.mode==='real')for(const n of S.nat){if(!n.alive)continue;const d=REG[n.cap].def0;const L=clamp(Math.round(Math.log10(Math.max(d,0.01))*1.8),0,5);
    n.eq={inf:L,tank:Math.max(0,L-1),ad:Math.max(0,L-1),mis:Math.max(0,L-2)};}
  seedFacilities();
  for(const n of S.nat)if(n.alive){const e=econ(n);n._rev=e.revenue;n._base=e.base;n._X=tradeBase(e.X,e.base);}
  calibrate();
  seedBlocs();
  // sahil güvenliği (limanlar ve üsler seedFacilities ile kuruldu)
  for(const n of S.nat){if(!n.alive)continue;if(!owned(n.id).some(i=>REG[i].coast))continue;const dev=S.reg[n.cap].dev;if(RND()<(dev>=0.8?0.5:0.2))n.cg=1;}
  for(const n of S.nat){if(!n.alive)continue;const e=econ(n);n.food=n.fres*e.food.cons;n._rev=e.revenue;n._base=e.base;n._X=tradeBase(e.X,e.base);n.rs=ratingScore(n,e);}
  {let gt=0;for(const n of S.nat)if(n.alive)gt+=n._base||0;S.gt=gt;}
  // v4.5: oyuncunun zorluk sınıfı (ülke seçim ekranındaki etiketle aynı hesap), sonra dış ilişkiler sıfırlanır
  S.pcls=realDifficulty(playerId);
  freshStart(playerId);
  {const n=nat(playerId);if(n){const e=econ(n);n._rev=e.revenue;n._base=e.base;n._X=tradeBase(e.X,e.base);n.rs=ratingScore(n,e);}}
  seedPxHist();
  const P=nat(playerId);P.treasury*=DIFFS[opt.diff].cash;
  addLog('L_start',{n:playerId,d:S.nextElection},'good','me');
  ledOpen();
  S.unread=0;RND=Math.random;
}
// v4.4: piyasa sıfırdan başlamaz. Her emtia için oyundaki fiyat süreciyle (eğilim, oynaklık, ara sıra sıçrama/çöküş)
// rastgele 12 aylık geçmiş üretilir; seri bugünkü fiyata (1) oturacak şekilde ölçeklenir, böylece oyun dengesi değişmez.
function seedPxHist(){const r=Math.random;
  for(const k of RK){const R=RES[k];const a=[1];
    for(let m=0;m<12;m++){let g=R.drift+(r()-0.5)*2*R.vol+R.war*Math.floor(r()*4);
      if(r()<0.04)g+=0.06+r()*0.06;if(r()<0.03)g-=0.05+r()*0.05;a.push(clamp(a[a.length-1]*(1+g),0.3,6));}
    const L=a[a.length-1];S.pxHist[k]=a.map(v=>v/L);}
  for(const k of ['food','oil']){const vol=k==='oil'?0.05:0.03;const a=[1+(r()-0.5)*0.3];
    for(let m=0;m<12;m++){const x=a[a.length-1];a.push(clamp(x*(1+0.05*(1-x)+(r()-0.5)*2*vol),0.45,3));}
    const L=a[a.length-1];S.pxHist[k]=a.map(v=>v/L);}
}
function prodValue(n){let v=0;for(const i of owned(n.id))for(const k of RK)v+=REG[i].prod[k]*S.reg[i].ctrl*RES[k].base;return v;}
// ---- Eşitleme ----
// Dengeli mod: her ülke aynı başlangıç dengesine çekilir. Gerçekçi mod: gerçek ordu, rezerv ve hazineler; ekonomi tek bir küresel katsayıyla ölçeklenir.
function calibrate(){CALIB=true;try{calibrate0();}finally{CALIB=false;}}
function calibrate0(){
  const real=S.opt.mode==='real';
  const alive=S.nat.filter(n=>n.alive);
  for(const n of alive){
    const regs=owned(n.id);
    let armyRatio=0;for(const i of regs)armyRatio+=REG[i].armyR*S.reg[i].pop;
    n.army=Math.round(armyRatio);n.realArmy=n.army;
    for(let k=0;k<4;k++){
      let e=econ(n);const sh=e.costs.army/Math.max(1,e.revenue);
      if(sh>0.14)n.army=Math.round(n.army*0.14/sh);else if(sh<0.06)n.army=Math.round(n.army*0.06/Math.max(sh,1e-4));
      for(let j=0;j<8;j++){e=econ(n);const pv=Math.min(prodValue(n)*0.3,e.total*0.06);const need=e.total/(1-0.15)-pv;n.kRev=clamp(n.kRev*need/Math.max(1,e.revenue),0.1,12);}
    }
  }
  // v4: boğaz gelirleri dünya ticaret hacmine bağlı; hacim belli olunca dengeleme tekrar edilir
  {let gt=0;for(const n of alive)gt+=econ(n).base;S.gt=gt;
   for(const n of alive)for(let j=0;j<5;j++){const e=econ(n);const pv=Math.min(prodValue(n)*0.3,e.total*0.06);const need=e.total/(1-0.15)-pv;n.kRev=clamp(n.kRev*need/Math.max(1,e.revenue),0.1,12);}}
  if(real){
    const g=Math.exp(alive.reduce((a,n)=>a+Math.log(n.kRev),0)/alive.length);
    for(const n of alive){
      n.kRev=g*Math.pow(n.kRev/g,0.5);n.army=n.realArmy;   // gerçek farkların yarısı korunur
      const e=econ(n);if(e.costs.army>e.revenue*0.4)n.army=Math.round(n.army*e.revenue*0.4/e.costs.army);
    }
  }
  for(const n of alive){
    const regs=owned(n.id),e=econ(n);
    const dev=S.reg[n.cap].dev;
    n.treasury=real?e.revenue*(4+8*Math.min(dev,1.2)):e.revenue*10;
    let g=0;for(const i of regs)g+=GOLD0[REG[i].en]??REG[i].prod.gold*24;
    n.res.gold=Math.round((real?g:clamp(g,e.revenue/RES.gold.base,e.revenue*12/RES.gold.base))*10)/10;
    for(const k of ['silver','diamond','copper']){let v=0;for(const i of regs)v+=REG[i].prod[k]*12;n.res[k]=Math.round((real?v:Math.min(v,e.revenue*6/RES[k].base))*100)/100;}
    n.apOff={w:0,s:0,r:0,a:0};
    if(!real){const t0=apTargets(n,e);for(const k in t0)n.apOff[k]=(57-t0[k])*0.8;}
    for(const k in n.ap)n.ap[k]=57+(k==='a'?3:0);
    if(real){const t0=apTargets(n,e);for(const k in t0)n.ap[k]=clamp(t0[k]*0.5+28,20,80);}
  }
  for(let i=0;i<S.reg.length;i++){
    const s=S.reg[i],n=nat(s.o);let thr=0;
    for(const j of REG[i].nb){const m=nat(S.reg[j].o);if(m.id===n.id)continue;thr=Math.max(thr,attackPower(m,m.army*0.6));}
    const d=localDefense(i).def;
    s.fort=clamp(thr/Math.max(1,d)/FORT_RATIO,1,1e4);
  }
}
// Gerçekçi modda zorluk etiketi: bütçe dengesi, komşu tehdidi ve büyüklük
function realDifficulty(id){
  const n=nat(id),e=econ(n),m=e.net/Math.max(1,e.revenue);
  let thr=0;for(const i of owned(id))for(const j of REG[i].nb){const o=S.reg[j].o;if(o===id)continue;const A=nat(o);thr=Math.max(thr,winProb(attackPower(A,A.army*0.6),localDefense(i).def));}
  let sc=(m<-0.25?4:m<-0.05?2:m<0.08?1:0)+(thr>0.7?2:thr>0.4?1:0)+(e.pop<2e6?1:0)+(n.treasury<e.revenue*5?1:0);
  return sc<=1?0:sc<=3?1:2;
}
function owned(id){const a=[];for(let i=0;i<S.reg.length;i++)if(S.reg[i].o===id)a.push(i);return a;}
function nat(id){return S.nat[id];}
function natName(id){return regName(S.nat[id].cap);}
function addLog(k,p,type,cat){S.log.unshift({m:S.month,k,p:p||{},type:type||'',cat:cat||'me'});if(cat==='me'&&type)S.unread++;if(S.log.length>450)S.log.length=450;}
function logText(l){return t(l.k,l.p);}
function modMul(key){let m=1;for(const x of S.mods)if(x.key===key)m*=x.v;return m;}
