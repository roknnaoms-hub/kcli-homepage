// Public, credential-free projection. No draft data or fallback dates in the page.
(() => {
  'use strict';
  const link = document.querySelector('[data-iso-notice]');
  const list = document.querySelector('[data-iso-sessions]');
  if (!link && !list) return;
  const en = document.documentElement.lang.startsWith('en');
  const endpoint = 'https://kcli-iso19011-records.roknaoms.chatgpt.site/api/iso19011-schedule';
  const date = new Intl.DateTimeFormat(en ? 'en-GB' : 'ko-KR', {
    timeZone: 'Asia/Seoul', year:'numeric', month:'long', day:'numeric'
  });
  const time = local => Date.parse(local + ':00+09:00');
  const day = local => date.format(time(local));
  const valid = local => typeof local === 'string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(local) && Number.isFinite(time(local));
  let latest = 0;
  function clear() {
    if (link) {link.hidden = true; link.querySelector('a').textContent = '';}
    if (list) {list.hidden = true; list.replaceChildren();}
  }
  function display(rows) {
    clear();
    if (!rows.length) return;
    if (link) {
      link.querySelector('a').textContent = day(rows[0].start) + (en ? ' · ISO 19011 training' : ' · ISO 19011 교육 안내');
      link.hidden = false;
    }
    if (list) {
      for (const item of rows) {
        const title = document.createElement('h3');
        const endDay = item.start.slice(0,10) === item.end.slice(0,10) ? '' : day(item.end) + ' ';
        title.textContent = day(item.start) + ' ' + item.start.slice(11) + ' – ' + endDay + item.end.slice(11) + ' KST';
        const note = document.createElement('p');
        note.textContent = en ? item.en : item.ko;
        list.append(title, note);
      }
      list.hidden = false;
    }
  }
  async function refresh() {
    const run = ++latest;
    try {
      const result = await fetch(endpoint, {credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
      if (!result.ok) throw new Error('unavailable');
      const {notices} = await result.json();
      if (run !== latest) return;
      display(notices.filter(n=>valid(n.start) && valid(n.end) && n.start < n.end &&
        time(n.end)>Date.now() && typeof n.ko==='string' && typeof n.en==='string' && n.ko.trim() && n.en.trim()));
    } catch { if (run === latest) clear(); }
  }
  refresh();
  window.addEventListener('pageshow', e => { if (e.persisted) {clear(); refresh();} });
  window.addEventListener('pagehide', () => {++latest; clear();});
  window.setInterval(() => {if (!document.hidden) refresh();}, 60000);
  document.addEventListener('visibilitychange', () => {if (!document.hidden) refresh();});
})();
