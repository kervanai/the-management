function openFeedback(){
  let kind='bug';
  $('#modalRoot').innerHTML=`<div class="modal"><div class="box fbox"><h2>${t('fbT')}</h2><p class="note">${t('fbD')}</p>
   <div class="seg" id="fbKind"><button data-k="bug" class="on">${t('fbBug')}</button><button data-k="idea">${t('fbIdea')}</button></div>
   <textarea id="fbMsg" maxlength="2000" rows="6" placeholder="${t('fbMsgBug')}"></textarea>
   <input id="fbMail" type="email" maxlength="120" autocomplete="email" placeholder="${t('fbMail')}">
   <label class="chk"><input type="checkbox" id="fbState" checked> ${t(inGame?'fbState':'fbDev')}</label>
   <div class="btns"><button class="btn" id="fbNo">${t('cancel')}</button><button class="btn gold" id="fbGo">${t('fbSend')}</button></div></div></div>`;
  document.querySelectorAll('#fbKind button').forEach(b=>b.onclick=()=>{kind=b.dataset.k;
    document.querySelectorAll('#fbKind button').forEach(x=>x.classList.toggle('on',x===b));
    $('#fbMsg').placeholder=t(kind==='bug'?'fbMsgBug':'fbMsgIdea');});
  $('#fbNo').onclick=()=>$('#modalRoot').innerHTML='';
  $('#fbGo').onclick=()=>{
    const msg=$('#fbMsg').value.trim(),mail=$('#fbMail').value.trim();
    if(msg.length<5){toast(t('fbShort'),'warn');$('#fbMsg').focus();return;}
    if(mail&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){toast(t('fbBadMail'),'warn');$('#fbMail').focus();return;}
    let st=null;
    if($('#fbState').checked){
      st={dev:navigator.userAgent.slice(0,180),scr:`${window.screen.width}x${window.screen.height}@${devicePixelRatio||1}`};
      if(inGame&&S)Object.assign(st,gameInfo(),{month:S.month,regions:owned(S.player).length,tut:!!S.tut,over:!!S.over});
    }
    const ok=Track.feedback(kind,msg.slice(0,2000),mail.slice(0,120),st);
    $('#modalRoot').innerHTML='';
    if(ok)toast('✓ '+t(navigator.onLine===false?'fbQueued':'fbOk'),'good');
    else toast(t('fbOff'),'warn');
  };
  setTimeout(()=>$('#fbMsg')&&$('#fbMsg').focus(),50);
}
