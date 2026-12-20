import { LIFT_DAYS, SESSIONS } from './data.js';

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
    start: '2026-12-21', startW: 154, goalW: 120, midW: 135, birth: '1992-08-01',
    cardioDay: 5, rest: 120, steps: 6000, weeklyLoss: 0.8, trainTime: '18:00', water: { train: 3.5, rest: 3 }, name: '',
  },
  days: {}, sessions: [], live: null, profile: { unlocked: {}, seen: 0 },
});
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(K_STATE));
    if (raw && raw.v === 1) { const d = defaults(); return { ...d, ...raw, settings: { ...d.settings, ...raw.settings } }; }
  } catch { /* état illisible : on repart de zéro */ }
  return defaults();
}
// Anciens objectifs (90 / 95 kg) remplacés par 120 / 135 kg.
const migrate = (st) => { if (st.settings && st.settings.goalW === 90 && st.settings.midW === 95) { st.settings.goalW = 120; st.settings.midW = 135; } return st; };
export let S = migrate(load());
export const replaceState = (next) => { S = migrate({ ...defaults(), ...next, settings: { ...defaults().settings, ...next.settings } }); persist(); };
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
export const dayType = (d) => (kind(d).type === 'lift' ? 'train' : 'rest'); // sert à l'objectif d'eau

