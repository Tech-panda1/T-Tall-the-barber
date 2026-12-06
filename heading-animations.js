/* Heading text animations for big headings (letter-by-letter) */

(function () {
  const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function wrapHeadingText(el) {
    const text = el.textContent || '';
    const trimmed = text.replace(/\s+/g, ' ').trim();
    if (!trimmed) return;

    el.setAttribute('data-heading-raw', trimmed);
    el.setAttribute('aria-label', trimmed);
    el.textContent = '';

    // Build spans per character so we can animate letters.
    // Keep spaces as non-breaking spaces.
    const frag = document.createDocumentFragment();
    for (const ch of trimmed) {
      const span = document.createElement('span');
      span.className = 'heading-char';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      frag.appendChild(span);
    }
    el.appendChild(frag);
  }

  function observeHeadings() {
    const headings = document.querySelectorAll(
      '[data-animate-heading="true"], .animate-heading, .animate-heading-letters'
    );

    if (!headings.length) return;

    headings.forEach((h) => {
      // Avoid re-wrapping if script runs multiple times.
      if (!h.dataset || h.dataset.headingWrapped === 'true') {
        wrapHeadingText(h);
        if (h.dataset) h.dataset.headingWrapped = 'true';
      }
    });

    if (prefersReducedMotion) {
      headings.forEach((h) => h.classList.add('heading-animate-in'));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('heading-animate-in');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.25 }
    );

    headings.forEach((h) => io.observe(h));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observeHeadings);
  } else {
    observeHeadings();
  }
})();

