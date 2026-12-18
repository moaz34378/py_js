import { AR_STRINGS } from '../data/ar/i18n.js';
import { EN_STRINGS } from '../data/en/i18n.js';
import lessonsEn from '../data/en/lessons.json';
import solutionsEn from '../data/en/solutions.json';
import theoryEn from '../data/en/theory.json';

const I18N = { ar: AR_STRINGS, en: EN_STRINGS };

let lang = 'ar';
try {
  const saved = localStorage.getItem('academyLang');
  if (saved === 'en' || saved === 'ar') lang = saved;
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

export function LF(track, lesson, field) {
  if (lang === 'en') {
    const e = (lessonsEn[track] || {})[String(lesson.id)];
    if (e && e[field] !== undefined && e[field] !== null && e[field] !== '') {
      return e[field];
    }
  }
  return lesson[field];
}

export function CAT(track, cat) {
  if (lang === 'en') {
    const e = ((lessonsEn.cats || {})[track] || {})[String(cat.id)];
    if (e) return e;
  }
  return cat.name;
}

export function CHK(desc) {
  if (lang === 'en') {
    const e = (lessonsEn.chk || {})[desc];
    if (e) return e;
  }
  return desc;
}

export function solutionOf(track, lesson) {
  const s = solutionsEn[track];
  return s && s[String(lesson.id)] ? s[String(lesson.id)] : null;
}

export function getTheoryEn() {
  return theoryEn && theoryEn.sections ? theoryEn : null;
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
