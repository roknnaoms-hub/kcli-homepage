// The Korean homepage groups some topics that have their own English pages.
const homeLanguageLink = document.querySelector('header .language-switch');
const topicPages = {
  'director-greeting': 'institute', 'symbol-philosophy': 'institute', about: 'institute',
  'training-method': 'institute', business: 'institute', 'certification-system': 'institute',
  records: 'institute', iqcs: 'institute', 'iqcs-designation': 'institute', faq: 'institute',
  'management-strategy': 'reading', humanities: 'reading',
  'iso-9001-concession': 'audit-practice', 'iso-9001-performance': 'audit-practice',
  'quality-management': 'audit-practice', 'swot-analysis': 'audit-practice', 'pestle-analysis': 'audit-practice',
  'lean-six-sigma-tools': 'audit-practice', 'ai-management': 'audit-practice', 'iso-19011-guide': 'audit-practice',
  'auditor-competence': 'audit-practice', 'auditor-cpd': 'audit-practice', 'audit-sampling': 'audit-practice',
  'audit-time': 'audit-practice',
  'iso-clauses': 'clauses', 'auditor-registration': 'iqcs-auditor-registration'
};
const homeSections = {
  'trend-analysis': 'trend-analysis', 'job-agent': 'job-agent', 'job-supervisor': 'job-supervisor',
  'job-safety': 'job-safety', 'policy-2027': 'policy-2027',
  'overseas-certification': 'overseas-certification', 'quality-goals': 'quality-goals', 'learning-hub': 'learning', contact: 'contact', education: 'course-options', approach: 'approach' };
function matchHomepageLanguage() {
  if (location.hash === '#newsletter') {
    homeLanguageLink.href = document.documentElement.lang === 'en' ? '../#newsletter' : './en/#newsletter';
    return;
  }
  if (location.hash === '#shorts') {
    const path = document.documentElement.lang === 'en' ? '../' : './en/';
    const destination = new URL(path + '#shorts', location.href);
    const episode = new URLSearchParams(location.search).get('short');
    if (/^(0[1-9]|[12]\d|30)$/.test(episode)) destination.searchParams.set('short',episode);
    homeLanguageLink.href = destination.href;
    return;
  }
  if (['#iso-fit','#contact','#course-inquiries',''].includes(location.hash) && typeof trainingFit !== 'undefined') {
    const en = document.documentElement.lang === 'en';
    const url = new URL(en ? '../' : './en/', location.href);
    if (location.hash === '#contact' || location.hash === '#course-inquiries') {
      url.hash = 'contact';
      if (activeFit) {
        url.search = trainingFit.contact(activeFit, inquiryType.value === 'organization').split('#')[0];
      } else if (inquiryType?.value && inquiryType.value !== 'regional') {
        url.searchParams.set('course', inquiryType.value);
        if (inquiryType.value === 'organization' && Array.from(inquiryType.options).some(o=>o.value === selectedFocus && o.dataset.standard)) url.searchParams.set('focus',selectedFocus);
      }
    } else {
      const selected = document.getElementById('fit-topic')?.value;
      if (location.hash || selected !== trainingFit.items[0].key) {
        if (trainingFit.lookup(selected)) url.searchParams.set('topic',selected);
        url.hash = 'iso-fit';
      }
    }
    homeLanguageLink.href = url.href;
    return;
  }
  if (document.documentElement.lang === 'en') {
    const korean = new URL('../', location.href);
    if (['#quality-goals', '#overseas-certification', '#job-agent', '#job-supervisor', '#job-safety', '#policy-2027', '#trend-analysis'].includes(location.hash)) korean.hash = location.hash;
    homeLanguageLink.href = korean.href;
    return;
  }
  const destination = new URL('./en/', location.href);
  const course = new URLSearchParams(location.search).get('course');
  if (course) destination.searchParams.set('course', course);
  const current = document.getElementById(location.hash.slice(1));
  const sections = [];
  for (let node = current; node && node.tagName !== 'BODY'; node = node.parentElement) {
    if (node.id) sections.push(node.id);
  }
  const topic = sections.find(id => Object.hasOwn(topicPages, id) || Object.hasOwn(homeSections, id));
  if (topic && topicPages[topic]) {
    destination.pathname += topicPages[topic] + '/';
    const exact = sections.find(id => /^(iso-\d+-clauses|auditor-(process|documents|requirements|fees)|policies|director|training-history|audit-glossary|quality-principles|ai-pdca|audit-principles|principles-comparison|dispatch-case|iso-\d+-visuals)$/.test(id));
    if (topic !== 'auditor-registration' || exact) destination.hash = exact || topic;
  } else if (topic) {
    destination.hash = sections.includes('iso-42001-course') ? 'iso-42001-course' : homeSections[topic];
  }
  homeLanguageLink.href = destination.href;
}
if (homeLanguageLink) {
  matchHomepageLanguage();
  window.addEventListener('hashchange', matchHomepageLanguage);
  document.getElementById('fit-topic')?.addEventListener('change', matchHomepageLanguage);
  document.getElementById('inquiry-type')?.addEventListener('change', matchHomepageLanguage);
  document.getElementById('clear-draft')?.addEventListener('click', matchHomepageLanguage);
}

