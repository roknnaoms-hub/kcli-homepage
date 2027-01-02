// The complete readings are static. Enhance only the two management strategy pages.
(() => {
  'use strict';
  // All three exercises and the expandable library are reachable without scripting.
  const workshop = document.querySelector('.strategy-workshop');
  const tablist = workshop?.querySelector('.strategy-tabs');
  const topics = tablist ? Array.from(tablist.querySelectorAll('a')) : [];
  const cases = topics.map(a => document.getElementById(a.hash.slice(1)));
  const library = document.getElementById('classic-library');
  if (library && document.documentElement.lang.startsWith('ko')) library.open = true;
  function showCase(index, setFragment = false) {
    topics.forEach((a,i) => {
      a.setAttribute('aria-selected', String(i === index));
      a.tabIndex = i === index ? 0 : -1;
      cases[i].hidden = i !== index;
    });
    if (setFragment) {
      const id = cases[index].id;
      history.replaceState(history.state, '', '#' + id);
      matchLanguage(id);
    }
  }
  function initCases() {
    if (!tablist || !topics.length || cases.some(el => !el)) return;
    tablist.setAttribute('role','tablist');
    topics.forEach((a,i) => {
      a.setAttribute('role','tab');
      a.setAttribute('aria-controls',cases[i].id);
      cases[i].setAttribute('role','tabpanel');
      cases[i].setAttribute('aria-labelledby',a.id);
      cases[i].tabIndex = 0;
      a.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showCase(i,true);
      });
      a.addEventListener('keydown', event => {
        const n=topics.length;
        const dest = {ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n, Home:0, End:n-1, ' ':i}[event.key];
        if (!Number.isInteger(dest)) return;
        event.preventDefault();
        showCase(dest,true);
        topics[dest].focus({preventScroll:true});
      });
    });
    showCase(0);
  }
  const reader = document.querySelector('.classic-reader');
  if (!reader) return;
  const en = document.documentElement.lang === 'en';
  const one = selector => reader.querySelector(selector);
  const books = [...reader.querySelectorAll('.classic-book')];
  const entries = [...reader.querySelectorAll('.classic-entry')];
  const tools = one('.classic-tools');
  const search = one('input');
  const group = one('.classic-filter');
  const menu = one('.classic-menu');
  const list = menu.querySelector('nav');
  const mobile = menu.querySelector('select');
  const output = one('output');
  const language = document.querySelector('header .language-switch');
  const clean = value => value.normalize('NFKC').toLowerCase().replace(/[\s·.,-]/g, '');
  const index = new Map(entries.map(el => [el, clean(el.textContent)]));
  const tabs = [...reader.querySelectorAll('.classic-switch a')];
  const sources = [...reader.querySelectorAll('[data-source]')];
  let book, current;

  // Keep the publication with the Sun Tzu sources when the reader switches tabs.
  const sunTzuLinks = one('.classic-foot .path-links[data-source="suntzu"]');
  if (sunTzuLinks) {
    const details = document.createElement('a');
    details.href = (en ? '../' : './') + 'director/#book-suntzu';
    details.textContent = en ? 'Sun Tzu for managers · KCLI' : '오명섭 저 · 21세기 인공지능시대 관리자를 위한 손자병법';
    const ebook = document.createElement('a');
    ebook.href = 'https://ebook-product.kyobobook.co.kr/dig/epd/ebook/E000013287788';
    ebook.hreflang = 'ko';
    ebook.target = '_top';
    ebook.textContent = en ? 'Kyobo eBook (Korean)' : '교보eBook에서 보기';
    sunTzuLinks.append(details, ebook);
  }


  for (const name of new Set(entries.map(el => el.dataset.family).filter(Boolean))) {
    group.add(new Option(name, name));
  }

  function matchLanguage(id) {
    if (language) language.href = (en ? '../../#' : './en/reading/#') + id;
  }

  function choose(entry, updateURL) {
    if (current !== entry) {
      if (current) current.querySelector('details').open = false;
      current = entry;
    }
    for (const el of entries) el.hidden = el !== current;
    for (const link of list.children) {
      if (current && link.hash === '#' + current.id) {
        link.setAttribute('aria-current', 'true');
        if (list.clientHeight) {
          const offset = link.offsetTop - list.scrollTop;
          if (offset < 0) list.scrollTop = link.offsetTop;
          if (offset + link.offsetHeight > list.clientHeight) {
            list.scrollTop = link.offsetTop + link.offsetHeight - list.clientHeight;
          }
        }
      } else link.removeAttribute('aria-current');
    }
    if (entry) mobile.value = entry.id;
    const id = entry?.id || book.id;
    if (updateURL) history.replaceState(history.state, '', '#' + id);
    matchLanguage(id);
  }

  function populate(preferred, updateURL = false) {
    const term = clean(search.value);
    const results = entries.filter(el => el.parentElement === book &&
      (!group.value || group.value === el.dataset.family) && (!term || index.get(el).includes(term)));
    list.replaceChildren();
    mobile.replaceChildren();
    for (const el of results) {
      const a = document.createElement('a');
      a.href = '#' + el.id;
      const n = document.createElement('span');
      n.textContent = el.id.slice(-2);
      a.append(n, ' ' + el.dataset.name);
      list.append(a);
      mobile.add(new Option(a.textContent, el.id));
    }
    menu.hidden = !results.length;
    one('.classic-text').hidden = !results.length;
    one('.classic-empty').hidden = !!results.length;
    output.textContent = results.length + ' / ' + book.children.length;
    choose(results.includes(preferred) ? preferred : results[0], updateURL);
  }

  function activate(target) {
    book = books.includes(target) ? target : target.parentElement;
    for (const el of books) el.hidden = el !== book;
    for (const link of tabs) {
      if (link.hash === '#' + book.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const el of sources) el.hidden = el.dataset.source !== book.id;
    search.value = group.value = '';
    group.hidden = book.id !== 'stratagems';
    populate(target);
  }

  function route() {
    const id = location.hash.slice(1);
    const target = document.getElementById(id);
    if (target && cases.includes(target)) {
      showCase(cases.indexOf(target));
      matchLanguage(id);
      workshop.scrollIntoView({block:'start',behavior:'instant'});
    } else if (id === 'classic-library' && library) {
      library.open = true;
      matchLanguage(id);
      library.scrollIntoView({block:'start',behavior:'instant'});
    } else if (books.includes(target) || entries.includes(target)) {
      if (library) library.open = true;
      activate(target);
      reader.scrollIntoView({block: 'start', behavior: 'instant'});
    } else if (id === 'management-strategy') {
      matchLanguage(id);
    } else if (en && language) {
      language.href = id === 'humanities' ? '../../#humanities' : '../../#learning-hub';
    }
  }

  search.addEventListener('input', () => populate(current, true));
  group.addEventListener('change', () => populate(current, true));
  mobile.addEventListener('change', () => choose(document.getElementById(mobile.value), true));
  list.addEventListener('click', e => {
    const link = e.target.closest('a');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    choose(document.getElementById(link.hash.slice(1)), true);
  });
  // Re-selecting the current fragment should also clear any filters.
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (e.defaultPrevented || !anchor || anchor.hash !== location.hash) return;
    const target = document.getElementById(anchor.hash.slice(1));
    if (books.includes(target) || entries.includes(target) || cases.includes(target) || target === library) {
      e.preventDefault();
      route();
    }
  });
  initCases();
  library?.addEventListener('toggle', () => {
    if (!library.open && library.contains(document.getElementById(location.hash.slice(1)))) {
      history.replaceState(history.state,'','#humanities');
      matchLanguage('humanities');
    }
  });
  reader.classList.add('enhanced');
  tools.hidden = false;
  const defaultLanguage = language?.href;
  activate(books[0]);
  if (language) language.href = defaultLanguage;
  window.addEventListener('hashchange', route);
  route();
  // Browser fragment positioning runs after deferred scripts on a direct visit.
  const initial = location.hash;
  const initialPanel = document.getElementById(initial.slice(1));
  const initialView = cases.includes(initialPanel) ? workshop :
    reader.contains(initialPanel) ? reader : initialPanel === library ? library : null;
  if (initialView) {
    window.addEventListener('load', () => requestAnimationFrame(() => {
      if (location.hash === initial) initialView.scrollIntoView({block: 'start', behavior: 'instant'});
    }), {once: true});
  }
})();
