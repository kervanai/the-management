// ---------- Siyaset ----------
function apTargets(n,e){
  const unc=1-e.ctrl,o=n.apOff||{w:0,s:0,r:0,a:0},d=S.opt?DIFFS[S.opt.diff].ap:0,v=S.opt&&n.id===S.player&&!CALIB?balAp():d;  // kurulumdaki dengeleme (Dengeli modda apOff) oyuncu kaydırmasını silmesin
  const t={
    w:57+(n.wel-1)*42-(n.tax-0.3)*120-unc*15-n.ww*1.0+(n.treasury<0?-6:0)+o.w+v,
    s:57+(n.edu-1)*48-n.ww*0.5+o.s+v,
    r:57+(n.pen-1)*48-Math.max(0,n.infl-0.03)*150+o.r+v,
    a:57+(n.pay-1)*48+n.vict-n.unpaid*30+(REG[n.cap].warrior?6:0)-(e.armyFrac>0.15?10:0)+eliteFrac(n)*8+o.a+d,
  };
  if(n.id===S.player)for(const m of S.mods)if(m.key==='ap')t[m.g]+=m.v;
  if(n.id===S.player){const ca=cbrAp(n);t.w+=ca.w;t.s+=ca.s;t.r+=ca.r;}
  // v4: kıtlık, enerji açığı, kalıcı proje etkileri, ambargo, temerrüt
  if(e&&e.food){const fm=e.food.stock/Math.max(1,e.food.cons);const sh=clamp((0.6-fm)/0.6,0,1);if(sh>0){t.w-=14*sh;t.r-=12*sh;t.s-=6*sh;}else if(fm<1.2&&!CALIB)t.w-=2;}
  if(e&&e.en&&e.en.cov<1)t.w-=10*(1-e.en.cov);
  if(S.reg){const pa=projAp(n);for(const g in pa)t[g]+=pa[g];}
  if(!CALIB&&S.emb&&embargoOn(n.id)>0.1)t.w-=3;
  if((n.defU||-1)>S.month){t.w-=4;t.r-=6;}
  for(const k in t)t[k]=clamp(t[k],0,100);
  return t;
}
function updateApprovals(n,e){const t=apTargets(n,e);const rt=CX()?0.09:0.15;for(const k in t){n.ap[k]+=(t[k]-n.ap[k])*rt;n.ap[k]=clamp(n.ap[k],0,100);}n.target=t;}
function support(n,e){
  e=e||econ(n);
  const W={w:e.work,s:e.students*0.5,r:e.elderly*1.3,a:e.army};
  let sum=0,tot=0;for(const k in W){sum+=n.ap[k]*W[k];tot+=W[k];}
  return tot?sum/tot:50;
}
// v4.5: oyuncunun destek hedefi kaydırması (oyun tarzı × zorluk + mod + Gerçekçi'de ülke sınıfı)
// v4.5: oyuncunun seçmen kesimlerindeki (işçi, genç, emekli) destek hedefi kaydırması: mod, oyun tarzı, zorluk ve
// Gerçekçi modda ülke sınıfına göre; üstüne iktidarda geçen her yıl için yıpranma (en fazla BAL.fatCap puan). Ordu ayrı tutulur.
function balAp(){const o=S.opt,k=o.cx==='s'?'s':'c';const b=(o.mode==='real'?BAL.real[k][o.diff][S.pcls??1]:BAL.bal[k][o.diff])||0;
  return b-Math.min(BAL.fatCap,(BAL.fat[o.diff]||0)*S.month/12);}
