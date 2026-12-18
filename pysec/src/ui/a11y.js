const LABELS = {
  ar: {
    skip: 'تخطَّ إلى محتوى الدرس',
    close: 'إغلاق',
    reset: 'إعادة تعيين الكود',
    theme: 'المظهر والخلفية والحركة',
    editor: 'محرر الكود',
    term: 'مخرجات الطرفية',
    tracks: 'مسارات التعلّم',
    xp: 'إجمالي نقاط الخبرة',
    xpl: 'تقدّم نقاط هذا الدرس',
    locked: 'مقفل',
    done: 'مكتمل',
    cur: 'الحالي',
    clear: 'مسح الطرفية',
    map: 'خريطة المستويات',
    admin: 'فتح وضع الأدمن',
    hint: 'تأكيد التلميح',
    theme_g: 'خيارات المظهر',
    lesson: 'الدرس',
  },
  en: {
    skip: 'Skip to lesson content',
    close: 'Close',
    reset: 'Reset code',
    theme: 'Appearance, background and motion',
    editor: 'Code editor',
    term: 'Terminal output',
    tracks: 'Learning tracks',
    xp: 'Total experience points',
    xpl: 'This lesson XP progress',
    locked: 'Locked',
    done: 'Completed',
    cur: 'Current',
    clear: 'Clear terminal',
    map: 'Level map',
    admin: 'Admin unlock',
    hint: 'Confirm hint',
    theme_g: 'Appearance options',
    lesson: 'Lesson',
  },
};

function g(id) {
  return document.getElementById(id);
}

function currentLabels() {
  return LABELS[(document.documentElement.lang || 'ar').slice(0, 2)] || LABELS.ar;
}

function setAttr(el, attr, val) {
  if (el && el.getAttribute(attr) !== val) el.setAttribute(attr, val);
}

