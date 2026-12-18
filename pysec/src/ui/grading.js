import specs from '../data/specs.json';
import { pyRun } from '../engine/runner.js';
import { getLang, getEnLesson, t } from './i18n.js';

function applySet(code, st) {
  for (const k of Object.keys(st)) {
    if (!/^[A-Za-z_]\w*$/.test(k)) continue;
    const re = new RegExp('^' + k + '\\s*=.*$', 'm');
    code = code.replace(re, () => k + ' = ' + st[k]);
  }
  return code;
}

async function runCase(code, probe) {
  const src = probe ? code + '\nprint("@@T@@")\n' + probe + '\n' : code;
  const r = await pyRun(src, { autoEmpty: true });
  let lines = r.output.slice();
  const idx = lines.indexOf('@@T@@');
  if (probe && idx >= 0) lines = lines.slice(idx + 1);
  else if (probe && !r.ok) lines = [];
  const out = lines.join('\n').trim();
  const errType = r.ok ? '' : String(r.error || 'Error').split(':')[0];
  return {
    ok: r.ok,
    out,
    full: out + (errType ? (out ? '\n' : '') + 'ERR:' + errType : ''),
    raw: r.output.join('\n'),
  };
}

export async function behaviorCheck(lesson, code) {
  const sp = specs[String(lesson.id)];
  if (!sp) return { pass: true };
  for (let n = 0; n < sp.tests.length; n++) {
    const tc = sp.tests[n];
    let ok = false;
    try {
      const c2 = applySet(code, tc.set || {});
      if (tc.k === 'var') {
        const seen = new Set();
        ok = true;
        for (let i = 0; i < 8; i++) {
          const r = await runCase(c2);
          seen.add(r.out);
          if (!r.ok || !new RegExp(tc.re).test(r.out)) ok = false;
        }
        ok = ok && seen.size >= 2;
      } else {
        const r = await runCase(c2, tc.probe);
        if (tc.k === 'eq') ok = r.full === tc.want;
        else if (tc.k === 'has')
          ok =
            tc.has.every((x) => (r.full + '\n' + r.raw).includes(x)) &&
            !tc.no.some((x) => r.full.includes(x));
        else if (tc.k === 're') ok = new RegExp(tc.re, 's').test(r.out);
        else if (tc.k === 'ne') ok = r.ok && r.out.length > 0;
        else if (tc.k === 'e') ok = r.ok && r.out.length === 0;
        else if (tc.k === 'run') ok = r.ok;
      }
    } catch (e) {
      ok = false;
    }
    if (!ok) return { pass: false, n: n + 1 };
  }
  return { pass: true };
}

export async function validateLesson(lesson, code) {
  const missing = [];
  const enChecks =
    getLang() === 'en' && getEnLesson(lesson.id) && getEnLesson(lesson.id).checks
      ? getEnLesson(lesson.id).checks
      : null;

  lesson.checks.forEach((c, i) => {
    if (!c.r.test(code)) missing.push((enChecks && enChecks[i]) || c.d);
  });

  if (missing.length === 0) {
    const b = await behaviorCheck(lesson, code);
    if (b.pass) return { success: true, message: t('grade_ok') };
    return { success: false, message: t('behav_fail', { n: b.n }) };
  }
  return { success: false, message: t('missing') + missing.join(' — ') };
}
