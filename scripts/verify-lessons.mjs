import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

import { LESSONS as PY_LESSONS } from '../pysec/src/data/ar/lessons.js';
import { HINTS_AR as PY_HINTS_AR } from '../pysec/src/data/ar/hints.js';

import { LESSONS as JS_FUND } from '../js-security/src/data/ar/fundamentals.js';
import { RED_LESSONS } from '../js-security/src/data/ar/red-team.js';
import { BLUE_LESSONS } from '../js-security/src/data/ar/blue-team.js';
import { INJECTION_THEORY } from '../js-security/src/data/ar/theory.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

// Load classic Python interpreter into an isolated vm context and expose runPython
function loadRunPython() {
  const src = fs.readFileSync(
    path.join(ROOT, 'pysec/src/engine/python-interpreter.js'),
    'utf8'
  );
  const ctx = vm.createContext({
    console,
    Math,
    Date,
    RegExp,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    Error,
    SyntaxError,
    TypeError,
    RangeError,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    btoa,
    atob,
    performance,
    globalThis: {},
  });
  ctx.globalThis = ctx;
  vm.runInContext(src, ctx, { filename: 'python-interpreter.js' });
  return ctx.runPython;
}

// Reconstruct complete official Python solution from starter + hint
export function buildPySolution(lesson) {
  const starter = lesson.starter || '';
  const hint = (lesson.hint || '').trim();
  if (!hint) return starter;

  // Special case: if hint already defines the main structure (or starter has no placeholder)
  const lines = starter.split('\n');
  let commentIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith('#')) {
      commentIdx = i;
      break;
    }
  }

  if (commentIdx === -1) {
    // Check if starter already passes (e.g., Lesson 78/84/85) or needs hint appended
    if (starter.includes(hint)) return starter;
    return starter.trimEnd() + '\n' + hint + '\n';
  }

  const indent = lines[commentIdx].match(/^(\s*)/)[1];
  const hintLines = hint.split('\n').map((l) => (l.trim() ? indent + l : ''));

  // Determine how many lines to replace (comment line + optional pass / placeholder line right after)
  let removeCount = 1;
  if (commentIdx + 1 < lines.length) {
    const nextTrim = lines[commentIdx + 1].trim();
    const nextIndent = lines[commentIdx + 1].match(/^(\s*)/)[1];
    if (
      nextIndent === indent &&
      (nextTrim === 'pass' || nextTrim === 'result += char')
    ) {
      removeCount = 2;
    }
  }

  // If hint itself starts with a decorator or def/class that's already on the next line, don't duplicate
  if (
    hint.startsWith('@') &&
    commentIdx + 1 < lines.length &&
    lines[commentIdx + 1].trim().startsWith('def ')
  ) {
    // Only replace the comment line; keep the def line below
    removeCount = 1;
  }

  const out = [
    ...lines.slice(0, commentIdx),
    ...hintLines,
    ...lines.slice(commentIdx + removeCount),
  ];
  return out.join('\n');
}

function applySet(code, st) {
  let out = code;
  for (const k of Object.keys(st || {})) {
    if (!/^[A-Za-z_]\w*$/.test(k)) continue;
    const re = new RegExp('^' + k + '\\s*=.*$', 'm');
    out = out.replace(re, () => k + ' = ' + st[k]);
  }
  return out;
}

function runPyCase(runPython, code, probe) {
  const src = probe ? code + '\nprint("@@T@@")\n' + probe + '\n' : code;
  const r = runPython(src, { autoEmpty: true });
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
    error: r.error,
  };
}

