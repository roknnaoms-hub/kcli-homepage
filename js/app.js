document.documentElement.classList.add('js');
const isEnglish = document.documentElement.lang.startsWith('en');

// Leave domain-forwarding frames before opening the cookie-based LMS.
document.querySelectorAll('a[href]').forEach((link) => {
  const url = new URL(link.href, location.href);
  if (url.origin === 'https://kcli-iso19011-records.roknaoms.chatgpt.site') {
    link.target = '_top';
  }
});

const forwardedHosts = new Set(['kcli.ai.kr', 'www.kcli.ai.kr']);
const framed = window.self !== window.top;
// GitHub Pages redirects its project URL back to www, including before TLS is ready.
// Only the apex still uses the legacy HTTP forwarder.
const insecureAlias = location.protocol === 'http:' && location.hostname === 'kcli.ai.kr';
if (framed || insecureAlias) {
  const english = isEnglish;
  const officialHome = 'https://roknnaoms-hub.github.io/kcli-homepage/';
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  const destination = new URL(canonical?.startsWith(officialHome) ? canonical : officialHome);
  destination.hash = location.hash;
  const frameHost = document.referrer ? new URL(document.referrer).hostname : '';
  if (insecureAlias) window.location.replace(destination.href);
  else if (forwardedHosts.has(frameHost)) {
    // Some in-app browsers require user activation for top navigation; the links below also work there.
    try { window.top.location.href = destination.href; } catch {}
  }
  const notice = document.createElement('aside');
  notice.setAttribute('aria-label', english ? 'Secure access' : '보안 접속 안내');
  Object.assign(notice.style, {
    position: 'relative', zIndex: '1001', padding: '16px 20px',
    background: '#edf4fa', color: '#102a43', borderBottom: '1px solid #aebdca',
    fontFamily: 'sans-serif', lineHeight: '1.6', textAlign: 'center'
  });
  const message = document.createElement('p');
  message.textContent = english
    ? 'Open KCLI directly over HTTPS to use the classroom and sign in securely.'
    : '도메인 연결 화면 안에서 접속하셨습니다. 안전한 로그인과 수강을 위해 HTTPS 화면을 직접 열어 주세요.';
  message.style.margin = '0 0 8px';
  notice.append(message);
  [
    [destination.href, english ? 'Open secure KCLI website' : '보안 홈페이지 열기'],
    ['https://kcli-iso19011-records.roknaoms.chatgpt.site/classroom' + (english ? '?lang=en' : ''), english ? 'Student sign in' : '수강생 로그인']
  ].forEach(([href, label]) => {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_top';
    link.textContent = label;
    Object.assign(link.style, {
      display: 'inline-block', margin: '4px 8px', padding: '8px 14px',
      background: '#0b3564', color: '#fff', borderRadius: '6px', fontWeight: '700'
    });
    notice.append(link);
  });
  document.body.prepend(notice);
}

const header = document.querySelector('[data-header]');
const menuButton = document.querySelector('.menu-button');
const menuLabel = menuButton?.querySelector('.sr-only');
const menuOpenLabel = menuLabel?.textContent;
const navGroups = header?.querySelectorAll('.nav-group') ?? [];

function closeNavGroups(outsideTarget) {
  navGroups.forEach((group) => {
    if (!group.contains(outsideTarget)) group.open = false;
  });
}

if (navGroups.length) {
  document.addEventListener('click', (event) => closeNavGroups(event.target));
  header.addEventListener('focusout', (event) => {
    if (!event.relatedTarget) return;
    // In the stacked menu, keep the next link under the pointer until its click.
    if (header.classList.contains('open') && header.contains(event.relatedTarget)) return;
    closeNavGroups(event.relatedTarget);
  });
}

const updateHeader = () => header?.classList.toggle('scrolled', window.scrollY > 18);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

menuButton?.addEventListener('click', () => {
  const open = header.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  if (menuLabel) menuLabel.textContent = open ? (menuButton.dataset.closeLabel || '메뉴 닫기') : menuOpenLabel;
});

document.querySelectorAll('.site-nav a').forEach((link) => link.addEventListener('click', () => {
  closeNavGroups(null);
  header?.classList.remove('open');
  menuButton?.setAttribute('aria-expanded', 'false');
  if (menuLabel) menuLabel.textContent = menuOpenLabel;
}));

const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });
  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('visible'));
}

let hashTarget = null;
try { hashTarget = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null; } catch { /* Ignore malformed URL fragments. */ }
hashTarget?.querySelectorAll('.reveal').forEach((element) => element.classList.add('visible'));
hashTarget?.classList.toggle('visible', hashTarget.classList.contains('reveal'));
document.querySelectorAll('[data-year]').forEach((element) => {
  element.textContent = new Date().getFullYear();
});


