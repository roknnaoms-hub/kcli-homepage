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
const homeSections = { 'overseas-certification': 'overseas-certification', 'quality-goals': 'quality-goals', 'learning-hub': 'learning', contact: 'contact', education: 'course-options', approach: 'approach' };
function matchHomepageLanguage() {
  if (document.documentElement.lang === 'en') {
    const korean = new URL('../', location.href);
    if (['#quality-goals', '#overseas-certification'].includes(location.hash)) korean.hash = location.hash;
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
