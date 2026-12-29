const english = document.documentElement.lang.startsWith('en');
const local = (ko, en) => english ? en : ko;
const catalogUrl = new URL('../iso-19011-classroom/lessons.json', import.meta.url);
const lessonLabel = id => local(`${id}교시`, `Lesson ${id}`);

const lessonCount = 10;
const legacyLessonCount = 14;
const completionPercent = 90;
const saveInterval = 2500;
const storeName = 'progress';
const statusLabels = {
  pending: local('로그인 후 수강', 'Sign in to study'),
  checking: local('재생 확인 중', 'Checking playback'),
  unavailable: local('상태 확인 필요', 'Unavailable'),
  unwatched: local('미시청', 'Not started'),
  watching: local('시청 중', 'In progress'),
  completed: local('시청 완료', 'Watched')
};
const dateFormat = new Intl.DateTimeFormat(english ? 'en-GB' : 'ko-KR', { dateStyle: 'medium', timeStyle: 'short' });

const player = document.getElementById('classroom-player');
const video = document.getElementById('lesson-video');
video.addEventListener('contextmenu', (event) => event.preventDefault());
const playerTitle = document.getElementById('current-lesson-title');
const playerStatus = document.getElementById('current-lesson-status');
const playerMessage = document.getElementById('player-message');
const messageTitle = document.getElementById('player-message-title');
const messageDetail = document.getElementById('player-message-detail');
const resumeNote = document.getElementById('resume-note');
const completedCount = document.getElementById('completed-count');
const completedMeter = document.getElementById('completed-meter');
const lessonList = document.getElementById('lesson-list');
const recordList = document.getElementById('lesson-records');
const lessonTemplate = document.getElementById('lesson-item-template');
const recordTemplate = document.getElementById('record-item-template');
const exportForm = document.getElementById('progress-export');
const studentNumber = document.getElementById('progress-student-id');
const exportButton = document.getElementById('progress-export-button');
const exportStatus = document.getElementById('progress-export-status');

const progressRecords = new Map();
let database;
let lessons = [];
let activeLesson;
let lastSaved;
let catalogLoaded = false;
let exporting = false;
const exportAvailability = document.getElementById('progress-export-availability');
const oneHour = 60 * 60 * 1000;

function savedMediaState(source, entry) {
  const now = Date.now();
  try {
    const check = JSON.parse(sessionStorage.getItem('kcli:media:' + source) || 'null');
    if (check && check.until > now && ['ready', 'unavailable'].includes(check.state)) return check.state;
  } catch {}
  const verifiedAt = Date.parse(entry?.verifiedAt);
  return entry?.verifiedVideoUrl === entry?.videoUrl && verifiedAt <= now && now - verifiedAt < 24 * oneHour
    ? 'ready' : 'checking';
}

function setMediaState(lesson, ready) {
  lesson.mediaState = ready ? 'ready' : 'unavailable';
  try {
    sessionStorage.setItem('kcli:media:' + lesson.source, JSON.stringify({
      state: lesson.mediaState, until: Date.now() + (ready ? oneHour : 60_000),
    }));
  } catch {}
  displayProgress();
}

// A media element can validate an external video without requiring cross-origin fetch or a download.
function probeFirstFrame(source) {
  return new Promise(resolve => {
    const probe = document.createElement('video');
    const finish = ready => {
      clearTimeout(timer);
      probe.onloadeddata = probe.onseeked = probe.onloadedmetadata = probe.onerror = null;
      probe.removeAttribute('src');
      probe.load();
      resolve(ready);
    };
    const timer = setTimeout(() => finish(false), 10_000);
    const decoded = () => finish(probe.readyState >= 2 && probe.videoWidth > 0 && Number.isFinite(probe.duration) && probe.duration > 0);
    probe.preload = 'metadata';
    probe.muted = true;
    probe.playsInline = true;
    probe.onloadeddata = decoded;
    probe.onseeked = decoded;
    probe.onerror = () => finish(false);
    probe.onloadedmetadata = () => {
      if (Number.isFinite(probe.duration) && probe.duration > 0) probe.currentTime = Math.min(0.05, probe.duration / 2);
      else finish(false);
    };
    probe.src = source;
    probe.load();
  });
}

