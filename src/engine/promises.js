// ---------- Seçim vaatleri ----------
const PROMS={tax:{i:'💸',g:{w:4}},hosp:{i:'🏥',g:{r:3,w:2}},edu:{i:'🎓',g:{s:5}},jobs:{i:'🛣️',g:{w:4}},army:{i:'🪖',g:{a:6}}};
function promCount(k){const P=nat(S.player);let c=0;for(const i of owned(S.player)){const s=S.reg[i];if(!s.pj)continue;
  if(k==='hosp'&&s.pj.hosp&&s.pj.hosp.m>=(S.prom.made||0))c++;
  if(k==='jobs')for(const q of ['road','rail','grid','urban','voc'])if(s.pj[q]&&s.pj[q].m>=(S.prom.made||0))c++;}return c;}
function promOk(k){const P=nat(S.player),pr=S.prom;if(k==='tax')return P.tax<=pr.tax+1e-9;if(k==='edu')return P.edu>=1.2;if(k==='army')return P.pay>=1.2;
  if(k==='hosp')return promCount('hosp')>=2;if(k==='jobs')return promCount('jobs')>=3;return false;}
function makePromise(k){const P=nat(S.player);S.prom=S.prom||{list:[],made:S.month,tax:P.tax,due:-1};if(S.prom.list.includes(k)||S.prom.list.length>=2)return;
  S.prom.list.push(k);S.prom.made=Math.min(S.prom.made,S.month);S.prom.tax=P.tax;const left=Math.max(1,S.nextElection-S.month);for(const g in PROMS[k].g)S.mods.push({key:'ap',g,v:PROMS[k].g[g],t:left+1,src:'prom'});}
function promStep(){
  const pr=S.prom;if(!pr||!pr.list.length)return;
  if(pr.due<0)return;              // seçim sonrası takip başlar
  for(const k of [...pr.list]){
    if(k==='tax'&&!promOk('tax')){pr.list=pr.list.filter(x=>x!==k);S.mods.push({key:'ap',g:'w',v:-10,t:12});S.mods.push({key:'ap',g:'s',v:-4,t:12});S.mods.push({key:'ap',g:'r',v:-4,t:12});addLog('L_promBad',{v:t('pr_'+k)},'bad','me');continue;}
    if(S.month>=pr.due){pr.list=pr.list.filter(x=>x!==k);
      if(promOk(k)){for(const g of ['w','s','r'])S.mods.push({key:'ap',g,v:3,t:6});addLog('L_promOk',{v:t('pr_'+k)},'good','me');}
      else{for(const g in PROMS[k].g)S.mods.push({key:'ap',g,v:-10,t:12});for(const g of ['w','s','r'])S.mods.push({key:'ap',g,v:-4,t:12});addLog('L_promBad',{v:t('pr_'+k)},'bad','me');}}
  }
  if(!pr.list.length)S.prom=null;
}
