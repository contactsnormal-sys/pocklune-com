(function(){var f=document.getElementById('partner-form');if(!f)return;var msg=f.parentNode.querySelector('.signup-msg');
f.addEventListener('submit',function(e){e.preventDefault();if(!f.checkValidity()){f.reportValidity();return;}
var fr=document.documentElement.lang==='fr';var v=function(n){var el=f.elements[n];return el?String(el.value||'').trim():'';};
var lines=fr?['Nom ou pseudo : '+v('name'),'E-mail : '+v('email'),'Chaîne ou compte : '+v('link'),'Audience : '+v('size'),'','Présentation :',v('why'),'','Mention Publicité / Collaboration commerciale : acceptée']
:['Name or handle: '+v('name'),'E-mail: '+v('email'),'Channel or account: '+v('link'),'Audience: '+v('size'),'','About:',v('why'),'','Ad / paid partnership label: accepted'];
var url='mailto:'+f.dataset.mail+'?subject='+encodeURIComponent(f.dataset.subject)+'&body='+encodeURIComponent(lines.join('\n'));
window.location.href=url;if(msg)msg.textContent=fr?'Votre messagerie s’ouvre avec la candidature prête. Il ne reste qu’à l’envoyer.':'Your e-mail app opens with the application ready. Just press send.';});})();