function verifyPySec() {
  const runPython = loadRunPython();
  const specsPY = readJson('pysec/src/data/specs.json');
  const lessonsEN = readJson('pysec/src/data/en/lessons.json');
  const hintsEN = readJson('pysec/src/data/en/hints.json');

  const failures = [];
  let passed = 0;

  for (const lesson of PY_LESSONS) {
    const id = lesson.id;
    const sid = String(id);
    const reasons = [];

    // (a) AR/EN parity
    const en = lessonsEN[sid];
    if (!en) {
      reasons.push('missing lessonsEN entry');
    } else {
      for (const field of ['title', 'ex', 'im', 'ch', 'starter']) {
        if (typeof en[field] !== 'string' || en[field].trim() === '') {
          reasons.push(`lessonsEN[${sid}] missing/empty "${field}"`);
        }
      }
    }
    const enH = (en && en.h) || hintsEN[sid];
    if (!Array.isArray(enH) || enH.length < 2) {
      reasons.push(`missing EN hints for lesson ${sid}`);
    }
    if (!Array.isArray(PY_HINTS_AR[sid]) || PY_HINTS_AR[sid].length < 2) {
      reasons.push(`missing HINTS_AR[${sid}]`);
    }

    // (b) Build official solution
    const solution = buildPySolution(lesson);

    // (c) Verify regex checks
    for (const c of lesson.checks) {
      if (!c.r.test(solution)) {
        reasons.push(`regex check failed: "${c.d}" (${c.r})`);
      }
    }

    // (d) Run behavioral specsPY
    const sp = specsPY[sid];
    if (!sp || !Array.isArray(sp.tests)) {
      reasons.push(`missing specsPY[${sid}]`);
    } else {
      for (let n = 0; n < sp.tests.length; n++) {
        const tc = sp.tests[n];
        const c2 = applySet(solution, tc.set || {});
        let ok = false;
        let detail = '';
        try {
          if (tc.k === 'var') {
            const seen = new Set();
            ok = true;
            for (let i = 0; i < 8; i++) {
              const r = runPyCase(runPython, c2, null);
              seen.add(r.out);
              if (!r.ok || !new RegExp(tc.re).test(r.out)) {
                ok = false;
                detail = `out=${JSON.stringify(r.out)} err=${r.error}`;
              }
            }
            if (ok && seen.size < 2) {
              ok = false;
              detail = 'output did not vary across 8 runs';
            }
          } else {
            const r = runPyCase(runPython, c2, tc.probe);
            if (tc.k === 'eq') {
              ok = r.full === tc.want;
              if (!ok) detail = `got=${JSON.stringify(r.full)} want=${JSON.stringify(tc.want)}`;
            } else if (tc.k === 'has') {
              const combined = r.full + '\n' + r.raw;
              ok =
                tc.has.every((x) => combined.includes(x)) &&
                !tc.no.some((x) => r.full.includes(x));
              if (!ok) detail = `got=${JSON.stringify(r.full)} has=${JSON.stringify(tc.has)} no=${JSON.stringify(tc.no)}`;
            } else if (tc.k === 're') {
              ok = new RegExp(tc.re, 's').test(r.out);
              if (!ok) detail = `got=${JSON.stringify(r.out)} re=${tc.re}`;
            } else if (tc.k === 'ne') {
              ok = r.ok && r.out.length > 0;
              if (!ok) detail = `expected non-empty output, got=${JSON.stringify(r.out)} err=${r.error}`;
            } else if (tc.k === 'e') {
              ok = r.ok && r.out.length === 0;
              if (!ok) detail = `expected empty output, got=${JSON.stringify(r.out)} err=${r.error}`;
            } else if (tc.k === 'run') {
              ok = r.ok;
              if (!ok) detail = `runtime error: ${r.error}`;
            }
          }
        } catch (err) {
          ok = false;
          detail = `JS exception: ${err.message}`;
        }
        if (!ok) {
          reasons.push(`spec #${n + 1} (${tc.k}) failed: ${detail}`);
        }
      }
    }

    if (reasons.length === 0) {
      passed++;
    } else {
      failures.push({ track: 'pysec', id, reasons });
    }
  }

  return { total: PY_LESSONS.length, passed, failures };
}

