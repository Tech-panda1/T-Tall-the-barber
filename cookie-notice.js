/* cookie-notice.js – small notice at the bottom of the page (shown once).
   Add to any page:  <script defer src="cookie-notice.js"></script>          */
(function () {
  var KEY = 'ttallCookieNotice';
  try { if (localStorage.getItem(KEY) === '1') return; } catch (e) {}

  function build() {
    var bar = document.createElement('div');
    bar.className = 'ck-banner';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie notice');
    bar.innerHTML =
      '<p class="ck-text">We only use essential cookies and browser storage to make this website work, for example to remember that you have seen our welcome message. ' +
      'Read our <a href="cookies.html">Cookies Policy</a>, <a href="privacy.html">Privacy Policy</a> and <a href="terms.html">Terms &amp; Conditions</a>.</p>' +
      '<button type="button" class="ck-btn">OK, got it</button>';
    document.body.appendChild(bar);

    function size() { document.documentElement.style.setProperty('--cookie-h', bar.offsetHeight + 'px'); }
    size();
    window.addEventListener('resize', size);

    bar.querySelector('.ck-btn').addEventListener('click', function () {
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      bar.remove();
      document.documentElement.style.removeProperty('--cookie-h');
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
