// Public, editorial examples only. A visitor explicitly selects a topic.
// Each entry gives a short label, a workplace question, a learning goal and a question for KCLI.
const trainingFit = (() => {
  'use strict';
  const items = [];
  function add(key, number, ko, en, example, englishExample = example) {
    items.push({key, number, ko, en, example:example || './paths/'+key+'/', englishExample:englishExample || './paths/'+key+'/'});
  }
  // BEGIN generated cases
  add('repeat-claims',9001,
    ["품질 · 반복되는 고객 불만","답변은 빨라졌는데 왜 같은 불만이 다시 들어올까요?","응답 시간만 보면 해결하지 못한 문제가 가려집니다. ISO 9001 교육에서는 업무 절차와 성과를 함께 봅니다. 최초 답변과 재접수 사유를 대조해 어느 단계를 고칠지 찾아보세요.","반복되는 고객 불만의 원인을 찾고 개선 효과를 확인하는 방법을 배우고 싶습니다. 재접수 기록을 분석하는 실습이 있을까요?"],
    ["Quality · repeat complaints","Why do customers call back even when we reply faster?","A fast response can leave the problem unresolved. ISO 9001 training connects processes to results. Compare the first reply with the reason for reopening the case to see which step needs work.","I want to identify causes of repeat complaints and check whether changes work. Can I practise analysing reopened cases?"]);
  add('evidence',19011,
    ["심사 실무 · 증거와 판단","서명이 없으면 점검도 안 한 걸까요?","서명 누락과 점검 누락은 후속 조치가 다릅니다. 서명 요건, 설비 이력과 면담 내용을 대조해 확인한 사실만 심사보고서에 쓰는 연습을 해 보세요.","심사에서 확인한 사실과 추정을 구분하고 싶습니다. 면담과 기록을 대조해 심사보고서를 작성해 볼 수 있을까요?"],
    ["Auditing · evidence","Does a missing signature mean nobody inspected the equipment?","A missing signature and a missed inspection call for different actions. Compare the signing rule, equipment log and interview notes before writing a finding.","I want to distinguish evidence from assumptions. Can I practise comparing interviews with records and writing an audit finding?"]);
  add('ai-review',42001,
    ["인공지능 · AI 보고서 검토","AI가 쓴 보고서에 내 이름으로 결재해도 될까요?","일부 자료만 읽은 AI가 “모든 협력사”라고 쓸 수 있습니다. 원문과 결론을 대조해 사람이 수정할 문장과 승인 근거를 기록하는 법을 익혀 보세요.","AI 보고서에서 근거가 부족한 문장을 찾고 싶습니다. 검토 기준과 승인 기록을 만드는 실습이 있을까요?"],
    ["AI · reviewing reports","Would you sign a report written by AI?","An AI draft can say “all suppliers” after seeing just a few records. Compare the claim with the source, revise the wording and document why you approve it.","I want to spot unsupported statements in AI reports. Can I practise defining review criteria and recording approval decisions?"]);
  add('energy',14001,
    ["환경 · 에너지 절감 효과","전력 사용량이 줄면 설비 교체 효과가 입증될까요?","생산량이 줄어도 전력 사용량은 감소합니다. 가동 조건을 맞춰 총사용량과 제품 한 개당 사용량을 비교하면 개선 효과를 설명하기 쉬워집니다.","생산량 변화와 에너지 절감 효과를 구분하고 싶습니다. 환경 성과지표를 선정하고 검토하는 방법을 배울 수 있을까요?"],
    ["Environment · energy savings","Did the new equipment really save energy?","Lower output can also cut electricity use. Learn to compare total consumption and energy per unit under similar operating conditions.","I want to separate energy savings from changes in output. Can I learn to select and review environmental indicators?"]);
  add('near-miss',45001,
    ["안전보건 · 아차사고 재발","통로를 정리했는데 왜 야간조에서 또 사고가 날 뻔했을까요?","낮에 찍은 사진에는 밤의 작업 조건이 보이지 않습니다. 교대조 의견과 현장 기록을 대조해 조치 후에도 남은 위험을 찾는 연습을 해 보세요.","같은 장소에서 아차사고가 반복되는 이유를 파악하고 싶습니다. 조치 전후의 위험을 비교하는 실습이 있을까요?"],
    ["Workplace safety · near misses","Why did another near miss occur after the walkway was cleared?","Daytime photos miss night-shift conditions. Compare observations with feedback from each shift to identify risks that remain after a change.","I want to understand recurring near misses. Can I practise reviewing risk before and after corrective action?"]);
  add('continuity',22301,
    ["업무연속성 · 장애와 복구","서버는 켜졌는데 주문을 전달할 수 없다면 복구된 걸까요?","시스템 가동 시각만으로는 고객이 언제 서비스를 다시 쓸 수 있는지 알기 어렵습니다. 주문부터 출하까지 꼭 필요한 단계와 업무 재개 기준을 정해 보세요.","시스템 복구와 실제 업무 재개를 구분하고 싶습니다. 업무영향분석과 복구 목표 설정을 모의훈련으로 배울 수 있을까요?"],
    ["Continuity · service recovery","The server is back, but can dispatch receive orders?","Server uptime alone cannot tell you when customers have service again. Map the steps from order to dispatch and set criteria for resuming work.","I want to distinguish a system restart from business recovery. Does the course cover impact analysis and recovery objectives through an exercise?"]);
  add('access-review',27001,
    ["정보보안 · 접근권한 관리","인사이동 후에도 이전 부서의 자료가 보인다면요?","새 권한을 줬다는 기록만으로는 이전 권한이 사라졌는지 알 수 없습니다. 발령일과 권한 회수 기록을 대조하고 예외 승인 기한을 확인해 보세요.","인사이동 후 남는 접근권한을 점검하고 싶습니다. 권한 회수와 예외 승인 기록을 검토하는 실습이 있을까요?"],
    ["Security · access rights","Can transferred staff still see their old department’s files?","Granting new permissions tells you little about old ones. Compare transfer dates with revocation records and check when approved exceptions expire.","I want to review access after staff transfers. Can I practise checking revocations and approved exceptions?"]);
  add('privacy',27701,
    ["개인정보 · 신청서 항목 검토","자료 한 부를 보내는 데 이 정보가 다 필요할까요?","예전 신청서를 그대로 쓰면 지금은 쓰지 않는 정보까지 받을 수 있습니다. 항목마다 사용 목적과 보관 기준을 짝지어 검토하는 방법을 익혀 보세요.","신청서에서 불필요한 개인정보 항목을 찾고 싶습니다. 수집 목적과 보관 기준을 함께 검토하는 방법을 배울 수 있을까요?"],
    ["Privacy · application forms","Do we need all these details to send a guide?","Reusing an old form can bring along fields you no longer use. Practise matching each field to a current purpose and a retention rule.","I want to identify unnecessary personal data on forms. Can I learn how to review each field against its purpose and retention criteria?"]);
  add('impact',53001,
    ["지속가능발전 · 성과 측정","협력사 교육 횟수가 늘면 현장도 달라졌을까요?","횟수만으로는 현장의 변화를 설명하기 어렵습니다. 교육 전후에 같은 협력사의 개선 이행 기록을 비교해 목표와 성과를 연결해 보세요.","지속가능발전 목표와 실제 성과를 연결하고 싶습니다. 협력사 교육 전후의 변화를 확인할 지표를 설계해 볼 수 있을까요?"],
    ["Sustainability · outcomes","Did more supplier workshops change workplace practice?","Workshop counts alone cannot show an improvement. Compare follow-up actions at the same suppliers before and after training to assess progress towards a goal.","I want to link sustainability goals to outcomes. Can I practise designing indicators for changes after supplier training?"]);
  // END generated cases

  add('agent',9001,
    ['행정사 · 서류 보완','파일을 다 받았는데 왜 다시 보완 요청이 올까요?',
     '공고가 정정되면 같은 서류도 증빙 범위가 달라집니다. 변경된 요건과 받은 서류를 한 줄씩 대조해 의뢰인에게 필요한 자료만 설명해 보세요.',
     '행정 업무에서 보완 요청을 줄이고 싶습니다. 공고 요건과 증빙을 대조하는 실습에 ISO 19011을 어떻게 함께 활용할 수 있을까요?'],
    ['Administrative agents','Why is a complete set of files returned for corrections?',
     'A revised notice can change the evidence required. Map each changed requirement to the document received so you can explain precisely what is still missing.',
     'I want to reduce requests for corrections. How can I combine this course with ISO 19011 to review documents against a revised notice?'],'./iso-at-work/#agent');
  add('supervisor',27001,
    ['정보시스템감리원 · 시험 증적','시험은 통과했는데 요구사항이 빠졌다면요?',
     '새 권한을 확인한 시험으로는 이전 권한의 회수를 설명할 수 없습니다. 요구사항별로 시험 조건, 결과와 재시험 증거를 추적표에 연결해 보세요.',
     '정보시스템 감리에서 시험 증거의 누락을 찾고 싶습니다. ISO 19011의 심사 방법과 연계해 요구사항 추적표를 작성해 볼 수 있을까요?'],
    ['IT supervisors · test evidence','What can a passing test leave out?',
     'A test of new access may miss an old permission. Trace each requirement through the test conditions, results and retest evidence.',
     'I want to find gaps in test evidence during IT supervision. Can I practise tracing requirements using ISO 19011 audit methods?'],'./iso-at-work/#supervisor');
  add('safety',45001,
    ['안전관리자 · 개선 효과 확인','조치 완료 보고를 받으면 언제 점검을 마쳐도 될까요?',
     '조치를 끝낸 날과 효과를 확인한 날은 다를 수 있습니다. 작업자 의견과 전후 관찰 결과를 확인대장에 적고 재점검 대상을 정해 보세요.',
     '안전관리자로서 조치 효과를 확인하는 기준을 세우고 싶습니다. 근로자 참여와 재점검을 반영한 확인대장 작성법을 배울 수 있을까요?'],
    ['Safety managers · follow-up','When can you close a corrective action?',
     'Finishing the work and verifying its effect can happen on different days. Use worker feedback and before-and-after observations to decide what needs another check.',
     'As a safety manager, I want to define when to close actions. Does training cover worker feedback and follow-up records?'],'./iso-at-work/#safety');
  add('military',9001,
    ['장교·부사관 · 부대 관리','교육 기록은 모두 입력했는데 미이수자가 남는 이유는 뭘까요?',
     '입력률과 이수율은 분모가 다릅니다. PDCA를 적용해 두 지표를 구분하고, 다음 근무자가 미이수자와 기록 누락을 가려낼 인계 기준을 세워 보세요.',
     '군 교육 관리에 PDCA를 적용하고 싶습니다. 가상 출석 자료로 성과지표와 인계 점검표를 만드는 실습이 있을까요?'],
    ['Officers and NCOs · PDCA','How can records be complete while people still need training?',
     'Recording and completion rates use different denominators. Apply PDCA to set handover checks that distinguish an absent trainee from a missing entry.',
     'I want to apply PDCA to training management. Can I use fictional attendance data to design indicators and a handover checklist?'],'./military-pdca/');
  add('public',9001,
    ['공직자 · 민원 처리','기한 안에 답했는데 같은 민원이 왜 다시 들어올까요?',
     '기한 준수율에는 답변에서 빠진 내용이 드러나지 않습니다. 재접수 사유와 처리 기록을 대조해 속도와 답변 품질을 함께 볼 지표를 정해 보세요.',
     '민원 처리기한과 답변 품질을 함께 관리하고 싶습니다. 재접수 원인을 찾고 성과지표를 정하는 실습이 가능할까요?'],
    ['Public service · repeat requests','Why does a request come back after an on-time reply?',
     'A deadline measure misses gaps in the answer. Compare reopened requests with the original replies and choose indicators for speed and quality together.',
     'I want to assess service timeliness and response quality together. Can I practise reviewing reopened requests and choosing indicators?'],'./paths/repeat-claims/');
  add('career',19011,
    ['전역·이직 · 경력 전환','점검 경험을 민간 기업에 어떻게 설명할까요?',
     '“점검 담당”만으로는 어떤 판단을 했는지 전달하기 어렵습니다. 적용한 기준과 확인한 증거, 후속 조치를 한 사례로 정리해 심사 업무와 연결해 보세요.',
     '점검과 교육 운영 경험을 민간 품질·심사 업무에 연결하고 싶습니다. 경력에 맞는 첫 과정과 별도 심사원 등록 요건을 안내해 주시겠어요?'],
    ['Career change · transferable skills','How do you explain inspection experience to a new employer?',
     'A job title rarely shows how you reached a decision. Use an example to describe the criteria, evidence and follow-up behind a finding.',
     'I want to relate inspection and training experience to quality or audit work. Which course should I take first, and what separate registration requirements apply?'],'#iso-19011-guide','./audit-practice/#iso-19011-guide');
  add('auditor',19011,
    ['인증심사원 · 첫 과정 선택','심사원으로 일하려면 무엇부터 배워야 할까요?',
     '심사 질문을 만들고 증거로 판단하는 방법부터 익힌 뒤 경력과 맞는 전문 분야를 고르세요. 교육 수료와 심사원 자격 등록은 별도 절차입니다.',
     '인증심사원 교육을 처음 알아보고 있습니다. 공통과정과 전문과정의 순서, 교육 수료 후 별도 등록 절차를 안내해 주시겠어요?'],
    ['New auditors · where to start','What should I learn first as a prospective auditor?',
     'Start with audit questions and evidence, then choose a speciality that fits your experience. Course completion and auditor registration are separate steps.',
     'I am new to auditor training. What is the recommended order of core and specialist courses, and how does separate registration work?'],'./iqcs-auditor-registration/');

  add('strategy',9001,
    ['경영전략 · 목표와 실행','전략회의에서 정한 목표가 현장에선 왜 흐려질까요?',
     '“납기 개선”만으로는 부서마다 성공 기준이 달라집니다. 주문부터 인도까지 지연이 생기는 지점을 찾고 담당자와 확인할 기록을 정해 보세요.',
     '경영전략을 실무 목표로 옮기고 싶습니다. 납기 사례로 프로세스와 성과지표를 함께 설계하는 실습이 있을까요?'],
    ['Strategy · goals and delivery','Why do teams interpret the same delivery goal differently?',
     '“Improve delivery” leaves room for different definitions of success. Trace delays from order to handover and agree on who checks which records.',
     'I want to translate strategy into operational goals. Can I practise mapping a process and selecting measures for on-time delivery?'],'#swot-analysis','./audit-practice/#swot-analysis');
  add('knowledge',9001,
    ['인수인계 · 노하우 전수','매뉴얼을 넘겼는데 왜 전임자에게 다시 물어볼까요?',
     '예외 상황에서 숙련자가 보는 단서가 문서에 빠질 수 있습니다. 판단 기준을 사례로 남기고 후임자가 같은 근거로 결정할 수 있는지 확인해 보세요.',
     '숙련자의 노하우를 조직의 지식으로 남기고 싶습니다. 예외 판단과 인수인계 결과를 확인하는 방법을 배울 수 있을까요?'],
    ['Knowledge · handovers','Why do colleagues still call the previous owner after handover?',
     'A manual can omit the clues experts use in unusual cases. Record the decision criteria and see whether a successor can apply them to the same example.',
     'I want to retain expert knowledge. Can I learn how to document exceptions and evaluate whether a handover works?'],'./organizational-knowledge/');
  add('judgement',42001,
    ['인문학 · AI와 사람의 판단','AI의 추천을 그대로 따르면 누가 그 이유를 설명할까요?',
     '추천 순위에는 누구의 관점이 빠졌는지 드러나지 않을 수 있습니다. 영향을 받는 사람을 짚어 보고, 사람이 결정을 바꿀 조건과 판단 근거를 적어 보세요.',
     'AI를 활용할 때 사람의 판단과 책임을 분명히 하고 싶습니다. 이해관계자에 미치는 영향과 검토 근거를 기록하는 방법을 배울 수 있을까요?'],
    ['Humanities · human judgement','Who can explain a decision based on an AI recommendation?',
     'A ranking can hide whose perspective was missed. Identify the people affected and document when a reviewer should intervene and why.',
     'I want to clarify human responsibility for AI-assisted decisions. Can I learn how to document impacts on stakeholders and reasons for review?'],'#humanities','./reading/#humanities');

  function lookup(key) { return items.find(item => item.key === key); }
  function standard(n) {
    return ([27001,27701,42001].includes(n) ? 'ISO/IEC ' : n === 53001 ? 'ISO/UNDP ' : 'ISO ') + n;
  }
  function contact(item, group) {
    const course = 'iso-' + item.number;
    return '?course=' + (group ? 'organization&focus=' + course : course) + '&topic=' + item.key + '#contact';
  }
  function course(item) {
    const core = item.number === 19011;
    return (core ? './iso-19011-classroom/' : './iso-auditor-training/') +
      '?topic=' + item.key + (core ? '#course-process' : '#iso-' + item.number);
  }
  return {items, lookup, standard, contact, course};
})();
if (typeof module === 'object' && module.exports) module.exports = trainingFit;

