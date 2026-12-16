(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const lang = (root.lang || 'en').slice(0, 2);
  const platform = root.dataset.platform || 'desktop';
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = (e, p) => { if (typeof window.pockluneTrackEvent === 'function') window.pockluneTrackEvent(e, p); };

  /* ---- store links: one clear store per phone ---- */
  $$('a.js-store').forEach((a) => {
    if (platform === 'android' && a.dataset.android) {
      a.href = a.dataset.android;
      a.dataset.analyticsEvent = 'play_store_click';
    } else if (a.dataset.ios) {
      a.dataset.analyticsEvent = 'app_store_click';
    }
    const lbl = a.dataset['label' + (platform === 'android' ? 'A' : platform === 'ios' ? 'I' : 'D')];
    if (lbl) a.querySelector('.t').textContent = lbl;
  });

  /* ---- mobile : le clic vers le store passe par /get, compté sans cookie ni identifiant, qui redirige ---- */
  if (platform === 'ios' || platform === 'android') {
    const hote = platform === 'ios' ? 'apps.apple.com/app' : 'play.google.com/store/apps/details';
    $$('a[href*="' + hote + '"]').forEach((a) => {
      if (a.getAttribute('href').includes('utm_medium%3Darticle')) return; /* lien d'article : sa campagne Play reste intacte */
      const ou = (a.dataset.analyticsPlacement || 'page').replace(/^site2_/, '').replace(/[^a-z0-9_-]/g, '').slice(0, 24) || 'page';
      a.href = '/get?c=site&a=' + ou;
    });
  }

  /* ---- theme ---- */
  $$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t;
    try { localStorage.setItem('pk-theme', t); } catch (e) { /* ignore */ }
    b.setAttribute('aria-pressed', String(t === 'dark'));
  }));

  /* ---- menu ---- */
  const nav = $('.nav'), mb = $('.menu-btn');
  if (mb && nav) mb.addEventListener('click', () => { const o = nav.classList.toggle('open'); mb.setAttribute('aria-expanded', String(o)); });

  /* ---- header state, progress, floating CTA ---- */
  const top = $('.top'), prog = $('.progress'), flo = $('.float');
  const heroCta = $('#get');
  let heroVisible = true;
  if (heroCta && 'IntersectionObserver' in window) new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; sync(); }).observe(heroCta);
  const parEls = $$('[data-par]');
  function sync() {
    const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (top) top.classList.toggle('scrolled', y > 8);
    if (prog) prog.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    if (flo) flo.classList.toggle('on', !heroVisible || !heroCta);
    if (!reduce) parEls.forEach((el) => { const r = el.getBoundingClientRect(); const c = r.top + r.height / 2 - innerHeight / 2; el.style.transform = 'translate3d(0,' + (-c * parseFloat(el.dataset.par)).toFixed(1) + 'px,0)'; });
  }
  let tick = false;
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; sync(); }); } }, { passive: true });
  addEventListener('resize', sync);
  sync();

  /* ---- popover with both stores + QR ---- */
  const pop = $('#getpop'), scrim = $('.scrim');
  const closePop = () => { if (!pop) return; pop.classList.remove('open'); scrim.classList.remove('open'); };
  $$('[data-get]').forEach((b) => b.addEventListener('click', (ev) => {
    if (!pop || platform !== 'desktop') return;
    ev.preventDefault();
    const o = pop.classList.toggle('open'); scrim.classList.toggle('open', o);
    if (o) $('a', pop).focus({ preventScroll: true });
  }));
  if (scrim) scrim.addEventListener('click', closePop);
  $$('.pop .x').forEach((b) => b.addEventListener('click', closePop));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') closePop(); });

  /* ---- reveal + countup ---- */
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  $$('.rv').forEach((el, i) => {
    if (el.dataset.d) el.style.transitionDelay = el.dataset.d + 'ms';
    if (io) io.observe(el); else el.classList.add('in');
  });

  /* ---- hero + autoplay phones (real screenshots, crossfade) ---- */
  $$('[data-cycle]').forEach((scr) => {
    const imgs = $$('img', scr); let i = 0;
    if (imgs.length < 2 || reduce) return;
    setInterval(() => { imgs[i].classList.remove('on'); i = (i + 1) % imgs.length; imgs[i].classList.add('on'); }, 3400);
  });
  const tilt = $('[data-tilt]');
  if (false && tilt && platform === 'desktop' && !reduce) {
    const host = tilt.parentElement;
    host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; tilt.style.transform = 'perspective(900px) rotateY(' + (x * 12).toFixed(1) + 'deg) rotateX(' + (-y * 8).toFixed(1) + 'deg)'; });
    host.addEventListener('pointerleave', () => { tilt.style.transform = ''; });
    tilt.style.transition = 'transform .25s';
  }

  /* ---- calculator ---- */
  const calc = $('#calc');
  if (calc) {
    const D = JSON.parse($('#calc-data').textContent);
    const f = calc.elements;
    const keys = ['money', 'bills', 'spent', 'margin'];
    const rg = {}, tx = {};
    keys.forEach((k) => { tx[k] = $('input[name=' + k + ']', calc); rg[k] = $('input[data-r=' + k + ']', calc); });
    let cur = D.cur, used = false, shown = 0, anim = 0;
    const loc = D.locale;
    const money = (v) => new Intl.NumberFormat(loc, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(Math.round(v));
    const parse = (s) => { const v = parseFloat(String(s || '0').replace(/[^\d.,-]/g, '').replace(/\s/g, '').replace(',', '.')); return Number.isFinite(v) ? v : 0; };
    const out = $('#left'), gv = $('#gv'), perday = $('#perday'), res = $('#res'), cta = $('#calc-cta'), formula = $('#formula');
    const C = 2 * Math.PI * 54;
    gv.style.strokeDasharray = C.toFixed(2);
    const fillRange = (r) => { const p = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty('--p', p + '%'); };
    const tween = (to) => {
      cancelAnimationFrame(anim);
      if (reduce) { shown = to; out.textContent = money(to); return; }
      const from = shown, t0 = performance.now(), dur = 650;
      const step = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); shown = from + (to - from) * e; out.textContent = money(shown); if (k < 1) anim = requestAnimationFrame(step); };
      anim = requestAnimationFrame(step);
    };
    const run = () => {
      const m = parse(tx.money.value), b = parse(tx.bills.value), s = parse(tx.spent.value), g = parse(tx.margin.value);
      const left = m - b - s - g;
      const now = new Date(), last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const days = Math.max(1, last - now.getDate() + 1);
      tween(left);
      res.classList.toggle('neg', left < 0);
      const ratio = m > 0 ? Math.max(0, Math.min(1, left / m)) : 0;
      gv.style.strokeDashoffset = (C * (1 - ratio)).toFixed(2);
      const tot = Math.max(m, b + s + g, 1);
      const seg = [Math.max(b, 0), Math.max(s, 0), Math.max(g, 0), Math.max(left, 0)];
      $$('.bar i', res).forEach((el, i) => { el.style.flexGrow = (seg[i] / tot * 1000).toFixed(0); el.style.flexBasis = '0'; });
      perday.innerHTML = '';
      if (left >= 0) {
        const parts = D.perday.split('{x}'); const bEl = document.createElement('b'); bEl.textContent = money(left / days);
        perday.append(parts[0], bEl, (parts[1] || '').replace('{n}', days));
      } else perday.textContent = D.over;
      formula.textContent = money(m) + ' − ' + money(b) + ' − ' + money(s) + ' − ' + money(g) + ' = ' + money(left);
      if (cta) cta.querySelector('.t').textContent = left >= 0 ? D.cta.replace('{x}', money(left)) : D.ctaNeg;
      keys.forEach((k) => { rg[k].value = Math.min(rg[k].max, Math.max(rg[k].min, parse(tx[k].value))); fillRange(rg[k]); });
    };
    const touch = () => { if (!used) { used = true; track('calculator_used', 'site_calculator'); } };
    keys.forEach((k) => {
      tx[k].addEventListener('input', () => { run(); touch(); });
      rg[k].addEventListener('input', () => { tx[k].value = rg[k].value; run(); touch(); });
    });
    $$('.pill[data-preset]', calc.closest('section')).forEach((p) => p.addEventListener('click', () => {
      const v = p.dataset.preset.split(',').map(Number);
      keys.forEach((k, i) => { tx[k].value = v[i]; });
      $$('.pill[data-preset]', calc.closest('section')).forEach((q) => q.setAttribute('aria-pressed', String(q === p)));
      run(); touch();
    }));
    $$('.pill[data-cur]', calc.closest('section')).forEach((p) => p.addEventListener('click', () => {
      cur = p.dataset.cur; $$('.pill[data-cur]', calc.closest('section')).forEach((q) => q.setAttribute('aria-pressed', String(q === p)));
      $$('.cursym').forEach((s) => { s.textContent = new Intl.NumberFormat(loc, { style: 'currency', currency: cur }).formatToParts(0).find((x) => x.type === 'currency').value; });
      run(); shown = parse(out.textContent); touch();
    }));
    calc.addEventListener('submit', (e) => e.preventDefault());
    // animate in the first time it is on screen
    let started = false;
    const start = () => { if (started) return; started = true; run(); };
    shown = 0; out.textContent = money(0);
    if ('IntersectionObserver' in window) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { start(); o.disconnect(); } }, { threshold: .35 }).observe(res); else start();
    $$('.cursym').forEach((s) => { s.textContent = new Intl.NumberFormat(loc, { style: 'currency', currency: cur }).formatToParts(0).find((x) => x.type === 'currency').value; });
    keys.forEach((k) => { rg[k].value = parse(tx[k].value); fillRange(rg[k]); });
  }

  /* ---- interactive demo on real screenshots ---- */
  const demoEl = $('#demo');
  if (demoEl) {
    const D = JSON.parse($('#demo-data').textContent);
    const scr = $('.screen', demoEl), imgs = {}, hots = [];
    $$('img', scr).forEach((i) => { imgs[i.dataset.id] = i; });
    const cap = $('.dcap', demoEl), chips = $('.dsteps', demoEl);
    const tap = document.createElement('i'); tap.className = 'tap'; scr.append(tap);
    let cur = null, touched = false, tourT = 0;
    D.screens.forEach((s) => (s.hot || []).forEach((h) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'hot' + (h.quiet ? ' quiet' : ''); b.setAttribute('aria-label', h.label);
      b.dataset.s = s.id; b.dataset.to = h.to;
      ['x:left', 'y:top', 'w:width', 'h:height'].forEach((p) => { const [k, c] = p.split(':'); b.style[c] = h[k] + '%'; });
      b.hidden = true; scr.append(b); hots.push(b);
      b.addEventListener('click', () => { touched = true; clearTimeout(tourT); go(h.to); });
    }));
    D.chips.forEach((c) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.textContent = c.label; b.dataset.s = c.to;
      b.addEventListener('click', () => { touched = true; clearTimeout(tourT); go(c.to); }); chips.append(b);
    });
    function go(id) {
      if (!imgs[id] || id === cur) return; cur = id;
      Object.entries(imgs).forEach(([k, el]) => el.classList.toggle('on', k === id));
      hots.forEach((h) => { h.hidden = h.dataset.s !== id; });
      $$('.pill', chips).forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.s === id)));
      const s = D.screens.find((x) => x.id === id);
      cap.textContent = ''; const b = document.createElement('b'); b.textContent = s.title + ' '; cap.append(b, s.text);
    }
    go(D.screens[0].id);
    const tour = D.tour; let ti = -1;
    const next = () => {
      if (touched || reduce) return;
      ti = (ti + 1) % tour.length;
      const from = D.screens.find((x) => x.id === cur), h = (from.hot || []).find((x) => x.to === tour[ti]);
      if (h) { tap.style.left = (h.x + h.w / 2) + '%'; tap.style.top = (h.y + h.h / 2) + '%'; tap.classList.remove('go'); void tap.offsetWidth; tap.classList.add('go'); }
      setTimeout(() => { if (!touched) { go(tour[ti]); tourT = setTimeout(next, 3200); } }, h ? 650 : 0);
    };
    if ('IntersectionObserver' in window) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { tourT = setTimeout(next, 2600); o.disconnect(); } }, { threshold: .5 }).observe(demoEl);
  }

  /* ---- pinned story ---- */
  const story = $('#story');
  if (story && 'IntersectionObserver' in window) {
    const imgs = $$('.story-phone img', story), steps = $$('.sstep', story);
    const so = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      steps.forEach((s) => s.classList.toggle('act', s === e.target));
      const n = +e.target.dataset.i; imgs.forEach((im, i) => im.classList.toggle('on', i === n));
    }), { rootMargin: '-40% 0px -40% 0px' });
    steps.forEach((s) => so.observe(s));
    steps[0].classList.add('act');
  }

  /* ---- pricing toggle ---- */
  const tg = $('.toggle');
  if (tg) {
    const bs = $$('button', tg), knob = $('.knob', tg);
    const set = (mode) => {
      bs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      const on = bs.find((b) => b.dataset.mode === mode);
      knob.style.width = on.offsetWidth + 'px'; knob.style.transform = 'translateX(' + (on.offsetLeft - 5) + 'px)';
      $$('[data-m]').forEach((el) => { el.hidden = el.dataset.m !== mode; });
      root.dataset.billing = mode;
    };
    bs.forEach((b) => b.addEventListener('click', () => set(b.dataset.mode)));
    set('year'); addEventListener('resize', () => set(root.dataset.billing || 'year'));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => set(root.dataset.billing || 'year'));
  }

  /* ---- FAQ search ---- */
  const fq = $('#faq-search');
  if (fq) {
    const all = $$('details.q'), none = $('.none');
    const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    fq.addEventListener('input', () => {
      const q = norm(fq.value.trim()); let n = 0;
      all.forEach((d) => { const ok = !q || norm(d.textContent).includes(q); d.classList.toggle('hide', !ok); if (ok) n++; if (q && ok) d.open = true; });
      $$('.faqgroup').forEach((g) => { g.hidden = !$$('details.q:not(.hide)', g).length; });
      none.style.display = n ? 'none' : 'block';
    });
    $$('[data-faq-all]').forEach((b) => b.addEventListener('click', () => { const o = b.dataset.faqAll === 'open'; all.forEach((d) => { d.open = o; }); }));
    if (location.hash) { const t = $(location.hash); if (t && t.tagName === 'DETAILS') { t.open = true; } }
  }

  /* ---- comparison quiz ---- */
  const qz = $('#quiz');
  if (qz) {
    const D = JSON.parse($('#quiz-data').textContent), out = $('.out', qz), opts = $('.opts', qz);
    D.options.forEach((o) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'pill'; b.textContent = o.label;
      b.addEventListener('click', () => {
        $$('.pill', opts).forEach((p) => p.setAttribute('aria-pressed', String(p === b)));
        out.textContent = ''; const s = document.createElement('b'); s.textContent = o.pick + ' '; out.append(s, o.why);
      }); opts.append(b);
    });
  }

  /* ---- smooth anchor offset ---- */
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', () => { if (nav) nav.classList.remove('open'); }));
})();

