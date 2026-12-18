import { MODULES, LESSONS } from '../data/ar/fundamentals.js';
import { RED_CATEGORIES, RED_LESSONS } from '../data/ar/red-team.js';
import { BLUE_CATEGORIES, BLUE_LESSONS } from '../data/ar/blue-team.js';
import { t } from './i18n.js';

export const TRACKS = {
  fundamentals: {
    lessons: LESSONS,
    categories: MODULES,
    catField: 'mod',
    labelKey: 'lbl_fund',
    color: 'green',
    hasScenario: false,
  },
  red: {
    lessons: RED_LESSONS,
    categories: RED_CATEGORIES,
    catField: 'cat',
    labelKey: 'lbl_red',
    color: 'red',
    hasScenario: true,
  },
  blue: {
    lessons: BLUE_LESSONS,
    categories: BLUE_CATEGORIES,
    catField: 'cat',
    labelKey: 'lbl_blue',
    color: 'cyan',
    hasScenario: true,
  },
};

export const XP_PER_LESSON = 10;
export const FREE_LIMIT = 60;
export const PROG_KEY = 'jsAcademyProgress';
export const ADMIN_HASH = '898faee5a463eff8b3d6a2762d74f8bb60c959d6bd8ef956f9ebd9f1516c9a96';

export const state = {
  currentTrack: 'fundamentals',
  byTrack: {
    fundamentals: { current: 0, completed: new Set() },
    red: { current: 0, completed: new Set() },
    blue: { current: 0, completed: new Set() },
  },
  hintBought: {}, // key "track:id" -> tiers revealed
  hintSpent: 0,
  isPremiumUnlocked: false,
  isAdminMode: false,
};

export function trackLabel(name) {
  return t(TRACKS[name].labelKey);
}

export function isLocked(id) {
  return (
    state.currentTrack === 'fundamentals' &&
    id > FREE_LIMIT &&
    !state.isPremiumUnlocked
  );
}

export function loadProgress() {
  try {
    const o = JSON.parse(localStorage.getItem(PROG_KEY) || 'null');
    if (!o || o.v !== 1) return;
    for (const tn of Object.keys(TRACKS)) {
      const n = TRACKS[tn].lessons.length;
      const src = o.c && o.c[tn];
      if (Array.isArray(src)) {
        src.forEach((id) => {
          if (
            Number.isInteger(id) &&
            id >= 1 &&
            id <= n &&
            !(tn === 'fundamentals' && id > FREE_LIMIT && !state.isPremiumUnlocked)
          ) {
            state.byTrack[tn].completed.add(id);
          }
        });
      }
      const cur = o.cur && o.cur[tn];
      if (
        Number.isInteger(cur) &&
        cur >= 0 &&
        cur < n &&
        !(tn === 'fundamentals' && cur >= FREE_LIMIT && !state.isPremiumUnlocked)
      ) {
        state.byTrack[tn].current = cur;
      }
    }
    if (o.b && typeof o.b === 'object') {
      Object.keys(o.b).forEach((k) => {
        const m = /^(fundamentals|red|blue):(\d+)$/.exec(k);
        const v = o.b[k];
        if (
          m &&
          Number.isInteger(v) &&
          v >= 1 &&
          v <= 3 &&
          +m[2] >= 1 &&
          +m[2] <= TRACKS[m[1]].lessons.length
        ) {
          state.hintBought[k] = v;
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
    const c = {};
    const cur = {};
    for (const tn of Object.keys(TRACKS)) {
      c[tn] = [...state.byTrack[tn].completed];
      cur[tn] = state.byTrack[tn].current;
    }
    localStorage.setItem(
      PROG_KEY,
      JSON.stringify({ v: 1, c, cur, b: state.hintBought, s: state.hintSpent })
    );
  } catch (e) {}
}

export function exportProgressData() {
  const c = {};
  const cur = {};
  for (const tn of Object.keys(TRACKS)) {
    c[tn] = [...state.byTrack[tn].completed];
    cur[tn] = state.byTrack[tn].current;
  }
  return JSON.stringify(
    {
      app: 'js-security-academy',
      v: 1,
      exportedAt: new Date().toISOString(),
      c,
      cur,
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
    if (o.app && o.app !== 'js-security-academy') return false;
    if (!o.c || typeof o.c !== 'object' || Array.isArray(o.c)) return false;

    for (const tn of Object.keys(TRACKS)) {
      const n = TRACKS[tn].lessons.length;
      const nextSet = new Set();
      const src = o.c[tn];
      if (Array.isArray(src)) {
        src.forEach((id) => {
          if (
            Number.isInteger(id) &&
            id >= 1 &&
            id <= n &&
            !(tn === 'fundamentals' && id > FREE_LIMIT && !state.isPremiumUnlocked)
          ) {
            nextSet.add(id);
          }
        });
      }
      state.byTrack[tn].completed = nextSet;

      const cur = o.cur && o.cur[tn];
      if (
        Number.isInteger(cur) &&
        cur >= 0 &&
        cur < n &&
        !(tn === 'fundamentals' && cur >= FREE_LIMIT && !state.isPremiumUnlocked)
      ) {
        state.byTrack[tn].current = cur;
      } else {
        state.byTrack[tn].current = 0;
      }
    }

    const nextBought = {};
    if (o.b && typeof o.b === 'object' && !Array.isArray(o.b)) {
      Object.keys(o.b).forEach((k) => {
        const m = /^(fundamentals|red|blue):(\d+)$/.exec(k);
        const v = o.b[k];
        if (
          m &&
          Number.isInteger(v) &&
          v >= 1 &&
          v <= 3 &&
          +m[2] >= 1 &&
          +m[2] <= TRACKS[m[1]].lessons.length
        ) {
          nextBought[k] = v;
        }
      });
    }

    let nextSpent = 0;
    if (typeof o.s === 'number' && isFinite(o.s) && o.s >= 0 && o.s <= 100000) {
      nextSpent = Math.floor(o.s);
    }

    state.hintBought = nextBought;
    state.hintSpent = nextSpent;
    saveProgress();
    return true;
  } catch (e) {
    return false;
  }
}

export function totalCompleted() {
  let n = 0;
  for (const tn of Object.keys(TRACKS)) n += state.byTrack[tn].completed.size;
  return n;
}

export function hintBalance() {
  return Math.max(0, totalCompleted() * XP_PER_LESSON - state.hintSpent);
}

export function hintCost(tn, id, tier) {
  if (id <= 10 || state.isAdminMode || state.byTrack[tn].completed.has(id)) return 0;
  return Math.ceil(XP_PER_LESSON * [0.25, 0.5, 2][tier - 1]);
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
