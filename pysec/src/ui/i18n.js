import { AR_STRINGS } from '../data/ar/i18n.js';
import { EN_STRINGS } from '../data/en/i18n.js';
import { MODULE_EN } from '../data/en/modules.js';
import lessonsEn from '../data/en/lessons.json';
import hintsEn from '../data/en/hints.json';

const I18N = { ar: AR_STRINGS, en: EN_STRINGS };

let lang = 'ar';
try {
  const saved = localStorage.getItem('academyLang');
  if (saved === 'ar' || saved === 'en') lang = saved;
} catch (e) {}

export function getLang() {
  return lang;
}

export function setLangValue(nextLang) {
  lang = nextLang;
  try {
    localStorage.setItem('academyLang', nextLang);
  } catch (e) {}
}

export function t(k, p) {
  let v =
    I18N[lang] && I18N[lang][k] !== undefined
      ? I18N[lang][k]
      : I18N.ar[k] !== undefined
      ? I18N.ar[k]
      : k;
  if (p) {
    for (const q in p) v = v.split('{' + q + '}').join(String(p[q]));
  }
  return v;
}

export function getEnLesson(id) {
  return lessonsEn[String(id)] || null;
}

export function getEnHints(id) {
  return hintsEn[String(id)] || null;
}

export function LT(lesson, field) {
  if (lang === 'en') {
    const e = getEnLesson(lesson.id);
    if (e && e[field] !== undefined && e[field] !== null && e[field] !== '') {
      return e[field];
    }
  }
  return lesson[field];
}

export function modName(mod) {
  return lang === 'en' && MODULE_EN[mod.id - 1] ? MODULE_EN[mod.id - 1] : mod.name;
}

export function applyI18n() {
  const R = document.documentElement;
  R.lang = lang;
  R.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('doc_title');
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    el.placeholder = t(el.dataset.i18nPh);
  });
  const lb = document.getElementById('langBtn');
  if (lb) lb.textContent = lang === 'ar' ? '🌐 EN' : '🌐 عربي';
}
