/* Scroll reveal: fade + slight down motion */
(() => {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const revealSelector = '[data-scroll-reveal], .scroll-reveal';

  function applyState(el) {
    el.classList.add('reveal-init');
  }

  function setVisible(el) {
    el.classList.add('reveal-in');
    el.classList.remove('reveal-init');
  }

  function init() {
    const targets = document.querySelectorAll(revealSelector);

    targets.forEach(applyState);

    if (!targets.length) return;

    if (reduced) {
      targets.forEach(setVisible);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(entry.target);
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 }
    );

    targets.forEach((t) => io.observe(t));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

