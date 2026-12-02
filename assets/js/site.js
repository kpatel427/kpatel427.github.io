(function () {
  'use strict';

  var root = document.documentElement;
  var VIEWS = { fork: 'Khushbu Patel', research: 'Research · Khushbu Patel', engineering: 'Engineering · Khushbu Patel' };
  var BG = { fork: '--f-bg', research: '--r-bg', engineering: '--e-bg' };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var wipe = document.querySelector('.wipe');
  var busy = false;

  function viewFromHash() {
    var h = location.hash.replace(/^#\/?/, '');
    return VIEWS[h] && h !== 'fork' ? h : 'fork';
  }

  function show(view, focus) {
    root.dataset.view = view;
    document.title = VIEWS[view];
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(root).getPropertyValue(BG[view]).trim();
    window.scrollTo(0, 0);

    var section = document.getElementById(view);
    section.classList.remove('enter');
    void section.offsetWidth;
    if (!reduced) section.classList.add('enter');

    if (focus) {
      var h = section.querySelector('h2[tabindex]');
      if (h) h.focus({ preventScroll: true });
    }
    var fork = document.querySelector('.fork');
    if (fork) fork.dataset.hover = '';
  }

  // Circle wipe in the destination's colour, expanding from where you clicked.
  function go(view, x, y) {
    var hash = view === 'fork' ? '#/' : '#/' + view;
    if (reduced || busy) { location.hash = hash; return; }
    busy = true;
    var w = window.innerWidth, h = window.innerHeight;
    if (x == null) { x = w / 2; y = h / 2; }
    var r = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
    wipe.style.background = 'var(' + BG[view] + ')';
    wipe.classList.add('on');
    var grow = wipe.animate(
      [{ clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' }, { clipPath: 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)' }],
      { duration: 560, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }
    );
    grow.onfinish = function () {
      location.hash = hash;
      var fade = wipe.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
      fade.onfinish = function () {
        wipe.classList.remove('on');
        grow.cancel(); fade.cancel();
        busy = false;
      };
    };
  }

  // Route links: fork choices, cross links, home links.
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest('a[href^="#/"]');
    var g = !a && e.target.closest('.fork-svg .branch');
    if (!a && !g) return;
    var view = g ? g.dataset.branch : (a.getAttribute('href').replace('#/', '') || 'fork');
    if (!VIEWS[view]) return;
    e.preventDefault();
    go(view, e.clientX || null, e.clientY || null);
  });

  window.addEventListener('hashchange', function () { show(viewFromHash(), true); });

  // Fork hover: the SVG branch and its label light up together.
  var fork = document.querySelector('.fork');
  if (fork) {
    var set = function (v) { fork.dataset.hover = v || ''; };
    fork.querySelectorAll('[data-branch]').forEach(function (el) {
      var v = el.dataset.branch;
      el.addEventListener('pointerenter', function () { set(v); });
      el.addEventListener('pointerleave', function () { set(''); });
      el.addEventListener('focus', function () { set(v); });
      el.addEventListener('blur', function () { set(''); });
    });
  }

  // Draw the fork in on the first visit of a session only.
  var first = true;
  try { first = !sessionStorage.getItem('forked'); sessionStorage.setItem('forked', '1'); } catch (_) {}
  if (first && !reduced) {
    var f = document.getElementById('fork');
    f.classList.add('intro');
    setTimeout(function () { f.classList.remove('intro'); }, 2600);
  }

  show(viewFromHash(), false);
})();
