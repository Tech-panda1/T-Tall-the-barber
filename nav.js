/* =====================================================================
   nav.js  –  shared mobile menu + small helpers for EVERY page
   Add to each page:  <script defer src="nav.js"></script>
   (and add  <script>document.documentElement.classList.add('js')</script>
    in <head>, or just rely on this file which does it too)
   ===================================================================== */
(function () {
  var BP = 1024;                       // menu collapses at this width and below
  var doc = document;
  doc.documentElement.classList.add('js');

  function rgb(el) {                   // first non-transparent background up the tree
    while (el && el.nodeType === 1) {
      var m = (getComputedStyle(el).backgroundColor || '').match(/[\d.]+/g);
      if (m && (m.length < 4 || parseFloat(m[3]) > 0.5)) return m.map(Number);
      el = el.parentElement;
    }
    return [255, 255, 255];
  }
  function isLight(c) { return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) > 140; }

  function findNav() {
    var nav = doc.querySelector('header nav') || doc.querySelector('nav');
    if (nav && nav.querySelectorAll('a').length >= 2) return nav;
    // fallback: pages that use a plain bar (e.g. .cu-nav) instead of <nav>
    var bar = doc.querySelector('.cu-nav');
    if (!bar) return null;
    var links = [].filter.call(bar.querySelectorAll('a'), function (a) {
      return !a.querySelector('img') && !a.classList.contains('cu-logo-link');
    });
    if (links.length < 2) return null;
    var n = doc.createElement('nav');
    n.className = 'cu-links';
    links.forEach(function (a) { n.appendChild(a); });
    bar.appendChild(n);
    return n;
  }

  function setupMenu() {
    var nav = findNav();
    if (!nav) return;
    var btn = doc.getElementById('navToggle');
    if (!btn) {
      btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'nav-toggle';
      btn.id = 'navToggle';
      btn.setAttribute('aria-label', 'Open menu');
      btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = '<span></span><span></span><span></span>';
      // keep order: logo | Book Now | menu button (button pushed to the right edge)
      var cta = [].filter.call(nav.parentNode.children, function (c) {
        return c !== nav && (c.matches('.btn-button') || c.querySelector('.btn-button'));
      })[0];
      if (cta) { cta.classList.add('nav-cta', 'nav-push'); cta.parentNode.insertBefore(btn, cta.nextSibling); }
      else { nav.parentNode.insertBefore(btn, nav); btn.classList.add('nav-push'); }
    }
    if (!nav.id) nav.id = 'siteNav';
    btn.setAttribute('aria-controls', nav.id);
    nav.classList.add('nav-collapsible');

    var light = isLight(rgb(nav.parentElement || doc.body));
    nav.classList.add(light ? 'nav-bg-light' : 'nav-bg-dark');
    btn.classList.add(light ? 'on-light' : 'on-dark');

    var bar = btn.closest('.whole-nav');       // index page keeps its own fixed bar
    var startY = 0;

    function place() {                          // panel sits right under the button
      if (nav.classList.contains('border')) return;
      var r = btn.getBoundingClientRect();
      nav.style.setProperty('--nav-panel-top', Math.round(r.bottom + 10) + 'px');
    }
    function setOpen(open) {
      if (open) { place(); startY = window.scrollY; }
      nav.classList.toggle('is-open', open);
      if (bar) bar.classList.toggle('nav-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { setOpen(!nav.classList.contains('is-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    doc.addEventListener('click', function (e) {
      if (nav.classList.contains('is-open') && !nav.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > BP) setOpen(false); else if (nav.classList.contains('is-open')) place(); });
    window.addEventListener('scroll', function () {
      if (nav.classList.contains('is-open') && !nav.classList.contains('border') && Math.abs(window.scrollY - startY) > 60) setOpen(false);
    }, { passive: true });

    // highlight the page you are on
    var here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    [].forEach.call(nav.querySelectorAll('a[href]'), function (a) {
      var p = (a.pathname.split('/').pop() || 'index.html').toLowerCase();
      if (p === here && !a.getAttribute('href').startsWith('#')) a.setAttribute('aria-current', 'page');
    });
  }

  // <button><a href>..</a></button> : tapping the button padding does nothing on iOS Safari.
  function fixButtonLinks() {
    [].forEach.call(doc.querySelectorAll('button'), function (b) {
      var a = b.querySelector(':scope > a[href]');
      if (!a || b.__linked) return;
      b.__linked = true;
      b.addEventListener('click', function (e) { if (!e.target.closest('a')) location.href = a.href; });
    });
  }

  function ready(fn) { doc.readyState === 'loading' ? doc.addEventListener('DOMContentLoaded', fn) : fn(); }
  ready(function () { setupMenu(); fixButtonLinks(); });
})();
