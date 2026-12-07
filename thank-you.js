/* =====================================================================
   thank-you.js  –  "Thank you" pop-up for when a booking is finished
   ---------------------------------------------------------------------
   1) Add to booking.html:      <script defer src="thank-you.js"></script>
   2) Call it at the moment the booking is complete (any ONE of these):

        document.dispatchEvent(new CustomEvent('ttall:booking-complete', {
          detail: { name: 'Sipho', service: 'Fade', store: 'Turfloop',
                    date: '2026-12-12', time: '10:00' }      // all optional
        }));

      or  TtallThankYou.show({ name: 'Sipho', service: 'Fade' });

      or send the customer back to  booking.html?booked=1&name=Sipho&service=Fade
      (for example after a payment page) and the pop-up opens by itself.
   ===================================================================== */
(function () {
  var doc = document, overlay, lastFocus;

  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function niceDate(v) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return v;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return isNaN(d) ? v : d.toLocaleDateString('en-ZA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  function build(d) {
    var o = el('div', 'ty-overlay');
    o.setAttribute('aria-hidden', 'true');

    var m = el('div', 'ty-modal');
    m.setAttribute('role', 'dialog');
    m.setAttribute('aria-modal', 'true');
    m.setAttribute('aria-labelledby', 'tyTitle');
    m.setAttribute('aria-describedby', 'tyText');

    var icon = el('div', 'ty-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<svg viewBox="0 0 52 52" width="52" height="52"><circle cx="26" cy="26" r="25" fill="none" stroke="currentColor" stroke-width="2"/><path class="ty-tick" d="M15 27l8 8 14-16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    m.appendChild(icon);

    var name = (d.name || '').trim();
    var title = el('h2', 'ty-title', name ? 'Thank you, ' + name + '!' : 'Thank you!');
    title.id = 'tyTitle';
    m.appendChild(title);

    var text = el('p', 'ty-text', 'Thank you for booking with T Tall Haircuts. We have received your booking and we look forward to seeing you.');
    text.id = 'tyText';
    m.appendChild(text);

    var rows = [['Service', d.service], ['Store', d.store], ['Date', niceDate(d.date)], ['Time', d.time]].filter(function (r) { return r[1]; });
    if (rows.length) {
      var dl = el('dl', 'ty-details');
      rows.forEach(function (r) { dl.appendChild(el('dt', '', r[0])); dl.appendChild(el('dd', '', r[1])); });
      m.appendChild(dl);
    }

    var tips = el('ul', 'ty-tips');
    tips.appendChild(el('li', '', 'Please arrive 5\u201310 minutes before your appointment.'));
    tips.appendChild(el('li', '', 'Need to cancel or reschedule? Please give at least 24 hours\u2019 notice.'));
    m.appendChild(tips);

    var terms = el('p', 'ty-small');
    terms.appendChild(doc.createTextNode('See our '));
    var a = el('a', '', 'Terms & Conditions');
    a.href = 'terms.html';
    terms.appendChild(a);
    terms.appendChild(doc.createTextNode(' for the deposit, cancellation and rescheduling policy.'));
    m.appendChild(terms);

    var actions = el('div', 'ty-actions');
    var home = el('a', 'ty-btn ty-btn-primary', 'Back to home');
    home.href = 'index.html';
    var close = el('button', 'ty-btn ty-btn-secondary', 'Close');
    close.type = 'button';
    close.addEventListener('click', hide);
    actions.appendChild(home);
    actions.appendChild(close);
    m.appendChild(actions);

    o.appendChild(m);
    o.addEventListener('click', function (e) { if (e.target === o) hide(); });
    return o;
  }

  function onKey(e) {
    if (e.key === 'Escape') { hide(); return; }
    if (e.key !== 'Tab' || !overlay) return;         // keep keyboard focus inside the pop-up
    var f = overlay.querySelectorAll('a[href], button');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function show(details) {
    hide();
    lastFocus = doc.activeElement;
    overlay = build(details || {});
    doc.body.appendChild(overlay);
    requestAnimationFrame(function () {
      overlay.classList.add('ty-open');
      overlay.setAttribute('aria-hidden', 'false');
      doc.body.classList.add('popup-lock');
      var primary = overlay.querySelector('.ty-btn-primary');
      if (primary) primary.focus();
    });
    doc.addEventListener('keydown', onKey);
  }

  function hide() {
    if (!overlay) return;
    overlay.remove();
    overlay = null;
    doc.body.classList.remove('popup-lock');
    doc.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  window.TtallThankYou = { show: show, hide: hide };
  doc.addEventListener('ttall:booking-complete', function (e) { show((e && e.detail) || {}); });

  // opened by link:  booking.html?booked=1&name=...&service=...
  function fromUrl() {
    var q = new URLSearchParams(location.search);
    if (q.get('booked') !== '1') return;
    show({ name: q.get('name'), service: q.get('service'), store: q.get('store'), date: q.get('date'), time: q.get('time') });
    if (history.replaceState) {                      // so a refresh doesn't show it again
      ['booked', 'name', 'service', 'store', 'date', 'time'].forEach(function (k) { q.delete(k); });
      var rest = q.toString();
      history.replaceState(null, '', location.pathname + (rest ? '?' + rest : '') + location.hash);
    }
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', fromUrl); else fromUrl();
})();
