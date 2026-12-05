(() => {
  'use strict';

  const directory = document.getElementById('urun-dizini');
  if (!directory) return;

  const search = directory.querySelector('#dizin-ara');
  const field = directory.querySelector('#dizin-alan');
  const controls = directory.querySelector('[data-directory-controls]');
  const clear = directory.querySelector('[data-directory-clear]');
  const status = directory.querySelector('[data-directory-status]');
  const empty = directory.querySelector('[data-directory-empty]');

  function normalize(text) {
    return text.toLocaleLowerCase('tr-TR')
      .normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i')
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  }

  const groups = Array.from(directory.querySelectorAll('[data-directory-group]'), group => ({
    group,
    entries: Array.from(group.querySelectorAll('[data-field]'), entry => ({
      entry,
      text: normalize(entry.querySelector('.directory-entry-title').textContent + ' ' + (entry.dataset.search || '')),
    })),
  }));

  function update() {
    const query = normalize(search.value);
    const terms = query ? query.split(' ') : [];
    let matched = 0;
    for (const { group, entries } of groups) {
      let groupMatches = 0;
      for (const { entry, text } of entries) {
        const shown = (!field.value || entry.dataset.field === field.value) &&
          terms.every(term => text.includes(term));
        entry.hidden = !shown;
        if (shown) groupMatches++;
      }
      group.hidden = groupMatches === 0;
      matched += groupMatches;
    }
    empty.hidden = matched !== 0;
    status.textContent = matched + ' başlık';
  }

  search.addEventListener('input', update);
  field.addEventListener('change', update);
  clear.addEventListener('click', () => {
    search.value = '';
    field.value = '';
    update();
    search.focus();
  });

  controls.hidden = false;
  update();
})();
