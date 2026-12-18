import { moduleOf } from '../data/ar/modules.js';
import { LESSONS } from '../data/ar/lessons.js';
import { HINTS_AR } from '../data/ar/hints.js';
import { pyRun, setTimeoutMessageProvider } from '../engine/runner.js';
import {
  getLang,
  setLangValue,
  t,
  LT,
  modName,
  getEnHints,
  applyI18n,
} from './i18n.js';
import {
  state,
  XP_PER_LESSON,
  FREE_LIMIT,
  loadProgress,
  saveProgress,
  exportProgressData,
  importProgressData,
  hintCost,
  hintBalance,
  restoreAdminState,
} from './state.js';
import { validateLesson } from './grading.js';
import {
  resetTerminal,
  appendTerminalLines,
  runInteractive,
  nextRunToken,
} from './terminal.js';
import { createModals } from './modals.js';
import { createCodeEditor } from './editor.js';

export function initApp() {
  setTimeoutMessageProvider(() => t('py_timeout'));
  loadProgress();

  const els = {
    moduleTag: document.getElementById('moduleTag'),
    lessonCounter: document.getElementById('lessonCounter'),
    badge: document.getElementById('lessonBadge'),
    title: document.getElementById('lessonTitle'),
    explain: document.getElementById('lessonExplain'),
    importance: document.getElementById('lessonImportance'),
    example: document.getElementById('lessonExample'),
    mistakes: document.getElementById('lessonMistakes'),
    challenge: document.getElementById('lessonChallenge'),
    progressLabel: document.getElementById('lessonProgressLabel'),
    editorHost: document.getElementById('codeEditor'),
    terminal: document.getElementById('terminal'),
    hintBox: document.getElementById('hintBox'),
    headerXp: document.getElementById('headerXp'),
    headerXpBar: document.getElementById('headerXpBar'),
    hintBal: document.getElementById('hintBal'),
    lessonXpBar: document.getElementById('lessonXpBar'),
    xpNowLabel: document.getElementById('xpNowLabel'),
    statusLabel: document.getElementById('statusLabel'),
    toastHost: document.getElementById('toastHost'),
    mapContent: document.getElementById('mapContent'),
    mapModal: document.getElementById('mapModal'),
  };

  async function handleRun() {
    resetTerminal(els.terminal);
    const token = nextRunToken();
    const code = codeEditor.getValue();
    const res = await runInteractive(els.terminal, code, token);
    if (!res) return;
    els.terminal.textContent = '';
    const lines = [t('run_start'), ...res.output];
    if (!res.ok) {
      lines.push('❌ ' + res.error);
      appendTerminalLines(els.terminal, lines, 'term-error');
    } else if (res.output.length === 0) {
      lines.push(t('no_output'));
      appendTerminalLines(els.terminal, lines, 'term-info');
    } else {
      appendTerminalLines(els.terminal, lines);
    }
  }

  async function handleSubmit() {
    const l = LESSONS[state.current];
    const code = codeEditor.getValue();
    resetTerminal(els.terminal);
    const grade = await validateLesson(l, code);
    const res = await pyRun(code, { autoEmpty: true });
    if (LESSONS[state.current] !== l) return;
    els.terminal.textContent = '';
    const lines = [t('run_start'), ...res.output];
    if (!res.ok) lines.push('❌ ' + res.error);

    if (grade.success) {
      if (!state.completed.has(l.id)) {
        state.completed.add(l.id);
        updateHeaderXp();
        saveProgress();
        renderHints(l);
      }
      updateLessonXpUI(true);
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

  function hintTexts(lesson) {
    const ar = HINTS_AR[lesson.id] || [];
    let a = ar[0];
    let b = ar[1];
    if (getLang() === 'en') {
      const enH = getEnHints(lesson.id);
      if (enH) {
        a = enH[0] || a;
        b = enH[1] || b;
      }
    }
    return [a || '', b || '', LT(lesson, 'hint') || ''];
  }

  function renderHints(lesson) {
    const n = state.hintBought[lesson.id] || 0;
    const tx = hintTexts(lesson);
    const box = els.hintBox;
    const btn = document.getElementById('hintBtn');
    box.textContent = '';
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'hint-tier';
      const b = document.createElement('b');
      b.textContent = t('hint_t' + (i + 1));
      d.appendChild(b);
      d.appendChild(document.createTextNode(tx[i]));
      box.appendChild(d);
    }
    box.classList.toggle('show', n > 0);
    if (n >= 3) {
      btn.disabled = true;
      btn.textContent = t('hint_done');
    } else {
      btn.disabled = false;
      const c = hintCost(lesson.id, n + 1);
      btn.textContent = c ? t('hint_btn_cost', { c }) : t('hint_btn_free');
    }
    els.hintBal.textContent = t('hint_bal', { n: hintBalance() });
  }

  function revealHint(lesson, tier, cost) {
    state.hintBought[lesson.id] = tier;
    state.hintSpent += cost;
    saveProgress();
    renderHints(lesson);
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

  function updateHeaderXp() {
    const total = state.completed.size * XP_PER_LESSON;
    const max = LESSONS.length * XP_PER_LESSON;
    els.headerXp.textContent = total + ' / ' + max;
    els.headerXpBar.style.width = (max > 0 ? (total / max) * 100 : 0) + '%';
    els.hintBal.textContent = t('hint_bal', { n: hintBalance() });
  }

  function loadLesson(idx) {
    const l0 = LESSONS[idx];
    if (l0.id > FREE_LIMIT && !state.isPremiumUnlocked) {
      showToast(t('locked_toast'), 'info');
      idx = FREE_LIMIT - 1;
    }
    state.current = idx;
    const l = LESSONS[idx];
    const mod = moduleOf(l.id);
    els.moduleTag.textContent = t('module_tag', { id: mod.id, name: modName(mod) });
    els.lessonCounter.textContent = `${idx + 1} / ${LESSONS.length}`;
    els.badge.textContent = t('badge', { id: l.id, total: LESSONS.length });
    els.title.textContent = LT(l, 'title');
    els.explain.textContent = LT(l, 'ex');
    els.importance.textContent = LT(l, 'im');
    els.example.textContent = LT(l, 'example') || '';
    els.mistakes.innerHTML = '';
    (LT(l, 'mistakes') || []).forEach((m) => {
      const li = document.createElement('li');
      li.textContent = m;
      els.mistakes.appendChild(li);
    });
    els.challenge.textContent = LT(l, 'ch');
    els.progressLabel.textContent = t('progress', { id: l.id, total: LESSONS.length });
    codeEditor.setValue(LT(l, 'starter'));
    renderHints(l);
    resetTerminal(els.terminal);
    updateLessonXpUI(state.completed.has(l.id));
    document.getElementById('prevBtn').disabled = idx === 0;
    document.getElementById('nextBtn').disabled =
      idx === LESSONS.length - 1 || (idx + 1 >= FREE_LIMIT && !state.isPremiumUnlocked);
    saveProgress();
  }

  const modals = createModals({
    mapModal: els.mapModal,
    mapContent: els.mapContent,
    loadLesson,
    showToast,
    revealHint,
  });

  // Action buttons
  document.getElementById('runBtn').addEventListener('click', handleRun);
  document.getElementById('submitBtn').addEventListener('click', handleSubmit);

  document.getElementById('hintBtn').addEventListener('click', () => {
    const l = LESSONS[state.current];
    const n = state.hintBought[l.id] || 0;
    if (n >= 3) return;
    const tier = n + 1;
    const cost = hintCost(l.id, tier);
    if (cost === 0) {
      revealHint(l, tier, 0);
      return;
    }
    const bal = hintBalance();
    if (bal < cost) {
      showToast(t('hint_nofunds', { b: bal, c: cost }), 'error');
      return;
    }
    modals.openHintModal(l, tier, cost, bal);
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    codeEditor.setValue(LT(LESSONS[state.current], 'starter'));
    resetTerminal(els.terminal);
  });

  document.getElementById('clearTerminalBtn').addEventListener('click', () => {
    resetTerminal(els.terminal);
  });

  document.getElementById('prevBtn').addEventListener('click', () => {
    if (state.current > 0) loadLesson(state.current - 1);
  });

  document.getElementById('nextBtn').addEventListener('click', () => {
    if (state.current < LESSONS.length - 1) loadLesson(state.current + 1);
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
    a.download = 'pysec-academy-progress.json';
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
        loadLesson(state.current);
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

  // Language switcher
  function setLang(nextLang) {
    setLangValue(nextLang);
    const code = codeEditor.getValue();
    applyI18n();
    loadLesson(state.current);
    updateHeaderXp();
    codeEditor.setValue(code);
    if (els.mapModal.style.display === 'flex') modals.renderMap();
  }

  document
    .getElementById('langBtn')
    .addEventListener('click', () => setLang(getLang() === 'ar' ? 'en' : 'ar'));

  // Boot
  restoreAdminState();
  applyI18n();
  loadLesson(state.current);
  updateHeaderXp();

  return { codeEditor };
}
