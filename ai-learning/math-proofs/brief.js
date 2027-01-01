(() => {
  const slider = document.getElementById('turn');
  const line = document.querySelector('#needle line');
  const points = document.querySelectorAll('#needle circle');
  function turn() {
    const t = Number(slider.value) * Math.PI / 180;
    // Antipodal parameter values on the deltoid give endpoints four units apart.
    points.forEach((point, index) => {
      const k = index === 0 ? -2 : 2;
      const x = Math.cos(2*t) + k*Math.cos(t);
      const y = Math.sin(2*t) - k*Math.sin(t);
      point.setAttribute('cx', x);
      point.setAttribute('cy', y);
      line.setAttribute('x' + (index+1), x);
      line.setAttribute('y' + (index+1), y);
    });
    document.getElementById('angle').value = slider.value + '°';
    slider.setAttribute('aria-valuetext', slider.value + '도');
  }
  turn();
  slider.addEventListener('input', turn);
  slider.parentElement.hidden = false;

  const options = document.querySelectorAll('[data-view]');
  const papers = document.querySelectorAll('[data-kind]');
  const count = document.getElementById('count');
  function select(group, selected) {
    group.forEach(button => button.setAttribute('aria-pressed', String(button === selected)));
  }
  options.forEach(button => button.addEventListener('click', () => {
    select(options, button);
    let visible = 0;
    papers.forEach(row => {
      row.hidden = button.dataset.view !== 'all' && row.dataset.kind !== button.dataset.view;
      if (!row.hidden) visible++;
    });
    count.textContent = '총 ' + visible + '편';
  }));
  document.getElementById('filters').hidden = false;

  const answer = document.querySelector('.answer');
  const variants = document.querySelectorAll('.choices button');
  answer.textContent = '위에서 시험할 측정값을 선택하세요.';
  variants.forEach(button => button.addEventListener('click', () => {
    select(variants, button);
    const length = Number(button.value);
    const original = length <= 10;
    const summary = length < 10;
    if (original !== summary) {
      answer.textContent = '정답입니다. 10 mm는 원문의 허용 범위에 포함되지만, AI 요약에서는 제외됩니다. 경계값 하나로 두 조건의 차이를 확인했습니다.';
    } else {
      answer.textContent = length + ' mm는 두 문장 모두 ' + (original ? '허용합니다.' : '허용하지 않습니다.') + ' 허용 한계와 같은 값을 시험해 보세요.';
    }
  }));
  document.querySelector('.choices').hidden = false;
})();
