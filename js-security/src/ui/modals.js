import { t, LF, CAT } from './i18n.js';
import {
  TRACKS,
  state,
  FREE_LIMIT,
  ADMIN_HASH,
  adminSha256,
  trackLabel,
  isLocked,
  hintBalance,
} from './state.js';

let pendingHint = null;

export function catLabel(tn, cat, kind) {
  const nm = CAT(tn, cat);
  return nm
    ? t(kind === 'h' ? 'module_h' : 'module_tag', { id: cat.id, name: nm })
    : t(kind === 'h' ? 'section_h' : 'section_tag', { id: cat.id });
}

export function createModals({
  mapModal,
  mapContent,
  mapTitle,
  loadLesson,
  showToast,
  revealHint,
}) {
  function renderMap() {
    const tn = state.currentTrack;
    const track = TRACKS[tn];
    if (!track) return;
    mapTitle.textContent = t('map_title', {
      label: trackLabel(tn),
      n: track.lessons.length,
    });
    mapContent.textContent = '';

    if (tn === 'fundamentals') {
      const b = document.createElement('div');
      b.className = 'upgrade-banner';
      b.textContent = t('banner', { n: FREE_LIMIT, m: FREE_LIMIT + 1 });
      mapContent.appendChild(b);
    }

    track.categories.forEach((cat) => {
      const wrap = document.createElement('div');
      wrap.className = 'module-block';
      const h = document.createElement('h3');
      h.textContent = catLabel(tn, cat, 'h');
      wrap.appendChild(h);

      const grid = document.createElement('div');
      grid.className = 'level-grid';
      for (let id = cat.range[0]; id <= cat.range[1]; id++) {
        const idx = id - 1;
        const st = state.byTrack[tn];
        const done = st.completed.has(id);
        const active = idx === st.current;
        const locked = isLocked(id);
        const btn = document.createElement('button');
        btn.className =
          'level-btn mono' +
          (done ? ' done' : '') +
          (active ? ' active' : '') +
          (locked ? ' locked' : '');
        btn.textContent = locked ? '🔒' : id;
        btn.title = LF(tn, track.lessons[idx], 'title');
        btn.addEventListener('click', () => {
          if (locked) {
            showToast(t('locked_toast', { n: FREE_LIMIT }));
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

  function openHintModal(tn, lesson, tier, cost, bal) {
    pendingHint = { tn, l: lesson, tier, cost };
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
      if (state.currentTrack !== 'theory') {
        loadLesson(state.byTrack[state.currentTrack].current);
      }
    } else {
      document.getElementById('adminMsg').textContent = t('adm_bad');
    }
  }

  document.getElementById('mapBtn').addEventListener('click', openMap);
  document.getElementById('closeMapBtn').addEventListener('click', closeMap);
  mapModal.addEventListener('click', (e) => {
    if (e.target === mapModal) closeMap();
  });

  document.getElementById('hintModalOk').addEventListener('click', () => {
    document.getElementById('hintModal').style.display = 'none';
    const p = pendingHint;
    pendingHint = null;
    if (
      p &&
      state.currentTrack === p.tn &&
      TRACKS[p.tn].lessons[state.byTrack[p.tn].current] === p.l &&
      hintBalance() >= p.cost &&
      (state.hintBought[p.tn + ':' + p.l.id] || 0) === p.tier - 1
    ) {
      revealHint(p.tn, p.l, p.tier, p.cost);
    }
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
