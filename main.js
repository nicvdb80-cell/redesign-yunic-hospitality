/* Yunic Hospitality — shared interactions */
(function () {
  'use strict';

  /* nav scroll state */
  var nav = document.getElementById('siteNav');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  var toggle = document.querySelector('.nav-toggle');
  var overlay = document.querySelector('.menu-overlay');
  if (toggle && overlay) {
    toggle.addEventListener('click', function () {
      var open = overlay.classList.toggle('open');
      toggle.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    function closeMenu() {
      overlay.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
    overlay.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var url = new URL(a.href, location.href);
        var samePage = url.origin === location.origin &&
          url.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, '');
        var target = samePage && url.hash ? document.getElementById(url.hash.slice(1)) : null;
        closeMenu();
        if (!target) return; /* other pages, Instagram, WhatsApp: normal navigation */
        /* iOS Safari: unlock the page first, then scroll to the section ourselves */
        e.preventDefault();
        requestAnimationFrame(function () {
          requestAnimationFrame(function () {
            var top = target.getBoundingClientRect().top + window.pageYOffset - (nav ? nav.offsetHeight : 0);
            window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
            if (history.replaceState) history.replaceState(null, '', url.hash);
          });
        });
      });
    });
  }

  /* reveal on scroll */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.rv, .not-list, .u-line, .svc-list, .hero-visual').forEach(function (el) {
    io.observe(el);
  });

  /* gentle parallax on photo bands + hero arch */
  var px = document.querySelectorAll('[data-parallax]');
  if (px.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var ticking = false;
    function move() {
      px.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
        el.style.transform = 'translateY(' + (p * -34).toFixed(1) + 'px)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(move); ticking = true; }
    }, { passive: true });
    move();
  }

  /* gallery filters */
  var filters = document.querySelectorAll('.gal-filters button');
  if (filters.length) {
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filters.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var cat = btn.getAttribute('data-filter');
        document.querySelectorAll('.gal-item').forEach(function (item) {
          item.classList.toggle('hide', cat !== 'all' && item.getAttribute('data-cat') !== cat);
        });
      });
    });
  }

  /* footer year */
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

