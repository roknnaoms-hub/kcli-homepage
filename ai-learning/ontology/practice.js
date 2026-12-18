(() => {
  'use strict';
  const controls = document.getElementById('filter');
  const reports = Array.from(document.querySelectorAll('#records tr'), row => ({
    row,
    unit: row.dataset.unit,
    groups: Array.from(row.querySelectorAll('td'), cell => cell.textContent.match(/[MFU]\d{2}/g) || [])
  }));
  const counts = document.querySelectorAll('.totals dd');
  function refresh() {
    const scope = controls.querySelector('input:checked').value;
    const groups = Array.from(counts, () => new Set());
    let units = 0, entries = 0;
    for (const {row, unit, groups: detections} of reports) {
      row.hidden = scope !== 'all' && unit !== scope;
      if (row.hidden) continue;
      units++;
      detections.forEach((ids, i) => {
        entries += ids.length;
        ids.forEach(id => groups[i].add(id));
      });
    }
    const unique = new Set(groups.flatMap(group => [...group])).size;
    counts.forEach((cell, i) => { cell.textContent = groups[i].size + '척'; });
    document.getElementById('unitCount').textContent = (scope === 'all' ? '임무 함정 ' : '선택한 함정 ') + units + '척';
    document.getElementById('total').textContent = '보고 ' + entries + '건 → 선박 ' + unique + '척';
    document.getElementById('reason').textContent = entries > unique
      ? '상선 M03의 보고 두 건을 한 척으로 합쳤습니다. 미식별선박 U01도 존재가 확인된 한 척으로 셉니다.'
      : '선택한 함정 안에서는 중복이 없습니다. 전체 함정을 선택하면 다른 함정의 M03 기록과 비교할 수 있습니다.';
  }
  controls.addEventListener('change', refresh);
  window.addEventListener('pageshow', refresh);
  refresh();
  controls.hidden = false;
})();

// Each example shows the result of validating and querying that variant of fleet.ttl.
(() => {
  'use strict';
  const choice = document.getElementById('case-choice');
  if (!choice) return;
  const panels = document.querySelectorAll('#validation [data-case]');
  function selectCase() {
    const selected = choice.querySelector('input:checked').value;
    for (const panel of panels) panel.hidden = panel.dataset.case !== selected;
  }
  choice.addEventListener('change', selectCase);
  window.addEventListener('pageshow', selectCase);
  selectCase();
  choice.hidden = false;
})();
