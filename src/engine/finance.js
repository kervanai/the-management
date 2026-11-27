// ---------- Finans: kredi notu, faiz ----------
const RATINGS=[[88,'AAA',0.003,1.5],[80,'AA',0.006,1.3],[72,'A',0.010,1.1],[62,'BBB',0.018,0.9],[52,'BB',0.032,0.7],[42,'B',0.055,0.5],[30,'CCC',0.09,0.3],[18,'CC',0.13,0.15],[0,'C',0.18,0.05]];
function ratingRow(n){if((n.defU||-1)>S.month)return [0,'D',0.25,0];const s=n.rs===undefined?70:n.rs;for(const r of RATINGS)if(s>=r[0])return r;return RATINGS[RATINGS.length-1];}
function rating(n){return ratingRow(n)[1];}
function mktRate(n){const w=S.wrate||0.035;return (cbrOn(n)?w*0.5+cbr(n)*0.5:w)+ratingRow(n)[2];}
function odRate(n){if(!CX())return 0.006;return Math.max(0.006,(mktRate(n)+0.04)/12);}
function ratingScore(n,e){
  const ann=Math.max(1,e.revenue*12);
  const debtR=((n.debt||0)+Math.max(0,-n.treasury)+loanLeft(n))/ann;
  let s=50+30*Math.sqrt(Math.min(S.reg[n.cap].dev,1.2)/1.2)-38*debtR-120*Math.max(0,-e.net/Math.max(1,e.revenue))-150*Math.max(0,n.infl-0.04)-6*Math.min(2,warsOf(n.id).length)-(n.unpaid>0?25:0)
    +(n.treasury>e.revenue*6?6:n.treasury>0?3:0)+(e.net>0?4:0)-((n.defHist||-99)>S.month-60?15:0)-((n.truceBrk||-99)>S.month-24?10:0);
  return clamp(s,0,100);
}
function bondLimit(n,e){e=e||econ(n);return Math.max(0,e.revenue*12*ratingRow(n)[3]-(n.debt||0));}
function issueBonds(n,amt){amt=Math.max(0,amt);if(amt<=0)return 0;const r=mktRate(n),d=n.debt||0;n.drate=(d*(n.drate||r)+amt*r)/(d+amt);n.debt=d+amt;n.treasury+=amt;return amt;}
function repayBonds(n,amt){amt=Math.min(amt,n.debt||0,Math.max(0,n.treasury));n.debt-=amt;n.treasury-=amt;if(n.debt<1){n.debt=0;}return amt;}
function loanLeft(n){let v=0;if(n.wb)v+=n.wb.left;if(n.imf)v+=n.imf.left;return v;}
function loanPay(n){let v=0;for(const k of ['wb','imf']){const L=n[k];if(!L)continue;v+=L.amt/L.n+L.left*L.r/12;}return v;}
function wbOk(n){return S.reg[n.cap].dev<0.75&&!n.wb&&(n.wbCd||-99)<=S.month&&ratingRow(n)[0]>=30;}
function imfOk(n){return !n.imf&&(n.imfCd||-99)<=S.month&&(n.treasury<0||ratingRow(n)[0]<=42);}
function takeWB(n){const e=econ(n);const amt=e.revenue*3;n.wb={amt,left:amt,n:60,r:0.015,warn:0};n.treasury+=amt;n.wbCd=S.month+24;return amt;}
function takeIMF(n){const e=econ(n);const amt=e.revenue*4;n.imf={amt,left:amt,n:36,r:0.03,until:S.month+36};n.treasury+=amt;n.imfCd=S.month+36;
  for(const k of ['wel','pen'])n[k]=Math.min(n[k],0.9);n.adm=Math.min(n.adm,1.1);
  if(n.id===S.player){S.mods.push({key:'ap',g:'w',v:-5,t:6,tag:'imf'});S.mods.push({key:'ap',g:'r',v:-6,t:6,tag:'imf'});}return amt;}
function imfCap(n,k){return n.imf?({wel:0.9,pen:0.9,adm:1.1})[k]:undefined;}