/* boucle vidéo : chargée et lancée seulement quand elle est visible ; pas de lecture auto si l'utilisateur réduit les animations */
(function () {
  var v = document.getElementById('loopvid'); if (!v) return;
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) { v.controls = true; }
  function load() { if (!v.src) { v.src = v.dataset.src; } }
  if (!('IntersectionObserver' in window)) { if (!still) { load(); v.play().catch(function () {}); } return; }
  new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { load(); if (!still) v.play().catch(function () {}); } else if (v.src) { v.pause(); }
    });
  }, { threshold: 0.25 }).observe(v);
})();

/* 3D hero: pointer + scroll depth, desktop only, not under reduced motion */
(function(){
  var sc = document.querySelector('[data-scene]');
  if (!sc || matchMedia('(max-width:899px)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var tilt = sc.querySelector('[data-tilt]'); if (tilt) tilt.style.transition = '';
  var raf = 0, rx = 0, ry = 0, s = 0, vis = true;
  new IntersectionObserver(function(e){ vis = e[0].isIntersecting; }).observe(sc);
  function apply(){ raf = 0; sc.style.setProperty('--rx', rx.toFixed(2) + 'deg'); sc.style.setProperty('--ry', ry.toFixed(2) + 'deg'); sc.style.setProperty('--sc', s.toFixed(3)); }
  function q(){ if (!raf && vis) raf = requestAnimationFrame(apply); }
  sc.addEventListener('pointermove', function(e){ var r = sc.getBoundingClientRect(); ry = ((e.clientX - r.left) / r.width - .5) * 22; rx = -((e.clientY - r.top) / r.height - .5) * 12; q(); }, {passive:true});
  sc.addEventListener('pointerleave', function(){ rx = 0; ry = 0; q(); });
  addEventListener('scroll', function(){ var r = sc.getBoundingClientRect(); s = Math.max(-1, Math.min(1, -r.top / 400)); q(); }, {passive:true});
})();

/* ---- vrai hero 3D (three.js) : chargé après le rendu, seulement si WebGL et sans reduced-motion ---- */
(function(){
  var sc = document.querySelector('[data-scene]'); if (!sc) return;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  try { var c = document.createElement('canvas'); if (!(c.getContext('webgl2') || c.getContext('webgl'))) return; } catch (e) { return; }
  var me = document.querySelector('script[src$="site.js"]'); if (!me) return;
  var url = me.src.replace(/site\.js(\?.*)?$/, 'hero3d.js');
  function go(){ import(url).then(function(m){ m.start(sc); }).catch(function(){}); }
  function later(){ setTimeout(function(){ ('requestIdleCallback' in window) ? requestIdleCallback(go, {timeout: 3000}) : go(); }, 1800); }
  if (document.readyState === 'complete') later(); else addEventListener('load', later, {once: true});
})();

/* ---- musique discrète : coupée par défaut, jamais lancée sans clic ---- */
(function(){
  document.querySelectorAll('[data-sound]').forEach(function(b){
    var a = null, fade = 0;
    b.addEventListener('click', function(){
      if (!a) { a = new Audio(); var ogg = a.canPlayType('audio/ogg; codecs=opus'); a.src = ogg ? b.dataset.srcOgg : b.dataset.src; a.loop = true; a.preload = 'auto'; a.volume = 0; }
      var on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.title = on ? b.dataset.tOn : b.dataset.tOff;
      clearInterval(fade);
      if (on) { a.play().catch(function(){ b.setAttribute('aria-pressed','false'); }); fade = setInterval(function(){ a.volume = Math.min(0.32, a.volume + 0.02); if (a.volume >= 0.32) clearInterval(fade); }, 60); }
      else { fade = setInterval(function(){ a.volume = Math.max(0, a.volume - 0.04); if (a.volume <= 0) { clearInterval(fade); a.pause(); } }, 40); }
    });
  });
})();

/* ---- chiffres qui s'animent + micro-interactions ---- */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var nums = document.querySelectorAll('.num[data-to]');
  if (nums.length && 'IntersectionObserver' in window && !reduce) {
    var o = new IntersectionObserver(function(es){ es.forEach(function(e){
      if (!e.isIntersecting) return; o.unobserve(e.target);
      var el = e.target, to = +el.dataset.to, suf = el.dataset.suf || '', from = to === 0 ? 99 : 0, t0 = performance.now(), d = 1300;
      (function step(n){ var k = Math.min(1, (n - t0) / d), v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); el.textContent = v + suf; if (k < 1) requestAnimationFrame(step); })(t0);
    }); }, {threshold: .6});
    nums.forEach(function(n){ o.observe(n); });
  }
  if (reduce || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  // boutons magnétiques
  document.querySelectorAll('.btn.pri, .store').forEach(function(b){
    b.addEventListener('pointermove', function(e){ var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width/2) * .12).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height/2) * .18).toFixed(1) + 'px)'; });
    b.addEventListener('pointerleave', function(){ b.style.transform = ''; });
  });
  // cartes inclinables
  document.querySelectorAll('.card, .fact').forEach(function(c){
    c.classList.add('tilt');
    c.addEventListener('pointermove', function(e){ var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = 'perspective(800px) rotateY(' + (x * 8).toFixed(1) + 'deg) rotateX(' + (-y * 8).toFixed(1) + 'deg) translateY(-3px)'; });
    c.addEventListener('pointerleave', function(){ c.style.transform = ''; });
  });
  // parallaxe des halos du hero au défilement
  var blobs = document.querySelectorAll('.hero .blob'); var raf = 0;
  if (blobs.length) addEventListener('scroll', function(){ if (raf) return; raf = requestAnimationFrame(function(){ raf = 0; var y = scrollY; if (y > 900) return; blobs.forEach(function(b, i){ b.style.translate = '0 ' + (y * (i ? .25 : .15)).toFixed(0) + 'px'; }); }); }, {passive: true});
})();
