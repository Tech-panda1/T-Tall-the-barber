/* T-tall Haircuts: app install support
   1) registers the service worker (offline support)
   2) shows a small "Install app" bar:
      - Android / Chrome: an Install button
      - iPhone / iPad: a tip on how to Add to Home Screen
   Change the text below if you like. */
(function () {
    var TEXT_ANDROID = 'Install the T-tall app';
    var TEXT_IOS = 'Install this app: tap Share, then "Add to Home Screen"';

    /* offline support (needs https or localhost, so it is skipped when opened as a file) */
    if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
        window.addEventListener('load', function () {
            navigator.serviceWorker.register('sw.js').catch(function () {});
        });
    }

    var KEY = 'ttallInstallDismissed';
    function dismissed() {
        try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
    }
    function rememberDismissed() {
        try { localStorage.setItem(KEY, '1'); } catch (e) {}
    }

    /* already installed? then show nothing */
    var installed = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
                    window.navigator.standalone === true;
    if (installed || dismissed()) return;

    var bar = null;
    var installBtn = null;
    var deferredPrompt = null;

    function build(text, withButton) {
        if (bar) return;
        bar = document.createElement('div');
        bar.className = 'pwa-install';
        bar.setAttribute('role', 'region');
        bar.setAttribute('aria-label', 'Install app');

        var label = document.createElement('span');
        label.className = 'pwa-install-text';
        label.textContent = text;
        bar.appendChild(label);

        if (withButton) {
            installBtn = document.createElement('button');
            installBtn.type = 'button';
            installBtn.className = 'pwa-install-btn';
            installBtn.textContent = 'Install';
            installBtn.addEventListener('click', function () {
                if (!deferredPrompt) return;
                deferredPrompt.prompt();
                deferredPrompt.userChoice.then(function () {
                    deferredPrompt = null;
                    hide();
                });
            });
            bar.appendChild(installBtn);
        }

        var close = document.createElement('button');
        close.type = 'button';
        close.className = 'pwa-install-close';
        close.setAttribute('aria-label', 'Close');
        close.textContent = '×';
        close.addEventListener('click', function () {
            rememberDismissed();
            hide();
        });
        bar.appendChild(close);

        document.body.appendChild(bar);
    }

    function hide() {
        if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
        bar = null;
    }

    /* Android / desktop Chrome */
    window.addEventListener('beforeinstallprompt', function (e) {
        e.preventDefault();
        deferredPrompt = e;
        build(TEXT_ANDROID, true);
    });
    window.addEventListener('appinstalled', function () {
        deferredPrompt = null;
        hide();
    });

    /* iPhone / iPad (Safari has no install button, so we show how to do it) */
    var ua = window.navigator.userAgent || '';
    var isIOS = /iphone|ipad|ipod/i.test(ua) ||
                (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
    if (isIOS) {
        window.addEventListener('load', function () {
            setTimeout(function () {
                if (!dismissed()) build(TEXT_IOS, false);
            }, 3000);
        });
    }
})();