function hasExportableRecord() {
  return lessons.some(lesson => {
    const record = progressRecords.get(lesson.key);
    return lesson.mediaState === 'ready' && record?.duration > 0 && playedSeconds(record.ranges) > 0;
  });
}

function updateExportState() {
  const canExport = hasExportableRecord();
  exportButton.disabled = exporting || !canExport;
  const message = canExport ? '' : lessons.some(lesson => lesson.mediaState === 'ready')
    ? local('내보낼 시청기록이 없습니다.', 'Watch part of a published lesson to export a record.') : lessons.some(lesson => lesson.mediaState === 'checking')
    ? local('영상의 재생 가능 여부를 확인하고 있습니다.', 'Checking which lesson videos can be played.') : local('현재 내보낼 공개 영상과 시청기록이 없습니다.', 'There are no public videos with viewing records to export.');
  if (exportAvailability.textContent !== message) exportAvailability.textContent = message;
  exportAvailability.hidden = !message;
}

async function loadCatalog() {
  const response = await fetch(catalogUrl, { cache: 'no-cache' });
  if (!response.ok) throw new Error('Failed to load lesson catalog');
  const entries = await response.json();
  if (!Array.isArray(entries) || ![lessonCount, 12, legacyLessonCount].includes(entries.length)) {
    throw new Error('Invalid lesson catalog');
  }
  const catalog = new Map(entries.map(entry => [entry.id, entry]));
  for (let id = 1; id <= entries.length; id += 1) {
    if (!catalog.has(id)) throw new Error('Missing lesson in catalog');
  }
  return catalog;
}

function mediaSource(path) {
  if (!path) return null;
  try {
    const url = new URL(path, catalogUrl);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
    if (url.protocol !== 'https:' && url.origin !== location.origin) return null;
    url.hash = '';
    return url.href;
  } catch {
    return null;
  }
}

function mergeRanges(ranges, duration) {
  const ordered = ranges
    .map(([start, end]) => [Math.max(0, start), Math.min(duration, end)])
    .filter(([start, end]) => Number.isFinite(start) && Number.isFinite(end) && start < end)
    .sort(([start], [nextStart]) => start - nextStart);
  const merged = [];
  for (const range of ordered) {
    const last = merged.at(-1);
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push(range);
  }
  return merged;
}

function mergeProgress(previous, incoming) {
  if (!previous) return incoming;
  const latest = previous.updatedAt > incoming.updatedAt ? previous : incoming;
  if (Math.abs(previous.duration - incoming.duration) > 0.5) return latest;
  return { ...latest, ranges: mergeRanges([...previous.ranges, ...incoming.ranges], latest.duration) };
}

function playedSeconds(ranges) {
  return ranges.reduce((total, [start, end]) => total + end - start, 0);
}

function watchPercent(record) {
  return record ? Math.min(100, Math.floor(100 * playedSeconds(record.ranges) / record.duration)) : 0;
}

function lessonState(lesson, record, percent) {
  if (lesson.mediaState !== 'ready') return lesson.mediaState;
  if (percent >= completionPercent) return 'completed';
  return record ? 'watching' : 'unwatched';
}

function setStatus(element, state) {
  element.dataset.state = state;
  element.textContent = statusLabels[state];
}

function displayProgress() {
  let completed = 0;
  for (const lesson of lessons) {
    const record = progressRecords.get(lesson.key);
    const percent = watchPercent(record);
    const state = lessonState(lesson, record, percent);
    if (state === 'completed') completed += 1;
    setStatus(lesson.listStatus, state);
    setStatus(lesson.recordStatus, state);
    if (lesson === activeLesson) {
      setStatus(playerStatus, state);
      video.controlsList?.toggle('noplaybackrate', state !== 'completed');
    }
    lesson.meter.hidden = lesson.mediaState !== 'ready';
    lesson.meter.value = percent;
    lesson.percent.textContent = lesson.mediaState === 'ready' ? `${percent}%` : '—';
    lesson.lastWatched.hidden = !record;
    if (record) {
      const date = new Date(record.updatedAt);
      lesson.lastWatched.dateTime = date.toISOString();
      lesson.lastWatched.textContent = dateFormat.format(date);
    }
  }
  completedCount.textContent = String(completed);
  completedMeter.value = completed;
  const availableCount = document.getElementById('available-count');
  const availableText = catalogLoaded && lessons.every(item => item.mediaState === 'pending') ? local('온라인 10교시 · 로그인 후 수강', '10 online lessons · Sign in to study') : catalogLoaded ? lessons.filter(lesson => lesson.mediaState === 'ready').length + ' / ' + lessonCount + local('교시 공개', ' lessons available') : local('공개 상태 확인 필요', 'Availability unknown');
  if (availableCount.textContent !== availableText) availableCount.textContent = availableText;
  updateExportState();
}

