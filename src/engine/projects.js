// ---------- Proje çerçevesi ----------
// k: maliyet katsayısı (aylık gelir × k × bölge ağırlığı), m: inşaat (ay), ramp: etkinin tam oturma süresi (ay), up: aylık bakım (maliyetin payı)
// e: etkiler. prod/agri/food/def bölgesel çarpan, en/rp/ind/ammo ulusal, ap halk memnuniyeti (bölge nüfus payıyla), dev/grow bölgesel büyüme
const PROJ={
 irr:  {cat:'agri',i:'💧',k:0.7,m:8, ramp:6, up:0.003,e:{food:0.12,agri:0.15}},
 mech: {cat:'agri',i:'🚜',k:0.5,m:4, ramp:4, up:0.004,e:{food:0.08,prod:0.01}},
 green:{cat:'agri',i:'🏡',k:0.35,m:6, ramp:6, up:0.004,e:{food:0.08},req:(n,i)=>S.reg[i].dev<0.35?'rq_dev':null},
 fdind:{cat:'agri',i:'🧀',k:0.9,m:8, ramp:8, up:0.004,e:{agri:0.25,prod:0.01,food:0.03}},
 fish: {cat:'sea', i:'🎣',k:0.3,m:3, ramp:3, up:0.004,e:{food:0.03,prod:0.005},req:(n,i)=>!REG[i].coast?'rq_coast':!hasFac(i,'port')?'rq_port':null},
 // v4.2: güneş, hidroelektrik ve nükleer projeleri enerji santrallerine taşındı (engine/energy.js)
 hosp: {cat:'hlt', i:'🏥',k:0.8,m:8, ramp:12,up:0.006,e:{ap:{r:4,w:1},grow:0.0003,plague:0.4}},
 vacc: {cat:'hlt', i:'💉',k:0.3,m:3, ramp:3, up:0.004,nat:1,one:1,e:{plague:0.5,ap:{s:1,r:1}}},
 insur:{cat:'hlt', i:'🩺',k:1.2,m:6, ramp:12,up:0.015,nat:1,one:1,e:{ap:{w:3,r:4,s:1}}},
 school:{cat:'edu',i:'🏫',k:0.6,m:10,ramp:18,up:0.005,e:{dev:0.001,ap:{s:3}}},
 univ: {cat:'edu', i:'🎓',k:1.4,m:12,ramp:24,up:0.005,e:{dev:0.0008,rp:3,prod:0.02,ap:{s:4}}},
 voc:  {cat:'edu', i:'🛠️',k:0.6,m:6, ramp:12,up:0.005,e:{prod:0.04,ap:{w:2}}},
 road: {cat:'inf', i:'🛣️',k:1.1,m:10,ramp:12,up:0.0035,e:{prod:0.04,ctrl:0.08,fdi:1}},
 rail: {cat:'inf', i:'🚄',k:1.8,m:16,ramp:12,up:0.003,e:{prod:0.06,def:0.1,fdi:1}},
 grid: {cat:'inf', i:'⚡',k:1.0,m:8, ramp:6, up:0.003,e:{prod:0.03,enr:0.05,fdi:1}},
 house:{cat:'hou', i:'🏘️',k:0.8,m:8, ramp:6, up:0.004,e:{ap:{w:4},grow:0.0002}},
 urban:{cat:'hou', i:'🏙️',k:1.4,m:12,ramp:12,up:0.003,e:{prod:0.03,ap:{w:2,r:1}},req:(n,i)=>S.reg[i].dev<0.35?'rq_dev':null},
 arms: {cat:'def', i:'🏭',k:0.9,m:12,ramp:12,up:0.004,e:{ind:1,prod:0.01}},
 ammo: {cat:'def', i:'💥',k:0.6,m:6, ramp:3, up:0.004,e:{ammo:0.5}},
 lab:  {cat:'def', i:'🔬',k:1.4,m:12,ramp:12,up:0.005,nat:1,e:{rp:4},req:(n,i)=>!natHasProj(n.id,'univ')?'rq_univ':null},
 garr: {cat:'ctl', i:'🏰',k:0.35,m:3,ramp:3, up:0.006,e:{ctrl:0.2},req:(n,i)=>S.reg[i].home===n.id?'rq_conq':S.reg[i].occ===2?'rq_auto':null},
};
const PCAT=['agri','sea','hlt','edu','inf','hou','def','ctl'];
const PCAT_I={agri:'🌾',sea:'⚓',en:'⚡',hlt:'🏥',edu:'🎓',inf:'🛣️',hou:'🏘️',def:'🏭',ctl:'🏰'};
function regShare(n,i){let t=0;for(const j of owned(n.id))t+=S.reg[j].pop*S.reg[j].dev;return t>0?S.reg[i].pop*S.reg[i].dev/t:1;}
function popShare(n,i){let t=0;for(const j of owned(n.id))t+=S.reg[j].pop;return t>0?S.reg[i].pop/t:1;}
function projCost(n,i,k,e){const P=PROJ[k];e=e||econ(n);const rho=P.nat?1:0.3+0.7*regShare(n,i);return Math.max(1,e.revenue*P.k*rho);}
function projRamp(s,k){const p=s.pj&&s.pj[k];if(!p||p.m>S.month)return 0;return clamp((S.month-p.m+1)/PROJ[k].ramp,0,1);}
const PJ_ECO=0.75;   // v4.1: projelerin verim/tarım getirisi (geri ödeme süresi ~%35 uzadı)
function projEff(i,kind){const s=S.reg[i];if(!s.pj)return 0;let v=0;for(const k in s.pj){const ef=PROJ[k]&&PROJ[k].e[kind];if(ef)v+=ef*projRamp(s,k);}return (kind==='prod'||kind==='agri')?v*PJ_ECO:v;}
function natProjEff(id,kind){let v=0;for(const i of owned(id))v+=projEff(i,kind);return v;}
function natHasProj(id,k){return owned(id).some(i=>S.reg[i].pj&&S.reg[i].pj[k]&&S.reg[i].pj[k].m<=S.month);}
function projCanBuild(n,i,k){
  const P=PROJ[k],s=S.reg[i];
  if(s.o!==n.id)return 'rq_own';
  if(s.pj&&s.pj[k])return 'rq_have';
  if(P.one&&owned(n.id).some(j=>S.reg[j].pj&&S.reg[j].pj[k]))return 'rq_one';
  if(k==='nuke'&&owned(n.id).filter(j=>S.reg[j].pj&&S.reg[j].pj.nuke).length>=2)return 'rq_one';
  if(P.req){const r=P.req(n,i);if(r)return r;}
  if(s.occ===0&&k!=='garr'&&s.home!==n.id)return 'rq_occ';
  return null;
}
function buildProj(n,i,k,e){const c=projCost(n,i,k,e);n.treasury-=c;const s=S.reg[i];s.pj=s.pj||{};s.pj[k]={m:S.month+PROJ[k].m,c};
  if(k==='nuke')for(const m of nbNations(n.id))if(m!==S.player&&n.id===S.player)S.op[m]=(S.op[m]||0)-6;return c;}
