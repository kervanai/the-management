const fmtT=v=>fmt(v)+' t';
function rBadge(n){const r=rating(n);const i=RATINGS.findIndex(x=>x[1]===r);const c=r==='D'||i>=7?'var(--red)':i>=4?'var(--warn)':'var(--green)';return `<span class="rbadge" style="color:${c};border-color:${c}">${r}</span>`;}
function prog(v,col){return `<div class="bar" style="height:7px;margin-top:4px"><i style="width:${clamp(v,0,1)*100}%;background:${col||'var(--blue)'}"></i></div>`;}
function projEffText(k){const e=PROJ[k].e,o=[];
  const pc=v=>pct(v,v<0.1&&v*100%1?1:0);
  if(e.prod)o.push(t('ef_prod',{s:pc(e.prod*PJ_ECO)}));if(e.agri)o.push(t('ef_agri',{s:pc(e.agri*PJ_ECO)}));if(e.food)o.push(t('ef_food',{s:pc(e.food)}));
  if(e.en)o.push(t('ef_en',{s:pc(e.en)}));if(e.enr)o.push(t('ef_enr',{s:pc(e.enr)}));if(e.rp)o.push(t('ef_rp',{v:String(e.rp)}));if(e.ind)o.push(t('ef_ind'));
  if(e.ammo)o.push(t('ef_ammo',{v:fmtDec(e.ammo,1)}));if(e.ctrl)o.push(t('ef_ctrl',{s:pc(e.ctrl)}));if(e.def)o.push(t('ef_def',{s:pc(e.def)}));if(e.dev)o.push(t('ef_dev'));
  if(e.grow)o.push(t('ef_grow'));if(e.plague)o.push(t('ef_plague'));if(e.fdi)o.push(t('ef_fdi'));
  if(e.ap)o.push(Object.entries(e.ap).map(([g,v])=>`${GI[g]}+${v}`).join(' '));return o.join(' · ');}
function pjAsk(i,k){const P=P_(),e=econ(P),c=projCost(P,i,k,e),g=projGain(P,i,k,e),pp=PROJ[k];
  const lines=[[t('pjC1',{m:c}),false],[t('pjC2',{x:pp.m,y:pp.ramp}),null],[projEffText(k),true],[t('pjC3',{m:c*pp.up}),false]];
  if(g>0)lines.push([t('pjC4',{m:g}),true]);
  act(t('pjAsk',{i:pp.i,v:t('pj_'+k),r:i}),lines,()=>{buildProj(P,i,k,e);toast(t('pjStarted',{i:pp.i,v:t('pj_'+k)}),'good');refresh();});}
let pjCat='inf';
function pjCard(i){
  const P=P_(),e=econ(P),s=S.reg[i],r=REG[i];
  const cats=PCAT.filter(c=>c!=='ctl'||s.home!==S.player).filter(c=>c!=='sea'||r.coast);
  if(!cats.includes(pjCat))pjCat=cats[0];
  const here=s.pj?Object.keys(s.pj):[];
  const list=Object.keys(PROJ).filter(k=>PROJ[k].cat===pjCat);
  return `<div class="card"><h3>${t('pjTitle')} <span>${t('pjCount',{x:here.length})}</span></h3>
   ${here.length?`<div class="note" style="margin:0 0 4px">${t('pjHere')}</div>`+here.map(k=>{const q=s.pj[k];const bld=q.m>S.month;return `<div class="row"><span class="ic">${PROJ[k].i}</span><div class="tx"><b>${t('pj_'+k)}</b><small>${bld?t('pjBuilding',{x:q.m-S.month}):t('pjRamp',{s:pct(projRamp(s,k))})}</small>${prog(bld?1-(q.m-S.month)/PROJ[k].m:projRamp(s,k),bld?'var(--blue)':'var(--green)')}</div></div>`;}).join(''):''}
   <div class="tabs" id="pjT" style="margin-top:8px">${cats.map(c=>`<button data-c="${c}" class="${c===pjCat?'on':''}">${PCAT_I[c]} ${t('pc_'+c)}</button>`).join('')}</div>
   ${list.map(k=>{const why=projCanBuild(P,i,k);if(why==='rq_have')return '';const c=projCost(P,i,k,e),pb=pjPayback(P,i,k,e);
     return `<div class="row"><span class="ic">${PROJ[k].i}</span><div class="tx"><b>${t('pj_'+k)}</b><small>${projEffText(k)}</small><small>${t('pjMonths',{x:PROJ[k].m})}${pb?' · '+t('pjPay',{x:pb}):''}${why?` · <span class="warn">${t(why)}</span>`:''}</small></div>
      <button class="btn small ${why?'':'gold'}" data-pjb="${i}:${k}" ${why||c>Math.max(0,P.treasury)*1.5+e.revenue*2?'disabled':''}>${fmt(c)}</button></div>`;}).join('')||`<div class="note">${t('pjNone')}</div>`}
   <div class="note">${t('pjNote')}</div></div>`;
}
function bindPj(rerender){document.querySelectorAll('#pjT button').forEach(b=>b.onclick=()=>{pjCat=b.dataset.c;rerender();});
  document.querySelectorAll('[data-pjb]').forEach(b=>b.onclick=()=>{const [i,k]=b.dataset.pjb.split(':');pjAsk(+i,k);});}
