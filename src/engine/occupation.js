// ---------- İşgal merdiveni ----------
function garrisonNeed(id){let v=0;const dOn=depOn(id);for(const i of owned(id)){const g=garrNeedReg(i,id);if(g>0)v+=Math.max(0,g-(dOn?(S.reg[i].dep||0):0));}return v;}
function grantAutonomy(i){const s=S.reg[i];s.occ=2;s.ctrl=Math.max(s.ctrl,0.7);s.integ=0;}
function startInteg(i){const s=S.reg[i];if(s.occ===0)s.occ=1;s.integ=Math.max(0.001,s.integ||0);}
function integRate(i,n){const s=S.reg[i];const base=1/(24+24*clamp(s.pop/2e7,0,1));return base*(s.ctrl>0.55?1:0.3)*(0.8+0.2*Math.min(n.edu,1.5));}
// uydu devlet: bölgenin asıl ülkesini canlandırır, ittifakına alır, gelirinin %12'sini haraç olarak öder
function makeSatellite(owner,home){
  const O=nat(owner),H=nat(home);const regs=owned(owner).filter(i=>S.reg[i].home===home);if(!regs.length)return false;
  for(const i of regs){const s=S.reg[i];s.o=home;s.occ=undefined;s.integ=0;s.dep=0;s.ctrl=Math.max(s.ctrl,0.8);}
  if(!H.alive){H.alive=true;H.cap=regs.includes(home)?home:regs[0];H.treasury=0;H.res=zeroRes();H.tax=.3;H.price=1;H.unpaid=0;H.vict=0;
    H.eq={inf:0,tank:0,ad:0,mis:0};H.inv=H.inv||{agri:0,tour:0,exp:0};H.ap={w:60,s:60,r:60,a:60};H.conq=S.month;}
  let pp=0;for(const i of regs)pp+=S.reg[i].pop;
  const tr=Math.round(pp*0.004);H.army=(H.army||0)+tr;O.army=Math.max(0,O.army-Math.min(O.army*0.2,tr*0.5));O.elite=Math.min(O.elite||0,O.army);
  H.treasury=Math.max(H.treasury,econ(H).revenue*3);H.food=undefined;
  if(O.bloc<0){const b=newBloc(owner,home);S.blocs[b].t='def';}else{H.bloc=O.bloc;}
  H.sat=owner;H.satLoy=70;S.op[home]=80;
  return true;
}
function satellitesOf(id){return S.nat.filter(n=>n.alive&&n.sat===id).map(n=>n.id);}
