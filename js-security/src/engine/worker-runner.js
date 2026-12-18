const WORKER_SRC = `
  const outputs = [];
  let finished = false;
  let syncDone = false;
  const activeTimeouts = new Set();
  const activeIntervals = new Set();

  const origSetTimeout = self.setTimeout.bind(self);
  const origClearTimeout = self.clearTimeout.bind(self);
  const origSetInterval = self.setInterval.bind(self);
  const origClearInterval = self.clearInterval.bind(self);

  function __formatError(err) {
    if (!err) return 'Error: Unknown error';
    if (typeof err === 'string') return err;
    const name = err.name || 'Error';
    const msg = err.message !== undefined ? err.message : String(err);
    return msg ? name + ': ' + msg : name;
  }

  function __fail(err) {
    if (finished) return;
    finished = true;
    self.postMessage({ ok: false, output: outputs, error: __formatError(err) });
  }

  function __fmtValue(val, seen, nested) {
    if (val === null) return 'null';
    const t = typeof val;
    if (t === 'undefined') return 'undefined';
    if (t === 'string') return nested ? JSON.stringify(val) : val;
    if (t === 'number') {
      if (Object.is(val, -0)) return '-0';
      if (Number.isNaN(val)) return 'NaN';
      if (val === Infinity) return 'Infinity';
      if (val === -Infinity) return '-Infinity';
      return String(val);
    }
    if (t === 'boolean') return String(val);
    if (t === 'bigint') return val.toString() + 'n';
    if (t === 'symbol') return val.toString();
    if (t === 'function') return '[Function' + (val.name ? ': ' + val.name : '') + ']';

    if (seen.has(val)) return '[Circular]';
    const nextSeen = new Set(seen);
    nextSeen.add(val);

    if (val instanceof Error) return __formatError(val);
    if (val instanceof RegExp) return val.toString();
    if (val instanceof Date) {
      return Number.isNaN(val.getTime()) ? 'Invalid Date' : val.toISOString();
    }
    if (ArrayBuffer.isView(val) && !(val instanceof DataView)) {
      const items = [];
      for (let i = 0; i < val.length; i++) {
        items.push(__fmtValue(val[i], nextSeen, true));
      }
      return (val.constructor ? val.constructor.name : 'TypedArray') + '(' + val.length + ') [' + items.join(', ') + ']';
    }
    if (val instanceof Set) {
      const items = [];
      val.forEach((v) => items.push(__fmtValue(v, nextSeen, true)));
      return 'Set(' + val.size + ') {' + items.join(', ') + '}';
    }
    if (val instanceof Map) {
      const items = [];
      val.forEach((v, k) => {
        items.push(__fmtValue(k, nextSeen, true) + ' => ' + __fmtValue(v, nextSeen, true));
      });
      return 'Map(' + val.size + ') {' + items.join(', ') + '}';
    }
    if (Array.isArray(val)) {
      const items = val.map((x) => __fmtValue(x, nextSeen, true));
      return '[' + items.join(', ') + ']';
    }

    try {
      const keys = Object.keys(val);
      const syms = Object.getOwnPropertySymbols(val);
      const parts = keys.map((k) => k + ': ' + __fmtValue(val[k], nextSeen, true));
      for (const s of syms) {
        parts.push('[' + s.toString() + ']: ' + __fmtValue(val[s], nextSeen, true));
      }
      const ctor = val.constructor && val.constructor.name && val.constructor.name !== 'Object'
        ? val.constructor.name + ' '
        : '';
      return ctor + '{' + parts.join(', ') + '}';
    } catch (e) {
      return String(val);
    }
  }

  function __fmt(a) {
    return __fmtValue(a, new Set(), false);
  }

  function __pushArgs(prefix, args) {
    const line = Array.prototype.map.call(args, __fmt).join(' ');
    outputs.push(prefix ? prefix + ' ' + line : line);
  }

  console.log = function() { __pushArgs('', arguments); };
  console.info = function() { __pushArgs('', arguments); };
  console.warn = function() { __pushArgs('[warn]', arguments); };
  console.error = function() { __pushArgs('[error]', arguments); };
  console.assert = function(cond) {
    if (!cond) {
      const rest = Array.prototype.slice.call(arguments, 1);
      outputs.push('Assertion failed' + (rest.length ? ': ' + rest.map(__fmt).join(' ') : ''));
    }
  };

  function __checkDone() {
    if (finished || !syncDone) return;
    if (activeTimeouts.size > 0 || activeIntervals.size > 0) return;
    origSetTimeout(function() {
      if (finished || !syncDone) return;
      if (activeTimeouts.size > 0 || activeIntervals.size > 0) return;
      finished = true;
      self.postMessage({ ok: true, output: outputs });
    }, 30);
  }

  self.setTimeout = function(fn, delay) {
    const args = Array.prototype.slice.call(arguments, 2);
    let id;
    id = origSetTimeout(function() {
      activeTimeouts.delete(id);
      try {
        if (typeof fn === 'function') fn.apply(self, args);
        else (new Function(String(fn)))();
      } catch (err) {
        __fail(err);
        return;
      }
      Promise.resolve().then(__checkDone);
    }, delay);
    activeTimeouts.add(id);
    return id;
  };

  self.clearTimeout = function(id) {
    activeTimeouts.delete(id);
    origClearTimeout(id);
    Promise.resolve().then(__checkDone);
  };

  self.setInterval = function(fn, delay) {
    const args = Array.prototype.slice.call(arguments, 2);
    const id = origSetInterval(function() {
      try {
        if (typeof fn === 'function') fn.apply(self, args);
        else (new Function(String(fn)))();
      } catch (err) {
        activeIntervals.delete(id);
        origClearInterval(id);
        __fail(err);
      }
    }, delay);
    activeIntervals.add(id);
    return id;
  };

  self.clearInterval = function(id) {
    activeIntervals.delete(id);
    origClearInterval(id);
    Promise.resolve().then(__checkDone);
  };

  self.addEventListener('error', function(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    __fail((ev && ev.error) || (ev && ev.message) || 'Uncaught error');
  });

  self.addEventListener('unhandledrejection', function(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    __fail((ev && ev.reason) || 'Unhandled promise rejection');
  });

  self.onmessage = function(e) {
    try {
      (new Function(e.data))();
      syncDone = true;
      Promise.resolve().then(__checkDone);
    } catch (err) {
      __fail(err);
    }
  };
`;

