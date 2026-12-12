(() => {
  const directory = document.querySelector('#audit-codes .sector-directory');
  if (!directory) return;
  const search = directory.querySelector('#sector-search');
  const results = directory.querySelector('.sector-results');
  const count = directory.querySelector('.sector-count');
  const empty = directory.querySelector('.sector-empty');
  const expand = directory.querySelector('.sector-expand');
  const ko = document.documentElement.lang === 'ko';
  const normalise = value => value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const entries = Array.from(directory.querySelectorAll('tbody tr'), row => ({
    row,
    number: Number(row.cells[0].textContent),
    words: normalise(row.cells[1].textContent + ' ' + row.cells[2].textContent + ' ' + row.dataset.keywords)
  }));

  function setExpanded(open) {
    results.classList.toggle('is-expanded', open);
    expand.setAttribute('aria-expanded', String(open));
    expand.textContent = open ? expand.dataset.collapse : expand.dataset.expand;
  }
  function filterCodes() {
    const query = search.value.normalize('NFKC').trim();
    const number = query.match(/^(?:IAF\s*)?(?:코드|code)?\s*#?\s*(\d{1,2})\s*번?$/i);
    const terms = query.split(/\s+/).map(normalise).filter(Boolean);
    let matches = 0;
    for (const entry of entries) {
      const match = number ? entry.number === Number(number[1]) :
        terms.every(term => term === 'it' || term === 'sw' ? entry.number === 33 : entry.words.includes(term));
      entry.row.hidden = !match;
      if (match) matches++;
    }
    count.textContent = ko ? (query ? matches + ' / ' + entries.length + '개' : '전체 ' + entries.length + '개')
      : (query ? matches + ' of ' + entries.length : 'All ' + entries.length + ' codes');
    empty.hidden = matches !== 0;
    results.scrollTop = 0;
    setExpanded(false);
    expand.hidden = results.scrollHeight <= results.clientHeight + 1;
  }

  search.addEventListener('input', filterCodes);
  directory.querySelector('.sector-reset').addEventListener('click', () => {
    search.value = '';
    filterCodes();
    search.focus();
  });
  expand.addEventListener('click', () => {
    const open = expand.getAttribute('aria-expanded') !== 'true';
    setExpanded(open);
    if (!open) {
      results.scrollTop = 0;
      search.focus({ preventScroll: true });
      directory.scrollIntoView({ block: 'start' });
    }
  });
  directory.querySelector('.sector-controls').hidden = false;
  filterCodes();
})();
