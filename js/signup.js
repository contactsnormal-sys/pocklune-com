/* Inscription au cours gratuit : envoie le formulaire au formulaire Brevo hébergé (double confirmation, aucune clé dans le site). */
(function () {
  var fr = document.documentElement.lang === 'fr';
  var M = fr ? {
    sending: 'Envoi…',
    ok: 'Merci ! Un e-mail de confirmation vient de partir. Cliquez sur le lien qu’il contient pour valider votre adresse (regardez aussi dans les courriers indésirables).',
    bad: 'Cette adresse ne semble pas valide. Vérifiez-la puis réessayez.',
    consent: 'Cochez la case de consentement pour continuer.',
    fail: 'L’envoi n’a pas abouti. Réessayez dans un instant ou écrivez-nous.'
  } : {
    sending: 'Sending…',
    ok: 'Thank you! A confirmation e-mail is on its way. Click the link inside to confirm your address (check your spam folder too).',
    bad: 'That address does not look valid. Please check it and try again.',
    consent: 'Please tick the consent box to continue.',
    fail: 'We could not send that. Please try again in a moment or write to us.'
  };
  document.querySelectorAll('form[data-signup]').forEach(function (form) {
    var msg = form.parentNode.querySelector('.signup-msg');
    var btn = form.querySelector('button[type=submit]');
    function say(t, c) { msg.textContent = t; msg.className = 'signup-msg ' + (c || ''); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.querySelector('input[name=EMAIL]');
      var box = form.querySelector('input[name=OPT_IN]');
      if (!email.checkValidity() || !email.value) { say(M.bad, 'err'); email.focus(); return; }
      if (!box.checked) { say(M.consent, 'err'); box.focus(); return; }
      btn.disabled = true; say(M.sending, '');
      var data = new URLSearchParams(new FormData(form));
      fetch(form.action, { method: 'POST', body: data, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) {
          if (j && j.success) {
            say(M.ok, 'ok'); form.reset();
            if (window.pockluneTrackEvent) window.pockluneTrackEvent('email_signup', form.getAttribute('data-place') || 'unknown');
          } else { say(M.fail, 'err'); }
        })
        .catch(function () { say(M.fail, 'err'); })
        .then(function () { btn.disabled = false; });
    });
  });
})();
