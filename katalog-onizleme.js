(() => {
  'use strict';

  const slots = document.querySelectorAll('.catalog-pages noscript[data-catalog-page]');
  const deferImages = window.matchMedia('(max-width: 760px)').matches &&
    'IntersectionObserver' in window;
  const pending = new Map();
  const template = document.createElement('template');
  const placeholder = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%221104%22 height=%221560%22/%3E';

  for (const slot of slots) {
    template.innerHTML = slot.textContent.trim();
    const image = template.content.querySelector('img');
    if (deferImages) {
      pending.set(image, image.getAttribute('src'));
      image.src = placeholder;
    }
    slot.replaceWith(image);
  }

  if (!pending.size) return;

  // One mobile viewport of read-ahead keeps the next page ready during scrolling.
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !pending.has(target)) continue;
      target.loading = 'eager';
      target.src = pending.get(target);
      pending.delete(target);
      observer.unobserve(target);
    }
  }, { rootMargin: '760px 0px' });

  for (const image of pending.keys()) observer.observe(image);
})();