/* background music: entry gate on first visit + site-wide toggle */
(function () {
  'use strict';
  var STORAGE_KEY = 'yunic-music';
  var SESSION_KEY = 'yunic-entered';
  var TIME_KEY = 'yunic-music-time';

  var audio = document.createElement('audio');
  audio.src = '/background-track.mp3';
  audio.loop = true;
  /* 'metadata' (not 'none') so duration loads immediately on every page,
     letting us restore the saved playback position before audio starts */
  audio.preload = 'metadata';
  document.body.appendChild(audio);

  /* carry playback position across page navigations so the track
     continues from where it left off instead of restarting at 0:00 */
  function restoreTime() {
    var t = parseFloat(localStorage.getItem(TIME_KEY));
    if (!isNaN(t) && t > 0 && isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = t % audio.duration;
    }
  }
  audio.addEventListener('loadedmetadata', restoreTime);
  if (audio.readyState >= 1) restoreTime();

  function saveTime() {
    if (!isNaN(audio.currentTime)) {
      localStorage.setItem(TIME_KEY, String(audio.currentTime));
    }
  }
  window.setInterval(function () {
    if (!audio.paused) saveTime();
  }, 1000);
  window.addEventListener('pagehide', saveTime);
  window.addEventListener('beforeunload', saveTime);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'music-toggle';
  btn.setAttribute('aria-pressed', 'false');
  btn.setAttribute('aria-label', 'Play background music');
  btn.innerHTML = '<span class="mt-bars" aria-hidden="true"><i></i><i></i><i></i></span>';
  document.body.appendChild(btn);

  /* phones and tablets: the music control lives in the menu instead */
  var mbtn = document.createElement('button');
  mbtn.type = 'button';
  mbtn.className = 'menu-music';
  mbtn.innerHTML = 'Music <span>Off</span>';
  var mfoot = document.querySelector('.menu-overlay .menu-foot');
  if (mfoot) mfoot.parentNode.insertBefore(mbtn, mfoot);
  mbtn.addEventListener('click', function () { btn.click(); });

  /* WhatsApp button on every page; steps aside where contact details are on screen */
  var wa = document.createElement('a');
  wa.className = 'wa-btn';
  wa.href = 'https://wa.me/6281994807407?text=' + encodeURIComponent('Hello Yunic, I would like to ask about ');
  wa.target = '_blank';
  wa.rel = 'noopener';
  wa.setAttribute('aria-label', 'Chat with Yunic on WhatsApp');
  wa.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-4 4v-4H4z"/></svg><span>WhatsApp</span>';
  document.body.appendChild(wa);
  var contactEl = document.querySelector('#enquire, #contact');
  if (contactEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      wa.classList.toggle('is-away', en[en.length - 1].isIntersecting);
    }, { rootMargin: '0px 0px -25% 0px' }).observe(contactEl);
  }

  function reflect(playing) {
    btn.classList.toggle('is-playing', playing);
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    mbtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    mbtn.querySelector('span').textContent = playing ? 'On' : 'Off';
    btn.setAttribute('aria-label', playing ? 'Pause background music' : 'Play background music');
  }

  audio.addEventListener('play', function () { reflect(true); });
  audio.addEventListener('pause', function () { reflect(false); });

  btn.addEventListener('click', function () {
    if (audio.paused) {
      audio.play().then(function () {
        localStorage.setItem(STORAGE_KEY, 'on');
      }).catch(function () {});
    } else {
      audio.pause();
      localStorage.setItem(STORAGE_KEY, 'off');
    }
  });

  /* try to resume automatically on each new page within the same visit if
     the visitor already has it on; browsers generally allow this once
     there has been a real click earlier in the session */
  function tryResume() {
    if (localStorage.getItem(STORAGE_KEY) === 'on') {
      audio.play().catch(function () {});
    }
  }

  /* The site opens immediately. Music starts only from its optional control. */

  /* testimonial slider — one at a time, swipeable (drag left/right) + dots + autoplay */
  var slider = document.querySelector('.t-slider');
  if (slider) {
    var viewport = slider.querySelector('.t-viewport');
    var track = slider.querySelector('.t-track');
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.t-slide'));
    var dotsWrap = slider.querySelector('.t-dots');
    if (slides.length > 1 && track && viewport && dotsWrap) {
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var delay = parseInt(slider.getAttribute('data-autoplay'), 10) || 7000;
      var idx = 0, timer = null, W = 0, startX = 0, dragging = false;

      var dots = slides.map(function (s, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-label', 'Testimonial ' + (i + 1));
        if (i === 0) { b.className = 'is-active'; b.setAttribute('aria-selected', 'true'); }
        b.addEventListener('click', function () { go(i); start(); });
        dotsWrap.appendChild(b);
        return b;
      });

      function setX(px) { track.style.transform = 'translate3d(' + px + 'px,0,0)'; }
      function render() {
        W = viewport.clientWidth;
        setX(-idx * W);
        dots.forEach(function (d, i) {
          var a = i === idx;
          d.classList.toggle('is-active', a);
          d.setAttribute('aria-selected', a ? 'true' : 'false');
        });
      }
      function go(n) { idx = ((n % slides.length) + slides.length) % slides.length; render(); }
      function next() { go(idx + 1); }
      function start() { if (!reduce) { stop(); timer = window.setInterval(next, delay); } }
      function stop() { if (timer) { window.clearInterval(timer); timer = null; } }

      /* drag / swipe via pointer events (covers mouse + touch) */
      track.addEventListener('pointerdown', function (e) {
        dragging = true; startX = e.clientX; W = viewport.clientWidth;
        track.classList.add('is-dragging'); stop();
        try { track.setPointerCapture(e.pointerId); } catch (_) {}
      });
      track.addEventListener('pointermove', function (e) {
        if (!dragging) return;
        var dx = e.clientX - startX, base = -idx * W, pos = base + dx;
        if ((idx === 0 && dx > 0) || (idx === slides.length - 1 && dx < 0)) pos = base + dx * 0.35;
        setX(pos);
      });
      function end(e) {
        if (!dragging) return;
        dragging = false;
        track.classList.remove('is-dragging');
        var dx = (typeof e.clientX === 'number' ? e.clientX : startX) - startX;
        var threshold = Math.min(80, W * 0.18);
        if (dx <= -threshold) idx = Math.min(idx + 1, slides.length - 1);
        else if (dx >= threshold) idx = Math.max(idx - 1, 0);
        render();
        start();
      }
      track.addEventListener('pointerup', end);
      track.addEventListener('pointercancel', end);
      track.addEventListener('dragstart', function (e) { e.preventDefault(); });

      slider.addEventListener('mouseenter', stop);
      slider.addEventListener('mouseleave', start);
      slider.addEventListener('focusin', stop);
      slider.addEventListener('focusout', start);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else start();
      });
      window.addEventListener('resize', render, { passive: true });

      render();
      start();
    } else if (dotsWrap) {
      dotsWrap.style.display = 'none';
    }
  }
})();


