// Keep the full archive readable without scripts. With scripts, start at the latest edition.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const year = byId('year'), theme = byId('theme'), query = byId('query');
  const language = byId('language'), alternate = language.href;
  const en = document.documentElement.lang === 'en';
  const normalise = str => str.normalize('NFKC').toLowerCase().replace(/[^a-z0-9가-힣]+/g, '');
  const books = [...document.querySelectorAll('.edition')].map(el => ({
    el, year: el.dataset.year,
    rows: [...el.querySelectorAll('.record')].map(row => ({
      el: row, theme: row.dataset.c,
      text: normalise([el.querySelector('h3').textContent, row.querySelector('.terms').textContent,
        row.querySelector('.recordtext > p').textContent, row.querySelector('.category').textContent].join(' '))
    }))
  }));
  const latest = books[0].year;
  function display() {
    const needle = normalise(query.value);
    let count = 0;
    for (const book of books) {
      const matchYear = year.value === 'all' || book.year === year.value;
      let shown = 0;
      for (const row of book.rows) {
        const visible = matchYear && (theme.value === 'all' || theme.value === row.theme) && row.text.includes(needle);
        row.el.hidden = !visible;
        if (visible) shown++;
      }
      book.el.hidden = shown === 0;
      count += shown;
    }
    byId('empty').hidden = count > 0;
    byId('result').textContent = en ? 'Showing ' + count + ' of 190 entries' : '전체 190개 중 ' + count + '개 표시';
    language.href = alternate + location.search + location.hash;
  }
  let explicitYear = false;
  function readLocation() {
    const params = new URLSearchParams(location.search);
    explicitYear = params.has('year');
    const entry = byId(location.hash.slice(1));
    const target = entry?.classList.contains('record') ? entry : null;
    year.value = target ? target.closest('.edition').dataset.year : params.get('year') || latest;
    if (!year.value) year.value = latest;
    theme.value = target ? 'all' : params.get('theme') || 'all';
    if (!theme.value) theme.value = 'all';
    query.value = target ? '' : (params.get('q') || '').slice(0,90);
    display();
    if (target) requestAnimationFrame(() => target.scrollIntoView({block:'start'}));
  }
  function change(push = false, scroll = false) {
    const url = new URL(location.href);
    url.search = '';
    if (year.value !== latest || explicitYear) url.searchParams.set('year', year.value);
    if (theme.value !== 'all') url.searchParams.set('theme', theme.value);
    if (query.value.trim()) url.searchParams.set('q', query.value.trim());
    url.hash = 'archive';
    history[push ? 'pushState' : 'replaceState'](null, '', url);
    display();
    if (scroll) byId('archive').scrollIntoView();
  }
  byId('filters').hidden = false;
  year.addEventListener('change', () => { explicitYear = true; change(); });
  theme.addEventListener('change', () => {
    if (!explicitYear && theme.value !== 'all') year.value = 'all';
    change();
  });
  query.addEventListener('input', () => {
    if (query.value && !explicitYear) year.value = 'all';
    change();
  });
  byId('reset').addEventListener('click', () => {
    explicitYear = false; year.value = latest; theme.value = 'all'; query.value = ''; change();
  });
  document.querySelectorAll('[data-theme]').forEach(link => link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    theme.value = link.dataset.theme; year.value = 'all'; query.value = ''; change(true, true);
    theme.focus({preventScroll:true});
  }));
  // A cross-year link must reveal its hidden edition before the browser jumps to it.
  document.querySelectorAll('a[href^="#TK"]').forEach(link => link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    history.pushState(null, '', location.pathname + link.hash);
    readLocation();
    const item = byId(link.hash.slice(1));
    item.tabIndex = -1;
    item.focus({preventScroll:true});
  }));
  window.addEventListener('popstate', readLocation);
  window.addEventListener('hashchange', readLocation);
  readLocation();
})();