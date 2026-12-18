export function initTheme() {
  const R = document.documentElement;
  const K = 'pyAcademyTheme';
  const st = {
    bg: 'shield',
    motion: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on',
    fs: 1,
  };

  try {
    Object.assign(st, JSON.parse(localStorage.getItem(K) || '{}'));
  } catch (e) {}
  if (!['shield', 'aurora', 'dots', 'none'].includes(st.bg)) st.bg = 'shield';
  if (st.motion !== 'on' && st.motion !== 'off') st.motion = 'on';
  if (typeof st.fs !== 'number' || !isFinite(st.fs)) st.fs = 1;

  function save() {
    try {
      localStorage.setItem(K, JSON.stringify(st));
    } catch (e) {}
  }

  function apply() {
    R.setAttribute('data-bg', st.bg);
    R.setAttribute('data-motion', st.motion);
    st.fs = Math.min(1.4, Math.max(0.8, st.fs));
    R.style.setProperty('--fs', st.fs);
    document
      .querySelectorAll('#themePanel [data-bg]')
      .forEach((b) => b.classList.toggle('on', b.dataset.bg === st.bg));
    document
      .querySelectorAll('#themePanel [data-motion]')
      .forEach((b) => b.classList.toggle('on', b.dataset.motion === st.motion));
    const r = document.getElementById('fsReset');
    if (r) r.textContent = Math.round(st.fs * 100) + '%';
  }

  const panel = document.getElementById('themePanel');

  document.getElementById('themeBtn').addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('open');
  });
  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target)) panel.classList.remove('open');
  });
  panel.addEventListener('click', (e) => {
    const b = e.target.closest('.opt');
    if (!b) return;
    if (b.dataset.bg) st.bg = b.dataset.bg;
    if (b.dataset.motion) st.motion = b.dataset.motion;
    if (b.id === 'fsPlus') st.fs = +(st.fs + 0.1).toFixed(2);
    if (b.id === 'fsMinus') st.fs = +(st.fs - 0.1).toFixed(2);
    if (b.id === 'fsReset') st.fs = 1;
    if (b.dataset.bg || b.dataset.motion || b.id.startsWith('fs')) {
      apply();
      save();
    }
  });

  apply();
}