async function runJsInVm(code) {
  const outputs = [];
  const errors = [];
  const activeTimers = new Set();

  const fmt = (a) => {
    if (typeof a === 'string') return a;
    if (a === undefined) return 'undefined';
    if (a === null) return 'null';
    if (typeof a === 'bigint') return a.toString() + 'n';
    if (typeof a === 'symbol') return a.toString();
    try {
      return JSON.stringify(a);
    } catch {
      return String(a);
    }
  };

  const sandbox = {
    console: {
      log: (...args) => outputs.push(args.map(fmt).join(' ')),
      info: (...args) => outputs.push(args.map(fmt).join(' ')),
      warn: (...args) => outputs.push('[warn] ' + args.map(fmt).join(' ')),
      error: (...args) => outputs.push('[error] ' + args.map(fmt).join(' ')),
      assert: (cond, ...args) => {
        if (!cond) {
          outputs.push('Assertion failed' + (args.length ? ': ' + args.map(fmt).join(' ') : ''));
        }
      },
    },
    alert: (msg) => outputs.push('[alert] ' + fmt(msg)),
    
    URL,
    TextEncoder,
    TextDecoder,
    Uint8Array,
    Int32Array,
    ArrayBuffer,
    DataView,
    Promise,
    btoa: (str) => Buffer.from(String(str), 'binary').toString('base64'),
    atob: (b64) => Buffer.from(String(b64), 'base64').toString('binary'),
    crypto: globalThis.crypto || {
      getRandomValues: (arr) => {
        for (let i = 0; i < arr.length; i++) {
          arr[i] = Math.floor(Math.random() * 256);
        }
        return arr;
      },
    },
    setTimeout: (fn, delay = 0, ...args) => {
      const capped = Math.min(Number(delay) || 0, 120);
      const id = setTimeout(() => {
        activeTimers.delete(id);
        try {
          if (typeof fn === 'function') fn(...args);
        } catch (e) {
          errors.push(e);
        }
      }, capped);
      activeTimers.add(id);
      return id;
    },
    clearTimeout: (id) => {
      activeTimers.delete(id);
      clearTimeout(id);
    },
    setInterval: (fn, delay = 10, ...args) => {
      let ticks = 0;
      const id = setInterval(() => {
        ticks++;
        try {
          if (typeof fn === 'function') fn(...args);
        } catch (e) {
          errors.push(e);
          clearInterval(id);
          activeTimers.delete(id);
        }
        if (ticks >= 5) {
          clearInterval(id);
          activeTimers.delete(id);
        }
      }, Math.min(Number(delay) || 10, 50));
      activeTimers.add(id);
      return id;
    },
    clearInterval: (id) => {
      activeTimers.delete(id);
      clearInterval(id);
    },
  };

  const ctx = vm.createContext(sandbox);
  try {
    vm.runInContext(code, ctx, { timeout: 2000 });
    // Drain microtasks and wait briefly for any short timers
    const deadline = Date.now() + 250;
    while (activeTimers.size > 0 && Date.now() < deadline) {
      await new Promise((r) => setTimeout(r, 15));
    }
    await new Promise((r) => setTimeout(r, 5));
    for (const id of activeTimers) {
      clearTimeout(id);
      clearInterval(id);
    }
    if (errors.length > 0) {
      return { ok: false, output: outputs, error: String(errors[0]) };
    }
    return { ok: true, output: outputs, error: null };
  } catch (err) {
    for (const id of activeTimers) {
      clearTimeout(id);
      clearInterval(id);
    }
    return {
      ok: false,
      output: outputs,
      error: (err && err.name ? err.name + ': ' : '') + (err && err.message ? err.message : String(err)),
    };
  }
}

async function verifyJsSecurity() {
  const lessonsEN = readJson('js-security/src/data/en/lessons.json');
  const solutionsEN = readJson('js-security/src/data/en/solutions.json');
  const theoryEN = readJson('js-security/src/data/en/theory.json');

  const tracks = [
    { name: 'fundamentals', lessons: JS_FUND, hasScenario: false },
    { name: 'red', lessons: RED_LESSONS, hasScenario: true },
    { name: 'blue', lessons: BLUE_LESSONS, hasScenario: true },
  ];

  const trackSummaries = [];
  const allFailures = [];

  // Theory parity check
  if (
    !theoryEN ||
    !theoryEN.title ||
    !Array.isArray(theoryEN.sections) ||
    theoryEN.sections.length !== INJECTION_THEORY.sections.length
  ) {
    allFailures.push({
      track: 'js-theory',
      id: 0,
      reasons: ['EN theory.json missing or section count mismatch with AR theory.js'],
    });
  }

  // Specific output assertions for key security lessons
  const expectedOutputs = {
    'red:41': (out) => out.includes('true'),
    'red:42': (out) => out.includes('true'),
    'red:44': (out) => out.includes('true'),
    'blue:42': (out) => out.includes('undefined'),
    'blue:14': (out) => out.join('\n') === 'false\ntrue',
    'blue:35': (out) => out.join('\n') === 'true',
    'blue:1': (out) => out.join('\n') === '&lt;script&gt;alert(1)&lt;/script&gt;',
    'blue:6': (out) =>
      out.join('\n').includes('&quot;') &&
      out.join('\n').includes('&lt;') &&
      out.join('\n').includes('&gt;'),
    'fundamentals:92': (out) => out.join('\n') === 'true\nfalse',
  };

  for (const track of tracks) {
    let passed = 0;
    const failures = [];

    for (const lesson of track.lessons) {
      const id = lesson.id;
      const sid = String(id);
      const reasons = [];

      // (a) AR/EN parity + check descriptions in lessonsEN.chk
      const en = (lessonsEN[track.name] || {})[sid];
      if (!en) {
        reasons.push(`missing lessonsEN.${track.name}[${sid}]`);
      } else {
        for (const f of ['title', 'ex', 'ch', 'starter']) {
          if (typeof en[f] !== 'string' || en[f].trim() === '') {
            reasons.push(`lessonsEN.${track.name}[${sid}] missing/empty "${f}"`);
          }
        }
      }

      for (const c of lesson.checks) {
        if (!lessonsEN.chk || !lessonsEN.chk[c.d]) {
          reasons.push(`missing EN check translation in chk for: "${c.d}"`);
        }
      }

      // (b) Official solution regex checks
      const sol = (solutionsEN[track.name] || {})[sid];
      if (typeof sol !== 'string' || sol.trim() === '') {
        reasons.push(`missing official solution in solutions.json[${track.name}][${sid}]`);
      } else {
        for (const c of lesson.checks) {
          if (!c.r.test(sol)) {
            reasons.push(`regex check failed on solution: "${c.d}" (${c.r})`);
          }
        }

        // (c) Execute in isolated VM sandbox
        // Prepend scenario when it declares helper functions/constants not already defined in sol
        let execCode = sol;
        if (track.hasScenario && lesson.scenario) {
          const decls = [
            ...lesson.scenario.matchAll(/(?:function|const|let|var|class)\s+(\w+)/g),
          ].map((m) => m[1]);
          const needsScenario =
            decls.length > 0 &&
            decls.some(
              (name) => !new RegExp(`\\b(?:function|const|let|var|class)\\s+${name}\\b`).test(sol)
            );
          if (needsScenario) {
            execCode = lesson.scenario + '\n' + sol;
          }
        }

        const res = await runJsInVm(execCode);
        if (!res.ok) {
          reasons.push(`runtime error: ${res.error}`);
        } else {
          const key = `${track.name}:${id}`;
          if (expectedOutputs[key] && !expectedOutputs[key](res.output)) {
            reasons.push(`unexpected output for ${key}: ${JSON.stringify(res.output)}`);
          }
        }
      }

      if (reasons.length === 0) {
        passed++;
      } else {
        const fail = { track: `js-${track.name}`, id, reasons };
        failures.push(fail);
        allFailures.push(fail);
      }
    }

    trackSummaries.push({
      name: `js-${track.name}`,
      total: track.lessons.length,
      passed,
      failed: failures.length,
    });
  }

  return { trackSummaries, failures: allFailures };
}

