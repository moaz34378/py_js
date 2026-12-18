import { pyRun } from '../engine/runner.js';
import { t } from './i18n.js';

let runToken = 0;
let pendingAsk = null;

export function nextRunToken() {
  return ++runToken;
}

export function cancelAsk() {
  if (pendingAsk) {
    const f = pendingAsk;
    pendingAsk = null;
    f(null);
  }
}

export function resetTerminal(terminalEl) {
  runToken++;
  cancelAsk();
  terminalEl.innerHTML =
    '<span style="color:var(--dim)">root@pysec:~$ </span><span class="caret"></span>';
}

export function appendTerminalLines(terminalEl, lines, cls) {
  const caretSpan = terminalEl.querySelector('.caret');
  if (caretSpan) caretSpan.remove();
  let i = 0;
  function step() {
    if (i < lines.length) {
      const div = document.createElement('div');
      div.textContent = lines[i];
      div.className = 'fade-in' + (cls && i === lines.length - 1 ? ' ' + cls : '');
      terminalEl.appendChild(div);
      terminalEl.scrollTop = terminalEl.scrollHeight;
      i++;
      setTimeout(step, 130);
    } else {
      const prompt = document.createElement('div');
      prompt.innerHTML =
        '<span style="color:var(--dim)">root@pysec:~$ </span><span class="caret"></span>';
      terminalEl.appendChild(prompt);
      terminalEl.scrollTop = terminalEl.scrollHeight;
    }
  }
  step();
}

export function askLine(terminalEl, lines, prompt) {
  return new Promise((res) => {
    cancelAsk();
    terminalEl.textContent = '';
    lines.forEach((x) => {
      const d = document.createElement('div');
      d.textContent = x;
      terminalEl.appendChild(d);
    });
    const row = document.createElement('div');
    row.className = 'term-inrow';
    const pl = document.createElement('span');
    pl.textContent = prompt;
    row.appendChild(pl);

    const inp = document.createElement('input');
    inp.type = 'text';
    inp.className = 'term-input';
    inp.maxLength = 500;
    inp.autocomplete = 'off';
    inp.spellcheck = false;
    inp.setAttribute('aria-label', t('input_label'));
    inp.dir = 'ltr';

    row.appendChild(inp);
    terminalEl.appendChild(row);
    terminalEl.scrollTop = terminalEl.scrollHeight;
    inp.focus();

    const fn = (v) => {
      pendingAsk = null;
      res(v);
    };
    pendingAsk = fn;

    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const v = inp.value;
        pendingAsk = null;
        inp.disabled = true;
        res(v);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        pendingAsk = null;
        inp.disabled = true;
        res(null);
      }
    });
  });
}

export async function runInteractive(terminalEl, code, token) {
  const inputs = [];
  const seed = (Math.random() * 2147483647) | 0;
  for (;;) {
    const r = await pyRun(code, { inputs, seed });
    if (token !== runToken) return null;
    if (!r.needInput) return r;
    if (inputs.length >= 100) {
      return {
        ok: false,
        output: r.output,
        error: 'RuntimeError: too many input() calls (max 100)',
      };
    }
    const v = await askLine(terminalEl, [t('run_start'), ...r.output], r.prompt);
    if (v === null || token !== runToken) return null;
    inputs.push(v);
  }
}