export function initA11y() {
  function apply() {
    const t = currentLabels();
    const b = document.body;

    let s = document.querySelector('a.skip-link');
    if (!s) {
      s = document.createElement('a');
      s.className = 'skip-link';
      s.href = '#lessonView';
      b.insertBefore(s, b.firstChild);
      s.addEventListener('click', () => {
        const m = g('lessonView');
        if (m) {
          m.setAttribute('tabindex', '-1');
          m.focus();
        }
      });
    }
    s.textContent = t.skip;

    const bt = document.querySelector('.brand-title');
    if (bt) {
      setAttr(bt, 'role', 'heading');
      setAttr(bt, 'aria-level', '1');
    }

    const tr =
      document.querySelector('.track-row') ||
      g('navRow') ||
      document.querySelector('.nav-row');
    if (tr) {
      setAttr(tr, 'role', 'navigation');
      setAttr(tr, 'aria-label', t.tracks);
    }

    document.querySelectorAll('.track-btn').forEach((btn) => {
      setAttr(btn, 'aria-current', /\bactive/.test(btn.className) ? 'true' : 'false');
    });

    setAttr(g('closeMapBtn'), 'aria-label', t.close);
    setAttr(g('resetBtn'), 'aria-label', t.reset);

    const th = g('themeBtn');
    if (th) {
      setAttr(th, 'aria-label', t.theme);
      const p = g('themePanel');
      setAttr(th, 'aria-expanded', p && p.classList.contains('open') ? 'true' : 'false');
      if (p) {
        setAttr(p, 'role', 'group');
        setAttr(p, 'aria-label', t.theme_g);
      }
    }

    setAttr(g('clearTerminalBtn'), 'aria-label', t.clear);

    const ed = g('codeEditor');
    if (ed) {
      const cm = ed.querySelector('.cm-content') || ed;
      setAttr(cm, 'aria-label', t.editor);
      setAttr(cm, 'aria-describedby', 'lessonChallenge');
    }

    const tm = g('terminal');
    if (tm) {
      setAttr(tm, 'role', 'log');
      setAttr(tm, 'aria-live', 'polite');
      setAttr(tm, 'aria-label', t.term);
    }

    const th2 = g('toastHost');
    if (th2) {
      setAttr(th2, 'role', 'status');
      setAttr(th2, 'aria-live', 'polite');
      setAttr(th2, 'aria-atomic', 'true');
    }

    setAttr(g('statusLabel'), 'aria-live', 'polite');

    const hb = g('headerXpBar');
    if (hb) {
      setAttr(hb, 'role', 'progressbar');
      setAttr(hb, 'aria-label', t.xp);
      setAttr(hb, 'aria-valuemin', '0');
      setAttr(hb, 'aria-valuemax', '100');
      setAttr(hb, 'aria-valuenow', String(Math.round(parseFloat(hb.style.width) || 0)));
    }

    const lb = g('lessonXpBar');
    if (lb) {
      setAttr(lb, 'role', 'progressbar');
      setAttr(lb, 'aria-label', t.xpl);
      setAttr(lb, 'aria-valuemin', '0');
      setAttr(lb, 'aria-valuemax', '100');
      setAttr(lb, 'aria-valuenow', String(Math.round(parseFloat(lb.style.width) || 0)));
    }

    const md = {
      mapModal: ['mapTitle', t.map],
      adminModal: ['adm', t.admin],
      hintModal: ['hintModalMsg', t.hint],
    };
    for (const k in md) {
      const m = g(k);
      if (m) {
        setAttr(m, 'role', 'dialog');
        setAttr(m, 'aria-modal', 'true');
        if (k === 'mapModal') setAttr(m, 'aria-labelledby', 'mapTitle');
        else if (k === 'hintModal') setAttr(m, 'aria-labelledby', 'hintModalMsg');
        else setAttr(m, 'aria-label', md[k][1]);
      }
    }

    const mc = g('mapContent');
    if (mc) {
      mc.querySelectorAll('button.level-btn').forEach((x) => {
        const lk = /\blocked\b/.test(x.className);
        const dn = /\bdone\b/.test(x.className);
        const ac = /\bactive\b/.test(x.className);
        let name = (x.title || '') + ' (' + t.lesson + ' ' + (lk ? '' : x.textContent) + ')';
        if (lk) name = t.locked + ' — ' + (x.title || '');
        if (dn) name += ' — ' + t.done;
        setAttr(x, 'aria-label', name);
        if (ac) setAttr(x, 'aria-current', 'step');
        else x.removeAttribute('aria-current');
        if (lk) setAttr(x, 'aria-disabled', 'true');
      });
    }
  }

  const openers = new Map();
  function vis(m) {
    return m.style.display === 'flex' || getComputedStyle(m).display === 'flex';
  }
  function focusables(m) {
    return Array.from(
      m.querySelectorAll(
        'button,[href],input,textarea,select,[tabindex]:not([tabindex="-1"])'
      )
    ).filter((e) => !e.disabled && e.offsetParent !== null);
  }
  function onModal(m) {
    if (vis(m)) {
      if (!openers.has(m)) {
        openers.set(m, document.activeElement);
        setTimeout(() => {
          const f = m.id === 'adminModal' ? g('adminPw') : focusables(m)[0];
          if (f && !m.contains(document.activeElement)) f.focus();
        }, 30);
      }
    } else if (openers.has(m)) {
      const o = openers.get(m);
      openers.delete(m);
      if (o && o.focus && document.contains(o)) setTimeout(() => o.focus(), 0);
    }
  }

  function closeTop() {
    const ids = ['hintModal', 'adminModal', 'mapModal'];
    for (const id of ids) {
      const m = g(id);
      if (m && vis(m)) {
        const c =
          id === 'mapModal'
            ? g('closeMapBtn')
            : id === 'adminModal'
            ? g('adminCancel')
            : g('hintModalCancel');
        if (c) c.click();
        return true;
      }
    }
    const p = g('themePanel');
    if (p && p.classList.contains('open')) {
      p.classList.remove('open');
      const tb = g('themeBtn');
      if (tb) {
        setAttr(tb, 'aria-expanded', 'false');
        tb.focus();
      }
      return true;
    }
    return false;
  }

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') {
        if (closeTop()) e.preventDefault();
        return;
      }
      if (e.key === 'Tab') {
        const ids = ['hintModal', 'adminModal', 'mapModal'];
        for (const id of ids) {
          const m = g(id);
          if (m && vis(m)) {
            const f = focusables(m);
            if (!f.length) return;
            const first = f[0];
            const last = f[f.length - 1];
            if (!m.contains(document.activeElement)) {
              e.preventDefault();
              first.focus();
            } else if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
            return;
          }
        }
      }
    },
    true
  );

  apply();
  ['mapModal', 'adminModal', 'hintModal'].forEach((id) => {
    const m = g(id);
    if (m) {
      new MutationObserver(() => {
        onModal(m);
        apply();
      }).observe(m, { attributes: true, attributeFilter: ['style', 'class'] });
    }
  });
  const mc = g('mapContent');
  if (mc) new MutationObserver(apply).observe(mc, { childList: true });
  new MutationObserver(apply).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  const tr = document.querySelector('.track-row');
  if (tr) {
    new MutationObserver(apply).observe(tr, {
      attributes: true,
      subtree: true,
      attributeFilter: ['class'],
    });
  }
  const tp = g('themePanel');
  if (tp) new MutationObserver(apply).observe(tp, { attributes: true, attributeFilter: ['class'] });
  ['headerXpBar', 'lessonXpBar'].forEach((id) => {
    const el = g(id);
    if (el) new MutationObserver(apply).observe(el, { attributes: true, attributeFilter: ['style'] });
  });
  window.addEventListener('load', apply);
}
