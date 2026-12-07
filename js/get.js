(() => {
  'use strict';
  // /get?c=canal&a=angle&p=createur. Sur téléphone, le Worker Cloudflare compte le clic et redirige vers le store
  // avant même cette page. Ici (ordinateur ou secours) : on met canal, angle et créateur dans les liens des stores.
  const ua = navigator.userAgent || '';
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const as = document.getElementById('as');
  const gp = document.getElementById('gp');
  const ALIAS = { threads: 'th', tiktok: 'tt', instagram: 'ig', youtube: 'yt', pinterest: 'pin', facebook: 'fb', twitter: 'x' };
  const MOT = /^[a-z0-9][a-z0-9_-]{0,23}$/;
  const q = new URLSearchParams(location.search);
  const lire = (k) => { const v = (q.get(k) || '').toLowerCase().trim(); return MOT.test(v) ? v : ''; };
  let c = lire('c'); c = ALIAS[c] || c || 'direct';
  const a = lire('a'), p = lire('p');
  if (as) { const u = new URL(as.href); u.searchParams.set('ct', ['pocklune_site', c, a, p].filter(Boolean).join('_').slice(0, 40)); as.href = u.toString(); }
  if (gp) {
    const u = new URL(gp.href);
    let ref = 'utm_source=site&utm_medium=' + c + '&utm_campaign=pocklune_2026q4';
    if (a) ref += '&utm_content=' + a;
    if (p) ref += '&utm_term=' + p;
    u.searchParams.set('referrer', ref); gp.href = u.toString();
  }
  const target = ios ? as : android ? gp : null;
  if (target) setTimeout(() => window.location.replace(target.href), 350);
})();
