import pyInterpRaw from './python-interpreter.js?raw';

const WORKER_GLUE =
  "self.onmessage=function(ev){var d=ev.data,r;try{r=runPython(d.src,{inputs:d.inputs||[],autoEmpty:!!d.autoEmpty,seed:d.seed});}catch(e){r={ok:false,output:[],error:'Error: '+e.message};}self.postMessage({id:d.id,r:r});};";

let _pw = null;
let _pwMode = null;
let _pwAlive = false;
let _jid = 0;
let _pq = Promise.resolve();
const _jobs = new Map();

let _timeoutMessageFn = () => 'Execution timed out.';

export function setTimeoutMessageProvider(fn) {
  _timeoutMessageFn = fn;
}

function _startWorker() {
  try {
    const url = URL.createObjectURL(
      new Blob([pyInterpRaw + '\n' + WORKER_GLUE], { type: 'text/javascript' })
    );
    const w = new Worker(url);
    w.onmessage = (ev) => {
      _pwAlive = true;
      const j = _jobs.get(ev.data.id);
      if (j) {
        _jobs.delete(ev.data.id);
        clearTimeout(j.tm);
        j.res(ev.data.r);
      }
    };
    w.onerror = (ev) => {
      if (ev && ev.preventDefault) ev.preventDefault();
      _workerFailed();
    };
    _pw = w;
    _pwMode = 'worker';
  } catch (e) {
    _useMain();
  }
}

function _useMain() {
  if (_pwMode !== 'main') {
    const sc = document.createElement('script');
    sc.textContent = pyInterpRaw;
    document.head.appendChild(sc);
    _pwMode = 'main';
  }
}

function _mainRun(msg) {
  try {
    return window.runPython(msg.src, {
      inputs: msg.inputs,
      autoEmpty: msg.autoEmpty,
      seed: msg.seed,
    });
  } catch (e) {
    return { ok: false, output: [], error: 'Error: ' + e.message };
  }
}

function _workerFailed() {
  try {
    if (_pw) _pw.terminate();
  } catch (e) {}
  _pw = null;
  _useMain();
  const js = [..._jobs.values()];
  _jobs.clear();
  js.forEach((j) => {
    clearTimeout(j.tm);
    j.res(_mainRun(j.msg));
  });
}

function _timeoutJob(id) {
  const j = _jobs.get(id);
  if (!j) return;
  _jobs.delete(id);
  try {
    if (_pw) _pw.terminate();
  } catch (e) {}
  _pw = null;
  if (!_pwAlive) {
    _useMain();
    j.res(_mainRun(j.msg));
    return;
  }
  j.res({ ok: false, output: [], error: 'TimeoutError: ' + _timeoutMessageFn() });
}

export function pyRun(src, opts) {
  opts = opts || {};
  const p = _pq.then(
    () =>
      new Promise((res) => {
        const msg = {
          id: ++_jid,
          src: String(src),
          inputs: opts.inputs || [],
          autoEmpty: !!opts.autoEmpty,
          seed: opts.seed,
        };
        if (_pwMode === null || (_pwMode === 'worker' && !_pw)) _startWorker();
        if (_pwMode === 'main') {
          res(_mainRun(msg));
          return;
        }
        const tm = setTimeout(() => _timeoutJob(msg.id), opts.timeout || 5000);
        _jobs.set(msg.id, { res, tm, msg });
        _pw.postMessage(msg);
      })
  );
  _pq = p.catch(() => {});
  return p;
}
