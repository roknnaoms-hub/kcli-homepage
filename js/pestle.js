// KCLI classroom example. Values are in units of KRW 10,000.
(() => {
  const box = document.querySelector('#pestle-analysis .pestle-compare');
  if (!box) return;
  const en = document.documentElement.lang === 'en';
  const freight = box.querySelector('input');
  const overtime = 150;
  const money = n => en ? 'KRW ' + (n * 10000).toLocaleString('en-US') : n + '만 원';
  function recalculate() {
    const rate = freight.valueAsNumber;
    const single = rate + overtime;
    const split = rate * 2;
    const gap = money(Math.abs(single - split));
    const label = money(rate);
    freight.setAttribute('aria-valuetext', label);
    box.querySelector('[data-fare]').textContent = label;
    box.querySelector('[data-single]').textContent = money(single);
    box.querySelector('[data-split]').textContent = money(split);
    let outcome = en ? 'Both plans cost the same.' : '두 납품안의 비용이 같습니다.';
    if (single > split) {
      outcome = en ? 'Two shipments cost ' + gap + ' less.' : '분할 납품이 ' + gap + ' 더 저렴합니다.';
    } else if (single < split) {
      outcome = en ? 'One shipment costs ' + gap + ' less.' : '일괄 납품이 ' + gap + ' 더 저렴합니다.';
    }
    box.querySelector('output').textContent = outcome;
  }
  freight.addEventListener('input', recalculate);
  window.addEventListener('pageshow', recalculate);
  recalculate();
  box.hidden = false;
})();
