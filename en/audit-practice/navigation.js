const koreanLink = document.querySelector('.language-switch');
function updateKoreanSection() {
  const id = location.hash.slice(1);
  const section = id && document.getElementById(id)?.closest('section[id]');
  if (section && ['iso-9001-competence', 'turtle-diagram'].includes(section.id)) {
    koreanLink.href = '../../iso-9001-learning/#' + section.id;
  } else if (section?.id === 'audit-value') {
    koreanLink.href = '../../audit-value/';
  } else {
    koreanLink.href = '../../#' + (section ? id : 'quality-management');
  }
}
updateKoreanSection();
window.addEventListener('hashchange', updateKoreanSection);

const toolCase = document.querySelector('#lean-six-sigma-tools .quality-tool-case p');
if (toolCase) {
  const lesson = document.createElement('a');
  lesson.className = 'auditor-inline-link';
  lesson.href = '../lean-six-sigma/#machining';
  lesson.textContent = 'Audit exercise · Choosing quality tools and applying Lean Six Sigma DMAIC';
  toolCase.append(document.createElement('br'), lesson);
}

const competenceLink = document.querySelector('#iso-19011-guide a[href="#auditor-competence"]');
if (competenceLink) {
  const guide = document.createElement('a');
  guide.href = '../audit-codes/';
  guide.className = 'auditor-inline-link';
  guide.textContent = 'IAF sector codes';
  competenceLink.after(guide);
}
