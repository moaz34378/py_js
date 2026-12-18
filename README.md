# Security Coding Academies — PySec & JS Security

Interactive, 100% browser-based coding academies for learning **Python**, **JavaScript**, and **Cybersecurity** through hands-on challenges. Everything runs directly in your browser with zero backend servers and full offline support.

---

## 🌐 Live Demo

Try the academies directly in your browser:

- **Main Portal:** [https://moaz34378.github.io/py_js/](https://moaz34378.github.io/py_js/)
- **PySec Academy (Python):** [https://moaz34378.github.io/py_js/pysec/](https://moaz34378.github.io/py_js/pysec/)
- **JS Security Academy (JavaScript):** [https://moaz34378.github.io/py_js/js-security/](https://moaz34378.github.io/py_js/js-security/)

---

## 📚 What's Inside

This repository contains two standalone interactive learning platforms totaling **300 hands-on levels**:

### 1. PySec Academy (`/pysec`)
- **100 Levels** taking you from Python basics and OOP to practical cybersecurity tools (log analysis, hashing, ciphers, regex validation, socket/process safety, and rate limiting).
- **Real In-Browser Python Interpreter:** Executes Python code locally inside a Web Worker with `input()` support and timeout protection.
- **Smart Grading:** Combines static code checks with hidden behavioral test cases (`specs.json`) so solutions are tested against multiple inputs.

### 2. JS Security Academy (`/js-security`)
- **200 Practical Levels + Theory Guide** organized into four tracks:
  - **🟢 JavaScript Fundamentals (100 levels):** Core JS, closures, OOP, async patterns, and secure coding primitives.
  - **📘 Injection Theory:** A clear, comprehensive guide to injection vulnerabilities and how they happen.
  - **🔴 Red Team (50 levels):** Safe, simulated offensive labs covering XSS, SQL/NoSQL injection, command injection, and Prototype Pollution.
  - **🔵 Blue Team (50 levels):** Defensive labs teaching context-aware escaping, parameterized queries, schema validation, URL protocol allowlists, and `Object.prototype` hardening.
- **Isolated Web Worker Runner:** Executes JavaScript safely inside a dedicated Worker thread with smart async timer tracking and timeout protection.

---

## ✨ Key Features

- **Bilingual UI (Arabic & English):** Switch seamlessly between Arabic (`RTL`) and English (`LTR`) at any time.
- **CodeMirror 6 Editor:** Bundled 100% offline with syntax highlighting, line numbers, bracket matching, and `Tab` indentation.
- **100% Offline Single-File Builds:** Powered by Vite and `vite-plugin-singlefile`—each app builds into a single self-contained `index.html` protected by a strict Content Security Policy (CSP).
- **XP, Tiered Hints & Portable Progress:** Earn XP as you solve levels, unlock progressive hints, and **Export / Import** your progress as a `.json` backup from the settings menu (`🎨`).
- **Automated 300-Lesson Test Suite:** Every lesson's Arabic/English content, regex checks, and official solution execution is verified automatically via `npm test`.

---

## ⌨️ Editor Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl + Enter` (`Cmd + Enter`) | Run code in terminal |
| `Ctrl + Shift + Enter` (`Cmd + Shift + Enter`) | Submit solution for grading |
| `Tab` / `Shift + Tab` | Indent / unindent code |
| `Esc` | Close active modal or settings panel |

---

## 🗂️ Project Structure

```text
.
├── pysec/                      # PySec Academy Vite project
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── styles/             # Modular CSS (base, layout, components, theme, a11y)
│       ├── engine/             # Pure-JS Python interpreter & Web Worker runner
│       ├── data/               # Arabic & English lessons, hints, i18n, and specs.json
│       ├── ui/                 # App state, CodeMirror 6 editor, grading, modals, i18n
│       └── vendor/cm6/         # Offline-vendored CodeMirror 6 ESM modules
│
├── js-security/                # JS Security Academy Vite project
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── styles/             # Modular CSS
│       ├── engine/             # Sandboxed Web Worker JS runner
│       ├── data/               # Fundamentals, Red Team, Blue Team, Theory (AR & EN)
│       ├── ui/                 # Multi-track UI, CodeMirror 6 editor, grading, modals
│       └── vendor/cm6/         # Offline-vendored CodeMirror 6 ESM modules
│
├── scripts/
│   └── verify-lessons.mjs      # Automated test suite for all 300 lessons
└── .github/workflows/
    └── deploy.yml              # CI test, build & GitHub Pages deployment workflow
```

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js** 18+ (22+ recommended) and **npm**

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the 300-Lesson Verification Suite
```bash
npm test
```

### 3. Start a Development Server
```bash
# Run PySec Academy locally
npm --prefix pysec run dev

# Or run JS Security Academy locally
npm --prefix js-security run dev
```

### 4. Build Standalone Offline HTML Files
```bash
npm run build
```
This outputs two self-contained single-file apps that work 100% offline:
- `pysec/dist/index.html`
- `js-security/dist/index.html`
