(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const fees = document.getElementById('fees');
  const inputs = Array.from(fees.querySelectorAll('input[data-fee]'));
  const total = fees.querySelector('output');
  const clear = fees.querySelector('button');
  const format = new Intl.NumberFormat(en ? 'en-GB' : 'ko-KR');
  const pack = fees.querySelector('#member-package');
  const core = inputs.filter(item => item.hasAttribute('data-package'));
  if (pack && core.length === 4) {
    pack.parentElement.hidden = false;
    pack.addEventListener('change', () => {
      if (pack.checked) core.forEach(item => { item.checked = true; });
    });
  }
  function update() {
    const chosen = inputs.filter(item => item.checked);
    const subtotal = chosen.reduce((sum, item) => sum + Number(item.dataset.fee), 0);
    if (pack && (core.length !== 4 || !core.every(item => item.checked))) pack.checked = false;
    const discount = pack?.checked ? 150000 : 0;
    const amount = subtotal - discount;
    const count = chosen.length;
    total.textContent = en
      ? count + (count === 1 ? ' course' : ' courses') + ' · KRW ' + format.format(amount)
      : count + '개 과정 · ' + format.format(amount) + '원';
    if (discount) total.textContent += en ? ' (member discount applied)' : ' (회원 할인 적용)';
    clear.disabled = count === 0;
  }
  fees.addEventListener('change', update);
  clear.addEventListener('click', () => {
    inputs.forEach(item => { item.checked = false; });
    update();
    inputs[0].focus();
  });
  window.addEventListener('pageshow', update);
  update();
  fees.classList.add('interactive');
  fees.querySelector('[data-tools]').hidden = false;
  const alternate = document.querySelector('header [hreflang]');
  function keepSection() {
    alternate.hash = document.getElementById(location.hash.slice(1)) ? location.hash : '';
  }
  keepSection();
  window.addEventListener('hashchange', keepSection);
})();