document.addEventListener('keydown', (event) => {
  const openGroup = header?.querySelector('.nav-group[open]');
  if (event.key === 'Escape' && openGroup) {
    openGroup.open = false;
    openGroup.querySelector('summary').focus();
    return;
  }
  if (event.key === 'Escape' && header?.classList.contains('open')) {
    header.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    if (menuLabel) menuLabel.textContent = menuOpenLabel;
    menuButton.focus();
  }
});
const inquiryType = document.getElementById('inquiry-type');
const inquiryMail = document.getElementById('inquiry-mail');
if (inquiryType) {
  const selectedCourse = new URLSearchParams(location.search).get('course');
  if (Array.from(inquiryType.options).some((option) => option.value === selectedCourse)) {
    inquiryType.value = selectedCourse;
  }
}
const inquiryPrompts = isEnglish ? {
  'quality-goals': ['Goal-setting and quality practice', 'What work do you do?\nWhat would you like to improve?\nPreferred dates: '],
  organization: ['Group training enquiry', 'Organisation: \nTraining goals: \nExpected group size: \nPreferred dates and format: '],
  knowledge: ['AI and knowledge partnership enquiry', 'Organisation: \nPartnership topic: \nProject needs: \nPreferred dates: '],
  regional: ['Southeast Asia ISO training enquiry', 'Organisation or individual: \nISO standard: \nExpected group size: \nPreferred dates and format: \nTeaching language: ']
} : {
  'quality-goals': ['목표 수립·품질관리 실습 상담', '어떤 업무를 맡으셨습니까?\n무엇을 개선하고 싶으십니까?\n희망 일정: '],
  organization: ['기업·기관 교육 협력 문의', '기관명: \n희망 교육 주제: \n참여 대상·인원: \n희망 일정·방식: \n기대 결과: '],
  knowledge: ['AI·지식정보 분야 협력 문의', '기관명: \n협력 주제: \n현재 업무 현안: \n희망 일정: \n문의사항: ']
};
// Only editorial topics can prefill an enquiry. Never echo a query or a URL parameter.
const inquiryParams = new URLSearchParams(location.search);
const initialTopic = typeof trainingFit === 'undefined' ? null : trainingFit.lookup(inquiryParams.get('topic'));
let selectedFocus = inquiryParams.get('focus');
let activeFit = initialTopic && inquiryType && (
  inquiryType.value === 'iso-' + initialTopic.number ||
  (inquiryType.value === 'organization' && selectedFocus === 'iso-' + initialTopic.number)
) ? initialTopic : null;
const preview = document.getElementById('fit-preview');
const draftStatus = document.getElementById('draft-status');
let currentDraft = '';
function updateInquiry() {
  if (!inquiryType || !inquiryMail) return;
  const standard = inquiryType.selectedOptions[0]?.dataset.standard;
  const [subject, body] = inquiryPrompts[inquiryType.value] ?? (isEnglish ? [
    (standard || 'ISO auditor') + ' training enquiry',
    'Standard: ' + (standard || '') + '\nCurrent role or experience: \nPreferred dates: \nTeaching language: \nQuestions: '
  ] : [
    `${standard ?? 'ISO 심사원'} 교육 문의`,
    `관심 규격: ${standard ?? ''}\n현재 업무 또는 경력: \n희망 일정: \n문의사항: `
  ]);
  const country = document.getElementById('enquiry-country')?.value;
  const timezone = document.getElementById('enquiry-timezone')?.value.trim();
  const region = isEnglish ? [country && 'Country or region: ' + country, timezone && 'Time zone: ' + timezone].filter(Boolean) : [];
  // Only a standard from the existing course selector may enter a group draft.
  const focus = selectedFocus;
  const subjectArea = inquiryType.value === 'organization' && Array.from(inquiryType.options)
    .find(item => item.value === focus)?.dataset.standard;
  if (subjectArea && !activeFit) region.push((isEnglish ? 'Requested course: ' : '관심 규격: ') + subjectArea);
  const group = inquiryType.value === 'organization';
  const topic = activeFit?.[isEnglish ? 'en' : 'ko'];
  let mailSubject = subject;
  currentDraft = [...region, body].join('\n');
  if (topic) {
    const name = trainingFit.standard(activeFit.number);
    const kind = group ? (isEnglish ? 'Group training' : '기업·기관 교육') : (isEnglish ? 'Individual training' : '개인 교육');
    mailSubject = kind + ' · ' + name + ' · ' + topic[0];
    const ask = group
      ? (isEnglish ? 'Could you suggest a group workshop, possible dates and a quote?' : '기업·기관 대상 실습 구성과 가능한 일정, 견적을 안내해 주세요.')
      : (isEnglish ? 'Which course would you recommend? Please include upcoming dates and fees.' : '제게 맞는 과정과 다음 교육 일정, 교육비를 안내해 주세요.');
    const extra = group
      ? (isEnglish ? 'Group size and preferred dates (optional): ' : '참여 인원과 희망 일정(선택)　')
      : (isEnglish ? 'Experience and preferred dates (optional): ' : '관련 경험과 희망 일정(선택)　');
    currentDraft = [isEnglish ? 'Hello KCLI,' : 'KCLI 담당자님, 안녕하세요.', mailSubject, '', topic[3], ask, '', ...region, extra].join('\n');
  }
  if (preview) {
    preview.hidden = !topic;
    document.getElementById('fit-summary').textContent = topic ? (isEnglish ? 'Enquiry draft' : '문의 초안') : '';
    document.getElementById('fit-draft').textContent = topic ? currentDraft : '';
    draftStatus.textContent = '';
  }
  inquiryMail.href = 'mailto:roknaoms@naver.com?subject=' + encodeURIComponent('[KCLI] ' + mailSubject) + '&body=' + encodeURIComponent(currentDraft);
}
function clearFit() {
  activeFit = null;
  selectedFocus = null;
  if (inquiryParams.has('topic') && window.history?.replaceState) {
    const url = new URL(location.href);
    url.searchParams.delete('topic');
    url.searchParams.delete('focus');
    url.searchParams.set('course',inquiryType.value);
    window.history.replaceState(window.history.state,'',url);
  }
  updateInquiry();
}
inquiryType?.addEventListener('change', () => {
  if (activeFit && (inquiryType.value === 'organization' || inquiryType.value === 'iso-' + activeFit.number)) {
    selectedFocus = 'iso-' + activeFit.number;
    updateInquiry();
  } else clearFit();
});
document.getElementById('clear-draft')?.addEventListener('click', () => {
  clearFit();
  inquiryType.focus();
});
document.getElementById('copy-draft')?.addEventListener('click', async () => {
  const text = currentDraft;
  try {
    await navigator.clipboard.writeText(text);
    if (text === currentDraft) draftStatus.textContent = isEnglish ? 'Draft copied. Paste it into your email.' : '복사했습니다. 메일에 붙여 넣어 주세요.';
  } catch {
    if (text !== currentDraft) return;
    const range = document.createRange();
    range.selectNodeContents(document.getElementById('fit-draft'));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    draftStatus.textContent = isEnglish ? 'Copy the selected text manually.' : '선택한 문구를 직접 복사해 주세요.';
  }
});
document.getElementById('enquiry-country')?.addEventListener('change', updateInquiry);
document.getElementById('enquiry-timezone')?.addEventListener('input', updateInquiry);
document.querySelectorAll('a[data-course]').forEach((link) => {
  link.addEventListener('click', () => {
    if (!inquiryType) return;
    inquiryType.value = link.dataset.course;
    clearFit();
  });
});
updateInquiry();

