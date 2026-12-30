'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const script = new vm.Script(fs.readFileSync('js/app.js', 'utf8'));
const project = 'https://roknnaoms-hub.github.io/kcli-homepage/';
const lms = 'https://kcli-iso19011-records.roknaoms.chatgpt.site/classroom';

// Capture navigation at startup before a browser could follow a second redirect.
for (const lang of ['ko', 'en']) {
  const path = lang === 'en' ? 'en/' : '';
  const canonical = project + path;
  for (const base of ['http://www.kcli.ai.kr/', 'https://www.kcli.ai.kr/', project, 'http://kcli.ai.kr/']) {
    const location = new URL(path + '?topic=quality#contact', base);
    const nav = [];
    location.replace = href => nav.push(href);
    const login = {href: lms};
    const window = {location, addEventListener() {}};
    window.self = window.top = window;
    const document = {
      documentElement: {lang, classList: {add() {}}},
      querySelector: key => key === 'link[rel="canonical"]' ? {href: canonical} : null,
      querySelectorAll: key => key === 'a[href]' ? [login] : [],
      createElement: () => ({style: {}, setAttribute() {}, append() {}}),
      body: {prepend() {}}, getElementById: () => null, addEventListener() {}
    };
    script.runInNewContext({window, document, location, URL, URLSearchParams});
    assert.deepEqual(nav, base === 'http://kcli.ai.kr/' ? [canonical + '#contact'] : [], location.href);
    assert.equal(login.target, '_top');
    assert.equal(login.href, lms);
  }
}
console.log('Passed: 8 URL and language cases including www HTTP, HTTPS, apex and LMS.');
