// ---------- Mevsim, gıda ve enerji ----------
function seasonF(i,m){const r=REG[i];const amp=clamp(Math.abs(r.lat)/35,0,1);const mm=r.lat<0?(m+6)%12:m%12;return 1+amp*(SEAS[mm]-1);}
function harvest(s,id){if(s.home===id)return 1;if(s.occ===2)return 0.6;if(s.occ===1||(s.integ||0)>0)return 0.75;return 0.55;}
function creditLine(n,e){return Math.max(e?e.revenue*6:0,5e6);}
function noCredit(n){return n.treasury<-Math.max((n._rev||0)*5.5,5e6);}
function blockFactor(id){return S.blk&&S.blk[id]?S.blk[id]:0;}
function embargoOn(id){let k=0;if(!S.emb)return 0;for(const key in S.emb){const [a,b]=key.split('>').map(Number);if(b===id&&nat(a).alive)k+=S.emb[key];}return Math.min(0.5,k);}
function energyBal(n,regs){
  regs=regs||owned(n.id);let w=0,v=0,enr=0,np=0;
  for(const i of regs){const s=S.reg[i],ww=s.pop*s.dev;w+=ww;v+=ww*REG[i].er;enr+=projEff(i,'enr')*ww;np+=projEff(i,'en');}
  const er=(w>0?(v+enr)/w:0.6)+np+pwrNat(n.id,regs).out;
  const def=Math.max(0,1-er);const blk=blockFactor(n.id);
  let imp=def;if(blk&&regs.some(i=>REG[i].coast))imp=def*0.5;if(noCredit(n))imp=Math.min(imp,def*0.6);
  const cov=Math.min(1,er+imp);
  return {er,imp,cov,pen:cov<1?0.8+0.2*cov:1};
}
function foodTrade(n,fp,cons){
  const T=(n.fres||4)*cons;
  if(CALIB)return {ex:Math.max(0,fp-cons),im:Math.max(0,cons-fp),s2:T,T};
  const stock=n.food===undefined?T:n.food;
  const s1=stock+fp-cons;let ex=0,im=0;
  if(s1>T*1.1)ex=(s1-T*1.1)*0.6;
  else if(s1<T*0.75){im=(T*0.75-s1)*0.7;let cap=Infinity;const blk=blockFactor(n.id);
    if(blk&&!owned(n.id).some(i=>!REG[i].coast))cap=cons*0.4;if(noCredit(n))cap=Math.min(cap,cons*0.5);im=Math.min(im,cap);}
  return {ex,im,s2:Math.max(0,s1+im-ex),T};
}