// ---------- poids ----------
export function weights() {
  const out = Object.entries(S.days).filter(([, v]) => v.w).map(([d, v]) => ({ d, w: v.w })).sort((a, b) => a.d.localeCompare(b.d));
  return out;
}
// Pesée hebdomadaire : le dimanche à 18 h. « Due » tant qu'aucune pesée n'a été faite depuis le dernier dimanche 18 h.
export function weighWindow(now = new Date()) {
  const t = iso(now); let s = addDays(t, -((wd(t) + 1) % 7));
  const at = (d) => { const x = parse(d); x.setHours(18, 0, 0, 0); return x; };
  if (at(s) > now) s = addDays(s, -7);
  const due = at(s) <= now && !weights().some((p) => p.d >= s);
  return { due, last: s, next: at(addDays(s, 7)) };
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

export function wipe() { [K_STATE, K_BK, K_PUSH].forEach((k) => localStorage.removeItem(k)); }

// ---------- performances ----------
export const repRange = (str) => { const m = /(\d+)(?:\s*-\s*(\d+))?/.exec(String(str)); return m ? [+m[1], +(m[2] || m[1])] : [8, 12]; };
export const e1rm = (kg, reps) => (kg > 0 && reps > 0 ? kg * (1 + Math.min(reps, 20) / 30) : 0);
const byDate = (a, b) => a.date.localeCompare(b.date) || a.id - b.id;
export const liftSessions = () => S.sessions.filter((s) => s.key !== 'cardio' && s.ex).sort(byDate);

/** Historique d'un exercice, du plus ancien au plus récent. */
export function exHistory(name) {
  const out = [];
  for (const s of liftSessions()) {
    const e = s.ex.find((x) => x.n === name); if (!e) continue;
    const sets = e.sets.filter((t) => t.done && t.reps > 0);
    if (!sets.length) continue;
    const best = sets.reduce((m, t) => (e1rm(t.kg, t.reps) > e1rm(m.kg, m.reps) ? t : m), sets[0]);
    out.push({ id: s.id, date: s.date, key: s.key, sets, vol: sets.reduce((v, t) => v + t.kg * t.reps, 0), top: Math.max(...sets.map((t) => t.kg)), e1rm: e1rm(best.kg, best.reps), best });
  }
  return out;
}
export function allExercises() {
  const names = new Set(); liftSessions().forEach((s) => s.ex.forEach((e) => names.add(e.n)));
  const order = Object.values(SESSIONS).flatMap((x) => x.ex.map((e) => e.n));
  return [...names].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}
/** Records : meilleure charge estimée à 1 répétition, par exercice, avec la date où elle a été battue. */
export function records() {
  return allExercises().map((n) => {
    const h = exHistory(n); const b = h.reduce((m, x) => (x.e1rm > m.e1rm ? x : m), h[0]);
    return { n, e1rm: b.e1rm, kg: b.best.kg, reps: b.best.reps, date: b.date, first: h[0].e1rm, count: h.length };
  }).filter((r) => r.e1rm > 0);
}
/** Charge conseillée pour la prochaine séance d'un exercice. */
export function suggest(ex, key) {
  const h = exHistory(ex.n).filter((x) => x.key === key); if (!h.length) return null;
  const last = h[h.length - 1], inc = key === 'legs' ? 5 : 2;
  const ranges = ex.reps.map(repRange), n = Math.min(last.sets.length, ranges.length);
  const hitTop = last.sets.length >= ex.reps.length && last.sets.every((t, i) => t.reps >= ranges[Math.min(i, ranges.length - 1)][1]);
  const miss = (x) => x.sets.filter((t, i) => t.reps < ranges[Math.min(i, ranges.length - 1)][0]).length;
  const prev = h[h.length - 2];
  if (hitTop) return { kg: last.top + inc, kind: 'up', text: `Tu as atteint le haut de la fourchette partout : passe à ${last.top + inc} kg.` };
  if (prev && miss(last) >= 2 && miss(prev) >= 2) { const kg = Math.round((last.top * 0.9) * 2) / 2; return { kg, kind: 'down', text: `Deux séances sous la fourchette : allège à ${kg} kg et reconstruis.` }; }
  return { kg: last.top, kind: 'hold', text: `Garde ${last.top} kg et vise le haut de la fourchette.` };
}
export const weekKey = (d) => weekStart(d);
/** Volume (kg), séries, séances par semaine pour les n dernières semaines. */
export function weeklyLoad(n = 8) {
  const w0 = weekStart(today());
  return [...Array(n)].map((_, i) => {
    const a = addDays(w0, -7 * (n - 1 - i)), b = addDays(a, 6);
    const ss = S.sessions.filter((x) => x.date >= a && x.date <= b);
    const lifts = ss.filter((x) => x.key !== 'cardio'), car = ss.filter((x) => x.key === 'cardio');
    return { a, b, now: i === n - 1, lifts: lifts.length, cardio: car.length, vol: lifts.reduce((v, x) => v + (x.vol || 0), 0), sets: lifts.reduce((v, x) => v + (x.ex || []).reduce((t, e) => t + e.sets.length, 0), 0), min: car.reduce((v, x) => v + (x.min || 0), 0) };
  });
}
/** Projection du poids : régression linéaire sur la moyenne 7 jours des 4 dernières semaines. */
export function projection() {
  const avg = trend(weights()); if (avg.length < 2) return null;
  const last = avg[avg.length - 1], from = addDays(last.d, -42), pts = avg.filter((p) => p.d >= from);
  const span = (parse(pts[pts.length - 1].d) - parse(pts[0].d)) / 864e5;
  if (pts.length < 3 || span < 7) return null;
  const x = pts.map((p) => (parse(p.d) - parse(pts[0].d)) / 864e5), y = pts.map((p) => p.w), n = x.length;
  const mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n;
  const den = x.reduce((a, xi) => a + (xi - mx) ** 2, 0); if (!den) return null;
  const slope = x.reduce((a, xi, i) => a + (xi - mx) * (y[i] - my), 0) / den; // kg par jour
  const dateFor = (target) => (slope < -0.005 && last.w > target ? addDays(last.d, Math.ceil((target - last.w) / slope)) : null);
  return { slope, perWeek: slope * 7, last, mid: dateFor(S.settings.midW), goal: dateFor(S.settings.goalW), at: (days) => last.w + slope * days };
}
/** Chaque fois qu'une charge estimée à 1 répétition dépasse tout ce qui avait été fait avant (hors première séance). */
export function prEvents() {
  const best = {}, out = [];
  for (const s of liftSessions()) for (const e of s.ex) {
    const sets = e.sets.filter((t) => t.done && t.reps > 0); if (!sets.length) continue;
    const b = sets.reduce((m, t) => (e1rm(t.kg, t.reps) > e1rm(m.kg, m.reps) ? t : m), sets[0]), v = e1rm(b.kg, b.reps);
    if (best[e.n] && v > best[e.n] * 1.001) out.push({ id: s.id, date: s.date, n: e.n, kg: b.kg, reps: b.reps, gain: (v / best[e.n] - 1) * 100 });
    best[e.n] = Math.max(best[e.n] || 0, v);
  }
  return out;
}


// ---------- dépense énergétique (estimations moyennes) ----------
// MET nets : dépense au-dessus du repos, par kg et par heure (le métabolisme de base est déjà dans l'entretien).
const MET_NET = { lift: 3, 'Vélo': 5, 'Marche inclinée': 4.3, 'Elliptique': 4, 'Rameur': 5, 'Natation': 5, Autre: 4 };
export const KCAL_KG = 7700; // 1 kg de masse grasse ≈ 7 700 kcal
export const kcalSteps = (steps, w) => Math.round((steps || 0) * 0.00045 * w); // ≈ 0,6 kcal par kg et par km
export function kcalSession(x, w) {
  const met = x.key === 'cardio' ? (MET_NET[x.type] ?? 4) : MET_NET.lift;
  const min = Math.min(150, x.dur || x.min || (x.key === 'cardio' ? 45 : 60));
  return Math.round(met * w * min / 60);
}
export function activityKcal(d) {
  const w = currentWeight(), ss = S.sessions.filter((x) => x.date === d);
  const sess = ss.reduce((n, x) => n + kcalSession(x, w), 0), steps = kcalSteps(day(d).steps, w);
  return { sess, steps, total: sess + steps, n: ss.length };
}
export function plannedKcal(d) { const k = kind(d), w = currentWeight(); return k.type === 'lift' ? Math.round(MET_NET.lift * w) : k.type === 'cardio' ? Math.round(4.3 * w * 0.75) : 0; }
export function weekActivity(d) { let t = 0; for (let i = 0; i <= wd(d); i++) t += activityKcal(addDays(weekStart(d), i)).total; return t; }
export function deficitTarget() {
  const w = currentWeight(), { goalW, weeklyLoss, start } = S.settings, rate = weeklyLoss > 0 ? weeklyLoss : 0.8, from = today() > start ? today() : start;
  const kg = Math.max(0, w - goalW), perDay = Math.round(rate * KCAL_KG / 7), daysLeft = Math.ceil(kg / rate * 7);
  return { kg, rate, perDay, kgWeek: rate, daysLeft, goalDate: addDays(from, daysLeft), pct: w ? rate / w * 100 : 0, goalW };
}
