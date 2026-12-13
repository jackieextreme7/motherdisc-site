/* MOTHERDISC motion: small, dependency-free, and always optional. */
(function () {
  'use strict';
  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var touch = window.matchMedia('(hover: none)');
  var $ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* 1. Navigation marker slides to the hovered / focused / current link */
  var nav = document.querySelector('.frame-nav');
  if (nav && !still.matches) {
    var ind = document.createElement('span');
    ind.className = 'nav-ind'; ind.setAttribute('aria-hidden', 'true');
    nav.insertBefore(ind, nav.firstChild);
    var links = $('a', nav);
    var move = function (a) {
      if (!a) { ind.classList.remove('show'); links.forEach(function (l) { l.classList.remove('on'); }); return; }
      var n = nav.getBoundingClientRect(), r = a.getBoundingClientRect();
      ind.style.left = (r.left - n.left - 6) + 'px'; ind.style.width = (r.width + 12) + 'px';
      ind.classList.add('show');
      links.forEach(function (l) { l.classList.toggle('on', l === a); });
    };
    links.forEach(function (a) {
      a.addEventListener('mouseenter', function () { move(a); });
      a.addEventListener('focus', function () { move(a); });
    });
    nav.addEventListener('mouseleave', function () { move(null); });
    nav.addEventListener('focusout', function () { move(null); });
  }

  /* 2. Scroll position as a CSS variable, used for gentle depth */
  var hero = document.querySelector('[data-hero] .hero-panel');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; if (hero) hero.style.setProperty('--sy', String(Math.min(window.scrollY, 600))); });
  }
  if (hero && !still.matches) {
    window.addEventListener('scroll', onScroll, { passive: true });

    /* 3. Hero follows the cursor (disc tilts, layers drift) */
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = hero.getBoundingClientRect();
      hero.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
      hero.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
    });
    hero.addEventListener('pointerleave', function () { hero.style.setProperty('--px', 0); hero.style.setProperty('--py', 0); });
    /* touch / no-hover: the disc turns slowly by itself */
    if (touch.matches) {
      var t0 = performance.now();
      (function spin(t) { var a = Math.sin((t - t0) / 2200) * .35; hero.style.setProperty('--px', a.toFixed(3)); hero.style.setProperty('--py', (Math.cos((t - t0) / 3100) * .2).toFixed(3)); requestAnimationFrame(spin); })(t0);
    }
  }

  /* 4. Reveals: each kind has its own rhythm (CSS), the observer just flips .in */
  var rev = $('[data-reveal]');
  if ('IntersectionObserver' in window && !still.matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .25 });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('in'); }); }

  /* 5. Touch: a showcase plays its hover moment while it is mostly on screen */
  var live = $('[data-live]');
  if (touch.matches && 'IntersectionObserver' in window && !still.matches) {
    var lo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('is-live', e.intersectionRatio > .55); });
    }, { threshold: [0, .55, .8] });
    live.forEach(function (el) { lo.observe(el); });
  }

  /* 6. Full-screen viewer for screenshots */
  var figs = $('.gallery figure, .c93-grid figure, .mw-frame').filter(function (f) { return f.querySelector('img'); });
  if (figs.length && typeof HTMLDialogElement === 'function') {
    var dlg = document.createElement('dialog');
    dlg.className = 'lb'; dlg.setAttribute('aria-label', 'Image viewer');
    dlg.innerHTML = '<div class="lb-stage"><span class="lb-load" aria-hidden="true"></span><img alt=""><button class="lb-x" type="button" aria-label="Close">&times;</button><button class="lb-p" type="button" aria-label="Previous image">&larr;</button><button class="lb-n" type="button" aria-label="Next image">&rarr;</button></div><p class="lb-cap" aria-live="polite"></p>';
    document.body.appendChild(dlg);
    var big = dlg.querySelector('img'), cap = dlg.querySelector('.lb-cap'), spin = dlg.querySelector('.lb-load');
    var idx = 0, opener = null;
    var show = function (i) {
      idx = (i + figs.length) % figs.length;
      var im = figs[idx].querySelector('img');
      spin.style.display = 'block'; big.style.visibility = 'hidden';
      big.onload = function () { spin.style.display = 'none'; big.style.visibility = 'visible'; };
      big.src = im.currentSrc || im.src; big.alt = im.alt;
      cap.textContent = im.alt + '  (' + (idx + 1) + ' / ' + figs.length + ')';
    };
    figs.forEach(function (f, i) {
      f.setAttribute('data-zoom', ''); f.tabIndex = 0; f.setAttribute('role', 'button');
      f.setAttribute('aria-label', 'View larger: ' + f.querySelector('img').alt);
      var open = function () { opener = f; show(i); dlg.showModal(); };
      f.addEventListener('click', open);
      f.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    dlg.querySelector('.lb-x').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.lb-p').addEventListener('click', function () { show(idx - 1); });
    dlg.querySelector('.lb-n').addEventListener('click', function () { show(idx + 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb-stage')) dlg.close(); });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
    dlg.addEventListener('close', function () { if (opener) opener.focus(); });
  }
  /* 7. Interface sounds: original, synthesised in the browser, muted until switched on */
  var foot = document.querySelector('.foot-compact nav');
  var AC = window.AudioContext || window.webkitAudioContext;
  if (foot && AC) {
    var ctx = null, on = false;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'snd'; btn.setAttribute('aria-pressed', 'false');
    btn.textContent = 'Sound: off'; foot.appendChild(btn);
    var tone = function (f, d, type, v, slide) {
      if (!on || !ctx) return;
      var o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v || .05, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + d + .02);
    };
    var sfx = {
      tick: function () { tone(1320, .06, 'triangle', .03); },
      press: function () { tone(220, .1, 'square', .04, 110); },
      cal: function () { tone(520, .16, 'sine', .06, 980); },
      mw: function () { tone(880, .5, 'sine', .035); tone(1320, .5, 'sine', .02); },
      c93: function () { tone(110, .35, 'sawtooth', .025, 96); }
    };
    btn.addEventListener('click', function () {
      on = !on;
      if (on) { ctx = ctx || new AC(); if (ctx.state === 'suspended') ctx.resume(); }
      btn.setAttribute('aria-pressed', String(on)); btn.textContent = 'Sound: ' + (on ? 'on' : 'off');
      if (on) sfx.tick();
    });
    $('.frame-nav a, .go, .mw-btn, .btn').forEach(function (a) {
      a.addEventListener('mouseenter', sfx.tick); a.addEventListener('pointerdown', sfx.press);
    });
    live.forEach(function (el) {
      var k = el.classList.contains('show-cal') ? 'cal' : el.classList.contains('show-mw') ? 'mw' : 'c93';
      el.addEventListener('mouseenter', sfx[k]);
    });
  }
})();
