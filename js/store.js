import { LIFT_DAYS, MEALS, FOOD_BY_NAME } from './data.js';

const K_STATE = 'mpc.state.v1', K_BK = 'mpc.cle', K_PUSH = 'mpc.dernierEnvoi';
const SB = 'https://vuqgzjuavptpatxfpwdi.supabase.co';
const ANON = 'sb_publishable_S9LVWWI59VbhCG5E_i9S-A_Q-TcmVcQ';

// ---------- dates (toujours en heure locale) ----------
export const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const today = () => iso(new Date());
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const wd = (s) => (parse(s).getDay() + 6) % 7; // 0 = lundi
export const weekStart = (s) => addDays(s, -wd(s));

// ---------- état ----------
const defaults = () => ({
  v: 1, savedAt: 0,
  settings: {
    start: '2026-12-21', startW: 154, goalW: 90, midW: 95, birth: '1992-08-01',
    cardioDay: 5, rest: 120, steps: 6000, water: { train: 3.5, rest: 3 },
    targets: { train: { kcal: 2417, p: 191, c: 260, l: 70 }, rest: { kcal: 2197, p: 188, c: 205, l: 69 } },
  },
  days: {}, sessions: [], measures: {}, checkins: {}, live: null,
});
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(K_STATE));
    if (raw && raw.v === 1) { const d = defaults(); return { ...d, ...raw, settings: { ...d.settings, ...raw.settings } }; }
  } catch { /* état illisible : on repart de zéro */ }
  return defaults();
}
export let S = load();
export const replaceState = (next) => { S = { ...defaults(), ...next, settings: { ...defaults().settings, ...next.settings } }; persist(); };
export const isEmpty = () => !S.savedAt;

export const day = (d) => S.days[d] || {};
export function setDay(d, patch) { S.days[d] = { ...day(d), ...patch }; save(); }

// ---------- planning ----------
export function kind(d) {
  const i = wd(d);
  if (LIFT_DAYS[i]) return { type: 'lift', key: LIFT_DAYS[i] };
  if (i === S.settings.cardioDay) return { type: 'cardio' };
  return { type: 'repos' };
}
export const nutType = (d) => day(d).override || (kind(d).type === 'lift' ? 'train' : 'rest');

// ---------- calculs nutrition ----------
export function macros(name, q) {
  const f = FOOD_BY_NAME[name];
  if (!f) return { k: 0, p: 0, c: 0, l: 0 };
  return { k: f.k * q, p: f.p * q, c: f.c * q, l: f.l * q };
}
const add = (a, b) => ({ k: a.k + b.k, p: a.p + b.p, c: a.c + b.c, l: a.l + b.l });
const zero = () => ({ k: 0, p: 0, c: 0, l: 0 });
export function mealTotals(meal, type) {
  return meal[type].reduce((t, [n, q, o]) => (o === 'libre' ? t : add(t, macros(n, q))), zero());
}
export function dayPlanTotals(type) { return MEALS.reduce((t, m) => add(t, mealTotals(m, type)), zero()); }
export function consumed(d) {
  const dd = day(d), type = nutType(d);
  let t = zero();
  for (const m of MEALS) if (dd.meals && dd.meals[m.id]) t = add(t, mealTotals(m, type));
  for (const e of dd.extras || []) t = add(t, { k: e.k, p: e.p, c: e.c, l: e.l });
  return t;
}

// ---------- poids ----------
export function weights() {
  const out = Object.entries(S.days).filter(([, v]) => v.w).map(([d, v]) => ({ d, w: v.w })).sort((a, b) => a.d.localeCompare(b.d));
  return out;
}
export const currentWeight = () => { const w = weights(); return w.length ? w[w.length - 1].w : S.settings.startW; };
export function trend(list) {
  return list.map((p, i) => {
    const from = addDays(p.d, -6);
    const win = list.filter((q) => q.d >= from && q.d <= p.d);
    return { d: p.d, w: win.reduce((s, q) => s + q.w, 0) / win.length };
  });
}

