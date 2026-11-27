// ---------- Ticaret çarpanı ve boğaz geliri (liman/ihracat: engine/logistics.js) ----------
function tradeMul(n){
  let m=1;const id=n.id;
  if(S.ta)for(const k in S.ta){const [a,b]=k.split('-').map(Number);if((a===id||b===id)&&nat(a).alive&&nat(b).alive)m+=0.03;}
  m=Math.min(m,1.3);
  if(n.bloc>=0&&S.blocs[n.bloc]&&S.blocs[n.bloc].t==='eco')m+=Math.min(0.3,0.03*(blocMembers(n.bloc).length-1));
  m*=1-embargoOn(id);
  if(S.emb)for(const key in S.emb){if(+key.split('>')[0]===id)m*=0.97;}
  if((n.seize||0)>S.month)m*=0.7;
  if(blockFactor(id))m*=0.35;
  if(REG[n.cap].traits.includes('Stratejik Liman'))m*=1.2;
  return m;
}
function straitIncome(n,regs,base){let st=0;for(const i of regs)if(REG[i].strait)st+=REG[i].strait*S.reg[i].ctrl;if(!st)return 0;
  return Math.min(base*0.25,(S.gt||0)*0.0005*st)*(blockFactor(n.id)?0.4:1);}