function verifyStaticHtml() {
  const failures = [];
  const targets = [
    'pysec/index.html',
    'js-security/index.html',
    'pysec/dist/index.html',
    'js-security/dist/index.html',
  ];

  let checked = 0;
  for (const rel of targets) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    checked++;
    const html = fs.readFileSync(full, 'utf8');
    const reasons = [];

    // Duplicate id attributes
    const counts = new Map();
    for (const m of html.matchAll(/\bid="([^"]+)"/g)) {
      counts.set(m[1], (counts.get(m[1]) || 0) + 1);
    }
    const dups = [...counts.entries()].filter(([, c]) => c > 1).map(([k]) => k);
    if (dups.length > 0) {
      reasons.push(`duplicate id attributes: ${dups.join(', ')}`);
    }

    // Matrix canvas / background draw loop removed
    if (html.includes('matrixCanvas')) {
      reasons.push('found leftover #matrixCanvas reference');
    }
    if (/setInterval\s*\(\s*draw\b/.test(html)) {
      reasons.push('found leftover setInterval(draw...) loop');
    }

    // CodeMirror host & Export/Import progress buttons
    if (/<textarea[^>]*id="codeEditor"/i.test(html)) {
      reasons.push('found legacy <textarea id="codeEditor"> instead of CodeMirror 6 host');
    }
    if (!html.includes('id="exportProgBtn"') || !html.includes('id="importProgBtn"')) {
      reasons.push('missing progress Export/Import buttons in settings panel');
    }

    if (reasons.length > 0) {
      failures.push({ track: 'static-html', id: rel, reasons });
    }
  }

  return { checked, failures };
}

async function main() {
  console.log('=== Automated Verification Suite (300 Lessons + Static Checks) ===\n');

  const pyRes = verifyPySec();
  const jsRes = await verifyJsSecurity();
  const staticRes = verifyStaticHtml();

  console.log(`PySec Academy      : ${pyRes.passed}/${pyRes.total} passed`);
  for (const s of jsRes.trackSummaries) {
    console.log(`${s.name.padEnd(18)} : ${s.passed}/${s.total} passed`);
  }
  console.log(
    `Static HTML checks : ${staticRes.checked - staticRes.failures.length}/${staticRes.checked} passed\n`
  );

  const allFailures = [...pyRes.failures, ...jsRes.failures, ...staticRes.failures];
  if (allFailures.length > 0) {
    console.error(`FAILURES (${allFailures.length}):`);
    for (const f of allFailures) {
      console.error(`  [${f.track} #${f.id}]`);
      for (const r of f.reasons) {
        console.error(`    - ${r}`);
      }
    }
    process.exit(1);
  }

  console.log('ALL 300 LESSONS & STATIC CHECKS PASSED 100%!');
  process.exit(0);
}

main();
