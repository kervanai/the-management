// ---------- AI Direktörü: küresel olaylar ve denge ----------
function director(rep){
  const D=DIFFS[S.opt.diff];S.dir=S.dir||{coal:-99,aid:{}};
  // güç sıralaması (haber akışı için önemli ülkeler)
  if(S.month%6===0||!S.top){S.top=S.nat.filter(n=>n.alive).map(n=>({id:n.id,p:attackPower(n,n.army)})).sort((a,b)=>b.p-a.p).slice(0,15).map(x=>x.id);}
  const x=RND();
  if(x<0.006*D.dir){S.px.oil*=1.45+RND()*0.35;addLog('L_dirOil',{},'bad','eco');}
  else if(x<0.010*D.dir){S.px.oil*=0.7;addLog('L_dirOilDown',{},'','eco');}
  else if(x<0.0135*D.dir&&!(S.glob&&S.glob.rec>S.month)){S.glob={rec:S.month+8};S.wrate+=0.01;addLog('L_dirRec',{},'bad','eco');}
  else if(x<0.017*D.dir){S.px.food*=1.35;addLog('L_dirFood',{},'bad','eco');}
  // kartel üretim kesintisi
  if(RND()<0.004&&S.blocs.some(b=>b.alive&&b.t==='car'&&blocMembers(b.id).length>=2)){S.px.oil*=1.2;addLog('L_dirCartel',{},'','eco');}
  // mülteci dalgası: savaştaki komşudan
  const P=nat(S.player);
  if(RND()<0.04*D.dir){const war=nbNations(S.player).filter(id=>warsOf(id).length&&(S.hit[id]||-9)>=S.month-1);
    if(war.length){const src=war[Math.floor(RND()*war.length)];const cap=owned(S.player).sort((a,b)=>S.reg[b].pop-S.reg[a].pop)[0];
      const add=Math.min(econ(nat(src)).pop*0.01,econ(P).pop*0.012);S.reg[cap].pop+=add;
      const hous=natProjEff(S.player,'grow')>0.0003;S.mods.push({key:'ap',g:'w',v:hous?-1:-4,t:4});addLog('L_dirRef',{n:src,x:add},'warn','me');}}
  // karşı koalisyon: oyuncu ya da bir bot çok güçlenirse
  if(S.month-S.dir.coal>=36&&S.month>18){
    const pw=S.nat.filter(n=>n.alive).map(n=>({id:n.id,p:attackPower(n,n.army),r:owned(n.id).length})).sort((a,b)=>b.p-a.p);
    const totR=S.reg.length;
    for(const h of pw.slice(0,3)){
      const nbs=nbNations(h.id).filter(m=>!sameBloc(m,h.id)&&nat(m).sat!==h.id);const second=pw.find(z=>z.id!==h.id);
      if(h.r>=Math.max(6,totR*0.06)&&second&&h.p>second.p*1.6*(h.id===S.player?D.coal:1)&&nbs.length>=2){
        const mem=nbs.sort((a,b)=>attackPower(nat(b),nat(b).army)-attackPower(nat(a),nat(a).army)).slice(0,6).filter(m=>nat(m).bloc<0||blocMembers(nat(m).bloc).length<3);
        if(mem.length>=2){for(const m of mem)if(nat(m).bloc>=0)leaveBloc(m);const b=newBloc(mem[0],mem[1]);S.blocs[b].t='def';S.blocs[b].co=1;S.blocs[b].tgt=h.id;for(const m of mem.slice(2))nat(m).bloc=b;
          if(h.id===S.player)for(const m of mem)S.op[m]=Math.min(S.op[m]||0,-15);
          S.dir.coal=S.month;addLog(h.id===S.player?'L_dirCoalMe':'L_dirCoal',{n:h.id,b},h.id===S.player?'bad':'','dip');break;}}
    }
  }
  // çöken ülkelere kalkınma yardımı (yalnızca botlar; oyuncu IMF/Dünya Bankası'na başvurur)
  for(const n of S.nat){if(!n.alive||n.id===S.player||(n.unpaid||0)<2)continue;if((S.dir.aid[n.id]||-99)>S.month-24)continue;if(RND()<0.3){const e=econ(n);n.treasury+=e.revenue*2;S.dir.aid[n.id]=S.month;if(isNotable(n.id))addLog('L_dirAid',{n:n.id},'','eco');}}
}
