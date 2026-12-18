import { LESSONS } from '../data/ar/lessons.js';

export const XP_PER_LESSON = 10;
export const FREE_LIMIT = 60;
export const PROG_KEY = 'pyAcademyProgress';
export const ADMIN_HASH = '898faee5a463eff8b3d6a2762d74f8bb60c959d6bd8ef956f9ebd9f1516c9a96';

export const state = {
  current: 0,
  completed: new Set(),
  hintBought: {}, // lessonId -> number of hint tiers revealed (1..3)
  hintSpent: 0,
  isPremiumUnlocked: false,
  isAdminMode: false,
};

export function loadProgress() {
  try {
    const o = JSON.parse(localStorage.getItem(PROG_KEY) || '{}');
    if (Array.isArray(o.c)) {
      o.c.slice(0, 200).forEach((x) => {
        if (Number.isInteger(x) && x >= 1 && x <= LESSONS.length) {
          state.completed.add(x);
        }
      });
    }
    if (Number.isInteger(o.cur) && o.cur >= 0 && o.cur < LESSONS.length) {
      state.current = o.cur;
    }
    if (o.b && typeof o.b === 'object') {
      Object.keys(o.b).forEach((k) => {
        const id = +k;
        const v = o.b[k];
        if (
          Number.isInteger(id) &&
          id >= 1 &&
          id <= LESSONS.length &&
          Number.isInteger(v) &&
          v >= 1 &&
          v <= 3
        ) {
          state.hintBought[id] = v;
        }
      });
    }
    if (typeof o.s === 'number' && isFinite(o.s) && o.s >= 0 && o.s <= 100000) {
      state.hintSpent = Math.floor(o.s);
    }
  } catch (e) {}
}

export function saveProgress() {
  try {
    localStorage.setItem(
      PROG_KEY,
      JSON.stringify({
        v: 1,
        c: [...state.completed],
        cur: state.current,
        b: state.hintBought,
        s: state.hintSpent,
      })
    );
  } catch (e) {}
}

export function exportProgressData() {
  return JSON.stringify(
    {
      app: 'pysec-academy',
      v: 1,
      exportedAt: new Date().toISOString(),
      c: [...state.completed],
      cur: state.current,
      b: { ...state.hintBought },
      s: state.hintSpent,
    },
    null,
    2
  );
}

export function importProgressData(raw) {
  try {
    const o = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (!o || typeof o !== 'object' || o.v !== 1) return false;
    if (o.app && o.app !== 'pysec-academy') return false;
    if (!Array.isArray(o.c)) return false;

    const nextCompleted = new Set();
    o.c.slice(0, 200).forEach((x) => {
      if (
        Number.isInteger(x) &&
        x >= 1 &&
        x <= LESSONS.length &&
        (x <= FREE_LIMIT || state.isPremiumUnlocked)
      ) {
        nextCompleted.add(x);
      }
    });

    let nextCur = 0;
    if (
      Number.isInteger(o.cur) &&
      o.cur >= 0 &&
      o.cur < LESSONS.length &&
      (o.cur < FREE_LIMIT || state.isPremiumUnlocked)
    ) {
      nextCur = o.cur;
    }

    const nextBought = {};
    if (o.b && typeof o.b === 'object' && !Array.isArray(o.b)) {
      Object.keys(o.b).forEach((k) => {
        const id = +k;
        const v = o.b[k];
        if (
          Number.isInteger(id) &&
          id >= 1 &&
          id <= LESSONS.length &&
          Number.isInteger(v) &&
          v >= 1 &&
          v <= 3
        ) {
          nextBought[id] = v;
        }
      });
    }

    let nextSpent = 0;
    if (typeof o.s === 'number' && isFinite(o.s) && o.s >= 0 && o.s <= 100000) {
      nextSpent = Math.floor(o.s);
    }

    state.completed = nextCompleted;
    state.current = nextCur;
    state.hintBought = nextBought;
    state.hintSpent = nextSpent;
    saveProgress();
    return true;
  } catch (e) {
    return false;
  }
}

export function hintCost(id, tier) {
  if (id <= 10 || state.isAdminMode || state.completed.has(id)) return 0;
  return Math.ceil(XP_PER_LESSON * [0.25, 0.5, 2][tier - 1]);
}

export function hintBalance() {
  return Math.max(0, state.completed.size * XP_PER_LESSON - state.hintSpent);
}

export function adminSha256(s) {
  const K = [];
  for (let i = 2, n = 0; n < 64; i++) {
    let p = 1;
    for (let j = 2; j * j <= i; j++) {
      if (i % j === 0) {
        p = 0;
        break;
      }
    }
    if (p) K[n++] = (Math.pow(i, 1 / 3) % 1) * 4294967296 | 0;
  }
  let H = [];
  for (let i = 2, n = 0; n < 8; i++) {
    let p = 1;
    for (let j = 2; j * j <= i; j++) {
      if (i % j === 0) {
        p = 0;
        break;
      }
    }
    if (p) H[n++] = (Math.pow(i, 0.5) % 1) * 4294967296 | 0;
  }
  const b = Array.from(new TextEncoder().encode(s));
  const l = b.length * 8;
  b.push(128);
  while (b.length % 64 !== 56) b.push(0);
  for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (l >>> (i * 8)) & 255);
  const rr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let o = 0; o < b.length; o += 64) {
    const w = [];
    for (let i = 0; i < 16; i++) {
      w[i] =
        (b[o + i * 4] << 24) |
        (b[o + i * 4 + 1] << 16) |
        (b[o + i * 4 + 2] << 8) |
        b[o + i * 4 + 3];
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }
    let [a, bb, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const t1 =
        (h +
          (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) +
          ((e & f) ^ (~e & g)) +
          K[i] +
          w[i]) |
        0;
      const t2 =
        ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) |
        0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = bb;
      bb = a;
      a = (t1 + t2) | 0;
    }
    H = [
      (H[0] + a) | 0,
      (H[1] + bb) | 0,
      (H[2] + c) | 0,
      (H[3] + d) | 0,
      (H[4] + e) | 0,
      (H[5] + f) | 0,
      (H[6] + g) | 0,
      (H[7] + h) | 0,
    ];
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}

export function restoreAdminState() {
  try {
    if (localStorage.getItem('adminUnlocked') === ADMIN_HASH) {
      state.isPremiumUnlocked = true;
      state.isAdminMode = true;
      return true;
    }
  } catch (e) {}
  return false;
}