if (typeof document !== 'undefined') {
  const en = document.documentElement.lang === 'en';
  const data = en ? 'en' : 'ko';
  const chosen = trainingFit.lookup(new URLSearchParams(location.search).get('topic'));
  const select = document.getElementById('fit-topic');
  if (select) {
    const groups = Array.from(select.querySelectorAll('optgroup'));
    for (const item of trainingFit.items) {
      const group = item.example === './paths/' + item.key + '/' ? 0 :
        ['strategy','knowledge','judgement'].includes(item.key) ? 2 : 1;
      groups[group].append(new Option(item[data][0],item.key));
    }
    select.value = (chosen || trainingFit.items[0]).key;
    const paint = () => {
      const item = trainingFit.lookup(select.value);
      if (!item) return;
      const [,question,why] = item[data];
      document.getElementById('fit-question').textContent = question;
      document.getElementById('fit-why').textContent = why;
      const course = document.getElementById('fit-course');
      course.textContent = trainingFit.standard(item.number) + (en ? ' course' : ' 과정');
      course.href = trainingFit.course(item);
      const example = document.getElementById('fit-example');
      example.href = en ? item.englishExample : item.example;
      example.textContent = item.key === 'auditor' ? (en ? 'Registration steps' : '등록 절차 보기')
        : (en ? 'See the example' : '실무 사례 보기');
      for (const link of document.querySelectorAll('[data-fit-contact]')) {
        link.href = trainingFit.contact(item, link.dataset.fitContact === 'group');
      }
    };
    paint();
    select.addEventListener('change', () => {
      paint();
      // The main contact button follows a deliberately chosen topic.
      const link = document.querySelector('header a.nav-cta');
      const item = trainingFit.lookup(select.value);
      if (link && item) link.href = trainingFit.contact(item,false);
    });
    window.addEventListener('pageshow',paint);
    document.getElementById('fit-card').hidden = false;
    document.getElementById('fit-fallback').hidden = true;
  } else if (chosen) {
    // Only the requested course gets a contextual return path. Other course links stay intact.
    const target = chosen.number === 19011 ? 'course-process' : 'iso-' + chosen.number;
    const heading = document.getElementById(target)?.querySelector('h2, h3');
    if (heading && location.hash === '#' + target) {
      const box = document.createElement('div');
      box.className = 'fit-return';
      const label = document.createElement('strong');
      label.textContent = chosen[data][0];
      box.append(label);
      for (const group of [false,true]) {
        const link = document.createElement('a');
        link.href = '../' + trainingFit.contact(chosen,group);
        link.textContent = group ? (en ? 'Group enquiry' : '기업·기관 문의') : (en ? 'Individual enquiry' : '개인 교육 문의');
        box.append(link);
      }
      heading.after(box);
      const enquiry = heading.parentElement.querySelector('a[href="../?course=iso-' + chosen.number + '#contact"]');
      if (enquiry) enquiry.href = '../' + trainingFit.contact(chosen,false);
    }
  }
}
