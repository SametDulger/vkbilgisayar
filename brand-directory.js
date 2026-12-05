(() => {
  'use strict';

  const directory = document.querySelector('[data-brand-directory]');
  if (!directory) return;

  const controls = directory.querySelector('[data-brand-controls]');
  const search = directory.querySelector('#brandSearch');
  const field = directory.querySelector('#brandField');
  const list = directory.querySelector('#brand-list');
  const status = directory.querySelector('[data-brand-status]');
  const empty = directory.querySelector('#brandEmptyState');
  const clear = directory.querySelector('[data-brand-clear]');
  const reset = directory.querySelector('#brandReset');

  const normalize = (value) => value.toLocaleLowerCase('tr-TR')
    .normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i').trim();

  const entries = Array.from(list.querySelectorAll('[data-brand-result]'), (row) => ({
    row,
    name: normalize(row.dataset.brandName),
    areas: new Set(Array.from(row.querySelectorAll('[data-brand-area]'), (link) => link.dataset.brandArea)),
  }));
  const names = new Set(entries.map(({ name }) => name));

  function update() {
    const term = normalize(search.value);
    const area = field.value;
    // A complete brand name takes precedence over partial matches such as HP and HPE.
    const exact = names.has(term);
    let visible = 0;

    for (const { row, name, areas } of entries) {
      const matchesName = exact ? name === term : name.includes(term);
      const shown = matchesName && (!area || areas.has(area));
      row.hidden = !shown;
      if (shown) visible += 1;
    }

    list.hidden = visible === 0;
    empty.hidden = visible !== 0;
    clear.hidden = visible === 0 || !(term || area);
    status.textContent = visible + ' marka';
  }

  function clearSearch() {
    search.value = '';
    field.value = '';
    update();
    search.focus();
  }

  search.addEventListener('input', update);
  field.addEventListener('change', update);
  clear.addEventListener('click', clearSearch);
  reset.addEventListener('click', clearSearch);

  controls.hidden = false;
  update();
})();