function storageUnavailable() {
  database?.close();
  database = undefined;
  const notice = document.getElementById('storage-notice');
  notice.textContent = local('이 브라우저에서 내 시청 기록을 저장할 수 없습니다. 이 화면을 열어 둔 동안의 시청 기록은 확인할 수 있습니다.', 'This browser cannot save viewing records. Progress is available while this page remains open.');
  notice.hidden = false;
}

function refreshProgress() {
  return new Promise((resolve, reject) => {
    const request = database.transaction(storeName).objectStore(storeName).getAll();
    request.onsuccess = () => {
      for (const record of request.result) {
        progressRecords.set(record.key, mergeProgress(progressRecords.get(record.key), record));
      }
      displayProgress();
      resolve();
    };
    request.onerror = () => reject(request.error);
  });
}

async function openProgressStorage() {
  try {
    database = await new Promise((resolve, reject) => {
      const request = indexedDB.open('kcli-iso-19011-classroom', 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: 'key' });
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('Progress storage is blocked'));
    });
    database.onversionchange = storageUnavailable;
    await refreshProgress();
  } catch {
    storageUnavailable();
  }
}

function recordPlayback(snapshot) {
  const updated = mergeProgress(progressRecords.get(snapshot.key), snapshot);
  progressRecords.set(snapshot.key, updated);
  displayProgress();
  if (!database) return;

  try {
    const transaction = database.transaction(storeName, 'readwrite');
    const store = transaction.objectStore(storeName);
    const existing = store.get(updated.key);
    let saved;
    // Merge inside the write transaction so another tab's watched ranges are retained.
    existing.onsuccess = () => {
      saved = mergeProgress(existing.result, updated);
      store.put(saved);
    };
    transaction.oncomplete = () => {
      progressRecords.set(saved.key, mergeProgress(progressRecords.get(saved.key), saved));
      displayProgress();
    };
    transaction.onabort = storageUnavailable;
  } catch {
    storageUnavailable();
  }
}

function savePlayback(force = false) {
  const lesson = activeLesson;
  const { duration, currentTime, played } = video;
  if (!lesson?.source || video.currentSrc !== lesson.source || !Number.isFinite(duration) || duration <= 0 || !played.length) return;

  const now = Date.now();
  if (!force && lastSaved && now - lastSaved.updatedAt < saveInterval) return;
  const ranges = mergeRanges(Array.from({ length: played.length }, (_, index) => [played.start(index), played.end(index)]), duration);
  const seconds = playedSeconds(ranges);
  if (seconds <= 0 || (lastSaved?.position === currentTime && lastSaved?.seconds === seconds)) return;
  lastSaved = { position: currentTime, seconds, updatedAt: now };
  recordPlayback({ key: lesson.key, duration, position: currentTime, ranges, updatedAt: now });
}

function showPlayerMessage(title, detail) {
  messageTitle.textContent = title;
  messageDetail.textContent = detail;
  video.hidden = true;
  playerMessage.hidden = false;
  resumeNote.hidden = true;
}

function selectLesson(lesson, moveFocus = false) {
  if (lesson !== activeLesson || video.error || (moveFocus && lesson.mediaState === 'unavailable')) {
    savePlayback(true);
    activeLesson?.button.removeAttribute('aria-current');
    activeLesson = lesson;
    lastSaved = undefined;
    if (watchPercent(progressRecords.get(lesson.key)) < completionPercent) {
      video.defaultPlaybackRate = 1;
      video.playbackRate = 1;
    }
    lesson.button.setAttribute('aria-current', 'true');
    playerTitle.textContent = lesson.name;
    resumeNote.hidden = true;
    if (lesson.source && (lesson.mediaState !== 'unavailable' || moveFocus)) {
      video.src = lesson.source;
      video.load();
      video.hidden = false;
      playerMessage.hidden = true;
    } else {
      if (video.hasAttribute('src')) {
        video.removeAttribute('src');
        video.load();
      }
      showPlayerMessage(
        lesson.mediaState === 'unavailable' ? local(`${lesson.id}교시 영상 확인 필요`, `Lesson ${lesson.id} is unavailable`) : local(`${lesson.id}교시 · 로그인 후 수강`, `Lesson ${lesson.id} · Sign in to study`),
        lesson.mediaState === 'unavailable' ? local('잠시 후 다시 접속해 주세요.', 'Please try this lesson again later.') : local('강의 목록에서 교시를 선택하면 공식 강의실로 이동합니다.', 'Choose a lesson to open the official classroom.')
      );
    }
    displayProgress();
  }
  if (moveFocus) {
    playerTitle.focus({ preventScroll: true });
    player.scrollIntoView({ block: 'start' });
  }
}