function occCard(i){
  const s=S.reg[i],P=P_();if(s.home===S.player)return '';
  const st=s.col?'st_col':s.occ===2?'occ2':s.occ===1?'occ1':'occ0';const hv=harvest(s,S.player),ly=loyOf(s),rc=rebelChance(i);
  const need=garrNeedReg(i,S.player);
  return `<div class="card"><h3>${t('occTitle')} <span>${t(st)}</span></h3>
   <div class="kv"><span>${t('loyLbl')}</span><b class="${ly<0.3?'neg':ly<0.45?'warn':'pos'}">${pct(ly)}</b></div>${prog(ly,ly<0.3?'var(--red)':ly<0.45?'var(--warn)':'var(--green)')}
   <div class="kv"><span>${t('rebLbl')}</span><b class="${rc>0.03?'neg':rc>0.005?'warn':'pos'}">${rc>0?t('perMoP',{s:pct(rc)}):t('low')}</b></div>
   <div class="kv"><span>${t('occHarv')}</span><b>${pct(hv*s.ctrl)}</b></div>
   ${s.col?`<div class="kv"><span>${t('colExtra')}</span><b class="pos">${pct(COL_HARV-0.55)}</b></div>`:''}
   <div class="kv"><span>${t('occGarr')}</span><b>${fmtN(need)}</b></div>
   ${s.integ>0?`<div class="kv"><span>${t('integDoing',{s:pct(s.integ)})}</span><b></b></div>${prog(s.integ,'var(--green)')}`:''}
   <div class="btns">${s.col?`<button class="btn small gold" id="oDecol">${t('decolBtn')}</button>`:''}${s.occ!==2?`<button class="btn small" id="oAuto">${t('autoBtn')}</button>`:''}${!(s.integ>0)?`<button class="btn small" id="oInteg">${t('integBtn')}</button>`:''}<button class="btn small" id="oSat">${t('satBtn')}</button></div>
   <div class="note">${t(s.col?'colPageNote':'occNote2')}</div></div>${riCard(i)}`;
}
function riCard(i){const P=P_(),s=S.reg[i];if(s.o!==S.player||s.home===S.player)return '';const aw=aidWhy(P,i);
  return `<div class="card"><h3>${t('riTitle')}</h3>
   ${Object.keys(RINV).map(k=>{const w=riWhy(P,i,k),q=RINV[k];return `<div class="row"><span class="ic">${q.i}</span><div class="tx"><b>${t('ri_'+k)}</b><small>${t('rid_'+k)}</small>${riBusy(s,k)?`<small class="mute">${t('riLeft',{x:''+(s.ri[k]-S.month)})}</small>`:''}</div>
     ${riDone(s,k)?`<span class="pos" style="font-weight:700">✓</span>`:`<button class="btn small ${w?'':'gold'}" data-ri="${k}" ${w?'disabled':''}>${w?t(w==='fq_build'?'riBuilding':w):fmt(riCost(P,i,k))}<small>${w?'':t('pjMonths',{x:q.m})}</small></button>`}</div>`;}).join('')}
   <div class="row"><span class="ic">💰</span><div class="tx"><b>${t('ri_aid')}</b><small>${t('rid_aid')}</small></div><button class="btn small ${aw?'':'gold'}" id="riAid" ${aw?'disabled':''}>${aw?t(aw):fmt(aidCost(P,i))}</button></div>
   <div class="note">${t('riNote')}</div></div>`;}
