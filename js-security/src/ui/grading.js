import { CHK, t } from './i18n.js';

export function validateLesson(trackName, lesson, code) {
  const missing = [];
  for (const c of lesson.checks) {
    if (!c.r.test(code)) missing.push(CHK(c.d));
  }
  if (missing.length === 0) return { success: true, message: t('grade_ok') };
  return { success: false, message: t('missing') + missing.join(' — ') };
}