function addLessonControls(lesson) {
  const item = lessonTemplate.content.cloneNode(true);
  lesson.button = item.querySelector('button');
  lesson.listStatus = item.querySelector('.classroom-status');
  item.querySelector('.classroom-lesson-name').textContent = lesson.name;
  const openLesson = () => {
    if (lesson.mediaState !== 'pending') return selectLesson(lesson, true);
    const url = new URL('https://kcli-iso19011-records.roknaoms.chatgpt.site/classroom');
    url.searchParams.set('course', '19011');
    url.searchParams.set('audio', 'ko');
    url.searchParams.set('lesson', String(lesson.id));
    if (english) url.searchParams.set('lang', 'en');
    window.location.assign(url.href);
  };
  lesson.button.addEventListener('click', openLesson);
  lessonList.append(item);

  const row = recordTemplate.content.cloneNode(true);
  const recordLink = row.querySelector('button');
  recordLink.textContent = lessonLabel(lesson.id);
  recordLink.addEventListener('click', openLesson);
  lesson.meter = row.querySelector('progress');
  lesson.meter.setAttribute('aria-label', local(`${lesson.id}교시 재생 비율`, `Lesson ${lesson.id} percentage watched`));
  lesson.percent = row.querySelector('.classroom-record-progress span');
  lesson.recordStatus = row.querySelector('.classroom-status');
  lesson.lastWatched = row.querySelector('time');
  recordList.append(row);
}

video.addEventListener('loadedmetadata', () => {
  if (video.currentSrc !== activeLesson?.source) return;
  const record = progressRecords.get(activeLesson.key);
  if (!record || Math.abs(record.duration - video.duration) > 0.5 || record.position <= 0 || record.position >= video.duration - 0.5) return;
  video.currentTime = record.position;
  const seconds = Math.floor(record.position);
  resumeNote.textContent = local(
    `지난 시청 위치 ${Math.floor(seconds / 60)}분 ${seconds % 60}초에서 이어 볼 수 있습니다.`,
    `Resuming at ${Math.floor(seconds / 60)} min ${seconds % 60} sec.`
  );
  resumeNote.hidden = false;
});
function applyPlaybackLimit() {
  if (activeLesson && video.playbackRate > 1 && watchPercent(progressRecords.get(activeLesson.key)) < completionPercent) {
    video.playbackRate = 1;
  }
}

video.addEventListener('ratechange', applyPlaybackLimit);
video.addEventListener('play', () => {
  applyPlaybackLimit();
  resumeNote.hidden = true;
});
video.addEventListener('loadeddata', () => {
  if (activeLesson?.source === video.currentSrc && video.videoWidth > 0 && Number.isFinite(video.duration) && video.duration > 0) setMediaState(activeLesson, true);
});
video.addEventListener('timeupdate', () => savePlayback());
video.addEventListener('pause', () => savePlayback(true));
video.addEventListener('ended', () => savePlayback(true));
video.addEventListener('error', () => {
  if (activeLesson?.source && video.currentSrc === activeLesson.source) {
    setMediaState(activeLesson, false);
    showPlayerMessage(local('영상을 재생할 수 없습니다', 'Video unavailable'), local('잠시 후 강의 목록에서 이 교시를 다시 선택해 주세요.', 'Try selecting this lesson again from the list.'));
  }
});
window.addEventListener('pagehide', () => savePlayback(true));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) savePlayback(true);
  else if (database) refreshProgress().catch(storageUnavailable);
});