// ---------- séances ----------
export const lastSession = (key, before) => S.sessions.filter((s) => s.key === key && (!before || s.date < before || s.id !== before)).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0];
export function lastSets(exName, key) {
  const list = S.sessions.filter((s) => s.key === key).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  for (const s of list) { const e = s.ex && s.ex.find((x) => x.n === exName); if (e && e.sets.some((t) => t.done)) return e.sets; }
  return null;
}
export const volume = (ex) => ex.reduce((v, e) => v + e.sets.reduce((s, t) => s + (t.done ? (+t.kg || 0) * (+t.reps || 0) : 0), 0), 0);
export function bestKg(exName, excludeId) {
  let best = 0;
  for (const s of S.sessions) if (s.id !== excludeId && s.ex) for (const e of s.ex) if (e.n === exName) for (const t of e.sets) if (t.done && +t.kg > best) best = +t.kg;
  return best;
}

// ---------- sauvegarde locale + en ligne ----------
let timer = null;
export let sync = { etat: 'inactif', quand: +localStorage.getItem(K_PUSH) || 0 };
const listeners = new Set();
export const onSync = (fn) => listeners.add(fn);
const notify = () => listeners.forEach((fn) => fn(sync));

function persist() { try { localStorage.setItem(K_STATE, JSON.stringify(S)); } catch { /* stockage plein */ } }
export function save() {
  S.savedAt = Date.now();
  persist();
  clearTimeout(timer);
  sync.etat = 'attente'; notify();
  timer = setTimeout(push, 2500);
}

export function cle() {
  let k = localStorage.getItem(K_BK);
  if (!k) {
    const b = crypto.getRandomValues(new Uint8Array(32));
    k = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(K_BK, k);
  }
  return k;
}
export function setCle(k) { localStorage.setItem(K_BK, k); }

async function rpc(fn, body) {
  const r = await fetch(`${SB}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: ANON, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${r.status}`);
  return r.json();
}
export async function push() {
  try {
    sync.etat = 'envoi'; notify();
    const t = await rpc('mpc_enregistrer', { p_id: cle(), p_data: S });
    sync.quand = new Date(t).getTime();
    localStorage.setItem(K_PUSH, String(sync.quand));
    sync.etat = 'ok';
  } catch { sync.etat = 'erreur'; }
  notify();
}
export async function fetchRemote(k = cle()) {
  const rows = await rpc('mpc_lire', { p_id: k });
  return rows[0] || null; // { data, updated_at }
}
/** Retourne 'restaure' | 'plus-recent' | 'rien' | 'hors-ligne' */
export async function checkRemote() {
  try {
    const r = await fetchRemote();
    if (!r) { if (!isEmpty()) push(); return { statut: 'rien' }; }
    const t = new Date(r.updated_at).getTime();
    if (isEmpty()) { replaceState(r.data); sync.quand = t; localStorage.setItem(K_PUSH, String(t)); return { statut: 'restaure' }; }
    if (t > sync.quand + 5000 && t > S.savedAt + 5000) return { statut: 'plus-recent', data: r.data, t };
    return { statut: 'rien' };
  } catch { return { statut: 'hors-ligne' }; }
}

// ---------- photos (stockées sur le téléphone uniquement) ----------
const idb = () => new Promise((res, rej) => {
  const r = indexedDB.open('mpc-photos', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('p', { keyPath: 'id' });
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
});
const tx = async (mode, fn) => { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction('p', mode); const q = fn(t.objectStore('p')); t.oncomplete = () => res(q.result); t.onerror = () => rej(t.error); }); };
export const photosAll = () => tx('readonly', (s) => s.getAll()).then((l) => l.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id));
export const photoAdd = (p) => tx('readwrite', (s) => s.put(p));
export const photoDel = (id) => tx('readwrite', (s) => s.delete(id));

export function wipe() { [K_STATE, K_BK, K_PUSH].forEach((k) => localStorage.removeItem(k)); indexedDB.deleteDatabase('mpc-photos'); }
