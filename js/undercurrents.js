(() => {
  'use strict';
  const element = id => document.getElementById(id);
  const review = element('review');
  const saving = element('saving');
  const ko = document.documentElement.lang === 'ko';
  const baseline = 40 + 20;
  const draft = 15;
  const minutes = value => ko ? value + '분' : value + ' min';

  function recalculate() {
    const check = review.valueAsNumber;
    const total = draft + check;
    const delta = baseline - total;
    element('review-bar').style.width = (100 * check / (draft + Number(review.max))) + '%';
    element('breakdown').textContent = draft + ' + ' + check + ' = ' + minutes(total);
    element('minutes').textContent = minutes(check);
    review.setAttribute('aria-valuetext', minutes(check));
    saving.toggleAttribute('data-extra', delta < 0);
    if (delta === 0) {
      saving.textContent = ko ? '두 방식의 소요시간이 같습니다' : 'Both methods take the same time';
    } else {
      saving.textContent = ko
        ? '한 건당 ' + minutes(Math.abs(delta)) + (delta > 0 ? ' 절감' : ' 추가')
        : Math.abs(delta) + (delta > 0 ? ' minutes saved' : ' extra minutes') + ' per report';
    }
  }

  review.addEventListener('input', recalculate);
  recalculate();
  element('controls').hidden = false;
})();