async function videoFingerprint(source) {
  if (!source) return null;
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(source));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

exportForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (exporting || !hasExportableRecord()) { updateExportState(); return; }
  const studentId = studentNumber.value.trim().normalize('NFC');
  if (!studentId || /[\u0000-\u001f\u007f]/u.test(studentId)) {
    exportStatus.textContent = local('KCLI에서 받은 수강생 번호를 입력하세요.', 'Enter the learner number that KCLI issued to you.');
    exportStatus.hidden = false;
    return;
  }
  exporting = true;
  updateExportState();
  try {
    savePlayback(true);
    if (database) await refreshProgress().catch(storageUnavailable);
    if (!hasExportableRecord()) return;
    const records = await Promise.all(lessons.map(async lesson => {
      const record = lesson.mediaState === 'ready' ? progressRecords.get(lesson.key) : null;
      return {
        id: lesson.id,
        title: lesson.name,
        videoId: await videoFingerprint(lesson.source),
        duration: record?.duration ?? null,
        ranges: record?.ranges ?? [],
        watchedAt: record?.updatedAt ?? null
      };
    }));
    const report = { format: 'kcli.iso19011.progress', version: 1, studentId, exportedAt: Date.now(), lessons: records };
    const file = new Blob([JSON.stringify(report)], { type: 'application/json' });
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    const filenameId = studentId.replace(/[^\p{L}\p{N}._-]/gu, '_');
    link.href = url;
    link.download = `KCLI_ISO19011_${filenameId}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    exportStatus.textContent = local('참고용 시청 기록 파일을 저장했습니다. 공식 기록이 아니며, 담당자가 요청한 비공개 경로로만 제출하세요.', 'Your reference file has been saved. If KCLI requests it, submit it through the private channel provided.');
  } catch {
    exportStatus.textContent = local('시청 기록 파일을 저장하지 못했습니다. 다시 시도해 주세요.', 'The viewing record could not be saved. Please try again.');
  } finally {
    exportStatus.hidden = false;
    exporting = false;
    updateExportState();
  }
});

async function startClassroom() {
  const [catalog] = await Promise.all([loadCatalog().catch(() => null), openProgressStorage()]);
  catalogLoaded = Boolean(catalog);
  if (!catalog) {
    const error = document.getElementById('classroom-error');
    error.textContent = local('강의 목록을 불러오지 못했습니다. 페이지를 새로고침해 주세요.', 'The lesson list could not be loaded. Refresh the page to try again.');
    error.hidden = false;
  }
  lessons = Array.from({ length: lessonCount }, (_, index) => {
    const id = index + 1;
    const entry = catalog?.get(id);
    const catalogTitle = english ? entry?.titleEn : entry?.title;
    const title = typeof catalogTitle === 'string' ? catalogTitle.trim() : '';
    const path = typeof entry?.videoUrl === 'string' ? entry.videoUrl.trim() : '';
    const source = mediaSource(path);
    const name = title ? `${lessonLabel(id)} · ${title}` : lessonLabel(id);
    const mediaState = source ? savedMediaState(source, entry) : (!catalog || path) ? 'unavailable' : 'pending';
    return { id, name, source, key: source ? `${id}:${source}` : null, mediaState };
  });
  lessons.forEach(addLessonControls);
  const available = lessons.filter(lesson => lesson.mediaState === 'ready');
  const unchecked = lessons.filter(lesson => lesson.mediaState === 'checking');
  displayProgress();

  const lastWatched = available.reduce((latest, lesson) => {
    const record = progressRecords.get(lesson.key);
    if (!record) return latest;
    return !latest || record.updatedAt > progressRecords.get(latest.key).updatedAt ? lesson : latest;
  }, null);
  if (available.length || !unchecked.length) selectLesson(lastWatched ?? available[0] ?? lessons[0]);
  async function checkNext() {
    for (let lesson = unchecked.shift(); lesson; lesson = unchecked.shift()) {
      const ready = await probeFirstFrame(lesson.source);
      if (lesson.mediaState === 'checking') setMediaState(lesson, ready);
      if (!activeLesson && lesson.mediaState === 'ready') selectLesson(lesson);
    }
  }
  await Promise.all([checkNext(), checkNext()]);
  if (!activeLesson) selectLesson(lessons[0]);
}

startClassroom();