export function runJSInWorker(code, timeoutMs = 4000) {
  return new Promise((resolve) => {
    if (typeof Worker === 'undefined' || typeof Blob === 'undefined') {
      resolve({
        ok: false,
        output: [],
        error: 'WorkerError: Web Worker execution is not supported in this browser.',
      });
      return;
    }

    let workerUrl = null;
    let worker = null;
    let done = false;

    const cleanup = () => {
      if (worker) {
        try {
          worker.terminate();
        } catch (e) {}
        worker = null;
      }
      if (workerUrl) {
        try {
          URL.revokeObjectURL(workerUrl);
        } catch (e) {}
        workerUrl = null;
      }
    };

    try {
      const blob = new Blob([WORKER_SRC], { type: 'application/javascript' });
      workerUrl = URL.createObjectURL(blob);
      worker = new Worker(workerUrl);

      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        cleanup();
        resolve({
          ok: false,
          output: [],
          error:
            'Timeout: توقف التنفيذ بعد ' +
            timeoutMs / 1000 +
            ' ثوانٍ (قد تكون حلقة لا نهائية)',
        });
      }, timeoutMs);

      worker.onmessage = (e) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        cleanup();
        resolve(e.data);
      };

      worker.onerror = (e) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        cleanup();
        resolve({
          ok: false,
          output: [],
          error: 'WorkerError: ' + ((e && e.message) || 'Worker execution failed'),
        });
      };

      worker.postMessage(code);
    } catch (e) {
      if (done) return;
      done = true;
      cleanup();
      resolve({
        ok: false,
        output: [],
        error:
          'WorkerError: ' +
          ((e && e.message) || 'Failed to start sandboxed Web Worker'),
      });
    }
  });
}
