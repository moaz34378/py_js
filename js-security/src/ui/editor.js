import { EditorState, Prec } from '../vendor/cm6/codemirror-state.js';
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLineGutter,
  highlightActiveLine,
  drawSelection,
} from '../vendor/cm6/codemirror-view.js';
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from '../vendor/cm6/codemirror-commands.js';
import {
  syntaxHighlighting,
  HighlightStyle,
  indentUnit,
  bracketMatching,
} from '../vendor/cm6/codemirror-language.js';
import { tags } from '../vendor/cm6/lezer-highlight.js';
import { javascript } from '../vendor/cm6/codemirror-lang-javascript.js';

const cyberHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword, tags.moduleKeyword, tags.definitionKeyword], color: '#f0abfc', fontWeight: '700' },
  { tag: [tags.string, tags.special(tags.string), tags.regexp], color: '#86efac' },
  { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#fcd34d' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#64748b', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#7dd3fc' },
  { tag: [tags.definition(tags.variableName), tags.className, tags.typeName], color: '#67e8f9' },
  { tag: [tags.propertyName], color: '#93c5fd' },
  { tag: [tags.operator, tags.punctuation], color: '#cbd5e1' },
  { tag: [tags.self], color: '#fda4af' },
]);

const cyberTheme = EditorView.theme(
  {
    '&': {
      fontSize: '.87rem',
      backgroundColor: 'rgba(0, 0, 0, .72)',
      color: '#e2e8f0',
      borderRadius: '.75rem',
      border: '1px solid var(--border)',
      height: '15rem',
      resize: 'vertical',
      overflow: 'hidden',
      direction: 'ltr',
      textAlign: 'left',
    },
    '&.cm-focused': {
      outline: 'none',
      borderColor: 'rgba(var(--g-rgb), .65)',
      boxShadow: '0 0 0 2px rgba(251, 191, 36, .35)',
    },
    '.cm-scroller': {
      overflow: 'auto',
      fontFamily: "'Consolas', 'SFMono-Regular', 'Menlo', 'Courier New', monospace",
      lineHeight: '1.55',
    },
    '.cm-content': {
      caretColor: 'var(--green)',
      padding: '.75rem 0',
    },
    '.cm-cursor, .cm-dropCursor': {
      borderLeftColor: 'var(--green)',
      borderLeftWidth: '2px',
    },
    '.cm-gutters': {
      backgroundColor: 'rgba(14, 22, 33, .75)',
      color: '#64748b',
      border: 'none',
      borderRight: '1px solid rgba(51, 74, 99, .45)',
      paddingInline: '.2rem',
    },
    '.cm-activeLineGutter': {
      backgroundColor: 'rgba(125, 211, 252, .10)',
      color: '#bae6fd',
    },
    '.cm-activeLine': {
      backgroundColor: 'rgba(125, 211, 252, .06)',
    },
    '&.cm-focused .cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(125, 211, 252, .24) !important',
    },
    '.cm-selectionBackground': {
      backgroundColor: 'rgba(125, 211, 252, .16)',
    },
    '&.cm-focused .cm-matchingBracket': {
      backgroundColor: 'rgba(240, 171, 252, .25)',
      outline: '1px solid rgba(240, 171, 252, .55)',
    },
  },
  { dark: true }
);

export function createCodeEditor(hostEl, { onRun, onSubmit } = {}) {
  const shortcutKeymap = Prec.highest(
    keymap.of([
      {
        key: 'Ctrl-Enter',
        mac: 'Cmd-Enter',
        run: () => {
          if (onRun) onRun();
          return true;
        },
      },
      {
        key: 'Ctrl-Shift-Enter',
        mac: 'Cmd-Shift-Enter',
        run: () => {
          if (onSubmit) onSubmit();
          return true;
        },
      },
    ])
  );

  const state = EditorState.create({
    doc: '',
    extensions: [
      lineNumbers(),
      highlightActiveLineGutter(),
      highlightActiveLine(),
      history(),
      drawSelection(),
      bracketMatching(),
      indentUnit.of('  '),
      EditorState.tabSize.of(2),
      javascript(),
      syntaxHighlighting(cyberHighlight),
      cyberTheme,
      shortcutKeymap,
      keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
      EditorView.contentAttributes.of({
        spellcheck: 'false',
        autocapitalize: 'off',
        autocorrect: 'off',
        'aria-describedby': 'lessonChallenge',
      }),
    ],
  });

  hostEl.textContent = '';
  const view = new EditorView({ state, parent: hostEl });

  return {
    view,
    getValue() {
      return view.state.doc.toString();
    },
    setValue(nextText) {
      const str = String(nextText ?? '');
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: str },
      });
    },
    focus() {
      view.focus();
    },
  };
}