function bindOcc(i){const s=S.reg[i],P=P_();
  if($('#oDecol'))$('#oDecol').onclick=()=>act(t('decolTitle',{r:i}),[[t('decolC1'),true],[t('decolC2'),false]],()=>{decolonize(i);addLog('L_decol',{r:i},'good','me');refresh();});
  if($('#oAuto'))$('#oAuto').onclick=()=>act(t('autoTitle',{r:i}),[[t('autoC1'),true],[t('autoC2'),null],[t('autoC3'),false]],()=>{grantAutonomy(i);refresh();});
  if($('#oInteg'))$('#oInteg').onclick=()=>{const W=P_BASE*s.dev*0.3,c=s.pop*W*0.05*P.price,x=Math.ceil(1/integRate(i,P));
    act(t('integTitle',{r:i}),[[t('integC1',{m:c}),false],[t('integC2',{x}),null],[t('integC3'),false],[t('integC4'),true]],()=>{startInteg(i);refresh();});};
  if($('#oSat'))$('#oSat').onclick=()=>{const H=s.home,n=owned(S.player).filter(j=>S.reg[j].home===H).length;
    act(t('satTitle',{n:H}),[[t('satC1',{x:n,n:H}),null],[t('satC2'),true],[t('satC3'),true],[t('satC4'),false]],()=>{if(makeSatellite(S.player,H))addLog('L_satNew',{n:H},'good','dip');closeSheet();refresh();});};
  document.querySelectorAll('[data-ri]').forEach(b=>b.onclick=()=>{const k=b.dataset.ri,c=riCost(P,i,k);
    act(t('riAsk',{v:t('ri_'+k),r:i}),[[t('pjC1',{m:c}),false],[t('rid_'+k),true],[t('pjMonths',{x:RINV[k].m}),null]],()=>{buildRi(P,i,k);toast(t('riDone',{v:t('ri_'+k)}),'good');refresh();});});
  if($('#riAid'))$('#riAid').onclick=()=>act(t('riAidAsk',{r:i}),[[t('pjC1',{m:aidCost(P,i)}),false],[t('rid_aid'),true]],()=>{giveAid(P,i);toast(t('riAidDone'),'good');refresh();});
}
function dipExtras(id){
  const P=P_(),A=nat(id);let h='';
  const war=atWar(id,S.player),tr=truce(id,S.player),off=(S.peace||[]).find(o=>o.a===id);
  if(off)h+=`<div class="card" style="border-color:#3f8a5c"><h3 class="pos">${t('peaceOfferT')}</h3><div>${off.pay>0?t('peaceOfferPay',{n:id,m:off.pay}):t('peaceOfferTxt',{n:id})}</div>
    <div class="btns"><button class="btn gold" data-pacc="${id}">${t('peaceAccept')}</button><button class="btn" data-pref="${id}">${t('peaceRefuse')}</button></div></div>`;
  const taOn=hasTA(id,S.player),emb=S.emb&&S.emb[S.player+'>'+id],embT=S.emb&&S.emb[id+'>'+S.player];
  const tcd=(S.dipCd['t'+id]||0)-S.month,pcd=(S.dipCd['p'+id]||0)-S.month;
  const cx=CX(),pr=powerRatio(S.player,id),vas=!satWhy(id)||satWhy(id)==='satCd';
  if(A.colony===S.player)h+=`<div class="note warn">${t('colOfYou',{s:pct(Math.min(1,(A.colRes||0)/100))})}</div>`;
  h+=`<div class="btns">
    ${war&&!tr?`<button class="btn gold" id="dPeace" ${pcd>0?'disabled':''} style="flex-basis:100%">${t('peaceBtn')}${pcd>0?`<br><small>${t('dipCd',{x:pcd})}</small>`:''}</button>`:''}
    ${!cx?'':taOn?`<span class="chip p">${t('taHave')}</span>`:`<button class="btn small" id="dTA" ${tcd>0||war?'disabled':''}>${t('taBtn')}<br><small>${tcd>0?t('dipCd',{x:tcd}):t('chance',{s:pct(taChance(id))})}</small></button>`}
    ${cx?`<button class="btn small ${emb?'':'red'}" id="dEmb">${emb?t('embLift'):t('embBtn')}</button>`:''}
    ${vas?`<button class="btn small" id="dVas" ${satWhy(id)?'disabled':''}>${t('satAsk')}<br><small>${satWhy(id)==='satPend'?t('satPend'):satWhy(id)?t('satCd',{x:''+((S.dipCd['s'+id]||0)-S.month)}):t('chance',{s:pct(satChance(id))})}</small></button>`:''}</div>
    ${tr?`<div class="note pos">${t('truceLbl',{x:(S.truce[warKey(id,S.player)]||0)-S.month})}</div>`:''}
    ${embT?`<div class="note neg">${t('embByThem')}</div>`:''}${emb?`<div class="note warn">${t('embOn')}</div>`:''}`;
  return h;
}
function vasChance(id){return clamp(0.08+(powerRatio(S.player,id)-4)*0.03+(S.op[id]||0)/200,0,0.6);}
function bindDip(id){
  if($('#dPeace'))$('#dPeace').onclick=()=>peaceAsk(id);
  if($('#dTA'))$('#dTA').onclick=()=>{const ch=taChance(id);act(t('taTitle',{n:id}),[[t('taC1',{s:pct(ch)}),ch>0.5],[t('taC2'),true],[t('taC3'),false]],()=>{const ok=proposeTA(id);toast(logText(S.log[0]),ok?'good':'bad');refresh();});};
  if($('#dEmb'))$('#dEmb').onclick=()=>{const on=S.emb&&S.emb[S.player+'>'+id];
    if(on){setEmbargo(S.player,id,false);addLog('L_embYouOff',{n:id},'good','dip');refresh();return;}
    const x=Math.round((0.06+0.14*Math.min(1,econSize(P_())/Math.max(1,econSize(nat(id)))))*100);
    act(t('embTitle',{n:id}),[[t('embC1',{x}),true],[t('embC2'),false],[t('embC3',{n:id}),false]],()=>{setEmbargo(S.player,id,true);S.op[id]=(S.op[id]||0)-35;addLog('L_embYou',{n:id},'warn','dip');refresh();});};
  if($('#dVas'))$('#dVas').onclick=()=>satAsk(id);
  document.querySelectorAll('[data-pacc]').forEach(b=>b.onclick=()=>{acceptPeaceOffer(+b.dataset.pacc);toast(logText(S.log[0]),'good');refresh();});
  document.querySelectorAll('[data-pref]').forEach(b=>b.onclick=()=>{S.peace=S.peace.filter(o=>o.a!==+b.dataset.pref);refresh();});
}
function peaceAsk(id){
  const land=landCandidate(id),rep=repAmount(id),pay=payAmount(id);
  const opts=[['white',t('peaceWhite')],...(rep>0?[['rep',t('peaceRep',{m:rep})]]:[]),...(land!==null?[['land',t('peaceLand',{r:land})]]:[]),['pay',t('peacePay',{m:pay})]];
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('peaceTitle',{n:id})}</h2>
   ${opts.map(([k,l])=>{const p=peaceChance(id,k);return `<button class="btn" data-pk="${k}" style="width:100%;margin:4px 0;display:flex;justify-content:space-between"><span>${l}</span><b class="${p>0.6?'pos':p>0.3?'warn':'neg'}">${pct(p)}</b></button>`;}).join('')}
   <div class="note">${t('peaceNote')}</div><button class="btn" id="pkNo" style="width:100%;margin-top:8px">${t('cancel')}</button></div></div>`;
  $('#pkNo').onclick=()=>$('#modalRoot').innerHTML='';
  document.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{$('#modalRoot').innerHTML='';const ok=makePeace(id,b.dataset.pk);toast(logText(S.log[0]),ok?'good':'bad');refresh();});
}
