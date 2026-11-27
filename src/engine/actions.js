// ---------- Oyuncu eylemleri ----------
function soldierUnitCost(n){return 12*P_BASE*S.reg[n.cap].dev*0.3*n.pay*n.price*(REG[n.cap].warrior?0.85:1);}
function recruitCost(n,c){return c*soldierUnitCost(n)*2;}
function maxRecruit(n){const e=econ(n);return Math.max(0,Math.floor(Math.min(e.workAge*0.6-n.army,recruitRoom(n))));}
function recruit(n,count){count=Math.floor(Math.max(0,Math.min(count,maxRecruit(n))));const cost=recruitCost(n,count);n.treasury-=cost;n.army+=count;
  if(n.id===S.player&&count>0){if(!n.recM||n.recM.m!==S.month)n.recM={m:S.month,c:0};n.recM.c+=count;if(CX())(n.trainQ=n.trainQ||[]).push({m:S.month+2,c:count});}return cost;}
function disband(n,count){
  count=Math.floor(Math.max(0,Math.min(count,n.army,disbandRoom(n))));const regular=n.army-(n.elite||0);
  if(n.id===S.player&&count>0){if(!n.disM||n.disM.m!==S.month)n.disM={m:S.month,c:0};n.disM.c+=count;}
  const fromElite=Math.max(0,count-regular);n.army-=count;n.elite=Math.max(0,(n.elite||0)-fromElite);
  n.ap.a=Math.max(0,n.ap.a-Math.min(6,count/Math.max(1,n.army+count)*20));return count;}
function modernizable(n){return Math.max(0,Math.floor(Math.min(n.army-(n.elite||0),modRoom(n))));}
function modernizeCost(n,c){return c*soldierUnitCost(n)*3;}
function modernize(n,c){c=Math.floor(Math.max(0,Math.min(c===undefined?Math.max(1000,n.army*0.1):c,modernizable(n))));const cost=modernizeCost(n,c);n.treasury-=cost;n.elite=(n.elite||0)+c;if(CX()&&n.id===S.player){if(!n.modM||n.modM.m!==S.month)n.modM={m:S.month,c:0};n.modM.c+=c;}return {c,cost};}
function eqCost(n,k){const e=econ(n);return Math.max(1,e.revenue*EQ[k].mul*(0.8+0.45*n.eq[k])*eqMods(n));}
function buyEq(n,k){if(n.eq[k]>=EQ_MAX||eqLock(n,k))return 0;const c=eqCost(n,k);n.treasury-=c;n.eq[k]++;if(CX()&&n.id===S.player)(n.eqM=n.eqM||{})[k]=S.month;return c;}
function sellRes(n,k,amt){amt=Math.min(amt,n.res[k]);const v=amt*resPrice(n,k)*0.98;n.res[k]-=amt;n.treasury+=v;S.px[k]*=1-Math.min(0.05,amt/RES[k].mkt);enforceOrder();return v;}
function buyRes(n,k,amt){const v=amt*resPrice(n,k)*1.02;if(n.treasury<v)return 0;n.res[k]+=amt;n.treasury-=v;S.px[k]*=1+Math.min(0.05,amt/RES[k].mkt);enforceOrder();return v;}
function printMoney(n){const e=econ(n);const amt=e.revenue*3;n.treasury+=amt;n.print+=0.06;n.ap.r=Math.max(0,n.ap.r-5);n.rs=Math.max(0,(n.rs||70)-4);return amt;}
function mediaCost(n,m){return Math.max(1,econ(n).revenue*m.cost);}
function mediaReady(m){return (S.cool[m.id]||0)<=S.month;}
function useMedia(n,m){
  const c=mediaCost(n,m);n.treasury-=c;S.cool[m.id]=S.month+m.cd;
  if(m.clear)S.mods=S.mods.filter(x=>x.tag!==m.clear);
  for(const g in m.eff)S.mods.push({key:'ap',g,v:m.eff[g],t:m.t,src:m.id});
  return c;
}
function mobilizeCost(n){return Math.max(1,econ(n).revenue*0.7);}
function mobilize(regId){const P=nat(S.player);const c=mobilizeCost(P);P.treasury-=c;S.reg[regId].mob=S.month+2;return c;}
