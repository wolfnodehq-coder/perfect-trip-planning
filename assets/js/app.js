/* ============================================================
   PTP — app.js
   Core UI: loader, theme, nav, reveals, counters, cursor,
   canvas, tilt, spotlight, toast, forms.
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var debounce = function (fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  };

  /* ---------- loader ---------- */
  var loader = $('#loader');
  var start = performance.now();
  function dismissLoader() {
    if (!loader || loader.classList.contains('is-done')) return;
    loader.classList.add('is-done');
    setTimeout(function () { if (loader && loader.parentNode) loader.parentNode.removeChild(loader); }, 800);
  }
  window.addEventListener('load', function () {
    var min = reduce ? 0 : 700;
    setTimeout(dismissLoader, Math.max(0, min - (performance.now() - start)));
  });
  setTimeout(dismissLoader, 4200);

  /* ---------- toast ---------- */
  var toastEl = $('#toast');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3400);
  }

  /* ---------- theme ---------- */
  var themeBtn = $('#themeToggle');
  var metaTheme = $('meta[name="theme-color"]');
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    if (metaTheme) metaTheme.setAttribute('content', t === 'light' ? '#F7F5F0' : '#05060F');
    try { localStorage.setItem('ptp-theme', t); } catch (e) {}
    if (themeBtn) themeBtn.setAttribute('aria-label', t === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
  }
  setTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    });
  }

  /* ---------- scroll chrome ---------- */
  var nav = $('#nav');
  var bar = $('#scrollBar');
  var toTop = $('#toTop');
  var mobileCta = $('#mobileCta');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (nav) nav.classList.toggle('is-scrolled', y > 12);
    if (bar) bar.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + '%';
    if (toTop) toTop.classList.toggle('is-on', y > 720);
    if (mobileCta) mobileCta.classList.toggle('is-on', y > 640);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* keep the sticky mobile CTA out of interactive sections */
  if (mobileCta && 'IntersectionObserver' in window) {
    var ctaBlockers = ['#demo', '#waitlist'].map(function (s) { return $(s); }).filter(Boolean);
    var blocking = [];
    var ctaObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var i = blocking.indexOf(en.target);
        if (en.isIntersecting && i === -1) blocking.push(en.target);
        if (!en.isIntersecting && i !== -1) blocking.splice(i, 1);
      });
      mobileCta.classList.toggle('is-off', blocking.length > 0);
    }, { threshold: 0.02 });
    ctaBlockers.forEach(function (el) { ctaObs.observe(el); });
  }

  /* ---------- nav spy ---------- */
  var navLinks = $$('.nav__links a');
  var spySections = $$('main section[id]');
  if ('IntersectionObserver' in window && spySections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = '#' + en.target.id;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === id); });
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    spySections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- mobile menu ---------- */
  var menu = $('#mobileMenu');
  var burger = $('#burger');
  var menuClose = $('#menuClose');
  var lastFocus = null;
  function openMenu() {
    if (!menu) return;
    lastFocus = document.activeElement;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    if (burger) burger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    if (menuClose) menuClose.focus();
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (burger) burger.addEventListener('click', openMenu);
  if (menuClose) menuClose.addEventListener('click', closeMenu);
  if (menu) {
    $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu();
    });
    menu.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = $$('a,button', menu).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  window.addEventListener('resize', debounce(function () {
    if (window.innerWidth > 980 && menu && menu.classList.contains('is-open')) closeMenu();
  }, 150));

  /* ---------- reveal ---------- */
  var reveals = $$('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { ro.observe(el); });
  }

  /* ---------- counters ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var dec = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var comma = el.getAttribute('data-format') === 'comma';
    var fmt = function (v) {
      return comma ? Math.round(v).toLocaleString('en-US') : v.toFixed(dec);
    };
    if (reduce) { el.textContent = fmt(target); return; }
    var dur = 1600, t0 = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  var counters = $$('[data-count]');
  if (counters.length) {
    if (!('IntersectionObserver' in window)) { counters.forEach(countUp); }
    else {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); }
        });
      }, { threshold: 0.6 });
      counters.forEach(function (el) { co.observe(el); });
    }
  }

  /* ---------- spotlight ---------- */
  if (fine) {
    $$('.spot').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
        var y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        btn.style.transform = 'translate(' + (x * 5).toFixed(2) + 'px,' + (y * 4).toFixed(2) + 'px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });
  }

  /* ---------- hero tilt ---------- */
  var mock = $('#mock');
  if (mock && fine && !reduce) {
    var card = $('.mock__card', mock);
    mock.addEventListener('mousemove', function (e) {
      var r = mock.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      if (card) {
        card.style.setProperty('--ry', (px * 9).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-py * 7).toFixed(2) + 'deg');
      }
    });
    mock.addEventListener('mouseleave', function () {
      if (!card) return;
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  }

  /* ---------- parallax ---------- */
  var par = $$('[data-parallax]');
  if (par.length && !reduce) {
    window.addEventListener('scroll', function () {
      var y = window.scrollY;
      if (y > 1600) return;
      par.forEach(function (el) {
        el.style.translate = '0 ' + (y * parseFloat(el.getAttribute('data-parallax'))).toFixed(1) + 'px';
      });
    }, { passive: true });
  }

  /* ---------- scroll motion (hero exit, heading dissolve, photo drift) ---------- */
  var heroSection = $('.hero');
  var driftEls = $$('.sec-head, .band__inner');
  var imgPars = $$('[data-img-parallax]');
  if (!reduce && (heroSection || driftEls.length || imgPars.length)) {
    var motionQueued = false;
    var clamp01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };

    var applyMotion = function () {
      motionQueued = false;
      var vh = window.innerHeight;
      var y = window.scrollY || window.pageYOffset || 0;

      document.documentElement.style.setProperty('--scroll-veil', clamp01(y / 320).toFixed(3));

      if (heroSection) {
        heroSection.style.setProperty('--hero-exit', clamp01(y / (vh * 0.9)).toFixed(3));
      }

      /* section headings break up and dissolve as they leave the top */
      for (var i = 0; i < driftEls.length; i++) {
        var el = driftEls[i];
        var r = el.getBoundingClientRect();
        if (r.top > vh * 0.52) {
          el.style.removeProperty('opacity');
          el.style.removeProperty('transform');
          continue;
        }
        var f = clamp01(r.bottom / (vh * 0.28));
        el.style.opacity = (0.12 + 0.88 * f).toFixed(3);
        el.style.transform = 'translateY(' + ((1 - f) * -26).toFixed(1) + 'px)';
      }

      /* photos drift against the scroll inside their frames */
      for (var j = 0; j < imgPars.length; j++) {
        var im = imgPars[j];
        var hr = im.parentElement.getBoundingClientRect();
        if (hr.bottom < -160 || hr.top > vh + 160) continue;
        var mid = (hr.top + hr.height / 2) - vh / 2;
        im.style.translate = '0 ' + ((mid / vh) * -18).toFixed(1) + 'px';
      }
    };

    var queueMotion = function () {
      if (!motionQueued) { motionQueued = true; requestAnimationFrame(applyMotion); }
    };

    window.addEventListener('scroll', queueMotion, { passive: true });
    window.addEventListener('resize', queueMotion, { passive: true });
    applyMotion();
  }

  /* ---------- starfield ---------- */
  var canvas = $('#stars');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var stars = [], w = 0, h = 0, raf = null, t0 = performance.now();

    var size = function () {
      var r = canvas.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.min(130, Math.round((w * h) / 13000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.25 + 0.3,
          a: Math.random() * 0.55 + 0.16,
          vx: (Math.random() - 0.5) * 0.07,
          vy: (Math.random() - 0.5) * 0.06,
          tw: Math.random() * Math.PI * 2
        });
      }
      if (reduce) draw(t0);
    };

    var draw = function (now) {
      ctx.clearRect(0, 0, w, h);
      var light = root.getAttribute('data-theme') === 'light';
      var t = now - t0;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        s.x += s.vx; s.y += s.vy;
        if (s.x < -6) s.x = w + 6;
        if (s.x > w + 6) s.x = -6;
        if (s.y < -6) s.y = h + 6;
        if (s.y > h + 6) s.y = -6;
        var alpha = light ? s.a * 0.42 : s.a * (0.62 + 0.38 * Math.sin(t / 1600 + s.tw));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = light ? 'rgba(46,58,110,' + alpha.toFixed(3) + ')' : 'rgba(214,224,255,' + alpha.toFixed(3) + ')';
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    size();
    if (!reduce) raf = requestAnimationFrame(draw);
    window.addEventListener('resize', debounce(size, 200));
    document.addEventListener('visibilitychange', function () {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduce) raf = requestAnimationFrame(draw);
    });
  }

  /* ---------- custom cursor ---------- */
  if (fine && !reduce) {
    root.classList.add('has-cursor');
    var ring = document.createElement('div');
    var dot = document.createElement('div');
    ring.className = 'cursor';
    dot.className = 'cursor-dot';
    ring.setAttribute('aria-hidden', 'true');
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ring);
    document.body.appendChild(dot);
    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my, shown = false;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!shown) {
        shown = true;
        ring.classList.add('is-on');
        dot.classList.add('is-on');
      }
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
      var hit = e.target.closest && e.target.closest('a,button,.dest,.bento__card,.quote,.plan');
      ring.classList.toggle('is-grow', !!hit);
    }, { passive: true });
    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    })();
    document.addEventListener('mouseleave', function () {
      ring.classList.remove('is-on');
      dot.classList.remove('is-on');
      shown = false;
    });
  }

  /* ---------- year ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();

/* ============================================================
   PTP — interactions II
   Demo planner · destinations · pricing · FAQ · app/store · forms
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var debounce = function (fn, ms) {
    var t;
    return function () {
      var args = arguments, self = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  };
  var toastEl = $('#toast');
  var toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3400);
  }

  /* ---------- demo data ---------- */
  function smartReply(text) {
    var t = (text || '').toLowerCase();
    if (t.includes('cheap') || t.includes('budget') || t.includes('less')) return "Trimmed the expensive items and kept the strongest experiences. New total is lower — want me to lock it in?";
    if (t.includes('food') || t.includes('market') || t.includes('eat')) return "Added a proper food day with a morning market and two strong local spots. Timing stays walkable.";
    if (t.includes('rain') || t.includes('weather')) return "Moved the outdoor heavy day and kept indoor options ready. The plan still flows.";
    if (t.includes('more time') || t.includes('slower') || t.includes('relax')) return "Opened up the afternoons and removed one rushed transfer. It feels calmer now.";
    return "Updated the plan around that. The flow is tighter and the costs stayed in range. Want me to adjust anything else?";
  }

  var TRIPS = {
    kyoto: {
      meta: 'Kyoto · 6 days · $1,840',
      total: 6,
      prompt: '6 days in Kyoto on ~$1,850. Temples before the crowds, one great kaiseki, and as little transit as possible.',
      reply: 'Done. I front-loaded the famous spots before 9am, kept afternoons loose, and put the kaiseki on night two. Estimated total: $1,840 — $240 under budget.',
      days: [
        { name: 'Land & east Kyoto', booked: '~$0 booked', items: [
          ['10:30', 'Check in, drop bags', 'Machiya townhouse · Gion', '—'],
          ['12:30', 'Nishiki Market lunch', 'Six stalls, one very good tamagoyaki', '$14'],
          ['15:30', 'Kennin-ji temple', 'Quiet garden · 40 min', '$5'],
          ['19:00', 'Pontochō alley dinner', 'Counter seats · walk-in', '$32']
        ]},
        { name: 'Arashiyama at sunrise', booked: '~$18 booked', items: [
          ['06:30', 'Train to Arashiyama', '22 min · no transfers', '$3'],
          ['07:15', 'Bamboo grove, first light', 'Before the tour groups · 45 min', 'Free'],
          ['09:00', 'Tenryū-ji garden', 'Tea house opens at 9', '$5'],
          ['12:30', 'Riverside soba', 'Hand-cut · 20 min queue max', '$10']
        ]},
        { name: 'Fushimi & the tea road', booked: '~$24 booked', items: [
          ['07:30', 'Fushimi Inari', 'Full loop before 9am', 'Free'],
          ['11:00', 'Fushimi sake district', 'Three tastings included', '$12'],
          ['14:00', 'Uji tea room', '45 min by train · reserved', '$12'],
          ['18:00', 'Gion at dusk', 'No rush, no bookings', 'Free']
        ]}
      ]
    }
  };

  // Rest of demo logic remains, using smartReply for free-text
})();