const textbookPreview = document.getElementById('textbook-preview');
if (textbookPreview) {
  const title = textbookPreview.querySelector('h2');
  const media = textbookPreview.querySelector('.textbook-preview-media');
  document.querySelectorAll('button[aria-controls="textbook-preview"]').forEach((button) => {
    button.addEventListener('click', () => {
      const heading = button.closest('figure, .iso-index-standard').querySelector('h3, h4').textContent;
      const thumbnail = button.querySelector('img');
      const image = new Image();
      image.src = thumbnail?.src ?? button.dataset.previewSrc;
      image.alt = thumbnail?.alt ?? (isEnglish ? heading + ', clauses 4–10' : `${heading} 4~10항 도표`);
      image.draggable = false;
      title.textContent = heading;
      media.replaceChildren(image);
      textbookPreview.showModal();
    });
    button.addEventListener('contextmenu', (event) => event.preventDefault());
  });
  media.addEventListener('contextmenu', (event) => event.preventDefault());
}

const copyEmail = document.getElementById('copy-email');
if (copyEmail) {
  copyEmail.hidden = false;
  copyEmail.addEventListener('click', async () => {
    const status = document.getElementById('inquiry-status');
    try {
      await navigator.clipboard.writeText('roknaoms@naver.com');
      status.textContent = isEnglish ? 'Email address copied: roknaoms@naver.com' : '이메일 주소를 복사했습니다: roknaoms@naver.com';
    } catch {
      status.textContent = isEnglish ? 'Copy the email address manually: roknaoms@naver.com' : '자동 복사를 사용할 수 없습니다. 주소를 직접 복사해 주세요: roknaoms@naver.com';
    }
  });
}

/* Korean homepage: manufacturing AI dashboard */
if (!isEnglish && document.querySelector('#ai-management #ai-concepts')) {
  const panel = document.createElement('section');
  panel.id = 'manufacturing-ai';
  panel.setAttribute('aria-label', '제조 AI 대시보드');
  panel.style.cssText = 'margin:20px 0;padding:20px;background:#edf8f8;color:#112c45;border-left:4px solid #00766e;border-radius:8px;scroll-margin-top:100px';
  panel.innerHTML = `<h3>제조 AI 대시보드</h3>
    <p>제조데이터 정책부터 피지컬 AI의 안전정지 시험까지, 심사에 필요한 증거를 확인하세요.</p>
    <div style="display:flex;flex-wrap:wrap;gap:12px 24px">
      <a class="auditor-inline-link" href="./manufacturing-ai/">제조데이터 정책과 ISO 심사 · 인포그래픽</a>
      <a class="auditor-inline-link" href="./manufacturing-ai-audit/">인증심사와 내부심사 비교</a>
      <a class="auditor-inline-link" href="./manufacturing-ai-audit/#checklist">현장 점검표 15항목</a>
    </div>`;
  document.getElementById('ai-concepts').before(panel);
}
