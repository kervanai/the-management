let busy=false;
$('#endBtn').onclick=()=>{
  if(busy||S.over)return;
  if(!Energy.spend()){energyInfo(true);return;}
  busy=true;$('#endBtn').disabled=true;
  const rep=endMonth();saveMonth();renderHeader();paintMap();if($('#sheet').classList.contains('open'))renderTab();
  showReport(rep);
};
function showReport(rep){
  const P=P_(),a=rep.start,b=rep.end||rep.start;
  const sec=(tt,arr)=>arr.length?`<div class="rsec"><h4>${tt}</h4>${arr.join('')}</div>`:'';
  const bat=rep.battles.map(x=>`<div class="rline">${x.win?'✅':'❌'} ${(x.routes||[]).map(r=>ROUTE_IC[r.mode]).join('')} <b>${regName(x.reg)}</b>${natName(x.enemy)!==regName(x.reg)?' ('+natName(x.enemy)+')':''}: ${x.win?t('repWin',{m:x.loot}):t('repLoss')} · ${t('repCas',{x:x.aLoss})}</div>`);
  const def=rep.defenses.map(x=>`<div class="rline">${x.win?'🔥':'🛡️'}${x.naval?' 🌊':''} <b>${regName(x.reg)}</b> < ${natName(x.enemy)}${x.opp?' · '+t('oppTag'):''}: ${x.win?`<span class="neg">${t('repLost')}</span>`:`<span class="pos">${t('repHeld')}</span>`}</div>`);
  const intel=rep.intel.map(x=>`<div class="rline neg">🕵️ ${t('repPrep',{n:x.a,r:x.reg})}</div>`);
  const skip=/^(L_conquer|L_defeat|L_invaded|L_repelled|L_intel|L_elim)$/;
  const mine=rep.news.filter(l=>l.cat!=='war'&&l.type&&!skip.test(l.k)&&(l.cat==='me'||l.cat==='eco'||(l.cat==='dip'&&l.type)));
  const news=mine.map(l=>`<div class="rline ${l.type==='bad'?'neg':l.type==='good'?'pos':'warn'}">${logText(l)}</div>`);
  const world=rep.news.filter(l=>!l.type&&(l.cat==='war'||l.cat==='dip')).slice(0,4).map(l=>`<div class="rline mute">${logText(l)}</div>`);
  const dT=b.treasury-a.treasury;
  const apd=['w','s','r','a'].map(k=>{const d=b.ap[k]-a.ap[k];return `<div>${GI[k]}<b class="${b.ap[k]<30?'neg':b.ap[k]<50?'warn':''}">${b.ap[k].toFixed(0)}</b><span class="${d>0.3?'pos':d<-0.3?'neg':'mute'}">${Math.abs(d)<0.3?' ·':(d>0?' ▲':' ▼')+fmtDec(Math.abs(d),1)}</span></div>`;}).join('');
  const quiet=!bat.length&&!def.length&&!intel.length&&!news.length;
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('report',{d:rep.month})}</h2>
   ${sec(t('repBattles'),bat)}${sec(t('repDef'),def)}${sec(t('repIntel'),intel)}
   <div class="rsec"><h4>${t('repTreasury')}</h4><div class="rline">${fmt(a.treasury)} > <b>${fmt(b.treasury)}</b> <span class="${dT>=0?'pos':'neg'}">(${sgn(dT)})</span></div></div>
   <div class="rsec"><h4>${t('repPeople',{s:pct(support(P)/100)})}</h4><div class="delta">${apd}</div></div>
   ${P.alive&&CX()?(()=>{const e=econ(P);return `<div class="rline mute">${t('repEco',{f:t('foodMonths',{v:fmtDec(e.food.stock/Math.max(1,e.food.cons),1)}),e:pct(Math.min(e.en.er,9)),r:rating(P)})}</div>`;})():''}
   ${sec(t('repNews'),news)}${quiet?`<div class="rline mute">${t('repQuiet')}</div>`:''}${sec(t('repWorld'),world)}
   <button class="btn gold" id="rOk" style="width:100%;margin-top:10px">${t('cont2')}</button></div></div>`;
  $('#rOk').onclick=()=>{$('#modalRoot').innerHTML='';busy=false;$('#endBtn').disabled=false;if(S.over)showOver();
    else if(S.month===5&&S.tut){S.tut=false;toast(t('tutEnd'));}
    else Money.adBreak();};
}
function showOver(){
  const o=S.over,P=P_();
  Track.ev('game_over',{...gameInfo(),win:o.type==='win',why:o.k,months:S.month,regions:owned(S.player).length});
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2 style="color:${o.type==='win'?'var(--accent)':'var(--red)'}">${o.type==='win'?t('overWin'):t('overLose')}</h2>
   <p>${t(o.k,o.p)}</p><div class="card"><div class="kv"><span>${t('ruled')}</span><b>${t('monthsYrs',{x:S.month,y:fmtDec(S.month/12,1)})}</b></div>
   <div class="kv"><span>${t('territory')}</span><b>${t('regions',{x:owned(S.player).length})}</b></div></div>
   <button class="btn gold" style="width:100%" id="ovNew">${t('newGame')}</button></div></div>`;
  if(curSlot)deleteSlot(curSlot);curSlot=null;
  $('#ovNew').onclick=()=>{$('#modalRoot').innerHTML='';goMenu();};
}
