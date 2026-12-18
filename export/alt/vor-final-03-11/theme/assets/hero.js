/* hero stage bubbles (round 6): the soap bubbles float by CSS. This script only shows the one pause control
   (WCAG 2.2.2) and rests the bubbles while the hero is off screen or the tab is hidden. With reduced motion the
   CSS shows no bubbles, so the control stays hidden too. The class is-still pauses every bubble where it is. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('[data-hero-stage]').forEach((hero) => {
    const button = hero.querySelector('[data-bubbles-pause]');
    if (!button) return;
    let stopped = false;
    let visible = true;

    const apply = () => {
      hero.classList.toggle('is-still', stopped || !visible || document.hidden);
      button.setAttribute('aria-pressed', stopped ? 'true' : 'false');
      button.hidden = reduce.matches;
    };

    button.addEventListener('click', () => { stopped = !stopped; apply(); });
    document.addEventListener('visibilitychange', apply);
    if (reduce.addEventListener) reduce.addEventListener('change', apply);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; apply(); }, { threshold: 0 }).observe(hero);
    }
    button.hidden = false;
    apply();
  });
})();
