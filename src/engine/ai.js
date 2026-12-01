function aiEconomy(n,e){
  const D=DIFFS[S.opt.diff];
  const months=e.net<0?n.treasury/Math.max(1,-e.net):99;
  if(e.net<0){n.tax=Math.min(0.48,n.tax+0.01);if(months<8&&n.army>e.pop*0.002)n.army=Math.round(n.army*0.96);n.elite=Math.min(n.elite||0,n.army);
    if(n.treasury<0)for(const k of RK)if(n.res[k]>0)sellRes(n,k,n.res[k]*0.2);}
  else if(n.treasury>e.revenue*14){
    n.tax=Math.max(0.2,n.tax-0.01);
    let border=false;for(const i of owned(n.id))if(REG[i].nb.some(j=>S.reg[j].o===S.player)){border=true;break;}
    const fear=border&&!sameBloc(n.id,S.player)&&playerPower()>attackPower(n,n.army)?1.6:1;
    const tgt=(0.003+n.aggr*0.009)*fear;
    if(n.army<e.pop*tgt){const c=e.pop*0.0006*fear;n.treasury-=c*soldierUnitCost(n);n.army+=Math.round(c);}
    if(RND()<D.eq*fear*pers(n).arm){const ks=[...Object.keys(EQ),'tank'];const k=ks[Math.floor(RND()*ks.length)];if(k==='tank')aiTanks(n,0.09);else if(n.eq[k]<EQ_MAX)buyEq(n,k);}
    if(RND()<D.eq*0.5&&n.army>(n.elite||0)*1.5)modernize(n);
    if(RND()<0.12*pers(n).inv){const ks=['agri','tour','exp'];const k=ks[Math.floor(RND()*3)];if(n.inv[k]<INV_MAX)invest(n,k);}
    if(!n.cg&&RND()<D.eq*0.3&&owned(n.id).some(i=>REG[i].coast&&(REG[i].nb.some(j=>S.reg[j].o===S.player)||navBases(S.player).length>0)))buyCG(n);
  }
  if(n.treasury<-e.revenue*5){const rs=owned(n.id).filter(i=>i!==n.cap&&S.reg[i].home!==n.id);if(rs.length&&RND()<0.2)rebel(rs[Math.floor(RND()*rs.length)]);}
  aiLogistics(n,e);aiBases(n,e);aiPower(n,e);
  aiCards(n,e);
}
function aiWars(rep){
  const D=DIFFS[S.opt.diff];
  const pShare=owned(S.player).length/S.reg.length;
  const plans=S.plans;S.plans=[];
  for(const pl of plans){
    const A=nat(pl.a),s=S.reg[pl.reg];
    const reach=pl.naval?canReachBySea(A.id,pl.reg):owned(A.id).some(k=>REG[k].nb.includes(pl.reg));
    if(!A.alive||s.o!==S.player||sameBloc(A.id,S.player)||!reach||truce(A.id,S.player)){if(!pl.hid)addLog('L_cancel1',{n:pl.a,r:pl.reg},'good','me');continue;}
    const commit=aiCommit(A),help=warHelpers(A.id,pl.reg);
    const p=winProb((attackPower(A,commit)+helpPower(help))*D.edge,localDefense(pl.reg).def)*(pl.naval?navalMult(A.id,pl.reg):crossMul(A.id,pl.reg));
    if(p<D.exThr){if(!pl.hid)addLog('L_cancel2',{n:pl.a,r:pl.reg},'good','me');continue;}
    const res=attack(A.id,pl.reg,commit,pl.naval,false,{helpers:help,cross:!pl.naval&&crossMul(A.id,pl.reg)<1});
    if(help.length)addLog('L_jointAtk',{n:A.id,x:help.length},'bad','me');
    {const P=nat(S.player);if(P.bloc>=0&&blocType(P.bloc)==='def')for(const m of blocMembers(P.bloc))if(m!==S.player)setWar(A.id,m,12);}
    rep&&rep.defenses.push({reg:pl.reg,enemy:A.id,surprise:!!pl.hid,...res});
    if(pl.hid)addLog('L_surprise',{n:A.id,r:pl.reg},'bad','me');
    addLog(res.win?'L_invaded':'L_repelled',{n:A.id,r:pl.reg},res.win?'bad':'good','me');
    if(owned(S.player).length===0)return;
  }
  // ordunun cogu seferdeyse dusman komsular firsat saldirisi yapabilir
  {const P=nat(S.player),aw=P.army>0?S.away/P.army:0;let n=0;
    if(aw>0.5&&S.month>D.start){const seen=new Set();
      for(const i of owned(S.player))for(const j of REG[i].nb){const A=nat(S.reg[j].o);if(A.id===S.player||seen.has(A.id)||n>=2)continue;seen.add(A.id);
        if(!A.alive||sameBloc(A.id,S.player)||A.treasury<0||truce(A.id,S.player)||S.month-A.conq<3)continue;
        const g=Math.max(0,-(S.op[A.id]||0)),fr=Math.max(0,S.op[A.id]||0);
        if(RND()>Math.min(0.5,(aw-0.5)*1.6)*(0.5+A.aggr)*(1+g/30)*(1-fr/150)*pers(A).war)continue;
        let best=null;
        for(const k of owned(A.id))for(const tt of REG[k].nb){if(S.reg[tt].o!==S.player)continue;
          const p=winProb(attackPower(A,aiCommit(A))*D.edge,localDefense(tt).def)*crossMul(A.id,tt);if(p>=Math.max(0.45,D.exThr)&&(!best||p>best.p))best={tt,p};}
        if(!best)continue;n++;
        const res=attack(A.id,best.tt,aiCommit(A),false,false,{cross:crossMul(A.id,best.tt)<1});
        {if(P.bloc>=0&&blocType(P.bloc)==='def')for(const m of blocMembers(P.bloc))if(m!==S.player)setWar(A.id,m,12);}
        rep&&rep.defenses.push({reg:best.tt,enemy:A.id,surprise:true,opp:true,...res});
        addLog('L_oppStrike',{n:A.id,r:best.tt},'bad','me');
        addLog(res.win?'L_invaded':'L_repelled',{n:A.id,r:best.tt},res.win?'bad':'good','me');
        if(owned(S.player).length===0)return;}}}
  if(S.month>D.start){
    const seen=new Set();
    for(const i of owned(S.player))for(const j of REG[i].nb){
      const A=nat(S.reg[j].o);if(A.id===S.player||seen.has(A.id))continue;seen.add(A.id);
      if(sameBloc(A.id,S.player)||A.treasury<0||S.plans.some(p=>p.a===A.id)||S.month-A.conq<6||truce(A.id,S.player))continue;
      const g=Math.max(0,-(S.op[A.id]||0)),fr=Math.max(0,S.op[A.id]||0);
      if(RND()>D.pRate*(0.5+A.aggr)*(1+pShare*4)*(1+g/25)*(1-fr/150)*pers(A).war*(1+0.25*colPenalty()))continue;
      const thr=D.pThr-g/500;
      let best=null;
      for(const k of owned(A.id))for(const tt of REG[k].nb){if(S.reg[tt].o!==S.player)continue;
        const p=winProb(attackPower(A,aiCommit(A))*D.edge,localDefense(tt).def)*crossMul(A.id,tt);if(p>=thr&&(!best||p>best.p))best={tt,p};}
      if(best){const hid=RND()>D.spy;S.plans.push({a:A.id,reg:best.tt,hid});warPrep(A);if(!hid){addLog('L_intel',{n:A.id,r:best.tt},'bad','me');rep&&rep.intel.push({a:A.id,reg:best.tt});}}
    }
    const coastP=owned(S.player).filter(i=>REG[i].coast);
    if(coastP.length)for(const A of S.nat){
      if(!A.alive||A.id===S.player||seen.has(A.id)||sameBloc(A.id,S.player)||A.treasury<0||S.plans.some(p=>p.a===A.id)||!navBases(A.id).length||truce(A.id,S.player))continue;
      const g=Math.max(0,-(S.op[A.id]||0));
      if(RND()>D.pRate*0.25*(0.5+A.aggr)*(1+pShare*4)*(1+g/25)*pers(A).war*(1+0.25*colPenalty()))continue;
      let best=null;
      for(const tt of coastP){if(!canReachBySea(A.id,tt))continue;const p=winProb(attackPower(A,aiCommit(A))*D.edge,localDefense(tt).def)*navalMult(A.id,tt);if(p>=D.pThr-g/500&&(!best||p>best.p))best={tt,p};}
      if(best){const hid=RND()>D.spy;S.plans.push({a:A.id,reg:best.tt,naval:true,hid});warPrep(A);if(!hid){addLog('L_intelSea',{n:A.id,r:best.tt},'bad','me');rep&&rep.intel.push({a:A.id,reg:best.tt,naval:true});}}
    }
  }
  for(const A of S.nat){
    if(!A.alive||A.id===S.player)continue;
    if(S.month<=6||S.month-A.conq<18||A.treasury<0)continue;
    if(RND()>(0.004+A.aggr*0.014)*D.atk*(1+pShare*3)*pers(A).war)continue;
    let best=null;
    for(const i of owned(A.id))for(const j of REG[i].nb){
      const s=S.reg[j];if(s.o===A.id||s.o===S.player||sameBloc(s.o,A.id)||truce(A.id,s.o))continue;
      const p=winProb(attackPower(A,aiCommit(A)),localDefense(j).def);
      if(p<0.7)continue;
      const val=p*(1+Math.log10(1+s.pop/1e5));
      if(!best||val>best.val)best={j,p,val};
    }
    if(!best)continue;
    const def=S.reg[best.j].o;
    const res=attack(A.id,best.j,aiCommit(A));
    {const DD=nat(def);if(DD.bloc>=0&&blocType(DD.bloc)==='def')for(const m of blocMembers(DD.bloc))if(m!==def)setWar(A.id,m,12);}
    if(res.win)addLog(res.elim?'L_aiAnnex':'L_aiConq',{n:A.id,n2:def,r:best.j},'','war');
    else addLog('L_aiFail',{n:A.id,n2:def},'','war');
  }
}

