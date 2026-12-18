import { INJECTION_THEORY } from '../data/ar/theory.js';
import { runJSInWorker } from '../engine/worker-runner.js';
import {
  getLang,
  setLangValue,
  t,
  LF,
  CHK,
  solutionOf,
  getTheoryEn,
  applyI18n,
} from './i18n.js';
import {
  TRACKS,
  XP_PER_LESSON,
  FREE_LIMIT,
  state,
  trackLabel,
  isLocked,
  loadProgress,
  saveProgress,
  exportProgressData,
  importProgressData,
  totalCompleted,
  hintBalance,
  hintCost,
  restoreAdminState,
} from './state.js';
import { validateLesson } from './grading.js';
import { resetTerminal, appendTerminalLines, formatRunError } from './terminal.js';
import { createModals, catLabel } from './modals.js';
import { createCodeEditor } from './editor.js';

export function initApp() {
  const els = {};
  [
    'moduleTag',
    'lessonCounter',
    'lessonBadge:badge',
    'lessonTitle:title',
    'lessonExplain:explain',
    'lessonImportance:importance',
    'importanceBox',
    'lessonExample:example',
    'exampleBox',
    'lessonMistakes:mistakes',
    'mistakesBox',
    'lessonNote:note',
    'noteBox',
    'noteTitle',
    'lessonScenario:scenario',
    'scenarioBox',
    'lessonChallenge:challenge',
    'lessonProgressLabel:progressLabel',
    'codeEditor:editorHost',
    'terminal',
    'hintBox',
    'headerXp',
    'headerXpBar',
    'hintBal',
    'xpLabelText',
    'lessonXpBar',
    'xpNowLabel',
    'statusLabel',
    'toastHost',
    'mapContent',
    'mapModal',
    'mapTitle',
    'lessonView',
    'navRow',
    'theoryView',
    'theoryBox',
  ].forEach((s) => {
    const [id, k] = s.split(':');
    els[k || id] = document.getElementById(id);
  });

  async function handleRun() {
    if (state.currentTrack === 'theory') return;
    resetTerminal(els.terminal);
    const tn = state.currentTrack;
    const track = TRACKS[tn];
    const l = track.lessons[state.byTrack[tn].current];
    const code = codeEditor.getValue();
    const fullCode = track.hasScenario ? l.scenario + '\n' + code : code;
    const res = await runJSInWorker(fullCode);
    if (state.currentTrack !== tn || track.lessons[state.byTrack[tn].current] !== l) return;
    resetTerminal(els.terminal);
    const lines = [t('run_start'), ...res.output];
    if (!res.ok) {
      lines.push('❌ ' + formatRunError(res.error));
      appendTerminalLines(els.terminal, lines, 'term-error');
    } else if (res.output.length === 0) {
      lines.push(t('no_output'));
      appendTerminalLines(els.terminal, lines, 'term-info');
    } else {
      appendTerminalLines(els.terminal, lines);
    }
  }

  async function handleSubmit() {
    if (state.currentTrack === 'theory') return;
    const tn = state.currentTrack;
    const track = TRACKS[tn];
    const st = state.byTrack[tn];
    const l = track.lessons[st.current];
    const code = codeEditor.getValue();
    const grade = validateLesson(tn, l, code);
    const fullCode = track.hasScenario ? l.scenario + '\n' + code : code;
    const res = await runJSInWorker(fullCode);
    if (state.currentTrack !== tn || track.lessons[st.current] !== l) return;
    resetTerminal(els.terminal);
    const lines = [t('run_start'), ...res.output];
    if (!res.ok) lines.push('❌ ' + formatRunError(res.error));
    if (grade.success) {
      if (!st.completed.has(l.id)) {
        st.completed.add(l.id);
        saveProgress();
        updateHeaderXp();
      }
      updateLessonXpUI(true);
      renderHints(tn, l);
      showToast('🎉 ' + grade.message + ' (+' + XP_PER_LESSON + ' XP)', 'success');
      lines.push(t('accepted', { xp: XP_PER_LESSON }));
      appendTerminalLines(els.terminal, lines);
    } else {
      showToast(t('incomplete'), 'error');
      lines.push('⚠ ' + grade.message);
      appendTerminalLines(els.terminal, lines, res.ok ? 'term-info' : 'term-error');
    }
  }

  const codeEditor = createCodeEditor(els.editorHost, {
    onRun: handleRun,
    onSubmit: handleSubmit,
  });

  function showToast(message, type) {
    const div = document.createElement('div');
    div.className = 'toast mono ' + (type || 'info');
    div.textContent = message;
    els.toastHost.appendChild(div);
    setTimeout(() => div.remove(), 3000);
  }

  function tierCount(tn, l) {
    return solutionOf(tn, l) ? 3 : 2;
  }

  function hintTexts(tn, l) {
    const req = l.checks.map((c) => '• ' + CHK(c.d)).join('\n');
    return [LF(tn, l, 'hint') || '', req, solutionOf(tn, l) || ''];
  }

  function renderHints(tn, l) {
    const key = tn + ':' + l.id;
    const n = state.hintBought[key] || 0;
    const tx = hintTexts(tn, l);
    const box = els.hintBox;
    const btn = document.getElementById('hintBtn');
    const max = tierCount(tn, l);
    box.textContent = '';
    for (let i = 0; i < Math.min(n, max); i++) {
      const d = document.createElement('div');
      d.className = 'hint-tier';
      const b = document.createElement('b');
      b.textContent = t('hint_t' + (i + 1));
      d.appendChild(b);
      d.appendChild(document.createTextNode(tx[i]));
      box.appendChild(d);
    }
    box.classList.toggle('show', n > 0);
    if (n >= max) {
      btn.disabled = true;
      btn.textContent = t('hint_done');
    } else {
      btn.disabled = false;
      const c = hintCost(tn, l.id, n + 1);
      btn.textContent = c ? t('hint_btn_cost', { c }) : t('hint_btn_free');
    }
    els.hintBal.textContent = t('hint_bal', { n: hintBalance() });
  }

  function revealHint(tn, l, tier, cost) {
    state.hintBought[tn + ':' + l.id] = tier;
    state.hintSpent += cost;
    saveProgress();
    renderHints(tn, l);
  }

  function renderTheory() {
    const th = getLang() === 'en' && getTheoryEn() ? getTheoryEn() : INJECTION_THEORY;
    els.theoryBox.textContent = '';
    const h1 = document.createElement('h1');
    h1.className = 'glow-text';
    h1.textContent = th.title;
    els.theoryBox.appendChild(h1);
    th.sections.forEach((s) => {
      const sec = document.createElement('div');
      sec.className = 'theory-section';
      const h2 = document.createElement('h2');
      h2.textContent = s.h;
      sec.appendChild(h2);
      if (s.p) {
        const p = document.createElement('p');
        p.textContent = s.p;
        sec.appendChild(p);
      }
      if (s.list) {
        const ul = document.createElement('ul');
        s.list.forEach((li) => {
          const e = document.createElement('li');
          e.textContent = li;
          ul.appendChild(e);
        });
        sec.appendChild(ul);
      }
      els.theoryBox.appendChild(sec);
    });
  }

  function updateLessonXpUI(done) {
    els.xpNowLabel.textContent = t('xp_now', {
      a: done ? XP_PER_LESSON : 0,
      b: XP_PER_LESSON,
    });
    els.lessonXpBar.style.width = done ? '100%' : '0%';
    els.statusLabel.textContent = done ? t('solved') : t('unsolved');
    els.statusLabel.className = done ? 'ok' : '';
  }

  function totalLessonsCount() {
    let n = 0;
    for (const tn of Object.keys(TRACKS)) n += TRACKS[tn].lessons.length;
    return n;
  }

  function updateHeaderXp() {
    if (state.currentTrack === 'theory') {
      const total = totalCompleted() * XP_PER_LESSON;
      const max = totalLessonsCount() * XP_PER_LESSON;
      els.xpLabelText.textContent = 'TOTAL XP';
      els.headerXp.textContent = total + ' / ' + max;
      els.headerXpBar.style.width = (max > 0 ? (total / max) * 100 : 0) + '%';
      els.hintBal.textContent = t('hint_bal', { n: hintBalance() });
      return;
    }
    const track = TRACKS[state.currentTrack];
    const st = state.byTrack[state.currentTrack];
    const total = st.completed.size * XP_PER_LESSON;
    const max = track.lessons.length * XP_PER_LESSON;
    els.xpLabelText.textContent = trackLabel(state.currentTrack).toUpperCase() + ' XP';
    els.headerXp.textContent = total + ' / ' + max;
    els.headerXpBar.style.width = (max > 0 ? (total / max) * 100 : 0) + '%';
    els.hintBal.textContent = t('hint_bal', { n: hintBalance() });
  }

  function loadLesson(idx) {
    if (isLocked(idx + 1)) {
      showToast(t('locked_toast', { n: FREE_LIMIT }));
      idx = FREE_LIMIT - 1;
    }
    const tn = state.currentTrack;
    const track = TRACKS[tn];
    const st = state.byTrack[tn];
    st.current = idx;
    saveProgress();
    const l = track.lessons[idx];
    const cat = track.categories.find((c) => idx + 1 >= c.range[0] && idx + 1 <= c.range[1]);
    els.moduleTag.textContent = catLabel(tn, cat, 'tag');
    els.lessonCounter.textContent = idx + 1 + ' / ' + track.lessons.length;
    els.badge.textContent = t('badge', {
      label: trackLabel(tn),
      id: l.id,
      total: track.lessons.length,
    });
    els.title.textContent = LF(tn, l, 'title');
    els.explain.textContent = LF(tn, l, 'ex');
    els.challenge.textContent = LF(tn, l, 'ch');
    els.progressLabel.textContent = t('progress', {
      id: l.id,
      total: track.lessons.length,
    });

    const isFund = tn === 'fundamentals';
    els.importanceBox.classList.toggle('hidden', !isFund);
    els.exampleBox.classList.toggle('hidden', !isFund);
    els.mistakesBox.classList.toggle('hidden', !isFund);
    if (isFund) {
      els.importance.textContent = LF(tn, l, 'im') || '';
      els.example.textContent = LF(tn, l, 'example') || '';
      els.mistakes.textContent = '';
      (LF(tn, l, 'mistakes') || []).forEach((m) => {
        const li = document.createElement('li');
        li.textContent = m;
        els.mistakes.appendChild(li);
      });
    }

    const isRB = tn === 'red' || tn === 'blue';
    els.noteBox.classList.toggle('hidden', !isRB);
    els.scenarioBox.classList.toggle('hidden', !isRB);
    if (isRB) {
      els.noteTitle.textContent = t(tn === 'red' ? 'note_red' : 'note_blue');
      els.note.textContent = LF(tn, l, 'note') || '';
      els.scenario.textContent = LF(tn, l, 'scenario') || '';
    }

    codeEditor.setValue(LF(tn, l, 'starter'));
    renderHints(tn, l);
    resetTerminal(els.terminal);
    updateLessonXpUI(st.completed.has(l.id));
    document.getElementById('prevBtn').disabled = idx === 0;
    document.getElementById('nextBtn').disabled =
      idx === track.lessons.length - 1 || isLocked(idx + 2);
  }

  function switchTrack(trackName) {
    document
      .querySelectorAll('.track-btn')
      .forEach((b) =>
        b.classList.remove('active-green', 'active-red', 'active-cyan', 'active-amber')
      );
    const btn = document.querySelector('.track-btn[data-track="' + trackName + '"]');
    if (trackName === 'theory') {
      state.currentTrack = 'theory';
      btn.classList.add('active-amber');
      els.lessonView.classList.add('hidden');
      els.navRow.classList.add('hidden');
      els.theoryView.classList.remove('hidden');
      document.getElementById('mapBtn').classList.add('hidden');
      renderTheory();
      updateHeaderXp();
      return;
    }

    state.currentTrack = trackName;
    const track = TRACKS[trackName];
    btn.classList.add('active-' + track.color);
    els.lessonView.classList.remove('hidden');
    els.navRow.classList.remove('hidden');
    els.theoryView.classList.add('hidden');
    document.getElementById('mapBtn').classList.remove('hidden');

    const explainPane = document.getElementById('explainPane');
    const editorPane = document.getElementById('editorPane');
    explainPane.classList.remove('panel-green', 'panel-red');
    editorPane.classList.remove('panel-cyan', 'panel-red');
    els.badge.classList.remove('red-mode', 'blue-mode');
    if (trackName === 'red') {
      explainPane.classList.add('panel-red');
      editorPane.classList.add('panel-red');
      els.badge.classList.add('red-mode');
    } else if (trackName === 'blue') {
      explainPane.classList.add('panel-green');
      editorPane.classList.add('panel-cyan');
      els.badge.classList.add('blue-mode');
    } else {
      explainPane.classList.add('panel-green');
      editorPane.classList.add('panel-cyan');
    }

    loadLesson(state.byTrack[trackName].current);
    updateHeaderXp();
  }

  const modals = createModals({
    mapModal: els.mapModal,
    mapContent: els.mapContent,
    mapTitle: els.mapTitle,
    loadLesson,
    showToast,
    revealHint,
  });

  document.querySelectorAll('.track-btn').forEach((b) =>
    b.addEventListener('click', () => switchTrack(b.dataset.track))
  );

  document.getElementById('runBtn').addEventListener('click', handleRun);
  document.getElementById('submitBtn').addEventListener('click', handleSubmit);

  document.getElementById('hintBtn').addEventListener('click', () => {
    const tn = state.currentTrack;
    const l = TRACKS[tn].lessons[state.byTrack[tn].current];
    const n = state.hintBought[tn + ':' + l.id] || 0;
    if (n >= tierCount(tn, l)) return;
    const tier = n + 1;
    const cost = hintCost(tn, l.id, tier);
    if (cost === 0) {
      revealHint(tn, l, tier, 0);
      return;
    }
    const bal = hintBalance();
    if (bal < cost) {
      showToast(t('hint_nofunds', { b: bal, c: cost }), 'error');
      return;
    }
    modals.openHintModal(tn, l, tier, cost, bal);
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    const tn = state.currentTrack;
    codeEditor.setValue(LF(tn, TRACKS[tn].lessons[state.byTrack[tn].current], 'starter'));
    resetTerminal(els.terminal);
  });

  document.getElementById('clearTerminalBtn').addEventListener('click', () => {
    resetTerminal(els.terminal);
  });

  document.getElementById('prevBtn').addEventListener('click', () => {
    const st = state.byTrack[state.currentTrack];
    if (st.current > 0) loadLesson(st.current - 1);
  });

  document.getElementById('nextBtn').addEventListener('click', () => {
    const st = state.byTrack[state.currentTrack];
    const track = TRACKS[state.currentTrack];
    if (isLocked(st.current + 2)) {
      showToast(t('locked_next', { m: FREE_LIMIT + 1 }));
      return;
    }
    if (st.current < track.lessons.length - 1) loadLesson(st.current + 1);
  });

  // Progress Export / Import (JSON)
  const exportBtn = document.getElementById('exportProgBtn');
  const importBtn = document.getElementById('importProgBtn');
  const importFile = document.getElementById('importProgFile');

  exportBtn.addEventListener('click', () => {
    const json = exportProgressData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'js-security-academy-progress.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('prog_exported'), 'success');
  });

  importBtn.addEventListener('click', () => {
    importFile.value = '';
    importFile.click();
  });

  importFile.addEventListener('change', async () => {
    const file = importFile.files && importFile.files[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (importProgressData(text)) {
        if (state.currentTrack !== 'theory') {
          loadLesson(state.byTrack[state.currentTrack].current);
        }
        updateHeaderXp();
        if (els.mapModal.style.display === 'flex') modals.renderMap();
        showToast(t('prog_imported'), 'success');
      } else {
        showToast(t('prog_bad'), 'error');
      }
    } catch (e) {
      showToast(t('prog_bad'), 'error');
    }
  });

  function setLang(nextLang) {
    setLangValue(nextLang);
    const code = codeEditor.getValue();
    applyI18n();
    if (state.currentTrack === 'theory') {
      renderTheory();
      updateHeaderXp();
    } else {
      loadLesson(state.byTrack[state.currentTrack].current);
      updateHeaderXp();
      codeEditor.setValue(code);
    }
    if (els.mapModal.style.display === 'flex') modals.renderMap();
  }

  document
    .getElementById('langBtn')
    .addEventListener('click', () => setLang(getLang() === 'ar' ? 'en' : 'ar'));

  // Boot
  restoreAdminState();
  loadProgress();
  applyI18n();
  switchTrack('fundamentals');

  return { codeEditor };
}
