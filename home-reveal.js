(() => {
  'use strict';

  const main = document.querySelector('.homepage main');
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  if (!main || !motion.matches || !('IntersectionObserver' in window)) return;

  const targets = main.querySelectorAll(
    '.home-service-standards-list, .home-activities-intro, .home-popular-inner, ' +
    '.steps-band > .container, .catalog-banner, .why-section > .container, .home-closing-panel'
  );
  let firstObservation = true;
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;

      observer.unobserve(target);
      if (!firstObservation && motion.matches && !target.matches(':focus-within')) {
        target.classList.add('home-is-revealing');
      }
    }
    firstObservation = false;
  }, { rootMargin: '0px 0px -16px' });

  function finishReveal(event) {
    if (event.animationName === 'home-section-enter') {
      event.target.classList.remove('home-is-revealing');
    }
  }

  main.addEventListener('animationend', finishReveal);
  main.addEventListener('animationcancel', finishReveal);
  targets.forEach(target => observer.observe(target));
})();
