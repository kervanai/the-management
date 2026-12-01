// alt sayfa: tutamaktan yukari cekince buyur, asagi cekince kuculur ya da kapanir
(function(){
  const sh=$('#sheet'),head=$('#sheetHead');
  let y0=0,h0=0,H=0,on=false,moved=false;
  const area=()=>sh.parentNode.getBoundingClientRect().height;
  head.addEventListener('pointerdown',e=>{
    if(e.target.closest('button'))return;
    on=true;moved=false;y0=e.clientY;H=area();h0=sh.getBoundingClientRect().height;
    sh.classList.add('drag');head.setPointerCapture(e.pointerId);
  });
  head.addEventListener('pointermove',e=>{
    if(!on)return;const dy=e.clientY-y0;if(Math.abs(dy)>4)moved=true;
    const h=Math.max(80,Math.min(H-6,h0-dy));sh.style.setProperty('--sheetH',h+'px');
  });
  const end=e=>{
    if(!on)return;on=false;sh.classList.remove('drag');
    const h=sh.getBoundingClientRect().height,r=h/H;
    sh.style.removeProperty('--sheetH');
    if(!moved){sh.classList.toggle('full');return;}
    if(r<0.3){sh.classList.remove('full');closeSheet();return;}
    sh.classList.toggle('full',r>0.72);
  };
  head.addEventListener('pointerup',end);head.addEventListener('pointercancel',end);
  // icerik en ustteyken asagi kaydirma hareketi de sayfayi kucultsun
  let ty=null;const body=$('#sheetBody');
  body.addEventListener('touchstart',e=>{ty=body.scrollTop<=0?e.touches[0].clientY:null;},{passive:true});
  body.addEventListener('touchmove',e=>{if(ty===null)return;const dy=e.touches[0].clientY-ty;
    if(dy>70&&sh.classList.contains('full')){sh.classList.remove('full');ty=null;}},{passive:true});
  body.addEventListener('scroll',()=>{if(body.scrollTop>40&&!sh.classList.contains('full')&&body.scrollHeight>body.clientHeight*1.6)sh.classList.add('full');},{passive:true});
})();
