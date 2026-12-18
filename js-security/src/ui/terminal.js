import { t } from './i18n.js';

export function resetTerminal(terminalEl) {
  terminalEl.innerHTML =
    '<span style="color:var(--dim)">$ </span><span class="caret"></span>';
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
        '<span style="color:var(--dim)">$ </span><span class="caret"></span>';
      terminalEl.appendChild(prompt);
      terminalEl.scrollTop = terminalEl.scrollHeight;
    }
  }
  step();
}

export function formatRunError(err) {
  return /^Timeout/.test(err) ? 'Timeout: ' + t('timeout', { s: 4 }) : err;
}