function gauss(){let u=0,v=0;while(!u)u=RND();while(!v)v=RND();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
// sandıktan çıkan oy: anketteki destek ± sapma
function voteShare(sup){return clamp(sup+gauss()*BAL.sigma,0,100);}
function confT(){return BAL.conf[S.opt.diff]||0;}
function nextVote(){const c=confT()&&S.nextConf>S.month?S.nextConf:1e9;return Math.min(S.nextElection,c);}
function checkPolitics(P){
  const e=econ(P);
  if(P.ap.a<20)P.lowLoy++;else P.lowLoy=0;
  if(P.lowLoy===1)addLog('L_loy1',{},'bad','me');
  if(P.lowLoy>=2&&RND()<0.5){gameOver('O_coup');return;}
  if(P.unpaid===1)addLog('L_unpaid1',{},'bad','me');
  if(P.unpaid===2)addLog('L_unpaid2',{},'bad','me');
  if(P.unpaid>=3&&RND()<0.7){gameOver('O_unpaid');return;}
  if((P.famine||0)>=3&&RND()<0.3&&!S.mods.some(m=>m.tag==='grev')){S.mods.push({key:'prod',v:0.8,t:2,tag:'grev'});S.mods.push({key:'ap',g:'w',v:-6,t:2,tag:'grev'});addLog('L_strike',{},'bad','me');}
  if(P.ap.w<15&&RND()<0.25&&!S.mods.some(m=>m.tag==='grev')){S.mods.push({key:'prod',v:0.75,t:2,tag:'grev'});S.mods.push({key:'ap',g:'w',v:-5,t:2,tag:'grev'});addLog('L_strike',{},'bad','me');}
  const sup=support(P,e);
  // v4.5: halk ayaklanması: destek çok düşükse hükümet seçimi beklemeden düşebilir
  const rp=BAL.riot.p[S.opt.diff]||0;
  if(rp>0&&S.month>=2){
    if(sup<BAL.riot.t+4&&(S.riotW||-99)<S.month-5){S.riotW=S.month;addLog('L_unrest',{s:sup,t:BAL.riot.t},'bad','me');}
    if(sup<BAL.riot.t&&RND()<rp*(BAL.riot.t-sup)/10&&!S.immortal){gameOver('O_revolt',{s:sup});return;}
  }
  // v4.5: ara dönem güven oylaması: her seçim zaferinden 24 ay sonra (ilk hükümet seçilmiş olmadığından 24. ayda yok)
  const ct=confT();
  if(ct>0&&S.nextConf){
    const lc=S.nextConf-S.month;
    if(lc===6||lc===3||lc===1)addLog('L_confPoll',{x:lc,s:sup,t:ct},'warn','me');
    if(lc<=0){const sh=voteShare(sup);
      if(sh<ct&&!S.immortal){gameOver('O_conf',{s:sh,t:ct});return;}
      addLog('L_confWin',{s:sh},'good','me');S.nextConf=S.nextElection+24;}
  }
  const left=S.nextElection-S.month;
  if(left===12||left===6||left===3||left===1)addLog('L_poll',{x:left,s:sup},'warn','me');
  if(left<=0){
    const sh=voteShare(sup);
    if(sh<50&&!S.immortal){gameOver('O_elect',{s:sh});return;}
    addLog('L_elWin',{s:sh},'good','me');
    if(S.prom&&S.prom.list.length){S.prom.due=S.month+24;S.mods=S.mods.filter(m=>m.src!=='prom');addLog('L_promDue',{x:24},'warn','me');}
    S.nextElection=S.month+48;S.nextConf=S.month+24;for(const k in P.ap)P.ap[k]=Math.min(100,P.ap[k]+4);
  }
}
function gameOver(k,p){S.over={type:'lose',k,p:p||{}};addLog(k,p||{},'bad','me');}
function win(){S.over={type:'win',k:'O_win',p:{}};}

const EVENTS=[
 {w:1,bad:1,f:P=>{S.mods.push({key:'prod',v:0.92,t:3});S.mods.push({key:'agri',v:0.6,t:3});return ['E_drought'];}},
 {w:1,f:P=>{S.mods.push({key:'prod',v:1.05,t:3});S.mods.push({key:'agri',v:1.4,t:3});return ['E_harvest'];}},
 {w:.7,f:P=>{const rs=owned(P.id);const i=rs[Math.floor(RND()*rs.length)];const k=RK[Math.floor(RND()*RK.length)];REG[i].prod[k]+=k==='gold'?1+RND()*4:k==='silver'?1.3+RND()*4:k==='diamond'?0.1+RND()*0.45:15+RND()*45;return ['E_mine',{r:i}];}},
 {w:.6,bad:1,f:P=>{const rs=1-Math.min(0.8,natCover(P,'plague'));for(const i of owned(P.id))S.reg[i].pop*=1-0.007*rs;S.mods.push({key:'pop',v:rs<0.5?0.5:0,t:2});return [rs<0.6?'E_plague2':'E_plague'];}},
 {w:.7,bad:1,f:P=>{P.price*=1.06;S.mods.push({key:'ap',g:'r',v:-8,t:3});return ['E_fx'];}},
 {w:.6,bad:1,cond:P=>P.wel<1.1&&!S.mods.some(m=>m.tag==='grev'),f:P=>{S.mods.push({key:'ap',g:'w',v:-12,t:4,tag:'grev'});S.mods.push({key:'prod',v:0.92,t:4,tag:'grev'});return ['E_strike'];}},
 {w:.6,bad:1,cond:P=>P.edu<1,f:P=>{S.mods.push({key:'ap',g:'s',v:-15,t:4});return ['E_students'];}},
 {w:.6,f:P=>{const e=econ(P);P.treasury+=e.revenue*1.5;return ['E_invest'];}},
 {w:.4,f:P=>{S.mods.push({key:'ap',g:'a',v:8,t:4});return ['E_drill'];}},
 {w:.5,bad:1,f:P=>{const e=econ(P);P.treasury-=e.revenue*0.8;S.mods.push({key:'ap',g:'w',v:-6,t:3});return ['E_corrupt'];}},
 {w:.4,cond:P=>owned(P.id).some(i=>REG[i].flat>0),f:P=>{S.mods.push({key:'prod',v:1.1,t:4});return ['E_tour'];}},
];
function randomEvent(P){
  const risk=REG[P.cap].risk*DIFFS[S.opt.diff].risk;
  if(RND()>0.11*risk)return;
  const pool=EVENTS.filter(e=>!e.cond||e.cond(P));
  let tot=pool.reduce((a,e)=>a+e.w*(e.bad?risk:1),0),x=RND()*tot;
  for(const ev of pool){x-=ev.w*(ev.bad?risk:1);if(x<=0){const [k,p]=ev.f(P);addLog(k,p,ev.bad?'bad':'good','me');return;}}
}
