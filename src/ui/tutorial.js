const noEmo=x=>String(x).replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu,'').replace(/\s+/g,' ').trim();
function cardBy(key){const s=noEmo(t(key)).split('{')[0].trim();return [...document.querySelectorAll('#sheetBody .card')].find(c=>{const h=c.querySelector('h3');return h&&noEmo(h.textContent).includes(s);});}
const TUT=[
 {k:'intro'},
 {k:'money',el:()=>$('#sMoney').closest('.st')},{k:'sup',el:()=>$('#sSup').closest('.st')},{k:'army',el:()=>$('#sArmy').closest('.st')},{k:'pop',el:()=>$('#sPop').closest('.st')},{k:'energy',el:()=>$('#hEnergy')},
 {k:'bell',el:()=>$('#bell')},{k:'gear',el:()=>$('#gear')},{k:'name',el:()=>$('#nameBtn')},{k:'turn',el:()=>$('#turnbar')},
 {k:'map'},{k:'r_pop',reg:'pop',el:()=>$('#rgSeg')},{k:'r_mil',reg:'mil',el:()=>cardBy('rgArmy')},
 {k:'s_dash',tab:'state',seg:'gov',el:()=>cardBy('dashTitle')},{k:'s_pop',tab:'state',seg:'gov',el:()=>cardBy('popCard')},{k:'s_dip',tab:'state',seg:'gov',el:()=>cardBy('diplo')},{k:'s_adm',tab:'state',seg:'gov',el:()=>cardBy('admin')},{k:'s_traits',tab:'state',seg:'gov',el:()=>cardBy('countryTraits')},
 {k:'b_bal',tab:'budget',el:()=>cardBy('monthly')},
 {k:'inv',tab:'budget',el:()=>cardBy('invTitle')},
 ...['tax','wel','edu','pen','pay','adm'].map(p=>({k:'b_'+p,tab:'budget',el:()=>{const i=document.querySelector(`#sheetBody input[data-k=${p}]`);return i&&i.closest('.sl');}})),
 {k:'finance',tab:'finance',seg:'fin',el:()=>cardBy('fin_income')},
 {k:'fin_debt',tab:'finance',seg:'fin',el:()=>cardBy('debtTitle')},
 {k:'b_cbr',tab:'finance',seg:'fin',el:()=>cardBy('cbrTitle')},
 {k:'dev_logi',tab:'dev',seg:'logi',el:()=>cardBy('lgTitle')},{k:'dev_food',tab:'dev',seg:'res',el:()=>cardBy('foodTitle')},{k:'dev_en',tab:'dev',seg:'res',el:()=>cardBy('enTitle')},{k:'dev_pj',tab:'dev',seg:'proj',el:()=>cardBy('sugTitle')},
 {k:'p_ap',tab:'state',seg:'people',el:()=>cardBy('approval')},{k:'p_camp',tab:'state',seg:'people',el:()=>cardBy('campaigns')},
  {k:'a_sol',tab:'army',seg:'ordu',el:()=>{const s=document.querySelector('#sheetBody .soldier');return s&&s.closest('.card');}},
 {k:'a_mod',tab:'army',seg:'ordu',el:()=>cardBy('modern')},{k:'a_ind',tab:'army',seg:'ordu',el:()=>cardBy('industry')},{k:'a_ammo',tab:'army',seg:'ordu',el:()=>cardBy('ammoTitle')},{k:'a_bases',tab:'army',seg:'us',el:()=>cardBy('bsPower')},
 {k:'a_thr',tab:'army',seg:'sefer',el:()=>cardBy('threats')},{k:'a_ord',tab:'army',seg:'sefer',el:()=>cardBy('orders')},{k:'a_tgt',tab:'army',seg:'sefer',el:()=>cardBy('targets')},{k:'a_goal',tab:'army',seg:'sefer'},{k:'a_after',tab:'army',seg:'sefer'},{k:'a_sea',tab:'army',seg:'sefer',el:()=>cardBy('seaTargets')},
 {k:'m_tabs',tab:'finance',seg:'market',el:()=>$('#rTabs')},{k:'m_res',tab:'finance',seg:'market',el:()=>$('#rTabs')&&$('#rTabs').nextElementSibling},
 {k:'m_hold',tab:'finance',seg:'market',el:()=>cardBy('holdings')},{k:'m_cur',tab:'finance',seg:'market',el:()=>cardBy('currency')},
 {k:'end'},
];
let tutI=-1;
// atlanan adimlar sayilmaz
function tutPos(){const v=TUT.filter(x=>!tutSkipStep(x));return (v.indexOf(TUT[tutI])+1)+' / '+v.length;}
function openTab(tb){selected=null;tab=tb;document.querySelectorAll('nav button').forEach(x=>x.classList.toggle('on',x.dataset.t===tb));renderTab();paintMap();}
function startTutorial(){if(!inGame)return;$('#modalRoot').innerHTML='';tutI=0;tutShow();}
function endTutorial(){tutI=-1;regSeg='pop';const r=$('#tutRoot');if(r)r.innerHTML='';}
function tutShow(){
  if(tutI<0)return;while(tutI<TUT.length&&tutSkipStep(TUT[tutI]))tutI++;if(tutI>=TUT.length){endTutorial();closeSheet();return;}const st=TUT[tutI];
  if(st.reg){regSeg=st.reg;selectRegion(nat(S.player).cap);}else if(st.tab){regSeg='pop';let ch=tab!==st.tab;if(st.seg){if(st.tab==='dev'&&devSeg!==st.seg){devSeg=st.seg;ch=true;}if(st.tab==='army'&&armySeg!==st.seg){armySeg=st.seg;ch=true;}if(st.tab==='state'&&stateSeg!==st.seg){stateSeg=st.seg;ch=true;}if(st.tab==='finance'&&finSeg!==st.seg){finSeg=st.seg;ch=true;}}if(ch)openTab(st.tab);}else if($('#sheet').classList.contains('open'))closeSheet();
  setTimeout(()=>{
    if(tutI<0)return;const el=st.el?st.el():null;
    if(st.el&&!el){tutI++;tutShow();return;}
    if(el&&(st.tab||st.reg))el.scrollIntoView({block:'center'});
    setTimeout(()=>tutDraw(el),st.tab||st.reg?140:0);
  },st.tab||st.reg?300:40);
}
function tutDraw(el){
  if(tutI<0)return;
  const [title,body]=t('tut_'+TUT[tutI].k);const W=innerWidth,H=innerHeight;let r=null;
  if(el){const b=el.getBoundingClientRect();const pad=6;r={x:Math.max(2,b.left-pad),y:Math.max(2,b.top-pad),r:Math.min(W-2,b.right+pad),b:Math.min(H-2,b.bottom+pad)};}
  const zones=r?[[0,0,W,r.y],[0,r.b,W,H-r.b],[0,r.y,r.x,r.b-r.y],[r.r,r.y,W-r.r,r.b-r.y]]:[[0,0,W,H]];
  const skipLow=r&&r.y<80&&r.r>W-190;
  $('#tutRoot').innerHTML=zones.map(z=>`<div class="tz" style="left:${z[0]}px;top:${z[1]}px;width:${Math.max(0,z[2])}px;height:${Math.max(0,z[3])}px"></div>`).join('')+
    (r?`<div class="tframe" style="left:${r.x}px;top:${r.y}px;width:${r.r-r.x}px;height:${r.b-r.y}px"></div>`:'')+
    `<button class="tskip" id="tSkip" style="${skipLow?`top:${r.b+8}px`:''}">${t('tutSkip')}</button>
     <div class="tcard" id="tCard"><div class="tstep">${tutPos()}</div><h3>${title}</h3><div class="tbody">${body}</div>
     <button class="btn gold" id="tOk" style="width:100%;margin-top:12px">${t('ok')}</button></div>`;
  const c=$('#tCard'),ch=c.offsetHeight;let top;
  if(!r)top=(H-ch)/2;else if(r.b+12+ch<H-8)top=r.b+12+(skipLow?44:0);else if(r.y-12-ch>8)top=r.y-12-ch;else top=Math.max(8,H-ch-8);
  c.style.top=Math.min(top,H-ch-8)+'px';
  $('#tOk').onclick=()=>{tutI++;if(tutI>=TUT.length){endTutorial();closeSheet();return;}tutShow();};
  $('#tSkip').onclick=()=>{endTutorial();closeSheet();};
}
addEventListener('resize',()=>{if(tutI>=0)tutShow();});
