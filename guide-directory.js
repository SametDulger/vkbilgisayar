(() => {
  'use strict';

  const directory = document.querySelector('.guide-index');
  if (!directory) return;

  const controls = directory.querySelector('[data-guide-directory-controls]');
  const search = controls.querySelector('[data-guide-search]');
  const field = controls.querySelector('[data-guide-field]');
  const results = directory.querySelector('[data-guide-results]');
  const section = directory.querySelector('#guide-results');
  const heading = directory.querySelector('#guide-results-title');
  const count = directory.querySelector('[data-guide-count]');
  const empty = directory.querySelector('[data-guide-empty]');
  const clear = directory.querySelector('[data-guide-clear]');
  const pager = directory.querySelector('[data-guide-pagination]');
  const previous = pager.querySelector('[data-guide-prev]');
  const next = pager.querySelector('[data-guide-next]');
  const pageLabel = pager.querySelector('[data-guide-page]');
  const pageSize = 9;
  let page = 1;

  const normalize = (value) => value.toLocaleLowerCase('tr-TR')
    .normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').trim();

  // Index every guide once, including cards that other pages will hide.
  const entries = Array.from(results.querySelectorAll('.principle-card'), (card) => ({
    card,
    area: card.dataset.guideCategory,
    text: normalize([
      card.querySelector('h3').textContent,
      card.querySelector('p').textContent,
    ].join(' ')),
  }));

  function render() {
    const term = normalize(search.value);
    const area = field.value;
    let total = 0;
    const start = (page - 1) * pageSize;

    for (const { card, area: category, text } of entries) {
      const match = (!area || category === area) && text.includes(term);
      const visible = match && total >= start && total < start + pageSize;
      card.hidden = !visible;
      if (match) total += 1;
    }

    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    count.textContent = total + ' rehber';
    clear.hidden = !(term || area);
    results.hidden = total === 0;
    empty.hidden = total !== 0;
    pager.hidden = pageCount === 1;
    previous.disabled = page <= 1;
    next.disabled = page >= pageCount;
    pageLabel.textContent = 'Sayfa ' + page + ' / ' + pageCount;
  }

  function resetPage() {
    page = 1;
    render();
  }

  function turnPage(offset) {
    page += offset;
    render();
    heading.focus({ preventScroll: true });
    section.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  search.addEventListener('input', resetPage);
  field.addEventListener('change', resetPage);
  clear.addEventListener('click', () => {
    search.value = '';
    field.value = '';
    resetPage();
    search.focus();
  });
  previous.addEventListener('click', () => turnPage(-1));
  next.addEventListener('click', () => turnPage(1));

  render();
  controls.hidden = false;
})();
