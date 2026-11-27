// ---------- Ekonomi ----------
function eqUpkeepLevels(n){let L=0;for(const k in n.eq)if(EQ[k])L+=n.eq[k]*EQ[k].mul;return L;}
function econ(n,over){
  const p=over?Object.assign({},n,over):n;
  const regs=owned(n.id);const R=regs.length;
  let pop=0,work=0;
  for(const i of regs){const s=S.reg[i],r=REG[i];pop+=s.pop;work+=s.pop*(1-r.e-r.s);}
  const army=Math.min(p.army,work*0.9);
  const armyFrac=work>0?army/work:0;
  let conqPop=0;for(const i of regs){const s=S.reg[i];if(s.home!==n.id)conqPop+=s.pop*(s.occ===2?0.5:1);}
  const conqShare=pop>0?conqPop/pop:0;
  const eff=1/(1+0.012*(R-1)+0.45*conqShare)*(0.85+0.15*p.adm);
  const taxPen=1-Math.max(0,p.tax-0.3)*0.9;
  const isP=S&&n.id===S.player;
  // v4: ulusal verim çarpanları: yabancı yatırım, enerji açığı, küresel resesyon
  const en=CX()?energyBal(n,regs):{er:1,imp:0,cov:1,pen:1};
  const prodEv=(isP?modMul('prod'):1)*(1+(CX()?(n.fdi||0):0))*cbrProd(n)*en.pen*(S.glob&&S.glob.rec>S.month?0.95:1);
  const agMod=isP?Math.sqrt(modMul('agri')):1;
  let rev=0,flat=0,edu=0,pen=0,wel=0,wk=0,st=0,el=0,unc=0,ctrlSum=0,sA=0,sT=0,sE=0,fp=0,fpA=0,integ=0,fishL=0,depOver=0;const dOn=depOn(n.id);const prod=zeroRes();
  const inv=p.inv||{agri:0,tour:0,exp:0};
  for(const i of regs){
    const s=S.reg[i],r=REG[i];
    const w=s.pop*(1-r.e-r.s)*(1-armyFrac);
    const W=P_BASE*s.dev*0.3;
    wk+=w;st+=s.pop*r.s;el+=s.pop*r.e;unc+=s.pop*(1-s.ctrl);ctrlSum+=s.ctrl*s.pop;
    const hv=CX()?harvest(s,n.id):1,pm=1+projEff(i,'prod');if(dOn&&s.home!==n.id)depOver+=s.dep||0;
    const B=w*s.ctrl*(0.6+0.6*r.arable)*s.dev*r.prodMul*P_BASE*eff*prodEv*n.kRev*hv*pm;  // vergi öncesi ekonomik çıktı
    rev+=B*p.tax*taxPen;
    const S0=B*0.3*SECT;  // sektör gelirleri vergi oranından bağımsız
    sA+=S0*r.wA*(1+projEff(i,'agri'));sT+=S0*r.wT;sE+=S0*r.wE;
    flat+=r.flat*s.ctrl*eff*n.kRev*hv;
    edu+=s.pop*r.s*s.ctrl*W*0.5*p.edu;
    pen+=s.pop*r.e*s.ctrl*W*0.55*p.pen;
    wel+=w*s.ctrl*W*0.3*p.wel;
    for(const k of RK)prod[k]+=r.prod[k]*s.ctrl;
    // gıda: bölgesel üretim kapasitesi × proje × kontrol × mevsim
    const f=s.pop*FOOD_PC*r.fs*(1+projEff(i,'food'))*(0.5+0.5*s.ctrl)*agMod;
    fpA+=f;fp+=f*(CALIB?1:seasonF(i,S.month));
    if(r.coast&&s.fac)fishL+=facLv(i,'port');
    if(s.integ>0)integ+=s.pop*W*0.05;
  }
  const cap=REG[n.cap],capS=S.reg[n.cap];
  const Wc=P_BASE*(capS?capS.dev:cap.dev)*0.3;
  const elite=Math.min(p.elite||0,army);
  const armyCost=(army+elite*0.4+depOver*0.15)*12*Wc*p.pay*(cap.warrior?0.85:1);   // yurtdışı konuşlanma %15 pahalı
  const pm=Math.pow(p.price,0.95);
  const base=rev+flat;
  const X=sE*(1+INV_STEP*invEff(p,'exp'))*pm;   // ihracat potansiyeli
  const lg=logiEcon(n,regs,X,base);
  const inc={tax:rev*pm,agri:sA*(1+INV_STEP*invEff(p,'agri'))*pm*(isP?modMul('agri'):1),tour:(sT*(1+INV_STEP*invEff(p,'tour'))+flat)*pm*lg.tourMul,exp:lg.exp,xl:lg.xl,xs:lg.xs,xa:lg.xa,
    port:0,food:0,energy:0,arms:0,trib:0,col:0};
  const base0=inc.tax+inc.agri+inc.tour+X;
  // liman hizmetleri/gümrük + boğaz geçişi
  inc.port=lg.port*pm+straitIncome(n,regs,base)*pm;
  // gıda ticareti: yapısal fazla ihraç edilir, açık ithal edilir, stok hedefe doğru yavaşça çekilir
  const cons=pop*FOOD_PC;
  const fishB=cons*Math.min(0.12,0.02*fishL);
  {const am=1+0.12*INV_STEP*invEff(p,'agri');fp=(fp+fishB)*am;fpA=(fpA+fishB)*am;}
  const fval=FOOD_SH*base0/Math.max(1,cons)*S.px.food;
  const T=(n.fres||4)*cons,stock=(CALIB||n.food===undefined)?T:n.food;
  let tr=(fpA-cons)-(T-stock)*0.15,fex=0,fim=0;
  if(tr>0)fex=Math.min(tr,Math.max(0,stock+fp-cons));
  else{fim=-tr;let capI=Infinity;if(!CALIB){if(blockFactor(n.id)&&!regs.some(i=>!REG[i].coast))capI=cons*0.4;if(noCredit(n))capI=Math.min(capI,cons*0.5);}fim=Math.min(fim,capI);}
  if(!CX()){fex=0;fim=0;}
  const embK=CALIB?0:embargoOn(n.id);
  const bloc=n.bloc>=0?blocType(n.bloc):'';
  inc.food=fex*fval*0.92;
  // enerji: üretim/tüketim oranına göre ithalat faturası ya da ihracat geliri
  const ev=EN_SH*base0*S.px.oil;
  if(en.er>=1)inc.energy=Math.min(en.er-1,2.5)*ev*0.9*(bloc==='car'?1.15:1)*(blockFactor(n.id)?0.5:1);
  // silah ihracatı (savunma sanayii seviyesi)
  const ind=indLevel(p);
  if(ind>0){let lv=0;for(const k in p.eq)lv+=p.eq[k];inc.arms=base*0.009*ind*(1+0.008*lv)*(warsOf(n.id).length?0.6:1)*pm;}
  // uydu devletlerden haraç (geçen ayın tutarı)
  if(S.trib)for(const k in S.trib){const sn=S.nat[+k];if(sn&&sn.alive&&sn.sat===n.id)inc.trib+=S.trib[k];}
  if(S.colT)for(const k in S.colT){const cn=S.nat[+k];if(cn&&cn.alive&&cn.colony===n.id)inc.col+=S.colT[k];}
  const revenue=inc.tax+inc.agri+inc.tour+inc.exp+inc.xl+inc.xs+inc.xa+inc.port+inc.food+inc.energy+inc.arms+inc.trib+inc.col;
  const admin=(4e5+rev*0.08*Math.pow(R,0.35))*(p.adm>1?p.adm*p.adm:p.adm)*cap.adminMul;   // %100 üstü artan maliyetli
  const costs={edu:edu*p.price,pen:pen*p.price,wel:wel*p.price,army:armyCost*p.price,admin:admin*p.price,
    eq:base*0.006*eqUpkeepLevels(p)*p.price,port:revenue*lg.ukPort*p.price,cg:base*(p.cg?0.01:0)*p.price};
  costs.interest=p.treasury<0?-p.treasury*odRate(n):0;
  costs.food=fim*fval*1.08*(1+embK*0.8)*(bloc==='eco'?0.94:1);
  costs.energy=en.er<1?Math.min(1-en.er,en.imp)*ev*1.06*(1+embK*0.8)*(bloc==='eco'?0.94:1):0;
  costs.proj=projUpkeep(n)*p.price;
  costs.debt=(n.debt||0)*(n.drate||0)/12;
  costs.loan=loanPay(n);
  costs.fleet=revenue*lg.ukFleet*p.price;
  costs.bases=revenue*lg.ukBase*p.price;
  costs.pwr=revenue*pwrNat(n.id,regs).uk*p.price;
  costs.integ=integ*p.price;
  costs.trib=n.sat>=0?base0*0.12:0;
  costs.col=n.colony>=0?base0*COL_SH:0;
  let total=0;for(const k in costs)total+=costs[k];
  let workAge=0;for(const i of regs)workAge+=S.reg[i].pop*(1-REG[i].e-REG[i].s);
  return {pop,work:wk,workAge,students:st,elderly:el,unc,army,armyFrac,eff,revenue,inc,costs,total,net:revenue-total,prod,R,
          ctrl:pop?ctrlSum/pop:1,conqShare,base,base0,X,
          food:{prod:CX()?fp:cons,prodA:CX()?fpA:cons,cons,stock:CX()?stock:T,ex:fex,im:fim,s2:CX()?Math.max(0,stock+fp-cons-fex+fim):T,T,val:fval},
          en:{er:en.er,cov:en.cov,imp:en.imp,val:ev}};
}
function resPrice(n,k){return S.px[k]*RES[k].base*n.price;}
