import { MODULES } from '../data/ar/modules.js';
import { LESSONS } from '../data/ar/lessons.js';
import { t, LT, modName } from './i18n.js';
import {
  state,
  FREE_LIMIT,
  ADMIN_HASH,
  adminSha256,
  hintBalance,
} from './state.js';

let pendingHint = null;

export function createModals({ mapModal, mapContent, loadLesson, showToast, revealHint }) {
  function renderMap() {
    mapContent.innerHTML = '';
    const banner = document.createElement('div');
    banner.className = 'upgrade-banner';
    const p = document.createElement('p');
    p.textContent = t('banner', { n: FREE_LIMIT });
    banner.appendChild(p);
    mapContent.appendChild(banner);

    MODULES.forEach((mod) => {
      const wrap = document.createElement('div');
      wrap.className = 'module-block';
      const h = document.createElement('h3');
      h.textContent = t('module_h', { id: mod.id, name: modName(mod) });
      wrap.appendChild(h);

      const grid = document.createElement('div');
      grid.className = 'level-grid';

      for (let id = mod.range[0]; id <= mod.range[1]; id++) {
        const idx = id - 1;
        const done = state.completed.has(id);
        const active = idx === state.current;
        const locked = id > FREE_LIMIT && !state.isPremiumUnlocked;
        const btn = document.createElement('button');
        btn.className =
          'level-btn mono' +
          (done ? ' done' : '') +
          (active ? ' active' : '') +
          (locked ? ' locked' : '');
        btn.textContent = locked ? '🔒' : id;
        btn.title = locked
          ? t('locked_title') + LT(LESSONS[idx], 'title')
          : LT(LESSONS[idx], 'title');
        btn.addEventListener('click', () => {
          if (locked) {
            showToast(t('locked_toast_n', { n: id }), 'info');
            return;
          }
          loadLesson(idx);
          closeMap();
        });
        grid.appendChild(btn);
      }

      wrap.appendChild(grid);
      mapContent.appendChild(wrap);
    });
  }

  function openMap() {
    renderMap();
    mapModal.classList.add('flex');
    mapModal.style.display = 'flex';
  }

  function closeMap() {
    mapModal.classList.remove('flex');
    mapModal.style.display = 'none';
  }

  function openHintModal(lesson, tier, cost, bal) {
    pendingHint = { l: lesson, tier, cost };
    document.getElementById('hintModalMsg').textContent = t('hint_modal', {
      n: tier,
      c: cost,
      b: bal,
    });
    document.getElementById('hintModalOk').textContent = t('hint_buy');
    document.getElementById('hintModalCancel').textContent = t('hint_cancel');
    document.getElementById('hintModal').style.display = 'flex';
  }

  function unlockAdmin() {
    const m = document.getElementById('adminModal');
    const inp = document.getElementById('adminPw');
    document.getElementById('adminMsg').textContent = '';
    inp.value = '';
    m.style.display = 'flex';
    setTimeout(() => inp.focus(), 50);
  }

  function submitAdmin() {
    const pw = document.getElementById('adminPw').value;
    if (adminSha256(pw) === ADMIN_HASH) {
      state.isPremiumUnlocked = true;
      state.isAdminMode = true;
      try {
        localStorage.setItem('adminUnlocked', ADMIN_HASH);
      } catch (e) {}
      document.getElementById('adminModal').style.display = 'none';
      showToast(t('adm_ok'));
      renderMap();
      loadLesson(state.current);
    } else {
      document.getElementById('adminMsg').textContent = t('adm_bad');
    }
  }

  // Bind modal controls
  document.getElementById('mapBtn').addEventListener('click', openMap);
  document.getElementById('closeMapBtn').addEventListener('click', closeMap);
  mapModal.addEventListener('click', (e) => {
    if (e.target === mapModal) closeMap();
  });

  document.getElementById('hintModalOk').addEventListener('click', () => {
    document.getElementById('hintModal').style.display = 'none';
    if (
      pendingHint &&
      LESSONS[state.current] === pendingHint.l &&
      hintBalance() >= pendingHint.cost &&
      (state.hintBought[pendingHint.l.id] || 0) === pendingHint.tier - 1
    ) {
      revealHint(pendingHint.l, pendingHint.tier, pendingHint.cost);
    }
    pendingHint = null;
  });

  document.getElementById('hintModalCancel').addEventListener('click', () => {
    document.getElementById('hintModal').style.display = 'none';
    pendingHint = null;
  });

  document.getElementById('adminOk').addEventListener('click', submitAdmin);
  document.getElementById('adminPw').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') submitAdmin();
  });
  document.getElementById('adminCancel').addEventListener('click', () => {
    document.getElementById('adminModal').style.display = 'none';
  });
  document.getElementById('adminBtn').addEventListener('click', unlockAdmin);

  return { renderMap, openMap, closeMap, openHintModal };
}