function warPrep(A){
  const D=DIFFS[S.opt.diff];if(!D.prep)return;const e=econ(A);
  const add=Math.round(Math.min(A.army*D.prep,Math.max(0,e.workAge*0.5-A.army)));
  if(add>0&&A.treasury>soldierUnitCost(A)*add){A.treasury-=soldierUnitCost(A)*add;A.army+=add;}
  if((A.ammo||0)<3&&A.treasury>0)buyAmmo(A);
  aiBases(A,econ(A),true);
}
function warHelpers(aid,regId){
  const D=DIFFS[S.opt.diff],A=nat(aid);if(!D.join||A.bloc<0||blocType(A.bloc)!=='def')return [];
  const tgt=S.reg[regId].o,out=[];
  for(const m of blocMembers(A.bloc)){if(m===aid||m===tgt||sameBloc(m,tgt)||truce(m,tgt))continue;const M=nat(m);if(M.treasury<0)continue;
    const near=owned(m).some(i=>REG[i].nb.includes(regId)||REG[i].nb.some(j=>S.reg[j].o===tgt));if(!near)continue;
    const tr=Math.floor(aiCommit(M)*D.join);if(tr>0)out.push({id:m,tr});}
  return out.slice(0,3);
}
function helpPower(h){let v=0;for(const x of h||[])v+=attackPower(nat(x.id),x.tr);return v;}
function knownPlans(){return S.plans.filter(p=>!p.hid);}
