iconInit();
applyTheme();
buildStatic(MAP);
PROD0=REG.map(r=>({...r.prod}));
savesInit().then(()=>{if(!inGame&&screen==='menu')renderScreen();}).finally(()=>{Money.init().catch(()=>{});Track.start();});
applyDir();
installBooks();
relabel();
showSplash();
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)&&!/localhost|127\.0\.0\.1/.test(location.hostname)){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').then(r=>r.update()).catch(()=>{});
  let rl=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had||rl)return;rl=true;try{save();}catch(e){}location.reload();});}
document.addEventListener('touchstart',()=>{},{passive:true});
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||b.disabled)return;b.classList.remove('tap');void b.offsetWidth;b.classList.add('tap');setTimeout(()=>b.classList.remove('tap'),300);},true);