/* Experiences dropdown: tap to open on touch screens, Esc / outside click to close */
(function () {
  var drops = document.querySelectorAll('.nav-drop');
  if (!drops.length) return;
  var coarse = window.matchMedia('(hover: none)').matches;
  drops.forEach(function (d) {
    var t = d.querySelector('.nav-drop-trigger');
    t.addEventListener('click', function (e) {
      if (coarse && !d.classList.contains('open')) { e.preventDefault(); d.classList.add('open'); t.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function (e) {
    drops.forEach(function (d) { if (!d.contains(e.target)) { d.classList.remove('open'); d.querySelector('.nav-drop-trigger').setAttribute('aria-expanded', 'false'); } });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') drops.forEach(function (d) { d.classList.remove('open'); if (d.contains(document.activeElement)) document.activeElement.blur(); });
  });
})();

/* phone menu: 'Experiences' opens the three experiences instead of jumping on the page */
(function () {
  var btn = document.querySelector('.menu-exp');
  var subs = document.getElementById('menu-subs');
  if (!btn || !subs) return;
  btn.addEventListener('click', function () {
    var open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    subs.hidden = !open;
  });
})();

/* FAQ pop-up: links to /dining/faq open the questions over the current page.
   The page itself stays available for search engines, new tabs and older browsers. */
(function () {
  'use strict';
  if (!window.HTMLDialogElement || !window.fetch) return;
  if (/\/dining\/faq(\.html)?$/.test(location.pathname)) return;
  var dlg = null;
  var css = '.faq-pop{width:min(760px,calc(100vw - 24px));max-width:none;height:min(86vh,900px);max-height:none;margin:auto;padding:0;border:1px solid rgba(164,135,96,.6);background:#F7F7F4;color:#252420;overflow:hidden}' +
    '.faq-pop[open]{display:flex;flex-direction:column}.faq-pop::backdrop{background:rgba(37,36,32,.55)}' +
    '.faq-pop-head{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:1.1rem 1.4rem;border-bottom:1px solid rgba(41,39,31,.16)}' +
    '.faq-pop-head h2{font:400 1.6rem/1.2 "Cormorant SC",serif;color:#252420;margin:0}' +
    '.faq-pop-x{width:44px;height:44px;flex:none;background:none;border:0;font:300 1.9rem/1 "DM Sans",sans-serif;color:#252420;cursor:pointer}' +
    '.faq-pop-body{overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:1.2rem 1.4rem 2rem}' +
    '.faq-pop .faq-cat{font:500 .68rem/1.6 "DM Sans",sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#8A6D4B;margin:1.8rem 0 .3rem}' +
    '.faq-pop .faq-group:first-child .faq-cat{margin-top:0}' +
    '.faq-pop details{border-bottom:1px solid rgba(41,39,31,.16);padding:0}' +
    '.faq-pop summary{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1rem 0;font:400 1.2rem/1.3 "Cormorant SC",serif;color:#252420;cursor:pointer;list-style:none}' +
    '.faq-pop summary::-webkit-details-marker{display:none}.faq-pop summary::after{content:"+";flex:none;font:300 1.3rem/1 "DM Sans",sans-serif;color:#8A6D4B}' +
    '.faq-pop details[open] summary::after{content:"\\2013";transform:none}' +
    '.faq-pop details p{font:400 1rem/1.7 "DM Sans",sans-serif;color:#56554F;margin:0 0 1.2rem;max-width:62ch}' +
    '.faq-pop-foot{margin-top:1.8rem;font:400 1rem/1.6 "DM Sans",sans-serif;color:#56554F}.faq-pop-foot a{color:#252420;border-bottom:1px solid #A48760}';

  function show() {
    dlg.showModal();
    document.documentElement.style.overflow = 'hidden';
  }
  function build(groups) {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    dlg = document.createElement('dialog');
    dlg.className = 'faq-pop';
    dlg.setAttribute('aria-labelledby', 'faq-pop-title');
    dlg.innerHTML = '<div class="faq-pop-head"><h2 id="faq-pop-title">Questions, answered.</h2><button type="button" class="faq-pop-x" aria-label="Close questions">\u00d7</button></div><div class="faq-pop-body"></div>';
    var body = dlg.querySelector('.faq-pop-body');
    groups.forEach(function (g) { body.appendChild(document.importNode(g, true)); });
    var foot = document.createElement('p');
    foot.className = 'faq-pop-foot';
    foot.innerHTML = 'Still have a question? <a href="https://wa.me/6281994807407" target="_blank" rel="noopener">WhatsApp us</a>. We reply personally.';
    body.appendChild(foot);
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('.faq-pop-x')) dlg.close();
    });
    dlg.addEventListener('close', function () { document.documentElement.style.overflow = ''; });
    document.body.appendChild(dlg);
    show();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/^\/dining\/faq(\.html)?$/.test(u.pathname)) return;
    e.preventDefault();
    if (dlg) { show(); return; }
    fetch(u.pathname).then(function (r) {
      if (!r.ok) throw new Error('faq');
      return r.text();
    }).then(function (h) {
      var groups = new DOMParser().parseFromString(h, 'text/html').querySelectorAll('.faq-group');
      if (!groups.length) throw new Error('faq');
      if (!dlg) build(Array.prototype.slice.call(groups)); else show();
    }).catch(function () { location.href = a.href; });
  });
})();
