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


  /* ---------- language (EN / VI) ---------- */
  var LANG = {
    en: {
      nav_product: "Product",
      nav_guide: "The guide",
      nav_demo: "Demo",
      nav_app: "The app",
      nav_pricing: "Pricing",
      nav_cta: "Get the app",
      hero_1: "Your own",
      hero_2: "local guide",
      hero_3: "everywhere.",
      hero_lede: "PTP plans the trip, books the flight, hotel and tickets, then walks you through the city like someone who lives there. Go alone — arrive with a guide.",
      sec_product: "The product",
      h_product: "Everything a trip needs. One app.",
      sec_guide: "The guide",
      h_guide: "Not a search engine. A guide.",
      sec_how: "How it works",
      h_how: "Say it. It's planned. You go.",
      sec_demo: "Live demo",
      h_demo: "Watch the guide plan a trip in eight seconds.",
      sec_coverage: "Coverage",
      h_coverage: "142 cities. One guide.",
      sec_app: "The app",
      h_app: "Four screens. The whole trip.",
      sec_why: "Why now",
      h_why: "Travel is still forty tabs and a group chat.",
      sec_biz: "Business model",
      h_biz: "Free to plan. Paid to be guided.",
      sec_faq: "FAQ",
      h_faq: "Good questions.",
      cta_sub: "PTP is in private beta on iOS and Android. The app lands here first — leave an email and we'll send the links the day they go live.",
      cta_fine: "No card. No spam. One email when the app is live.",
      band_eyebrow: "Travel solo · Arrive guided",
      band_sub: "No group tour. No crowded bus. Just you, the place, and a local intelligence that knows where to go.",
      footer_tagline: "The local guide,<br>in your pocket."
    },
    vi: {
      nav_product: "Sản phẩm",
      nav_guide: "Hướng dẫn",
      nav_demo: "Demo",
      nav_app: "Ứng dụng",
      nav_pricing: "Giá",
      nav_cta: "Tải ứng dụng",
      hero_1: "Người hướng dẫn",
      hero_2: "địa phương",
      hero_3: "của riêng bạn.",
      hero_lede: "PTP lập kế hoạch chuyến đi, đặt vé máy bay, khách sạn và vé tham quan, rồi dẫn bạn khám phá thành phố như một người địa phương. Đi một mình — nhưng luôn có người hướng dẫn.",
      sec_product: "Sản phẩm",
      h_product: "Mọi thứ một chuyến đi cần. Một ứng dụng.",
      sec_guide: "Người hướng dẫn",
      h_guide: "Không phải công cụ tìm kiếm. Một người hướng dẫn.",
      sec_how: "Cách hoạt động",
      h_how: "Nói ra. Đã có kế hoạch. Bạn đi.",
      sec_demo: "Demo trực tiếp",
      h_demo: "Xem hướng dẫn lập kế hoạch chuyến đi trong tám giây.",
      sec_coverage: "Phủ sóng",
      h_coverage: "142 thành phố. Một hướng dẫn.",
      sec_app: "Ứng dụng",
      h_app: "Bốn màn hình. Cả chuyến đi.",
      sec_why: "Tại sao bây giờ",
      h_why: "Du lịch vẫn là bốn mươi tab và một nhóm chat.",
      sec_biz: "Mô hình kinh doanh",
      h_biz: "Lập kế hoạch miễn phí. Trả phí để được hướng dẫn.",
      sec_faq: "Câu hỏi thường gặp",
      h_faq: "Những câu hỏi hay.",
      cta_sub: "PTP đang trong giai đoạn thử nghiệm kín trên iOS và Android. Ứng dụng sẽ có mặt tại đây trước — để lại email và chúng tôi sẽ gửi liên kết ngay khi ra mắt.",
      cta_fine: "Không cần thẻ. Không spam. Một email khi ứng dụng sẵn sàng.",
      band_eyebrow: "Đi một mình · Đến với người hướng dẫn",
      band_sub: "Không tour nhóm. Không xe buýt đông đúc. Chỉ có bạn, địa điểm, và trí tuệ địa phương biết nên đi đâu.",
      footer_tagline: "Người hướng dẫn địa phương,<br>trong túi của bạn.",
      feat_1: "AI lập kế hoạch cả ngày, không phải danh sách liên kết",
      feat_2: "Tự điều chỉnh lại khi bạn đang đứng dưới mưa",
      feat_3: "Vé máy bay, khách sạn và vé tham quan trong một lần thanh toán",
      feat_4: "Người hướng dẫn thực sự sống ở đó",
      feat_5: "Một ví cho cả chuyến đi",
      feat_6: "Hoạt động ở độ cao 30.000 ft — và khi pin còn 3%",
      feat_7: "Hiểu thành phố từng giờ",
      feat_8: "Hành động, không chỉ trả lời",
      feat_9: "Nhớ cách bạn du lịch",
      feat_10: "Nói nơi và thời gian",
      feat_11: "Nó lập kế hoạch và đặt chỗ",
      feat_12: "Nó dẫn bạn đến đó",
      faq_q1: "PTP chính xác là gì?",
      faq_q2: "Hướng dẫn AI khác chatbot như thế nào?",
      faq_q3: "Phần nào đang hoạt động hôm nay?",
      faq_q4: "PTP kiếm tiền như thế nào?",
      faq_q5: "Tại sao thay thế hướng dẫn viên thay vì chỉ liệt kê địa điểm?",
      faq_q6: "Các bạn có đang gọi vốn không?",
      desc_1: "Sắp xếp theo khu phố, giờ mở cửa và thời gian di chuyển. Buổi sáng dành cho buổi sáng, bữa trưa dài, và buổi tối không phải chạy đua xuyên thành phố.",
      desc_2: "Bảo tàng đóng cửa, tàu trễ, hàng chờ 90 phút. Hỏi một lần — hoặc để nó tự nhận ra — và phần còn lại của ngày được xây dựng lại.",
      desc_3: "Hàng tồn kho thật, giá thật, một xác nhận. Không mười bốn tab, không gõ lại thẻ.",
      desc_4: "Giờ mở cửa, kiểu hàng chờ, quán izakaya sáu chỗ. Lựa chọn đến từ người đi bộ trên những con phố này — không phải từ bảng xếp hạng.",
      desc_5: "Biết còn bao nhiêu trước khi chi tiêu, chia với bạn bè, và giữ mọi hóa đơn ở một nơi.",
      desc_6: "Bản đồ, vé và toàn bộ kế hoạch được lưu trên điện thoại. Hạ cánh và tiếp tục di chuyển — không phí roaming, không hoảng loạn.",
      faq_a1: "Một siêu ứng dụng du lịch. Một nơi để lập kế hoạch chuyến đi, đặt vé máy bay, khách sạn và hoạt động, rồi được hướng dẫn qua thành phố như người địa phương.",
      faq_a2: "Chatbot viết đoạn văn. PTP chạy một kế hoạch thực tế với giờ mở cửa, thời gian di chuyển và giá thật, rồi hành động thay bạn.",
      faq_a3: "Thử nghiệm kín trên iOS và Android: lập kế hoạch AI, bản đồ ngoại tuyến, và đặt chỗ một số thành phố. Phần còn lại đang được xây dựng.",
      faq_a4: "Hai dòng. Đăng ký cho hướng dẫn — miễn phí để lập kế hoạch, trả phí để được hướng dẫn. Và hoa hồng trên các đặt chỗ trong ứng dụng.",
      faq_a5: "Hướng dẫn riêng tốn 200–400 đô mỗi ngày và chỉ có ở một số thành phố. PTP đưa cùng chất lượng đó vào điện thoại của mọi người, ở mọi nơi.",
      faq_a6: "Có — chúng tôi đang gọi vốn seed để mở rộng phủ sóng và đưa ứng dụng ra công chúng.",
      plan_explorer: "Khám phá",
      plan_voyager: "Lữ hành",
      plan_concierge: "Hướng dẫn viên",
      plan_popular: "Phổ biến nhất",
      plan_note: "7 ngày miễn phí · hủy trong hai lần nhấn",
      step_1: "Nói nơi và thời gian",
      step_2: "Nó lập kế hoạch và đặt chỗ",
      step_3: "Nó dẫn bạn đến đó",
      cat_culture: "Văn hóa",
      cat_nature: "Thiên nhiên",
      cat_coast: "Bờ biển",
      btn_see: "Xem nó lập kế hoạch",
      btn_early: "Truy cập sớm",
      btn_wait: "Tham gia danh sách chờ",
      step_desc1: "“Năm ngày trong tháng Ba, nơi nào đó ấm áp, dưới 2.000 đô, và tôi thích đi bộ hơn tham gia tour.” Đó là tất cả những gì PTP cần để bắt đầu.",
      step_desc2: "Lịch trình từng ngày với giá thật. Phê duyệt một lần và PTP đặt vé máy bay, phòng và vé.",
      step_desc3: "Chỉ đường từng bước khi đi bộ, bản đồ hoạt động ngoại tuyến, và hướng dẫn tự điều chỉnh khi ngày thay đổi.",
      dest_kyoto: "Cổng torii lúc bình minh, bữa trưa chợ Nishiki, một bữa kaiseki hoàn hảo.",
      dest_lisbon: "Pastel de nata trước chín giờ, tàu điện 28 ngược chiều, hoàng hôn tại Miradouro da Graça.",
      dest_reyk: "Cực quang vào đêm thứ hai, suối nước nóng không ai đăng Instagram, cá tuyết thay đổi cả tuần của bạn.",
      foot_product: "Sản phẩm",
      foot_product_link: "Sản phẩm",
      foot_guide: "Hướng dẫn",
      foot_demo: "Demo trực tiếp",
      foot_app: "Ứng dụng",
      foot_coverage: "Phủ sóng",
      foot_pricing: "Giá",
      foot_company: "Công ty",
      foot_why: "Tại sao bây giờ",
      foot_investors: "Nhà đầu tư",
      foot_press: "Bộ tài liệu báo chí",
      foot_careers: "Tuyển dụng",
      foot_support: "Hỗ trợ",
      foot_faq: "Câu hỏi thường gặp",
      foot_contact: "Liên hệ",
      foot_help: "Trung tâm trợ giúp",
      foot_status: "Trạng thái",
      foot_legal: "Pháp lý",
      foot_privacy: "Quyền riêng tư",
      foot_terms: "Điều khoản",
      foot_cookies: "Cookie",
      foot_access: "Khả năng tiếp cận",
      foot_tag: "Hướng dẫn viên du lịch, được xây dựng lại thành phần mềm.",
      sub_product: "Lập kế hoạch, đặt chỗ, bản đồ, thanh toán và thay đổi trực tiếp thường nằm ở năm sản phẩm khác nhau.",
      feat_title_1: "AI lập kế hoạch cả ngày, không phải danh sách liên kết",
      feat_title_2: "Tự điều chỉnh lại khi bạn đang đứng dưới mưa",
      feat_title_3: "Vé máy bay, khách sạn và vé tham quan trong một lần thanh toán",
      feat_title_4: "Người hướng dẫn thực sự sống ở đó",
      feat_title_5: "Một ví cho cả chuyến đi",
      feat_title_6: "Hoạt động ở độ cao 30.000 ft — và khi pin còn 3%",
      why_1: "Lập kế hoạch bị phân mảnh",
      why_2: "AI cuối cùng có thể làm việc",
      why_3: "Du lịch một mình đang bùng nổ",
      biz_1: "Đăng ký",
      biz_2: "Đặt chỗ",
      biz_3: "Giữ chân",
      app_plan: "Kế hoạch",
      app_book: "Đặt chỗ",
      app_nav: "Điều hướng",
      app_pay: "Thanh toán",
      guide_1: "Hiểu thành phố từng giờ",
      guide_2: "Hành động, không chỉ trả lời",
      guide_3: "Nhớ cách bạn du lịch",
      stat_cities: "thành phố",
      stat_countries: "quốc gia",
      stat_langs: "ngôn ngữ",
      demo_sunset: "Đã thêm khung giờ hoàng hôn",
      demo_day1: "Hạ cánh & đông Kyoto",
      demo_checkin: "Nhận phòng, gửi đồ",
      demo_nishiki: "Bữa trưa chợ Nishiki",
      demo_tea: "Trà đạo, Gion",
      label_free: "Miễn phí",
      label_held: "Đã giữ",
      best_mar: "Tốt nhất Tháng 3–5",
      best_apr: "Tốt nhất Tháng 4–6",
      best_sep: "Tốt nhất Tháng 9–3",
      best_oct: "Tốt nhất Tháng 10–4",
      best_may: "Tốt nhất Tháng 5–9",
      best_jun: "Tốt nhất Tháng 6–9",
      loader_text: "Đang vẽ chuyến đi tiếp theo của bạn…",
      mobile_beta: "Thử nghiệm kín · iOS & Android",
      early_access: "Truy cập sớm",
      rerouted: "Đã điều chỉnh lại do mưa",
      trip_budget: "Ngân sách chuyến đi",
      saved_time: "Tiết kiệm 3 giờ 40 phút",
      vs_manual: "so với lập kế hoạch thủ công",
      one_guide: "Một hướng dẫn · 142 thành phố",
      one_app: "Một ứng dụng.",
      day1: "Ngày 1",
      day2: "Ngày 2",
      day3: "Ngày 3",
      rain_plan: "Kế hoạch mưa, sẵn sàng",
      one_checkout: "Một lần thanh toán",
      guide_built: "Được xây dựng để thay thế hướng dẫn viên — không phải niềm vui của việc lạc đường một chút.",
      you_go: "Bạn đi.",
      eight_sec: "tám giây",
      illustrative: "Demo minh họa",
      coverage: "Phủ sóng",
      one_guide2: "Một hướng dẫn.",
      city: "Thành phố",
      coast: "Bờ biển",
      nature: "Thiên nhiên",
      culture: "Văn hóa",
      early_traction: "Sức hút sớm · thử nghiệm kín",
      trips_planned: "chuyến đi đã lập kế hoạch",
      dest_covered: "điểm đến được phủ sóng",
      avg_saved: "tiết kiệm trung bình mỗi chuyến",
      avg_rating: "đánh giá trung bình của khách",
      whole_trip: "Cả chuyến đi.",
      open_guide: "Mở hướng dẫn",
      checkout: "Thanh toán",
      navigate: "Điều hướng",
      start_walking: "Bắt đầu đi bộ",
      trip_wallet: "Ví chuyến đi",
      why_now: "Tại sao bây giờ",
      forty_tabs: "bốn mươi tab",
      our_bet: "Cược của chúng tôi",
      becomes_software: "nó trở thành phần mềm.",
      biz_model: "Mô hình kinh doanh",
      paid_guided: "Trả phí để được hướng dẫn.",
      monthly: "Hàng tháng",
      save_20: "tiết kiệm 20%",
      plan_free: "Lập kế hoạch, miễn phí mãi mãi.",
      full_ai: "Hướng dẫn AI đầy đủ.",
      human_backup: "Hỗ trợ con người bên trên.",
      human_review: "Bao gồm xem xét của con người",
      subscriptions: "Đăng ký",
      bookings: "Đặt chỗ",
      why_compounds: "Tại sao nó tích lũy",
      questions: "câu hỏi",
      travel_solo: "Đi một mình · Đến với người hướng dẫn",
      arrive_guide: "Đến với người hướng dẫn.",
      coming_soon: "Sắp có trên",
      app_store: "App Store",
      google_play: "Google Play",
      email_address: "Địa chỉ email",
      on_list: "Bạn đã trong danh sách.",
      send_links: "Chúng tôi sẽ gửi liên kết App Store và Google Play ngay khi ra mắt.",
      investors: "Nhà đầu tư",
      in_pocket: "trong túi của bạn.",
      company: "Công ty",
      press_kit: "Bộ tài liệu báo chí",
      careers: "Tuyển dụng",
      support: "Hỗ trợ",
      contact: "Liên hệ",
      help_centre: "Trung tâm trợ giúp",
      status: "Trạng thái",
      legal: "Pháp lý",
      privacy: "Quyền riêng tư",
      terms: "Điều khoản",
      cookies: "Cookie",
      accessibility: "Khả năng tiếp cận",
      ios_android: "iOS & Android · thử nghiệm kín",
    }
  };

  var currentLang = "en";
  try { currentLang = localStorage.getItem("ptp-lang") || "en"; } catch (e) {}
  if (currentLang !== "vi") currentLang = "en";

  function applyLang(lang) {
    currentLang = lang;
    document.documentElement.lang = lang;
    var dict = LANG[lang] || LANG.en;
    $$("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (!dict[key]) return;
      if (el.querySelector("em") || dict[key].indexOf("<em>") !== -1) {
        el.innerHTML = dict[key];
      } else {
        el.textContent = dict[key];
      }
    });
    var label = lang === "vi" ? "VI" : "EN";
    $$(".lang-btn__label").forEach(function (el) { el.textContent = label; });
    try { localStorage.setItem("ptp-lang", lang); } catch (e) {}
  }

  function toggleLang() {
    applyLang(currentLang === "en" ? "vi" : "en");
  }

  function bindLang() {
    var btns = document.querySelectorAll("#langToggle, #langToggleMobile");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        toggleLang();
      });
    }
  }
  bindLang();
  applyLang(currentLang);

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
    },
    paris: {
      meta: 'Paris · 6 days · $1,920',
      total: 6,
      prompt: '6 days in Paris in May, around $2k. Food markets and wine bars over museums, and I really hate queues.',
      reply: 'Understood — mornings at markets, big museums in the late slot, and one slow day in the Loire. Estimated total: $1,920, including the train.',
      days: [
        { name: 'Left Bank, slowly', booked: '~$16 booked', items: [
          ['10:30', 'Drop bags, 6th arrondissement', 'Hôtel de l’Abbaye · early check-in', '—'],
          ['12:30', 'Marché d’Aligre', 'Cheese, oysters, a very good baguette', '$18'],
          ['16:00', 'Musée d’Orsay', 'Timed entry · skip-the-line', '$16'],
          ['20:00', 'Natural wine bar, 11e', 'Walk-in · no reservation needed', '$45']
        ]},
        { name: 'Marais & the 11e', booked: '~$0 booked', items: [
          ['08:30', 'Bakery crawl, rue de Bretagne', 'Three stops · best croissant, day one', '$9'],
          ['10:30', 'Village Saint-Paul', 'Courtyards, no crowds before noon', 'Free'],
          ['13:00', 'Falafel on rue des Rosiers', 'The queue moves fast', '$12'],
          ['17:00', 'Canal Saint-Martin walk', 'Golden hour on the water', 'Free']
        ]},
        { name: 'Loire, one long day', booked: '~$84 booked', items: [
          ['07:12', 'Train to Blois', '1h 24m · reserved seats', '$42'],
          ['10:00', 'Château de Chambord', 'Bike from the station', '$16'],
          ['13:00', 'Picnic by the river', 'Market supplies from Blois', '$14'],
          ['18:40', 'Train back to Paris', 'Dinner near Gare d’Austerlitz', '$12']
        ]}
      ]
    },
    lisbon: {
      meta: 'Lisbon · 5 days · $1,260',
      total: 5,
      prompt: '4 full days in Lisbon, ~$1,200. Pastries, viewpoints, seafood — and absolutely no tourist-trap restaurants.',
      reply: 'Easy. I kept Alfama for the evening, put Belém at opening time, and gave you one Sintra day with the first train. Estimated total: $1,260.',
      days: [
        { name: 'Alfama, uphill', booked: '~$0 booked', items: [
          ['11:00', 'Check in, drop bags', 'Baixa · 8 min walk to the river', '—'],
          ['13:00', 'Time Out Market', 'Go to the fish counters at the back', '$16'],
          ['16:00', 'Castelo de São Jorge', 'Late entry · shortest line', '$11'],
          ['20:30', 'Fado in Alfama', 'Small room · 5 tables', '$28']
        ]},
        { name: 'Belém & the river', booked: '~$11 booked', items: [
          ['08:30', 'Pastéis de Belém', 'Before the tour buses · 2 is not enough', '$5'],
          ['10:00', 'Jerónimos Monastery', 'First slot · 45 min', '$12'],
          ['13:00', 'River lunch in Alcântara', 'Grilled fish, no menu photos', '$22'],
          ['17:00', 'MAAT rooftop', 'Sunset over the bridge', 'Free']
        ]},
        { name: 'Sintra, first train', booked: '~$31 booked', items: [
          ['07:40', 'Train to Sintra', '40 min · grab a window', '$5'],
          ['09:00', 'Quinta da Regaleira', 'Initiation well before 10am', '$13'],
          ['13:00', 'Lunch in São Pedro', 'Local tascas, not the square', '$13'],
          ['16:00', 'Pena Palace terraces', 'Skip the interior queue', '$14']
        ]}
      ]
    }
  };

  /* ---------- demo engine ---------- */
  var chatScroll = $('#chatScroll');
  var dayTabs = $('#dayTabs');
  var dayList = $('#dayList');
  var planMeta = $('#planMeta');
  var cityButtons = $$('.demo__cities button');
  var demoForm = $('#demoForm');
  var demoInput = $('#demoInput');
  var demoShell = $('#demoShell');
  var replay = $('#replay');
  var activeCity = 'kyoto';
  var activeDay = 0;
  var runId = 0;

  function addMsg(role) {
    if (!chatScroll) return null;
    var wrap = document.createElement('div');
    wrap.className = 'msg msg--' + role;
    var av = document.createElement('span');
    av.className = 'msg__avatar';
    av.setAttribute('aria-hidden', 'true');
    if (role === 'ai') {
      av.innerHTML = '<svg class="icon"><use href="#i-spark"/></svg>';
    } else {
      av.textContent = tDemo('You');
      av.style.fontSize = '.5rem';
      av.style.fontWeight = '800';
    }
    var bubble = document.createElement('div');
    bubble.className = 'msg__bubble';
    wrap.appendChild(av);
    wrap.appendChild(bubble);
    chatScroll.appendChild(wrap);
    chatScroll.scrollTop = chatScroll.scrollHeight;
    return bubble;
  }

  function typeInto(el, text, speed, id) {
    return new Promise(function (resolve) {
      if (reduce || speed === 0) {
        el.textContent = text;
        resolve();
        return;
      }
      var i = 0;
      (function tick() {
        if (id !== runId) { resolve(); return; }
        el.textContent += text.charAt(i);
        i++;
        if (chatScroll) chatScroll.scrollTop = chatScroll.scrollHeight;
        if (i >= text.length) { resolve(); return; }
        setTimeout(tick, speed + Math.random() * speed * 0.8);
      })();
    });
  }


  var DEMO_VI = {
    "Reading your brief…": "Đang đọc yêu cầu của bạn…",
    "You": "Bạn",
    "Land & east Kyoto": "Hạ cánh & đông Kyoto",
    "~$0 booked": "~$0 đã đặt",
    "Check in, drop bags": "Nhận phòng, gửi đồ",
    "Machiya townhouse · Gion": "Nhà phố Machiya · Gion",
    "Nishiki Market lunch": "Bữa trưa chợ Nishiki",
    "Six stalls, one very good tamagoyaki": "Sáu quầy, một phần tamagoyaki rất ngon",
    "Kennin-ji temple": "Đền Kennin-ji",
    "Quiet garden · 40 min": "Vườn yên tĩnh · 40 phút",
    "Pontochō alley dinner": "Bữa tối ngõ Pontochō",
    "Counter seats · walk-in": "Chỗ ngồi quầy · không cần đặt",
    "Arashiyama at sunrise": "Arashiyama lúc bình minh",
    "~$18 booked": "~$18 đã đặt",
    "Train to Arashiyama": "Tàu đến Arashiyama",
    "22 min · no transfers": "22 phút · không chuyển tàu",
    "Bamboo grove, first light": "Rừng tre, ánh sáng đầu tiên",
    "Before the tour groups · 45 min": "Trước các nhóm tour · 45 phút",
    "Free": "Miễn phí",
    "Tenryū-ji garden": "Vườn Tenryū-ji",
    "Tea house opens at 9": "Nhà trà mở lúc 9",
    "Riverside soba": "Soba bên sông",
    "Hand-cut · 20 min queue max": "Cắt tay · hàng chờ tối đa 20 phút",
    "Fushimi & the tea road": "Fushimi & con đường trà",
    "~$24 booked": "~$24 đã đặt",
    "Fushimi Inari": "Fushimi Inari",
    "Full loop before 9am": "Vòng đầy đủ trước 9 giờ sáng",
    "Fushimi sake district": "Khu rượu sake Fushimi",
    "Three tastings included": "Bao gồm ba lần nếm",
    "Uji tea room": "Phòng trà Uji",
    "45 min by train · reserved": "45 phút bằng tàu · đã đặt",
    "Gion at dusk": "Gion lúc hoàng hôn",
    "No rush, no bookings": "Không vội, không cần đặt",
    "Left Bank, slowly": "Bờ trái, chậm rãi",
    "~$16 booked": "~$16 đã đặt",
    "Drop bags, 6th arrondissement": "Gửi đồ, quận 6",
    "Marché d’Aligre": "Chợ Marché d’Aligre",
    "Cheese, oysters, a very good baguette": "Phô mai, hàu, bánh mì baguette rất ngon",
    "Alfama at golden hour": "Alfama vào giờ vàng",
    "Pastel de nata, early": "Pastel de nata, sớm",
    "Tram 28, backwards": "Tàu điện 28, ngược chiều",
    "Sunset at Miradouro da Graça": "Hoàng hôn tại Miradouro da Graça",
    "Kyoto · 6 days · $1,840": "Kyoto · 6 ngày · $1,840",
    "Paris · 6 days · $1,920": "Paris · 6 ngày · $1,920",
    "Lisbon · 4 days · $1,260": "Lisbon · 4 ngày · $1,260"
  };

  function tDemo(str) {
    if (typeof currentLang !== "undefined" && currentLang === "vi" && DEMO_VI[str]) return DEMO_VI[str];
    return str;
  }

  function renderDay(cityKey, dayIndex) {
    var trip = TRIPS[cityKey];
    if (!trip || !dayList) return;
    var day = trip.days[dayIndex];
    if (!day) return;
    var items = day.items.map(function (it, i) {
      return '<li style="--i:' + i + '"><time>' + it[0] + '</time><div><h4>' + tDemo(it[1]) +
        '</h4><p>' + tDemo(it[2]) + '</p></div><span>' + tDemo(it[3]) + '</span></li>';
    }).join('');
    dayList.innerHTML = '<div class="daylist__head"><strong>' + tDemo(day.name) + '</strong><span>' + tDemo(day.booked) +
      '</span></div><ul>' + items + '</ul>';
  }

  function setDayTabs(n) {
    if (!dayTabs) return;
    $$('button', dayTabs).forEach(function (b, i) {
      b.setAttribute('aria-selected', String(i === n));
      b.tabIndex = i === n ? 0 : -1;
    });
  }

  function selectDay(n) {
    var trip = TRIPS[activeCity];
    if (!trip) return;
    n = Math.max(0, Math.min(trip.days.length - 1, n));
    activeDay = n;
    setDayTabs(n);
    renderDay(activeCity, n);
  }

  async function runDemo(cityKey) {
    var trip = TRIPS[cityKey];
    if (!trip || !chatScroll) return;
    var id = ++runId;
    activeCity = cityKey;
    activeDay = 0;
    cityButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-city') === cityKey));
    });
    if (planMeta) planMeta.textContent = tDemo(trip.meta);
    setDayTabs(0);
    if (dayList) dayList.innerHTML = '<div class="daylist__empty">' + tDemo('Reading your brief…') + '</div>';
    chatScroll.innerHTML = '';
    chatScroll.setAttribute('aria-busy', 'true');

    var userBubble = addMsg('user');
    await typeInto(userBubble, trip.prompt, reduce ? 0 : 11, id);
    if (id !== runId) return;

    await wait(reduce ? 0 : 360);
    if (id !== runId) return;

    var aiBubble = addMsg('ai');
    aiBubble.innerHTML = '<span class="typing" aria-label="PTP is planning"><i></i><i></i><i></i></span>';
    await wait(reduce ? 0 : 900);
    if (id !== runId) return;

    aiBubble.textContent = '';
    await typeInto(aiBubble, trip.reply, reduce ? 0 : 7, id);
    if (id !== runId) return;

    var meta = document.createElement('span');
    meta.className = 'msg__meta';
    meta.textContent = 'Planned in 7.4s · ' + trip.total + ' days · budget checked';
    aiBubble.appendChild(meta);
    renderDay(cityKey, 0);
    chatScroll.setAttribute('aria-busy', 'false');
    chatScroll.scrollTop = chatScroll.scrollHeight;
  }

  cityButtons.forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-pressed') === 'true' && chatScroll && chatScroll.children.length) return;
      runDemo(b.getAttribute('data-city'));
    });
  });

  if (demoForm) {
    demoForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      var val = (demoInput && demoInput.value || '').trim();
      if (!val) return;
      if (demoInput) demoInput.value = '';
      var userBubble = addMsg('user');
      if (userBubble) userBubble.textContent = val;
      var aiBubble = addMsg('ai');
      if (!aiBubble) return;
      aiBubble.innerHTML = '<span class="typing" aria-label="PTP is thinking"><i></i><i></i><i></i></span>';
      await wait(reduce ? 0 : 700);
      var reply = /day|swap|move|change|rain|late|cancel/i.test(val)
        ? 'In the live app I’d rebuild that day in about two seconds — weather, transit and opening hours included. Get the app and I’ll do it for real.'
        : 'Good ask. In the live app that becomes a day-by-day plan with real costs. Try Kyoto, Paris or Lisbon above to see the structure.';
      aiBubble.textContent = reply;
      if (chatScroll) chatScroll.scrollTop = chatScroll.scrollHeight;
    });
  }

  if (replay) {
    replay.addEventListener('click', function () { runDemo(activeCity); });
  }

  if (dayTabs) {
    dayTabs.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      selectDay(parseInt(b.getAttribute('data-day'), 10) || 0);
    });
    dayTabs.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      var btns = $$('button', dayTabs);
      var i = btns.findIndex(function (b) { return b.getAttribute('aria-selected') === 'true'; });
      i = (i + (e.key === 'ArrowRight' ? 1 : -1) + btns.length) % btns.length;
      btns[i].focus();
      selectDay(i);
    });
  }

  if (demoShell && 'IntersectionObserver' in window) {
    var demoSeen = false;
    var demoObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !demoSeen) {
          demoSeen = true;
          runDemo('kyoto');
          demoObs.disconnect();
        }
      });
    }, { threshold: 0.3 });
    demoObs.observe(demoShell);
  }

  /* ---------- destination filters ---------- */
  var filters = $$('.filter');
  var dests = $$('#destGrid .dest');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filters.forEach(function (b) {
        b.classList.toggle('is-on', b === btn);
        b.setAttribute('aria-pressed', String(b === btn));
      });
      var f = btn.getAttribute('data-filter');
      dests.forEach(function (card) {
        var cats = (card.getAttribute('data-cat') || '').split(/\s+/);
        var show = f === 'all' || cats.indexOf(f) !== -1;
        if (show) {
          card.hidden = false;
          requestAnimationFrame(function () { card.classList.remove('is-out'); });
        } else {
          card.classList.add('is-out');
          setTimeout(function () {
            if (card.classList.contains('is-out')) card.hidden = true;
          }, 320);
        }
      });
    });
  });

  $$('.dest__fav').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!on));
      toast(on ? 'Removed from your wishlist' : 'Saved to your wishlist');
    });
  });

  /* ---------- pricing toggle ---------- */
  var billToggle = $('#billingToggle');
  var amounts = $$('.plan__amount');
  var billMonthly = $('#billMonthly');
  var billYearly = $('#billYearly');
  var yearly = false;
  function setBilling(y) {
    yearly = y;
    if (billToggle) {
      billToggle.setAttribute('aria-checked', String(y));
      billToggle.setAttribute('aria-label', y ? 'Billing: yearly. Switch to monthly' : 'Billing: monthly. Switch to yearly');
    }
    if (billMonthly) billMonthly.classList.toggle('is-active', !y);
    if (billYearly) billYearly.classList.toggle('is-active', y);
    amounts.forEach(function (el) {
      var v = y ? el.getAttribute('data-yearly') : el.getAttribute('data-monthly');
      if (el.textContent !== v) {
        el.textContent = v;
        el.classList.remove('is-pop');
        void el.offsetWidth;
        el.classList.add('is-pop');
      }
      var per = el.parentElement ? el.parentElement.querySelector('.plan__per') : null;
      if (per) {
        per.textContent = v === '0' ? 'forever' : (y ? '/mo · billed yearly' : '/month');
      }
    });
  }
  if (billToggle) {
    billToggle.addEventListener('click', function () { setBilling(!yearly); });
    setBilling(false);
  }

  /* ---------- FAQ ---------- */
  $$('.qa__btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var qa = btn.closest('.qa');
      var isOpen = btn.getAttribute('aria-expanded') === 'true';
      $$('.qa__btn').forEach(function (other) {
        if (other === btn) return;
        other.setAttribute('aria-expanded', 'false');
        var box = other.closest('.qa');
        if (box) box.classList.remove('is-open');
      });
      btn.setAttribute('aria-expanded', String(!isOpen));
      if (qa) qa.classList.toggle('is-open', !isOpen);
    });
  });

  /* ---------- waitlist ---------- */
  var form = $('#waitlistForm');
  var email = $('#email');
  var success = $('#formSuccess');
  var note = $('#formNote');
  if (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!email) return;
      var val = email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
        toast('That email doesn’t look quite right');
        email.focus();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      var old = btn ? btn.innerHTML : '';
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = 'Sending…';
      }
      await wait(reduce ? 0 : 750);
      form.hidden = true;
      if (success) success.hidden = false;
      if (note) note.hidden = true;
      toast('You’re on the list — we’ll email the link when the app ships.');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = old;
      }
    });
  }

  /* ---------- store buttons ---------- */
  $$('.store-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      toast(btn.getAttribute('data-store') + ' — coming soon. Leave your email and we’ll send the link.');
    });
  });

  /* ---------- placeholder links ---------- */
  $$('.soon').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      toast('Coming soon — we’re still building that bit.');
    });
  });
})();

