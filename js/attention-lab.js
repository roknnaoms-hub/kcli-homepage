// One query at the second position. All numbers are illustrative, with no model or network call.
(() => {
  'use strict';
  const lab = document.getElementById('attention-lab');
  if (!lab) return;
  const slider = lab.querySelector('#query-x');
  const mask = lab.querySelector('#mask');
  const rows = Array.from(lab.querySelectorAll('[data-key]'));
  const keys = rows.map(row => row.dataset.key.split(',').map(Number));
  const values = rows.map(row => Number(row.dataset.value));
  const ko = document.documentElement.lang === 'ko';
  function render() {
    const q = [Number(slider.value), 1];
    const logits = keys.map((k, i) => mask.checked && i > 1 ? -Infinity :
      k.reduce((dot, x, j) => dot + x * q[j], 0) / Math.sqrt(k.length));
    const max = Math.max(...logits);
    const unscaled = logits.map(s => Math.exp(s - max));
    const norm = unscaled.reduce((a, b) => a + b, 0);
    const weights = unscaled.map(n => n / norm);
    const output = weights.reduce((sum, weight, i) => sum + weight * values[i], 0);
    slider.setAttribute('aria-valuetext', 'q = (' + q.join(', ') + ')');
    lab.querySelector('#q-label').textContent = '(' + q.join(', ') + ')';
    rows.forEach((row, i) => {
      const blocked = logits[i] === -Infinity;
      row.classList.toggle('masked', blocked);
      row.querySelector('.scaled').textContent = blocked ? '−∞' : logits[i].toFixed(3);
      row.querySelector('.fill').style.width = (100 * weights[i]) + '%';
      row.querySelector('.percent').textContent = (weights[i] * 100).toFixed(1) + '%';
      row.querySelector('.part').textContent = (weights[i] * values[i]).toFixed(3);
    });
    lab.querySelector('#weighted-sum').textContent = output.toFixed(3);
    lab.querySelector('#mask-note').textContent = mask.checked ?
      (ko ? '세 번째 위치를 가리면 그 가중치가 0이 되고 앞의 두 위치가 합계 1을 나눠 갖습니다.' :
        'Masking position 3 gives it zero weight. The other two weights now sum to one.') :
      (ko ? '두 번째 위치에서 세 번째 위치까지 참조합니다. 미래를 가리면 출력이 어떻게 바뀔까요?' :
        'Position 2 can see position 3. What changes when you mask the future?');
  }
  slider.addEventListener('input', render);
  mask.addEventListener('change', render);
  lab.querySelector('#reset').addEventListener('click', () => {
    slider.value = slider.defaultValue;
    mask.checked = false;
    render();
  });
  window.addEventListener('pageshow', render);
  render();
  lab.querySelector('.controls').hidden = false;
})();