function projUpkeep(n){let u=0;for(const i of owned(n.id)){const s=S.reg[i];if(!s.pj)continue;for(const k in s.pj)if(PROJ[k])u+=s.pj[k].c*PROJ[k].up;}return u;}
// halk memnuniyetine kalıcı proje etkisi (grup başına en fazla +12)
function projAp(n){const o={w:0,s:0,r:0,a:0};for(const i of owned(n.id)){const s=S.reg[i];if(!s.pj)continue;const sh=popShare(n,i);
  for(const k in s.pj){const ap=PROJ[k].e.ap;if(!ap)continue;const rp=projRamp(s,k);for(const g in ap)o[g]+=ap[g]*rp*(PROJ[k].nat?1:sh);}}
  for(const g in o)o[g]=Math.min(12,o[g]);return o;}
function indLevel(n){return Math.min(5,natProjEff(n.id,'ind'));}
function projGain(n,i,k,e){ // yaklaşık aylık parasal getiri (öneri sıralaması ve geri ödeme süresi için)
  e=e||econ(n);const P=PROJ[k].e,sh=regShare(n,i);let g=0;
  if(P.prod)g+=e.revenue*P.prod*PJ_ECO*sh;
  if(P.agri)g+=e.inc.agri*P.agri*PJ_ECO*sh;
  if(P.food)g+=(e.food.val||0)*e.food.cons*P.food*popShare(n,i);
  if(P.en)g+=(e.en.val||0)*P.en;
  if(P.enr)g+=(e.en.val||0)*P.enr*sh;
  if(P.ind)g+=e.base*0.009*1.2;
  return g;
}
function pjPayback(n,i,k,e){const g=projGain(n,i,k,e)-projCost(n,i,k,e)*PROJ[k].up;return g>0?Math.ceil(projCost(n,i,k,e)/g+PROJ[k].m+PROJ[k].ramp/2):0;}
