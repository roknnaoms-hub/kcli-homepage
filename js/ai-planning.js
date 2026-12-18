(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const lang = document.querySelector('.lang');
  const topics = [...document.querySelectorAll('.topics a')];
  function matchLanguage() {
    lang.hash = document.getElementById(location.hash.slice(1)) ? location.hash : '';
  }
  matchLanguage();
  window.addEventListener('hashchange', matchLanguage);

  const sections = topics.map(a => document.getElementById(a.hash.slice(1)));
  function highlight() {
    const y = document.querySelector('.topics').offsetHeight + 32;
    let current = 0;
    sections.forEach((section, i) => { if (section.getBoundingClientRect().top <= y) current = i; });
    topics.forEach((a, i) => {
      if (i === current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', highlight, {passive: true});
  window.addEventListener('resize', highlight);
  window.addEventListener('pageshow', highlight);
  highlight();

  const quiz = document.querySelector('.quiz');
  const feedback = document.querySelector('.feedback');
  const buttons = quiz.querySelectorAll('button');
  for (const button of buttons) button.addEventListener('click', () => {
    const hold = button.dataset.choice === 'hold';
    buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    feedback.hidden = false;
    feedback.textContent = en
      ? (hold ? 'Correct. ' : 'Check the units. ') + '1.8 MWh = 1,800 kWh. Accepting 1.8 kWh would record just one thousandth of the actual use. Correct the unit and obtain approval first.'
      : (hold ? '맞습니다. ' : '단위를 확인하세요. ') + '1.8 MWh는 1,800 kWh입니다. 그대로 합산하면 실제의 1,000분의 1만 반영됩니다. 값을 정정하고 담당자 승인을 받으세요.';
  });
  quiz.hidden = false;

  const checks = document.querySelector('.checks');
  const result = checks.querySelector('output');
  const count = checks.querySelectorAll('fieldset').length;
  function update() {
    const answers = [...checks.querySelectorAll('input:checked')];
    const remaining = count - answers.length;
    if (remaining) {
      result.textContent = en ? answers.length + ' of ' + count + ' answered' : count + '개 중 ' + answers.length + '개 응답';
    } else if (answers.every(a => a.value === 'yes')) {
      result.textContent = en ? 'Consider ISMP. Define detailed requirements and acceptance criteria.' : 'ISMP 검토 가능 · 상세 요구사항과 인수시험 기준을 작성해 보세요.';
    } else {
      result.textContent = en ? 'Start with ISP. Clarify the items marked No and refine the target model.' : 'ISP 우선 검토 · ‘아니요’로 표시한 항목을 보완하고 목표모델을 구체화하세요.';
    }
  }
  checks.addEventListener('change', update);
  checks.querySelector('button').addEventListener('click', () => {
    checks.querySelectorAll('input').forEach(input => { input.checked = false; });
    update();
    checks.querySelector('input').focus();
  });
  checks.hidden = false;
  window.addEventListener('pageshow', update);
  update();
})();