// The Korean course notes have their own page; the English notes live in Audit practice.
const englishHome = document.documentElement.lang === 'en';
const lessonPath = englishHome ? './audit-practice/' : './iso-9001-learning/';
const qualityLessons = [
  { id: 'iso-9001-competence', clause: '7.2', label: englishHome ? '7.2 Competence' : '7.2 역량' },
  { id: 'turtle-diagram', clause: '4.4', label: englishHome ? '4.4 Turtle diagram' : '4.4 터틀 다이어그램' }
];
const learningLinks = document.querySelector(englishHome ? '#learning .iso-path .path-links' : '#learning-hub .iso-path .path-links');
const qualityLinks = document.querySelector('#quality-management .quality-links');
function addQualityLessonLink(container, lesson, className) {
  if (!container) return;
  const link = document.createElement('a');
  link.href = lessonPath + '#' + lesson.id;
  link.textContent = lesson.label;
  if (className) link.className = className;
  container.append(link);
}
const clauseRows = document.querySelectorAll('#iso-9001-clauses tr');
for (const lesson of qualityLessons) {
  addQualityLessonLink(learningLinks, lesson);
  addQualityLessonLink(qualityLinks, lesson, 'auditor-inline-link');
  for (const row of clauseRows) {
    if (row.querySelector('th[scope="row"]')?.textContent.trim() !== lesson.clause) continue;
    const cell = row.querySelector('td');
    if (cell && !cell.querySelector('a')) {
      const link = document.createElement('a');
      link.href = lessonPath + '#' + lesson.id;
      link.textContent = cell.textContent;
      cell.replaceChildren(link);
    }
  }
}

if (!englishHome) {
  for (const cpd of document.querySelectorAll('a[href="#auditor-cpd"]')) {
    const link = document.createElement('a');
    link.href = './audit-value/';
    link.className = cpd.className;
    link.textContent = '가치분석·가치제안·가치전달';
    cpd.after(link);
  }
}

const toolCase = document.querySelector('#lean-six-sigma-tools .quality-tool-case p');
if (toolCase) {
  const lesson = document.createElement('a');
  lesson.className = 'auditor-inline-link';
  lesson.href = './lean-six-sigma/#machining';
  lesson.textContent = '심사 실습 · 품질관리도구 선택과 린 6시그마 DMAIC';
  toolCase.append(document.createElement('br'), lesson);
}

// Keep the sector guide alongside the other audit practice resources.
const sectorGuideAnchors = englishHome
  ? ['#site-nav a[href="./audit-practice/"]', '#learning a[href="./audit-practice/#auditor-competence"]']
  : ['#site-nav a[href="#iso-clauses"]', '#learning-hub a[href="#auditor-competence"]', '#iso-19011-guide a[href="#auditor-competence"]'];
for (const selector of sectorGuideAnchors) {
  const anchor = document.querySelector(selector);
  if (!anchor) continue;
  const guide = document.createElement('a');
  guide.href = './audit-codes/';
  guide.className = anchor.className;
  guide.textContent = englishHome ? 'IAF sector codes' : '산업분야별 심사코드';
  anchor.after(guide);
}

// Share the comparison in both learning menus and alongside the Korean PDCA cycle.
const comparisonTitle = englishHome ? 'ISO 9001 and Lean Six Sigma compared' : 'ISO 9001과 린 6시그마 비교';
function addComparisonLink(container, title, fragment = '') {
  const href = './lean-six-sigma/' + fragment;
  if (!container || container.querySelector('a[href="' + href + '"]')) return;
  const link = document.createElement('a');
  link.href = href;
  link.textContent = title;
  if (container !== learningLinks) link.className = 'auditor-inline-link';
  const nearby = container.querySelector('a[href$="#principles-comparison"]');
  if (nearby) nearby.after(link);
  else container.append(link);
}
addComparisonLink(learningLinks, comparisonTitle);
if (!englishHome) {
  addComparisonLink(qualityLinks, comparisonTitle);
  const cycle = document.getElementById('quality-pdca');
  if (cycle) {
    const exercise = document.createElement('p');
    exercise.className = 'quality-audit-note';
    exercise.textContent = '수료증 발급이 빨라져도 이름 오류가 늘면 어떻게 판단할까요? ISO 9001로 확인할 기준을 정하고 린 6시그마로 대기시간과 오류 원인을 나누어 살펴봅니다. ';
    addComparisonLink(exercise, 'PDCA와 DMAIC 연결하기 · 수료증 발급 사례', '#cycles');
    cycle.append(exercise);
  }
}

