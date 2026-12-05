(() => {
  'use strict';

  const hero = document.getElementById('ana-sayfa-slider');
  if (!hero) return;

  const photos = Array.from(hero.querySelectorAll('.sector-hero-photo'));
  const slides = Array.from(hero.querySelectorAll('.sector-hero-slide'));
  const controls = hero.querySelector('.sector-hero-controls');
  const dots = Array.from(controls.querySelectorAll('[data-slide]'));
  const rotation = controls.querySelector('[data-rotation]');
  const status = hero.querySelector('[data-slide-status]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const images = new Map();
  const interval = 8000;
  let current = 0;
  let requested = current;
  let requestId = 0;
  let pendingRotation = false;
  let rotationTimer;
  let imageTimer;
  let rotating = !reducedMotion.matches;
  let pointerOver = false;
  let restingOnRotation = false;
  let inView = true;
  let touchStart;

  function prepareImage(index) {
    const layer = photos[index];
    const { image: source, imageSrcset, imageSizes } = layer.dataset;
    if (!source) return Promise.resolve();
    if (!images.has(layer)) {
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      if (imageSrcset) {
        image.sizes = imageSizes;
        image.srcset = imageSrcset;
      }
      image.src = source;
      const loading = image.decode().then(() => layer.append(image)).catch(() => images.delete(layer));
      images.set(layer, loading);
    }
    return images.get(layer);
  }

  function clearTimers() {
    window.clearTimeout(rotationTimer);
    window.clearTimeout(imageTimer);
  }

  function scheduleRotation() {
    clearTimers();
    if (!rotating || pointerOver || restingOnRotation || !inView || document.hidden || requested !== current) return;

    const next = (current + 1) % slides.length;
    imageTimer = window.setTimeout(() => prepareImage(next), 2200);
    rotationTimer = window.setTimeout(() => showSlide(next, false), interval);
  }

  function setRotation(enabled) {
    rotating = enabled;
    if (!enabled && pendingRotation) {
      requestId += 1;
      requested = current;
      pendingRotation = false;
    }
    const label = enabled ? 'Slaytları duraklat' : 'Slaytları oynat';
    rotation.dataset.rotation = enabled ? 'playing' : 'paused';
    rotation.setAttribute('aria-label', label);
    rotation.title = label;
    scheduleRotation();
  }

  async function showSlide(index, manual) {
    clearTimers();
    requested = (index + slides.length) % slides.length;
    const next = requested;
    const id = ++requestId;
    pendingRotation = !manual && next !== current;

    if (next === current) {
      scheduleRotation();
      return;
    }

    await prepareImage(next);
    if (id !== requestId) return;

    photos[current].classList.remove('is-active');
    slides[current].classList.remove('is-active');
    slides[current].setAttribute('aria-hidden', 'true');
    dots[current].removeAttribute('aria-current');

    current = next;
    photos[current].classList.add('is-active');
    slides[current].classList.add('is-active');
    slides[current].removeAttribute('aria-hidden');
    dots[current].setAttribute('aria-current', 'true');
    pendingRotation = false;
    if (manual) status.textContent = dots[current].getAttribute('aria-label');
    scheduleRotation();
  }

  function selectSlide(index) {
    setRotation(false);
    showSlide(index, true);
  }

  dots.forEach((dot, index) => dot.addEventListener('click', () => selectSlide(index)));
  controls.querySelector('[data-previous]').addEventListener('click', () => selectSlide(requested - 1));
  controls.querySelector('[data-next]').addEventListener('click', () => selectSlide(requested + 1));
  rotation.addEventListener('click', () => {
    if (!rotating) {
      pointerOver = false;
      restingOnRotation = false;
    }
    setRotation(!rotating);
  });

  controls.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const targets = { ArrowLeft: requested - 1, ArrowRight: requested + 1, Home: 0, End: slides.length - 1 };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    selectSlide(targets[event.key]);
  });

  hero.addEventListener('focusin', event => {
    if (event.target === rotation) {
      restingOnRotation = true;
      scheduleRotation();
    } else {
      setRotation(false);
    }
  });
  rotation.addEventListener('focusout', () => {
    restingOnRotation = false;
    scheduleRotation();
  });

  hero.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    pointerOver = true;
    scheduleRotation();
  });
  hero.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    pointerOver = false;
    scheduleRotation();
  });
  hero.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary || event.target.closest('a, button')) return;
    touchStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  hero.addEventListener('pointerup', event => {
    if (!touchStart || event.pointerId !== touchStart.id) return;
    const horizontal = event.clientX - touchStart.x;
    const vertical = Math.abs(event.clientY - touchStart.y);
    touchStart = undefined;
    if (Math.abs(horizontal) >= 48 && Math.abs(horizontal) > vertical * 1.35) {
      selectSlide(requested + (horizontal < 0 ? 1 : -1));
    }
  });
  hero.addEventListener('pointercancel', () => { touchStart = undefined; });

  document.addEventListener('visibilitychange', scheduleRotation);
  reducedMotion.addEventListener('change', event => {
    if (event.matches) setRotation(false);
  });

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    scheduleRotation();
  }).observe(hero);

  controls.hidden = false;
  setRotation(rotating);
})();
