// ===================== v4.4.1: sekme düzeni, gazete, ay sonu onayı =====================
// Alt menü 5 sekme: Devlet (Yönetim | Halk), Bütçe, Finans (Hazine | Piyasa), Kalkınma, Ordu (Askeriye | Üsler | Sefer).
// Eski sekme adları ('people', 'market') hâlâ çalışır: ilgili sekmenin ilgili bölümünü açar.
let stateSeg='gov',finSeg='fin',paperSeg='nat';
const segIco=k=>`<svg class="lic"><use href="#i-${k}"/></svg>`;
function segBar(id,segs,cur){return `<div class="seg segTop" id="${id}">${segs.map(([k,ic,l])=>`<button data-s="${k}" class="${k===cur?'on':''}">${ic}<span>${plainLbl(l)}</span></button>`).join('')}</div>`;}
// mevcut sekme çizicisinin ürettiği içeriğin başına bölüm seçiciyi ekler, başlığı sabitler
function withSeg(title,pre,fn){const o=openSheet;openSheet=(tt,html)=>o(title,pre+html);try{fn();}finally{openSheet=o;}}
function bindSeg(id,set,again){document.querySelectorAll(`#${id} button`).forEach(b=>b.onclick=()=>{set(b.dataset.s);again();$('#sheetBody').scrollTop=0;});}
function renderStateTab(){
  if(!['gov','people'].includes(stateSeg))stateSeg='gov';
  withSeg(natName(S.player),segBar('stSeg',[['gov',segIco('gov'),t('seg_gov')],['people',segIco('users'),t('tabPeople')]],stateSeg),stateSeg==='people'?renderPeople:renderState);
  bindSeg('stSeg',v=>stateSeg=v,renderStateTab);
}
function renderFinTab(){
  if(!['fin','market'].includes(finSeg))finSeg='fin';
  withSeg(t('tabFinance'),segBar('fnSeg',[['fin',segIco('money'),t('seg_fin')],['market',segIco('chart'),t('tabMarket')]],finSeg),finSeg==='market'?renderMarket:renderFinance);
  bindSeg('fnSeg',v=>finSeg=v,renderFinTab);
}
// ---------- Gazete: oyuncunun ülkesinin gazetesi ve Dünya Gazetesi ----------
function logMine(l){if(l.cat==='me')return true;const p=l.p||{};return p.n===S.player||p.n2===S.player;}
function renderPaper(){
  const mine=paperSeg!=='world',cname=natName(S.player);
  const list=S.log.filter(l=>mine?logMine(l):!logMine(l)).slice(0,160);
  const title=mine?t('paperNat',{c:cname}):t('paperWorld');
  const groups=[];for(const l of list){const g=groups[groups.length-1];if(g&&g.m===l.m)g.items.push(l);else groups.push({m:l.m,items:[l]});}
  const item=(l,lead)=>`<div class="${lead?'plead':'pitem'} ${l.type||''}">${logText(l)}</div>`;
  const body=groups.length?groups.map((g,gi)=>`<div class="pday"><span>${dateStr(g.m)}</span></div>${g.items.map((l,i)=>item(l,gi===0&&i===0)).join('')}`).join(''):`<p class="note">${t('noNews')}</p>`;
  const bar=segBar('ppSeg',[['nat',flagSVG(isoOf(S.player),16),t('paperNat',{c:cname})],['world',segIco('globe'),t('paperWorld')]],mine?'nat':'world');
  openSheet(t('paper'),`${bar}<div class="paper"><div class="pmast"><div class="pname">${title}</div>
    <div class="pline"><span>${t('issue',{x:String(S.month+1)})}</span><span>${dateStr(S.month)}</span></div></div>${body}</div>`);
  bindSeg('ppSeg',v=>paperSeg=v,renderPaper);
}
// ---------- sekme yönlendirme ----------
const NAV_OF={people:'state',market:'finance'};
renderTab=function(){
  if(tab==='region'&&selected!==null)return renderRegion(selected);
  if(tab==='people'){tab='state';stateSeg='people';}
  if(tab==='market'){tab='finance';finSeg='market';}
  const f={state:renderStateTab,budget:renderBudget,finance:renderFinTab,dev:renderDev,army:renderArmy,log:renderPaper}[tab];if(f)f();
  document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x.dataset.t===(NAV_OF[tab]||tab)));
};
// ---------- Ayı bitir: önce onay ----------
{const go=$('#endBtn').onclick;
  $('#endBtn').onclick=()=>{
    if(busy||S.over)return;
    if(SET.askEnd===false){go();return;}
    $('#modalRoot').innerHTML=`<div class="modal"><div class="box"><h2>${t('endQTitle')}</h2><p>${t('endQ2',{d:dateStr(S.month)})}</p>
      <label class="chk"><input type="checkbox" id="eqSkip"> ${t('endNoAsk')}</label>
      <div class="btns"><button class="btn" id="eqNo">${t('cancel')}</button><button class="btn gold" id="eqYes">${t('endYes2')}</button></div></div></div>`;
    $('#eqNo').onclick=()=>$('#modalRoot').innerHTML='';
    $('#eqYes').onclick=()=>{if($('#eqSkip').checked){SET.askEnd=false;saveSet();}$('#modalRoot').innerHTML='';go();};
  };}