// The public homepages share these learning paths and use different strategy links.
(() => {
  const workshop = document.querySelector('#quality-goals .related-paths');
  if (!workshop) return;
  const resources = document.getElementById(englishHome ? 'learning' : 'learning-hub');
  const strategy = resources?.querySelector('a[href="./organizational-knowledge/"]')?.closest('section');
  const rows = englishHome ? [
    ['job-agent', "Administrative agents",
      "An amended notice may change the documents a client needs. Use ISO 9001 and ISO 19011 to match each requirement to evidence, spot omissions and explain what the client needs to provide.",
      [["./iso-at-work/#agent", "Check a revised notice"], ["./paths/privacy/", "Review a reused form"]]],
    ['job-supervisor', "Information systems supervisors",
      "A passing test can leave part of a requirement unchecked. Use ISO 19011 and ISO/IEC 27001 to trace each requirement to test and retest records, explain a finding and identify remaining risks.",
      [["./iso-at-work/#supervisor", "Trace a requirement"], ["./audit-roles/", "Compare audit roles"]]],
    ['job-safety', "Safety managers",
      "A completion photo shows little about risk during a shift. Use ISO 45001 and ISO 19011 to compare worker feedback with observations, identify remaining hazards and prioritise follow-up.",
      [["./iso-at-work/#safety", "Check a safety measure"], ["./iso-45001-case/", "ISO 45001 audit case"]]],
    ['policy-2027', "Korea’s 2027 economic policy",
      "The government forecasts 3.9% real GDP growth in 2027. It plans to help households through jobs, finance and housing, and to invest in semiconductors, AI and the green transition.",
      [["./economic-policy-2027/", "Outlook and policy priorities"], ["./economic-policy-2027/#growth", "Three growth drivers"]]]
  ] : [
    ['job-agent', "행정사",
      "공고가 바뀌면 어제 준비한 서류도 다시 확인해야 합니다. ISO 9001과 ISO 19011을 활용해 신청 요건과 증빙을 짝지으면 누락을 미리 찾고, 의뢰인에게 보완이 필요한 이유를 설명할 수 있습니다.",
      [["./iso-at-work/#agent", "공고와 증빙 대조하기"], ["./ai-learning/#administrative-agent-iso", "행정사와 ISO 인증심사원 자격"]]],
    ['job-supervisor', "정보시스템감리원",
      "시험 결과가 ‘통과’여도 일부 요구사항이 빠질 수 있습니다. ISO 19011과 ISO/IEC 27001을 활용해 요구사항부터 시험 기록과 재시험 결과까지 추적하면, 감리 의견의 근거와 남은 위험을 명확히 제시할 수 있습니다.",
      [["./iso-at-work/#supervisor", "요구사항 추적표 만들기"], ["./audit-roles/", "감리원과 ISO 인증심사원 비교"]]],
    ['job-safety', "안전관리자",
      "조치 완료 사진만으로는 작업 중 위험이 줄었는지 알기 어렵습니다. ISO 45001과 ISO 19011을 활용해 근로자 의견과 현장 기록을 대조하면, 남은 위험을 찾아 후속 조치의 우선순위를 정할 수 있습니다.",
      [["./iso-at-work/#safety", "개선 효과 재점검하기"], ["./iso-45001-case/", "ISO 45001 안전보건 심사 사례"]]],
    ['policy-2027', "2027년 경제정책방향",
      "정부는 2027년 실질 GDP가 3.9% 성장할 것으로 전망합니다. 일자리·서민금융·주거를 통해 성장의 효과를 가계로 넓히고, 반도체·AI 투자와 녹색전환으로 미래 성장동력을 키울 계획입니다.",
      [["./economic-policy-2027/", "경제전망과 3대 정책방향 요약"], ["./economic-policy-2027/#growth", "3대 성장동력 추진계획"]]]
  ];
  function makeLink(href, label) {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = label;
    return a;
  }
  for (const [id, title, text, links] of rows) {
    if (document.getElementById(id)) continue;
    const section = document.createElement('section');
    section.id = id;
    const heading = document.createElement('h3');
    heading.textContent = title;
    if (!englishHome && id === 'job-supervisor') {
      heading.replaceChildren('정보시스템', document.createElement('wbr'), '감리원');
    }
    const body = document.createElement('div');
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    const list = document.createElement('div');
    list.className = 'path-links';
    for (const [href, label] of links) list.append(makeLink(href, label));
    if (id.startsWith('job-')) list.append(makeLink('?topic=' + id.slice(4) + '#iso-fit',
      englishHome ? 'Discuss training for this role' : '이 직무에 맞는 교육 상담'));
    body.append(paragraph, list);
    section.append(heading, body);
    if (id === 'policy-2027') strategy?.after(section);
    else workshop.append(section);
  }
  const guide = englishHome ? 'ISO training by profession' : '직무별 ISO 교육의 필요성과 장점';
  const policy = englishHome ? 'Korea’s 2027 economic policy' : '2027년 경제정책방향';
  const menu = document.getElementById('site-nav');
  function insertLink(container, after, href, label) {
    if (!container || container.querySelector('a[href="' + href + '"]')) return;
    const anchor = container.querySelector('a[href="' + after + '"]');
    if (anchor) anchor.after(makeLink(href, label));
  }
  insertLink(menu, '#quality-goals', './iso-at-work/', guide);
  insertLink(menu, englishHome ? './reading/#management-strategy' : '#pestle-analysis',
    './economic-policy-2027/', policy);
  insertLink(learningLinks, './military-pdca/', './iso-at-work/', guide);
  if (homeLanguageLink) matchHomepageLanguage();
})();
