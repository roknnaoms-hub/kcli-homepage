// Static links work even if the optional filter is unavailable.
(() => {
  const bar = document.querySelector('.filters');
  if (!bar) return;
  const links = [...document.querySelectorAll('a[data-category]')];
  const buttons = [...bar.querySelectorAll('button')];
  const status = document.querySelector('[role=status]');
  function select(key) {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.group === key));
    for (const link of links) link.hidden = key !== 'all' && key !== link.dataset.category;
    const n = links.filter(a => !a.hidden).length;
    status.textContent = document.documentElement.lang === 'ko' ? '사례 '+n+'건' : n+' cases';
  }
  for (const b of buttons) b.addEventListener('click', () => select(b.dataset.group));
  bar.hidden = false;
})();
