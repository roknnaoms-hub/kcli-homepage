// Progressive enhancement. Keep the original five links if the catalogue fails.
(() => {
  'use strict';
  const section = document.getElementById('shorts');
  const data = window.KCLIShorts;
  if (!section || !data?.episodes?.length) return;
  const {groups, episodes} = data;
  const en = document.documentElement.lang.startsWith('en');
  const lang = Number(en);
  const t = (ko, english) => en ? english : ko;
  const size = 5, period = 5000;
  const prefix = en ? '../' : './';
  const list = section.querySelector('ol');
  const intro = section.querySelector('.shorts-heading p');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const iso = c => (['27001','27701','42001'].includes(c) ? 'ISO/IEC ' :
    c === '53001' ? 'ISO/UNDP ' : 'ISO ') + c;
  const courseURL = c => c === '19011' ? './iso-19011-classroom/' : './iso-auditor-training/#iso-'+c;
  const epLabel = e => t(e.no+'편','Episode '+e.no);
  const format = s => s.normalize('NFKC').toLowerCase()
    .replace(/iso\s*\/?\s*(iec|undp)?\s*-?\s*(?=[0-9])/g,'')
    .replace(/[^a-z가-힣0-9]+/g,'');
  const index = episodes.map(e => {
    const fields = [...e.title, ...e.concept, ...groups[e.group].slice(0,2), ...e.summary,
      ...e.courses.map(iso), e.caption, e.cues.map(c=>c[1]).join(' ')];
    return {e, fields:fields.map(format)};
  });
  function make(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value != null) node.textContent = value;
    return node;
  }
  function button(cls, label, action) {
    const b = make('button',cls,label);
    b.type = 'button';
    b.addEventListener('click',action);
    return b;
  }
  function link(cls, label, href) {
    const a = make('a',cls,label);
    a.href = href;
    return a;
  }
  // The static links double as the no-script fallback on each homepage.
  const youtube = new Map();
  for (const a of list.querySelectorAll('a[data-short]')) {
    const match = /^https:\/\/www\.youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})$/.exec(a.href);
    if (match) youtube.set(a.dataset.short, match[1]);
  }
  const player = make('dialog','ks-player');
  player.setAttribute('aria-labelledby','ks-playing');
  const exit = button('ks-exit',t('닫기 ×','Close ×'),stopPlayer);
  const heading = make('strong');
  heading.id='ks-playing';
  const top = make('div','ks-player-head');
  top.append(heading,exit);
  const slot = make('div','ks-screen');
  const alternatives = make('div','ks-alternatives');
  player.append(top,slot,alternatives);
  // A mouse click returns to the rotating list. Keep keyboard focus for keyboard users.
  let pointerPlayback=false;
  function stopPlayer() {
    slot.replaceChildren();
    player.close();
    if (pointerPlayback && list.contains(document.activeElement)) document.activeElement.blur();
    schedule();
  }
  player.addEventListener('cancel',event=>{
    event.preventDefault();
    stopPlayer();
  });
  window.addEventListener('pagehide',()=>{ if (player.open) stopPlayer(); });
  function external(cls,label,href) {
    const a=link(cls,label,href);
    a.target='_blank';
    a.rel='noopener noreferrer';
    a.hreflang='ko';
    return a;
  }
  function play(e,id,href) {
    const title=epLabel(e)+' · '+e.title[lang];
    heading.textContent=title;
    const frame=make('iframe');
    frame.title=title+' · YouTube';
    frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media';
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/'+id+
      '?autoplay=1&playsinline=1&controls=1&rel=0&hl='+(en?'en':'ko');
    const direct=external('',t('YouTube에서 보기 ↗','YouTube ↗'),href);
    const backup=external('',t('Drive로 보기 ↗','Google Drive ↗'),e.url);
    for (const a of [direct,backup]) a.addEventListener('click',stopPlayer);
    alternatives.replaceChildren(direct,backup);
    player.showModal();
    slot.replaceChildren(frame);
    schedule();
  }
  function video(e) {
    const id=youtube.get(e.no);
    const a=external('ks-watch',null,id?'https://www.youtube.com/shorts/'+id:e.url);
    const embedded=id && typeof player.showModal==='function';
    const action=embedded ? t('여기서 YouTube 재생','Play YouTube video here')
      : id ? t('YouTube 새 탭에서 재생','Play in a new YouTube tab')
      : t('Google Drive 새 탭에서 재생','Play in a new Google Drive tab');
    a.setAttribute('aria-label',epLabel(e)+' · '+e.title[lang]+' · '+action+
      (e.restricted?t(' · 권한 필요',' · Access required'):''));
    if (embedded) {
      a.setAttribute('aria-haspopup','dialog');
      a.addEventListener('click',event=>{
        if (event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        pointerPlayback=event.detail>0;
        play(e,id,a.href);
      });
    }
    return a;
  }
  function select(label, entries) {
    const s = make('select');
    s.setAttribute('aria-label',label);
    s.add(new Option(label,''));
    entries.forEach(([id,name]) => s.add(new Option(name,id)));
    s.onchange=filter;
    return s;
  }
  const bar = make('div','ks-filters');
  bar.setAttribute('role','search');
  bar.setAttribute('aria-label',t('쇼츠 검색','Search shorts'));
  const query = make('input');
  query.type='search';
  query.maxLength=100;
  query.placeholder=t('회차, 제목, 키워드, 자막 검색','Episode, title or caption');
  query.setAttribute('aria-label',query.placeholder);
  query.oninput=filter;
  const topic=select(t('전체 주제','All topics'), groups.map((g,i)=>[String(i),g[lang]]));
  const courses=select(t('전체 ISO 과정','All ISO courses'),
    [...new Set(episodes.flatMap(e=>e.courses))].map(c=>[c,iso(c)]));
  const reset=button('ks-reset',t('초기화','Reset'),()=>{
    query.value=topic.value=courses.value='';
    paused=motion.matches;
    filter();
  });
  bar.append(query,topic,courses,reset);
  const nav=make('div','ks-nav');
  const status=make('div','ks-status');
  status.setAttribute('aria-live','off');
  const controls=make('div','ks-controls');
  const previous=button('ks-arrow','‹',()=>turn(-1));
  const next=button('ks-arrow','›',()=>turn(1));
  previous.setAttribute('aria-label',t('이전 5편','Previous five'));
  next.setAttribute('aria-label',t('다음 5편','Next five'));
  const count=make('span','ks-count');
  const toggle=button('ks-toggle','',()=>{paused=!paused; schedule()});
  controls.append(toggle,previous,count,next);
  nav.append(status,controls);
  const dialog=make('dialog','ks-dialog');
  dialog.setAttribute('aria-labelledby','ks-lesson');
  const close=button('ks-close',t('닫기 ×','Close ×'),()=>dialog.close());
  dialog.addEventListener('close',schedule);
  const notice=make('p','ks-notice');
  const empty=make('p','ks-empty',t('검색 결과가 없습니다. 검색어나 필터를 변경해 주세요.','No matches. Try another search or reset the filters.'));
  empty.hidden=true;
  intro.textContent=t('표지나 제목을 누르면 1~5편은 여기서 바로 재생되고 6~30편은 Google Drive에서 열립니다.','Select a cover or title. Episodes 1–5 play here and 6–30 open in Google Drive. Audio is in Korean.');
  list.before(bar,nav);
  list.after(empty,notice,dialog,player);
  section.classList.add('ks-ready');
  let page=0, hits=episodes, timer, paused=motion.matches;
  const pages=()=>Math.ceil(hits.length/size);
  function lesson(e) {
    const title=make('h3','',e.title[lang]);
    title.id='ks-lesson';
    const path=make('div','ks-path',groups[e.group][lang]+' › '+e.concept[lang]+' · '+epLabel(e));
    const watch=video(e);
    watch.textContent=youtube.has(e.no)?t('▶ 바로 재생','▶ Play here'):t('영상 보기 ↗','Watch video ↗');
    const practice=link('ks-practice',t('관련 실습 자료','Learning material'),e.practice[lang]);
    practice.addEventListener('click',()=>dialog.close());
    const actions=make('div','ks-actions');
    actions.append(watch,practice);
    const resources=make('div','ks-related');
    resources.append(make('b','',t('관련 교육과정','Related courses')));
    for (const c of e.courses) resources.append(link('ks-course',iso(c),courseURL(c)));
    dialog.replaceChildren(close,path,title,make('p','ks-summary',e.summary[lang]),actions,resources);
    if (e.restricted) dialog.append(make('p','ks-note',t('이 영상을 보려면 Google Drive 접근 권한이 필요합니다.','This video requires Google Drive access.')));
    if (e.cues.length) {
      const details=make('details','ks-text');
      details.append(make('summary','',t('한국어 자막 읽기','Read Korean transcript')));
      const download=link('ks-download',t('자막 파일 받기 (.srt)','Download subtitles (.srt)'),prefix+'assets/shorts/KCLI_'+e.no+'_ko.srt');
      download.download='KCLI_'+e.no+'_ko.srt';
      details.append(download);
      for (const [time,line] of e.cues) {
        const row=make('p');
        row.lang='ko';
        row.append(make('span','',time),make('span','',line));
        details.append(row);
      }
      dialog.append(details,make('p','ks-note',t('교육용 가상 사례입니다. 등장인물과 현장은 AI로 생성했습니다.','These educational scenarios use AI-generated people and settings.')));
    }
    dialog.showModal();
    dialog.scrollTop=0;
    schedule();
  }
  function card(e) {
    const li=make('li','ks-card');
    li.dataset.episode=e.no;
    const a=video(e);
    const img=make('img');
    img.width=540; img.height=960; img.alt='';
    img.src=prefix+'assets/shorts/'+e.cover;
    img.decoding='async';
    const caption=make('span','ks-caption');
    caption.append(make('span','ks-num',epLabel(e)+' · '+e.concept[lang]),make('strong','',e.title[lang]));
    a.append(img,caption);
    const foot=make('div','ks-foot');
    const b=button('ks-open',t('학습 자료','Study notes'),()=>lesson(e));
    b.setAttribute('aria-label',epLabel(e)+' '+b.textContent);
    b.setAttribute('aria-haspopup','dialog');
    foot.append(link('ks-course',iso(e.courses[0]),courseURL(e.courses[0])),b);
    li.append(a,foot);
    return li;
  }
  function show() {
    const start=page*size, batch=hits.slice(start,start+size);
    list.replaceChildren(...batch.map(card));
    empty.hidden=!!batch.length;
    list.hidden=!batch.length;
    list.classList.toggle('ks-solo',batch.length===1);
    const single=batch.length && batch.every(e=>e.group===batch[0].group);
    const label=single ? groups[batch[0].group][lang] : t('검색 결과','Search results');
    const range=batch.length ? (start+1)+'–'+(start+batch.length) : '0';
    status.replaceChildren(make('b','',label),make('span','',t(range+' / '+hits.length+'편',range+' of '+hits.length)));
    count.textContent=(hits.length?page+1:0)+' / '+pages();
    next.disabled=previous.disabled=toggle.disabled=pages()<2;
    notice.textContent=batch.some(e=>e.restricted)
      ? t('6~30편은 Google Drive 접근 권한이 필요합니다. 학습 자료에서 요약과 한국어 자막을 볼 수 있습니다.',
        'Episodes 6–30 require Google Drive access. Study notes include summaries and Korean transcripts.')
      : '';
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    const stopped=paused || pages()<2;
    if (pages()<2) {
      toggle.textContent=t('한 묶음','One set');
      toggle.removeAttribute('aria-label');
    } else {
      toggle.textContent=(paused?'▶ ':'Ⅱ ')+t('순환 전환','Auto-rotate');
      toggle.setAttribute('aria-label',paused?t('순환 전환 시작','Start rotation'):t('순환 전환 일시정지','Pause rotation'));
    }
    status.setAttribute('aria-live',stopped?'polite':'off');
    if (stopped || document.hidden || dialog.open || player.open || list.contains(document.activeElement) || document.activeElement===query) return;
    timer=setTimeout(()=>turn(1),period);
  }
  function turn(delta) {
    if (pages()<2) return;
    page=(page+delta+pages())%pages();
    show();
  }
  function filter() {
    const q=query.value.normalize('NFKC').trim().toLowerCase();
    const number=/^(?:(?:kcli\s*)?(?:지식\s*|knowledge\s*)?(?:쇼츠|shorts?|ep\.?|episode)\s*)?(\d{1,2})\s*편?$/.exec(q);
    const words=q.replace(/^(?:kcli\s*)?(?:지식\s*|knowledge\s*)?(?:쇼츠|shorts?)\s*/,'').replace(/iso\s*\/?\s*(?:iec|undp)?\s*[-:]?\s*(?=\d)/g,'').split(/\s+/).map(format).filter(Boolean);
    hits=index.filter(({e,fields})=>
      (!topic.value || String(e.group)===topic.value) &&
      (!courses.value || e.courses.includes(courses.value)) &&
      (number ? Number(e.no)===Number(number[1]) : words.every(w=>fields.some(f=>f.includes(w))))
    ).map(item=>item.e);
    page=0;
    show();
  }
  // A direct search result is a bookmark. Clear its number when the visitor changes the search.
  function clearBookmark() {
    const url=new URL(location.href);
    if (!url.searchParams.has('short')) return;
    url.searchParams.delete('short');
    history.replaceState(history.state,'',url);
    if (typeof matchHomepageLanguage==='function' && document.querySelector('header .language-switch')) matchHomepageLanguage();
  }
  bar.addEventListener('input',clearBookmark);
  reset.addEventListener('click',clearBookmark);
  query.addEventListener('focus',schedule);
  query.addEventListener('blur',()=>queueMicrotask(schedule));
  list.addEventListener('focusin',schedule);
  list.addEventListener('focusout',()=>queueMicrotask(schedule));
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',()=>{if (motion.matches) {paused=true;schedule()}});
  const selected=new URLSearchParams(location.search).get('short');
  if (location.hash==='#shorts' && episodes.some(e=>e.no===selected)) query.value=selected;
  filter();
})();
