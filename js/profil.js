// Page Profil : niveau, succès, records, chiffres fous. Tout est calculé à partir de l'historique, rien n'est saisi à la main.
import * as St from './store.js';
import { n0, nf, fdate, cap, esc } from './ui.js';

const ST = () => St.S;
const MS_DAY = 864e5;

// ---------------------------------------------------------------- icônes
const IC = {
  dumbbell: '<path d="M3 9v6M6 6.5v11M18 6.5v11M21 9v6M6 12h12"/>',
  foot: '<ellipse cx="9" cy="8.5" rx="3" ry="4.6"/><ellipse cx="16" cy="15.5" rx="3" ry="4.6"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  flame: '<path d="M12 3c1 3.5 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
  scale: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.5 10a4.5 3.5 0 0 1 7 0M12 10l1.6-1.7"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14" rx="3"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  bolt: '<path d="M13 3 5 13.5h6L10 21l8-10.5h-6z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M10 17h4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  sun: '<circle cx="12" cy="12" r="3.8"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  star: '<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z"/>',
  mountain: '<path d="M3 19l6-10 3.5 5.5L15 11l6 8z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  crown: '<path d="M4 17 3 7l5 4 4-6 4 6 5-4-1 10zM5 20h14"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>',
  chart: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  kettle: '<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 9.5a4 4 0 0 1 7 0"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M12 9v11M4 13h16M12 9c-3 0-4.5-4-1.5-4.5C12 4.200 12 9 12 9zM12 9c3 0 4.500-4 1.500-4.500C12 4.200 12 9 12 9z"/>',
  repeat: '<path d="M4 12a8 8 0 0 1 13.5-5.800L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 0 1-13.500 5.800L4 15.500M4 20v-4.500h4.500"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
};
export const svg = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || IC.star}</svg>`;

// ---------------------------------------------------------------- matières des médailles
const TIERS = [
  { nom: 'Bronze', c: ['#F0B37E', '#B8702F', '#6E3F16'] },
  { nom: 'Argent', c: ['#FAFBFC', '#B4BCC6', '#5E6670'] },
  { nom: 'Or', c: ['#FFE795', '#E8AE30', '#8A5F0B'] },
  { nom: 'Platine', c: ['#EAFBFF', '#86CCE4', '#2C6C86'] },
  { nom: 'Diamant', c: ['#DCE8FF', '#8E9CFF', '#4B3FD1'] },
  { nom: 'Légendaire', c: ['#FFD6B0', '#FF6B2C', '#9A2800'] },
];
const SPECIAL = { nom: 'Spécial', c: ['#F0E8FF', '#B7A8F5', '#5C47B8'] };
const LOCKED = ['#4A4A52', '#2B2B30', '#18181B'];
const mat = (m) => `--c1:${m[0]};--c2:${m[1]};--c3:${m[2]}`;

// ---------------------------------------------------------------- statistiques
const cache = { k: '', v: null };
export function stats() {
  const s = ST(), k = `${s.savedAt}|${s.sessions.length}|${St.today()}`;
  if (cache.k === k && cache.v) return cache.v;
  const today = St.today(), w = St.currentWeight(), cfg = s.settings;
  const sess = s.sessions, lifts = sess.filter((x) => x.key !== 'cardio'), cards = sess.filter((x) => x.key === 'cardio');
  const dayEntries = Object.entries(s.days).sort((a, b) => a[0].localeCompare(b[0]));
  const stepsTotal = dayEntries.reduce((n, [, d]) => n + (d.steps || 0), 0);
  const waterTotal = dayEntries.reduce((n, [, d]) => n + (d.water || 0), 0);
  let waterDays = 0, stepDays = 0, maxSteps = 0, maxSteps_d = '', maxWater = 0, maxWater_d = '';
  for (const [d, v] of dayEntries) {
    if ((v.water || 0) >= cfg.water[St.dayType(d)] && v.water > 0) waterDays++;
    if ((v.steps || 0) >= cfg.steps) stepDays++;
    if ((v.steps || 0) > maxSteps) { maxSteps = v.steps; maxSteps_d = d; }
    if ((v.water || 0) > maxWater) { maxWater = v.water; maxWater_d = d; }
  }
  const weighIns = dayEntries.filter(([, v]) => v.w).length;
  const volTotal = lifts.reduce((n, x) => n + (x.vol || 0), 0);
  const setsAll = lifts.flatMap((x) => (x.ex || []).flatMap((e) => e.sets.filter((t) => t.done)));
  const repsTotal = setsAll.reduce((n, t) => n + (+t.reps || 0), 0);
  const cardioMin = cards.reduce((n, x) => n + (x.min || x.dur || 0), 0);
  const liftMin = lifts.reduce((n, x) => n + (x.dur || 0), 0);
  const lost = Math.max(0, cfg.startW - w);

  // jours actifs, séries
  const active = new Set(sess.map((x) => x.date));
  dayEntries.forEach(([d, v]) => { if ((v.steps || 0) >= cfg.steps) active.add(d); });
  const act = [...active].sort();
  let best = 0, run = 0, prev = null;
  for (const d of act) { run = prev && St.addDays(prev, 1) === d ? run + 1 : 1; best = Math.max(best, run); prev = d; }
  let cur = 0, c0 = active.has(today) ? today : St.addDays(today, -1);
  while (active.has(c0)) { cur++; c0 = St.addDays(c0, -1); }

  // semaines parfaites : toutes les séances de force prévues + au moins un cardio
  const weeks = {};
  for (const x of sess) { const wk = St.weekStart(x.date); (weeks[wk] ||= { lifts: new Set(), cardio: 0, vol: 0, n: 0 }); const o = weeks[wk]; o.n++; if (x.key === 'cardio') o.cardio++; else { o.lifts.add(x.key); o.vol += x.vol || 0; } }
  let perfectWeeks = 0, bestWeekN = 0, bestWeekN_d = '', bestWeekVol = 0, bestWeekVol_d = '';
  for (const [wk, o] of Object.entries(weeks)) {
    let need = 0; for (let i = 0; i < 7; i++) if (St.kind(St.addDays(wk, i)).type === 'lift') need++;
    if (wk >= cfg.start && need && o.lifts.size >= need && o.cardio >= 1) perfectWeeks++;
    if (o.n > bestWeekN) { bestWeekN = o.n; bestWeekN_d = wk; }
    if (o.vol > bestWeekVol) { bestWeekVol = o.vol; bestWeekVol_d = wk; }
  }

  // records de séances
  const top = (arr, f) => arr.reduce((m, x) => (!m || f(x) > f(m) ? x : m), null);
  const bigVol = top(lifts, (x) => x.vol || 0), longest = top(lifts, (x) => x.dur || 0), longCardio = top(cards, (x) => x.min || x.dur || 0);
  let heavy = null;
  for (const x of lifts) for (const e of x.ex || []) for (const t of e.sets) if (t.done && +t.kg > (heavy ? heavy.kg : 0)) heavy = { kg: +t.kg, reps: +t.reps, n: e.n, date: x.date };

  // PR (nouveaux records de force) et leur nombre par séance
  const prs = St.prEvents(), prBySess = {};
  prs.forEach((p) => { prBySess[p.id] = (prBySess[p.id] || 0) + 1; });
  const bigPR = top(prs, (p) => p.gain);

  // poids : plus bas, meilleure semaine
  const wl = St.weights(), minW = wl.length ? Math.min(...wl.map((x) => x.w)) : cfg.startW;
  let bestWeekLoss = 0, bestWeekLoss_d = '';
  const wavg = {}; wl.forEach((x) => { const wk = St.weekStart(x.d); (wavg[wk] ||= []).push(x.w); });
  const wks = Object.keys(wavg).sort();
  for (let i = 1; i < wks.length; i++) {
    if (St.addDays(wks[i - 1], 7) !== wks[i]) continue;
    const a = wavg[wks[i - 1]].reduce((p, q) => p + q, 0) / wavg[wks[i - 1]].length, b = wavg[wks[i]].reduce((p, q) => p + q, 0) / wavg[wks[i]].length;
    if (a - b > bestWeekLoss) { bestWeekLoss = a - b; bestWeekLoss_d = wks[i]; }
  }

  // énergie
  const kd = new Set([...sess.map((x) => x.date), ...dayEntries.filter(([, v]) => v.steps).map(([d]) => d)]);
  let kcal = 0; kd.forEach((d) => { kcal += St.activityKcal(d).total; });

  // succès à une seule marche
  const parse = St.parse;
  const startT = (x) => (x.id > 1e12 ? new Date(x.id - (x.dur || 0) * 6e4) : null);
  let early = false, late = false, dix = false, triple = false, retour = false, noel = false, nye = false, depart = false;
  const sortedS = [...sess].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  sortedS.forEach((x, i) => {
    const t = startT(x); if (t) { if (t.getHours() < 7) early = true; if (t.getHours() >= 21) late = true; }
    if ((x.vol || 0) >= 10000) dix = true;
    if ((prBySess[x.id] || 0) >= 3) triple = true;
    if (x.date.slice(5) === '12-25') noel = true; if (x.date.slice(5) === '01-01') nye = true;
    if (x.date === cfg.start) depart = true;
    if (i && (parse(x.date) - parse(sortedS[i - 1].date)) / MS_DAY >= 7) retour = true;
  });

  let double = false, perfectDay = false;
  for (const d of new Set(sess.map((x) => x.date))) {
    const v = s.days[d] || {};
    if ((v.steps || 0) >= 10000) double = true;
    if (v.w && (v.steps || 0) >= cfg.steps && (v.water || 0) >= cfg.water[St.dayType(d)]) perfectDay = true;
  }
  let fullWater = false;
  for (const wk of Object.keys(s.days).map((d) => St.weekStart(d))) {
    let ok = true; for (let i = 0; i < 7; i++) { const d = St.addDays(wk, i), v = s.days[d]; if (!v || (v.water || 0) < cfg.water[St.dayType(d)]) { ok = false; break; } }
    if (ok) { fullWater = true; break; }
  }
  const keys = new Set(lifts.map((x) => x.key));
  const overBody = heavy ? heavy.kg >= w : false;

  const v = {
    w, lost, nSess: sess.length, nLift: lifts.length, nCardio: cards.length, volTotal, setsTotal: setsAll.length, repsTotal, cardioMin, liftMin,
    stepsTotal, waterTotal, waterDays, stepDays, maxSteps, maxSteps_d, maxWater, maxWater_d, weighIns, cur, best, perfectWeeks, kcal, prCount: prs.length,
    bigVol, longest, longCardio, heavy, bigPR, minW, bestWeekLoss, bestWeekLoss_d, bestWeekN, bestWeekN_d, bestWeekVol, bestWeekVol_d,
    early, late, dix, triple, retour, noel, nye, depart, double, perfectDay, fullWater, cycle: keys.size >= 4, overBody,
    midOk: w <= cfg.midW && weighIns > 0, goalOk: w <= cfg.goalW && weighIns > 0,
    daysIn: Math.max(0, Math.floor((parse(St.today()) - parse(cfg.start)) / MS_DAY) + 1),
    backup: St.sync.quand > 0,
  };
  cache.k = k; cache.v = v; return v;
}

// ---------------------------------------------------------------- succès
const T = (arr) => arr;
export const BADGES = [
  { id: 'assidu', nom: 'Assidu', icon: 'dumbbell', cat: 'Régularité', tiers: T([1, 10, 25, 50, 100, 200]), val: (c) => c.nSess, txt: (t) => `Termine ${n0(t)} séance${t > 1 ? 's' : ''}`, fmt: (v) => `${n0(v)} séances` },
  { id: 'serie', nom: 'Sans relâche', icon: 'flame', cat: 'Régularité', tiers: [3, 7, 14, 30, 60, 100], val: (c) => c.best, txt: (t) => `${t} jours actifs d'affilée (séance ou objectif de pas)`, fmt: (v) => `${v} jours` },
  { id: 'semaine', nom: 'Semaine parfaite', icon: 'calendar', cat: 'Régularité', tiers: [1, 3, 6, 12, 24, 40], val: (c) => c.perfectWeeks, txt: (t) => `${t} semaine${t > 1 ? 's' : ''} avec toutes les séances de force et un cardio`, fmt: (v) => `${v} semaines` },
  { id: 'pesee', nom: 'Pèse-personne', icon: 'scale', cat: 'Régularité', tiers: [1, 7, 30, 90, 180, 365], val: (c) => c.weighIns, txt: (t) => `${n0(t)} pesée${t > 1 ? 's' : ''} enregistrée${t > 1 ? 's' : ''}`, fmt: (v) => `${n0(v)} pesées` },
  { id: 'hercule', nom: 'Hercule', icon: 'kettle', cat: 'Force', tiers: [10e3, 50e3, 150e3, 400e3, 1e6, 2.5e6], val: (c) => c.volTotal, txt: (t) => `Soulève ${n0(t / 1000)} tonnes au total`, fmt: (v) => `${nf(v / 1000, 1)} t` },
  { id: 'record', nom: 'Chasseur de records', icon: 'trophy', cat: 'Force', tiers: [1, 5, 15, 40, 80, 150], val: (c) => c.prCount, txt: (t) => `Bats ${t} record${t > 1 ? 's' : ''} personnel${t > 1 ? 's' : ''}`, fmt: (v) => `${v} records` },
  { id: 'marcheur', nom: 'Marcheur', icon: 'foot', cat: 'Pas', tiers: [50e3, 250e3, 1e6, 2e6, 4e6, 8e6], val: (c) => c.stepsTotal, txt: (t) => `Fais ${n0(t)} pas au total`, fmt: (v) => `${n0(v)} pas` },
  { id: 'pasjours', nom: 'Pas à pas', icon: 'target', cat: 'Pas', tiers: [1, 7, 30, 90, 180, 365], val: (c) => c.stepDays, txt: (t) => `Atteins ton objectif de pas ${t} jour${t > 1 ? 's' : ''}`, fmt: (v) => `${v} jours` },
  { id: 'souffle', nom: 'Souffle', icon: 'bolt', cat: 'Cardio', tiers: [45, 180, 600, 1500, 3000, 6000], val: (c) => c.cardioMin, txt: (t) => `Accumule ${n0(t)} minutes de cardio`, fmt: (v) => `${n0(v)} min` },
  { id: 'brule', nom: 'Brûleur', icon: 'flame', cat: 'Cardio', tiers: [2e3, 10e3, 30e3, 75e3, 150e3, 300e3], val: (c) => c.kcal, txt: (t) => `Brûle environ ${n0(t)} kcal par l'activité`, fmt: (v) => `${n0(v)} kcal` },
  { id: 'allege', nom: 'Allégé', icon: 'mountain', cat: 'Poids', tiers: [1, 3, 6, 12, 20, 34], val: (c) => c.lost, txt: (t) => `Perds ${t} kg depuis le départ`, fmt: (v) => `${nf(v)} kg` },
  { id: 'eau', nom: 'Hydraté', icon: 'drop', cat: 'Habitudes', tiers: [50, 250, 750, 1500, 3000, 6000], val: (c) => c.waterTotal, txt: (t) => `Bois ${n0(t)} litres d'eau au total`, fmt: (v) => `${n0(v)} L` },
  { id: 'eaujours', nom: 'Source', icon: 'drop', cat: 'Habitudes', tiers: [1, 7, 30, 90, 180, 365], val: (c) => c.waterDays, txt: (t) => `Atteins ton objectif d'eau ${t} jour${t > 1 ? 's' : ''}`, fmt: (v) => `${v} jours` },
  // à débloquer une fois
  { id: 'depart', nom: 'Départ lancé', icon: 'rocket', cat: 'Spécial', one: true, val: (c) => +c.depart, txt: () => 'Fais une séance le premier jour du cycle' },
  { id: 'lever', nom: 'Lève-tôt', icon: 'sun', cat: 'Spécial', one: true, val: (c) => +c.early, txt: () => 'Commence une séance avant 7 h' },
  { id: 'noct', nom: 'Noctambule', icon: 'moon', cat: 'Spécial', one: true, val: (c) => +c.late, txt: () => 'Commence une séance après 21 h' },
  { id: 'gm', nom: 'Grand marcheur', icon: 'foot', cat: 'Spécial', one: true, target: 20000, val: (c) => c.maxSteps, txt: () => 'Fais 20 000 pas en une seule journée', fmt: (v) => `${n0(v)} pas` },
  { id: 'pelerin', nom: 'Pèlerin', icon: 'mountain', cat: 'Spécial', one: true, target: 30000, val: (c) => c.maxSteps, txt: () => 'Fais 30 000 pas en une seule journée', fmt: (v) => `${n0(v)} pas` },
  { id: 'double', nom: 'Double effort', icon: 'bolt', cat: 'Spécial', one: true, val: (c) => +c.double, txt: () => 'Une séance et 10 000 pas le même jour' },
  { id: 'parfait', nom: 'Journée parfaite', icon: 'star', cat: 'Spécial', one: true, val: (c) => +c.perfectDay, txt: () => 'Séance, pesée, eau et pas : tout dans la même journée' },
  { id: 'source', nom: 'Source intarissable', icon: 'drop', cat: 'Spécial', one: true, val: (c) => +c.fullWater, txt: () => 'Objectif d\'eau atteint 7 jours de suite, du lundi au dimanche' },
  { id: 'endurant', nom: 'Endurant', icon: 'clock', cat: 'Spécial', one: true, target: 90, val: (c) => (c.longest ? c.longest.dur || 0 : 0), txt: () => 'Une séance de force de 90 minutes', fmt: (v) => `${v} min` },
  { id: 'dixt', nom: 'Dix tonnes', icon: 'kettle', cat: 'Spécial', one: true, val: (c) => +c.dix, txt: () => '10 tonnes de volume en une séance' },
  { id: 'triple', nom: 'Triplé', icon: 'trophy', cat: 'Spécial', one: true, val: (c) => +c.triple, txt: () => 'Trois records personnels dans la même séance' },
  { id: 'cycle', nom: 'Cycle complet', icon: 'repeat', cat: 'Spécial', one: true, val: (c) => +c.cycle, txt: () => 'Fais Push, Pull, Legs et Half au moins une fois' },
  { id: 'corps', nom: 'Plus lourd que soi', icon: 'dumbbell', cat: 'Spécial', one: true, val: (c) => +c.overBody, txt: () => 'Soulève sur une série plus que ton poids de corps' },
  { id: 'retour', nom: 'Retour en force', icon: 'repeat', cat: 'Spécial', one: true, val: (c) => +c.retour, txt: () => 'Reprends l\'entraînement après une pause d\'au moins une semaine' },
  { id: 'mi', nom: 'Mi-parcours', icon: 'mountain', cat: 'Poids', one: true, val: (c) => +c.midOk, txt: () => 'Atteins ton objectif intermédiaire' },
  { id: 'but', nom: 'Objectif atteint', icon: 'crown', cat: 'Poids', one: true, val: (c) => +c.goalOk, txt: () => 'Atteins ton objectif final' },
  { id: 'noel', nom: 'Pas de trêve', icon: 'gift', cat: 'Spécial', one: true, val: (c) => +c.noel, txt: () => 'Une séance le 25 décembre' },
  { id: 'an', nom: 'Bonne résolution', icon: 'star', cat: 'Spécial', one: true, val: (c) => +c.nye, txt: () => 'Une séance le 1er janvier' },
  { id: 'secu', nom: 'Ceinture de sécurité', icon: 'shield', cat: 'Spécial', one: true, val: (c) => +c.backup, txt: () => 'Sauvegarde tes données en ligne' },
  { id: 'curieux', nom: 'Curieux', icon: 'eye', cat: 'Spécial', one: true, val: () => (ST().profile && ST().profile.seen ? 1 : 0), txt: () => 'Ouvre ta page de profil' },
].map((b) => ({ ...b, tiers: b.one ? [b.target || 1] : b.tiers }));
const BY_ID = Object.fromEntries(BADGES.map((b) => [b.id, b]));
const tierMat = (b, i) => (b.one ? SPECIAL : TIERS[Math.min(i, TIERS.length - 1)]);

/** État d'un badge : palier atteint (-1 si aucun), valeur, prochain objectif. */
function badgeState(b, c) {
  const v = b.val(c); let got = -1;
  b.tiers.forEach((t, i) => { if (v >= t) got = i; });
  const next = got + 1 < b.tiers.length ? b.tiers[got + 1] : null;
  const base = got >= 0 ? b.tiers[got] : 0;
  return { v, got, next, pct: next ? Math.max(0, Math.min(1, (v - base) / (next - base))) : 1 };
}
const unlockedMap = () => (ST().profile ||= { unlocked: {}, seen: 0 }).unlocked ||= {};

/** Enregistre les nouveaux paliers et renvoie leur liste. */
export function checkAchievements() {
  const c = stats(), um = unlockedMap(), fresh = [], today = St.today();
  for (const b of BADGES) {
    const { got } = badgeState(b, c);
    for (let i = 0; i <= got; i++) { const key = `${b.id}:${i}`; if (!um[key]) { um[key] = today; fresh.push({ b, i }); } }
  }
  if (fresh.length) St.save();
  return fresh;
}
export function markSeen() { const p = ST().profile ||= { unlocked: {}, seen: 0 }; if (!p.seen) { p.seen = Date.now(); St.save(); } }
export const tierLabel = (b, i) => (b.one ? 'Spécial' : TIERS[Math.min(i, TIERS.length - 1)].nom);
export const badgeCount = () => { const c = stats(); return BADGES.reduce((n, b) => n + Math.max(0, badgeState(b, c).got + 1), 0); };
export const badgeTotal = () => BADGES.reduce((n, b) => n + b.tiers.length, 0);

// ---------------------------------------------------------------- niveau et XP
const LV_TITLES = [[1, 'Recrue'], [3, 'Motivé'], [5, 'Régulier'], [8, 'Sportif'], [11, 'Costaud'], [15, 'Athlète'], [20, 'Guerrier'], [26, 'Titan'], [33, 'Légende'], [40, 'Mythique']];
const th = (L) => 300 * (L - 1) + 80 * L * (L - 1); // XP cumulée pour atteindre le niveau L
export function xpParts(c = stats()) {
  const um = ST().profile ? Object.keys(ST().profile.unlocked || {}).length : 0;
  return [
    ['Séances de force', c.nLift * 100], ['Séances de cardio', c.nCardio * 80], ['Volume soulevé', Math.round(c.volTotal / 250)],
    ['Minutes de cardio', Math.round(c.cardioMin * 1.5)], ['Pas', Math.round(c.stepsTotal / 250)], ['Pesées', c.weighIns * 10],
    ['Kilos perdus', Math.round(c.lost * 120)], ['Objectifs d\'eau et de pas', c.waterDays * 10 + c.stepDays * 20], ['Records battus', c.prCount * 30], ['Succès débloqués', um * 40],
  ];
}
export function level() {
  const c = stats(), xp = xpParts(c).reduce((n, [, v]) => n + v, 0);
  let L = 1; while (th(L + 1) <= xp) L++;
  const a = th(L), b = th(L + 1), title = [...LV_TITLES].reverse().find(([n]) => L >= n)[1];
  return { n: L, xp, a, b, pct: (xp - a) / (b - a), title, left: b - xp };
}

// ---------------------------------------------------------------- médailles en HTML
export function coin(b, st, size = 76, spin = false) {
  const locked = st.got < 0, m = locked ? LOCKED : tierMat(b, st.got).c;
  const face = `<span class="f front"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[locked ? 'lock' : b.icon] || IC.star}</svg></span>`;
  if (!spin) return `<span class="coin ${locked ? 'locked' : ''}" style="--s:${size}px;${mat(m)}"><span class="rim"></span>${face}</span>`;
  const layers = [...Array(9)].map((_, i) => `<i style="--z:${-6 + i * 1.5}px"></i>`).join('');
  return `<span class="coin3 ${locked ? 'locked' : ''}" style="--s:${size}px;${mat(m)}">${layers}<span class="f front"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[locked ? 'lock' : b.icon] || IC.star}</svg></span><span class="f back"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.star}</svg></span></span>`;
}
const ringSvg = (pct) => `<svg class="pring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="100" class="bg"/><circle cx="50" cy="50" r="46" pathLength="100" class="fg" stroke-dasharray="${(pct * 100).toFixed(1)} 100"/></svg>`;

// ---------------------------------------------------------------- comparaisons amusantes
const plural = (n, one, many) => (n >= 2 ? many : one);
const ROUTES = [
  [42.195, 'un marathon'], [225, 'Paris → Lille'], [465, 'Paris → Lyon'], [1030, 'Paris → Barcelone'], [1270, 'Paris → Madrid'],
  [2540, 'un aller-retour France–Espagne (Paris–Madrid)'], [2850, 'Paris → Moscou'], [3400, 'le Tour de France cycliste'], [5840, 'Paris → New York'], [12000, 'Paris → Sydney'], [40075, 'le tour de la Terre'],
];
function funStats(c) {
  const km = c.stepsTotal * 0.00075, out = [];
  const eiffel = c.stepsTotal / 1665;
  const t = c.volTotal / 1000;
  const unitsV = [[7300, 'tour Eiffel (le métal)', 'tours Eiffel (le métal)'], [400, 'TGV Duplex', 'TGV Duplex'], [41, 'Boeing 737 à vide', 'Boeing 737 à vide'], [6, 'éléphant d\'Afrique', 'éléphants d\'Afrique'], [1.3, 'voiture', 'voitures']];
  const pv = unitsV.find(([u]) => t >= u);
  const pizzas = c.kcal / 850, bath = c.waterTotal / 150, bottles = c.waterTotal / 1.5, hours = (c.liftMin + c.cardioMin) / 60;
  const unitsL = [[25, 'sac de ciment', 'sacs de ciment'], [13, 'bouteille de gaz', 'bouteilles de gaz'], [7, 'boule de bowling', 'boules de bowling'], [4.5, 'chat', 'chats'], [1, 'paquet de sucre', 'paquets de sucre']];
  const pl = unitsL.find(([u]) => c.lost >= u);
  const next = ROUTES.find(([d]) => km < d), done = ROUTES.filter(([d]) => km >= d);
  out.push({ id: 'km', big: nf(km, km < 100 ? 1 : 0), unit: 'km à pied', txt: next ? `Prochaine étape : ${next[1]}, ${n0(next[0])} km.` : 'Tu as fait le tour de la Terre.', pct: next ? km / next[0] : 1 });
  out.push({ id: 'eiffel', big: nf(eiffel, eiffel < 10 ? 1 : 0), unit: plural(eiffel, 'montée de la tour Eiffel', 'montées de la tour Eiffel'), txt: `En comptant 1 665 marches par montée, avec tes ${n0(c.stepsTotal)} pas.` });
  out.push({ id: 'vol', big: nf(t, t < 10 ? 1 : 0), unit: 'tonnes soulevées', txt: pv ? `Soit ${nf(t / pv[0], 1)} ${plural(t / pv[0], pv[1], pv[2])}.` : 'Continue : une voiture pèse 1,3 tonne.' });
  out.push({ id: 'kcal', big: n0(c.kcal), unit: 'kcal brûlées', txt: pizzas >= 1 ? `Soit ${nf(pizzas, 1)} ${plural(pizzas, 'pizza', 'pizzas')} margherita.` : 'Une pizza margherita, c\'est environ 850 kcal.' });
  out.push({ id: 'eau', big: nf(c.waterTotal, c.waterTotal < 100 ? 1 : 0), unit: 'litres bus', txt: bath >= 1 ? `Soit ${nf(bath, 1)} ${plural(bath, 'baignoire pleine', 'baignoires pleines')}.` : `Soit ${n0(bottles)} bouteilles de 1,5 L.` });
  out.push({ id: 'heures', big: nf(hours, hours < 10 ? 1 : 0), unit: 'heures d\'effort', txt: hours >= 2 ? `Soit ${nf(hours / 2, 1)} ${plural(hours / 2, 'film', 'films')} de 2 h.` : 'Un film dure environ 2 heures.' });
  out.push({ id: 'lost', big: nf(c.lost, 1), unit: 'kg perdus', txt: pl ? `Soit ${nf(c.lost / pl[0], 1)} ${plural(c.lost / pl[0], pl[1], pl[2])}.` : 'Ton premier kilo équivaut à un paquet de sucre.' });
  out.push({ id: 'tension', big: nf((c.repsTotal * 3) / 3600, 1), unit: 'h sous tension', txt: `${n0(c.repsTotal)} répétitions à 3 secondes chacune.` });
  return { list: out, km, next, done };
}

// ---------------------------------------------------------------- records
function recordList(c) {
  const R = [], d = (x) => cap(fdate(x, { day: 'numeric', month: 'short', year: 'numeric' }));
  if (c.heavy) R.push({ ic: 'dumbbell', t: 'Charge la plus lourde', v: `${nf(c.heavy.kg)} kg`, s: `${c.heavy.n}, ${c.heavy.reps} répétition${c.heavy.reps > 1 ? 's' : ''}`, d: d(c.heavy.date) });
  if (c.bigPR) R.push({ ic: 'trophy', t: 'Plus belle progression', v: `+${nf(c.bigPR.gain)} %`, s: `${c.bigPR.n}, ${nf(c.bigPR.kg)} kg × ${c.bigPR.reps}`, d: d(c.bigPR.date) });
  if (c.bigVol) R.push({ ic: 'kettle', t: 'Plus gros volume en séance', v: `${n0(c.bigVol.vol)} kg`, s: St.S && cap(c.bigVol.key), d: d(c.bigVol.date) });
  if (c.longest && c.longest.dur) R.push({ ic: 'clock', t: 'Séance la plus longue', v: `${c.longest.dur} min`, s: cap(c.longest.key), d: d(c.longest.date) });
  if (c.longCardio) R.push({ ic: 'bolt', t: 'Cardio le plus long', v: `${c.longCardio.min || c.longCardio.dur} min`, s: c.longCardio.type || 'Cardio', d: d(c.longCardio.date) });
  if (c.maxSteps) R.push({ ic: 'foot', t: 'Record de pas', v: n0(c.maxSteps), s: `${nf(c.maxSteps * 0.00075, 1)} km en un jour`, d: d(c.maxSteps_d) });
  if (c.maxWater) R.push({ ic: 'drop', t: 'Record d\'eau', v: `${nf(c.maxWater, 2)} L`, s: 'en une journée', d: d(c.maxWater_d) });
  if (c.bestWeekVol) R.push({ ic: 'chart', t: 'Semaine la plus chargée', v: `${n0(c.bestWeekVol)} kg`, s: 'de volume soulevé', d: `Semaine du ${fdate(c.bestWeekVol_d, { day: 'numeric', month: 'short' })}` });
  if (c.bestWeekN) R.push({ ic: 'calendar', t: 'Plus de séances en une semaine', v: `${c.bestWeekN}`, s: 'force et cardio', d: `Semaine du ${fdate(c.bestWeekN_d, { day: 'numeric', month: 'short' })}` });
  if (c.best) R.push({ ic: 'flame', t: 'Meilleure série', v: `${c.best} jour${c.best > 1 ? 's' : ''}`, s: 'actifs d\'affilée', d: c.cur ? `En cours : ${c.cur}` : '' });
  if (c.bestWeekLoss > 0) R.push({ ic: 'mountain', t: 'Meilleure semaine de perte', v: `−${nf(c.bestWeekLoss, 1)} kg`, s: 'entre deux moyennes hebdomadaires', d: `Semaine du ${fdate(c.bestWeekLoss_d, { day: 'numeric', month: 'short' })}` });
  if (c.weighIns) R.push({ ic: 'scale', t: 'Poids le plus bas', v: `${nf(c.minW)} kg`, s: `−${nf(Math.max(0, ST().settings.startW - c.minW))} kg depuis le départ`, d: '' });
  return R;
}

// ---------------------------------------------------------------- podium 3D
function podium() {
  const r = St.records().sort((a, b) => b.e1rm - a.e1rm).slice(0, 3);
  if (!r.length) return `<div class="card empty">Termine une séance de force pour faire monter les trois premières marches du podium.</div>`;
  const order = [r[1], r[0], r[2]], rank = [2, 1, 3], max = r[0].e1rm, W = 70;
  const cols = order.map((x, i) => {
    if (!x) return '';
    const h = Math.round(70 + (x.e1rm / max) * 110), left = (i - 1) * (W + 38), col = ['#C8CED6', '#F2CB5C', '#D99A63'][rank[i] - 1];
    return `<div class="pcol" style="--h:${h}px;--w:${W}px;--x:${left}px;--col:${col};--delay:${i * .12}s">
      <div class="face fr"><b>${rank[i]}</b></div><div class="face ri"></div><div class="face le"></div><div class="face to"></div>
      <div class="plabel"><span>${esc(x.n)}</span><b>${nf(x.e1rm, 0)}<small> kg</small></b></div></div>`;
  }).join('');
  return `<div class="pod3d" role="img" aria-label="Podium de tes trois meilleures charges estimées"><div class="pod-scene">${cols}<div class="pfloor"></div></div></div>
    <p class="tiny muted" style="text-align:center">Charge maximale estimée sur une répétition (formule d'Epley).</p>`;
}

// ---------------------------------------------------------------- vue
export const ui = { filter: 'all', open: {} };
const acc = (id, title, meta, html) => { const o = !!ui.open[id]; return `<section class="acc${o ? ' open' : ''}"><button class="acc-h" data-act="pacc" data-id="${id}" aria-expanded="${o}"><span class="acc-t">${title}</span><span class="acc-m">${meta}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="acc-b"><div class="acc-i">${html}</div></div></section>`; };
const FILTERS = [['all', 'Tous'], ['got', 'Débloqués'], ['todo', 'À débloquer']];

export function body() {
  const c = stats(), L = level(), s = ST(), name = (s.settings.name || '').trim() || 'Joueur 1';
  const fs = funStats(c), got = badgeCount(), tot = badgeTotal();
  const um = unlockedMap();

  // carte joueur
  const mini = (v, l) => `<div class="pmini"><b>${v}</b><span>${l}</span></div>`;
  const cardMat = L.n >= 33 ? TIERS[5] : L.n >= 20 ? TIERS[4] : L.n >= 11 ? TIERS[2] : L.n >= 5 ? TIERS[1] : TIERS[0];
  const lvBadge = { icon: 'crown' };
  const card = `<section class="pscene" aria-label="Carte joueur">
    <div class="pcard-wrap"><div class="pcard" style="${mat(cardMat.c)}">
      <div class="pc-bg"></div><div class="pc-foil"></div>
      <div class="pc-top"><img src="icons/logo.svg" alt="MPC" width="34" height="34"><span class="pc-tag">Saison 1</span><button class="pc-edit" data-act="profileEdit" aria-label="Modifier mon pseudo">${svg('star')}<span class="pn">${esc(name)}</span></button></div>
      <div class="pc-coin">${coin(lvBadge, { got: Math.min(5, Math.floor(L.n / 7)) }, 118, true).replace('<svg viewBox="0 0 24 24" aria-hidden="true">' + IC.crown + '</svg>', `<b class="cn">${L.n}</b>`).replace('<svg viewBox="0 0 24 24" aria-hidden="true">' + IC.star + '</svg>', `<svg viewBox="0 0 24 24" aria-hidden="true">${IC.star}</svg>`)}</div>
      <div class="pc-id"><div class="pc-name" data-act="profileEdit">${esc(name)}</div><div class="pc-title">${L.title}, niveau ${L.n}</div></div>
      <div class="pc-xp"><div class="track"><i style="--c:var(--signal);width:${Math.round(L.pct * 100)}%"></i></div><div class="row between tiny"><span>${n0(L.xp)} XP</span><span class="muted">encore ${n0(L.left)} XP pour le niveau ${L.n + 1}</span></div></div>
      <div class="pc-stats">${mini(n0(c.nSess), plural(c.nSess, 'séance', 'séances'))}${mini(nf(fs.km, fs.km < 100 ? 1 : 0), 'km à pied')}${mini(nf(c.lost, 1), 'kg perdus')}</div>
      <div class="pc-glare"></div>
    </div></div></section>`;

  // séries
  const streak = `<div class="pstreaks">
    <div class="card pst fire"><span class="pst-ic">${svg('flame')}</span><b class="num">${c.cur}</b><span class="muted tiny">${plural(c.cur, 'jour', 'jours')} d'affilée</span></div>
    <div class="card pst"><span class="pst-ic">${svg('trophy')}</span><b class="num">${c.best}</b><span class="muted tiny">meilleure série</span></div>
    <div class="card pst"><span class="pst-ic">${svg('calendar')}</span><b class="num">${c.perfectWeeks}</b><span class="muted tiny">${plural(c.perfectWeeks, 'semaine parfaite', 'semaines parfaites')}</span></div></div>`;

  // succès
  const filt = ui.filter;
  const items = BADGES.map((b) => ({ b, st: badgeState(b, c) })).filter(({ st }) => (filt === 'got' ? st.got >= 0 : filt === 'todo' ? st.got < b0(st) : true));
  function b0(st) { return st.got >= 0 && st.next === null ? -99 : 1e9; } // « à débloquer » : pas encore au dernier palier
  const grid = items.map(({ b, st }) => {
    const sub = st.got < 0 ? (b.fmt ? `0 / ${b.fmt(b.tiers[0]).replace(/^0+ /, '')}` : 'À débloquer') : st.next ? `${tierLabel(b, st.got)}` : (b.one ? 'Débloqué' : `${tierLabel(b, st.got)}, max`);
    return `<button class="bdg ${st.got < 0 ? 'lk' : ''}" data-act="badge" data-id="${b.id}" aria-label="${esc(b.nom)}">
      <span class="bdg-c">${ringSvg(st.pct)}${coin(b, st)}</span><b>${esc(b.nom)}</b><span class="tiny muted">${esc(sub)}</span></button>`;
  }).join('');
  const succes = `<div class="card psum"><div class="row between"><div><div class="num" style="font-size:30px">${got}<small>/ ${tot} paliers</small></div><div class="tiny muted">${BADGES.filter((b) => badgeState(b, c).got >= 0).length} succès ouverts sur ${BADGES.length}</div></div><span class="pst-ic big">${svg('trophy')}</span></div>
    <div class="track" style="margin-top:12px"><i style="--c:var(--signal);width:${Math.round((got / tot) * 100)}%"></i></div></div>
    <div class="range" role="group" aria-label="Filtrer les succès">${FILTERS.map(([v, l]) => `<button data-act="pfilter" data-v="${v}" aria-pressed="${filt === v}">${l}</button>`).join('')}</div>
    <div class="bgrid">${grid || '<div class="empty" style="grid-column:1/-1">Rien ici pour l\'instant.</div>'}</div>`;

  // records
  const recs = recordList(c).map((r) => `<div class="card rec"><span class="bic">${svg(r.ic)}</span><div class="grow"><div class="tiny muted">${r.t}</div><div class="num rv">${r.v}</div><div class="tiny muted">${esc(r.s || '')}${r.d ? ` · ${r.d}` : ''}</div></div></div>`).join('');

  // chiffres fous
  const hero = fs.list[0];
  const ladder = ROUTES.map(([d, l]) => `<li class="${fs.km >= d ? 'ok' : fs.next && fs.next[0] === d ? 'nx' : ''}"><i></i><span>${l}</span><b>${n0(d)} km</b></li>`).join('');
  const funHero = `<div class="card fun fhero"><div class="tiny muted">Distance parcourue à pied</div><div class="num" style="font-size:52px">${hero.big}<small>${hero.unit.replace('à pied', '')}</small></div>
    <div class="track" style="margin:12px 0 6px"><i style="--c:var(--signal);width:${Math.round(Math.min(1, hero.pct) * 100)}%"></i></div><p class="small muted">${hero.txt} <span class="tiny">(1 pas ≈ 75 cm)</span></p><ul class="ladder">${ladder}</ul></div>`;
  const funGrid = fs.list.slice(1).map((f) => `<div class="card fun"><div class="num fv">${f.big}</div><div class="tiny muted fu">${f.unit}</div><p class="tiny">${f.txt}</p></div>`).join('');

  // XP
  const xp = xpParts(c).map(([l, v]) => `<div class="ing"><span>${l}</span><span class="q"><b style="color:var(--text)">+${n0(v)}</b> XP</span></div>`).join('');

  const nrec = recordList(c).length;
  return `${card}${streak}
  ${acc('succes', 'Succès', `${got}/${tot}`, succes)}
  ${acc('records', 'Records', `${nrec}`, `${podium()}<div class="recgrid">${recs || '<div class="card empty" style="grid-column:1/-1">Tes records apparaîtront dès les premières séances.</div>'}</div>`)}
  ${acc('fous', 'Chiffres fous', `${nf(fs.km, fs.km < 100 ? 1 : 0)} km`, `${funHero}<div class="grid2 fungrid">${funGrid}</div>`)}
  ${acc('xp', "D'où vient l'XP", `${n0(L.xp)} XP`, `<div class="card"><div class="tiny muted" style="margin-bottom:6px">Chaque séance, pas, litre d'eau et kilo perdu te fait monter de niveau.</div>${xp}</div>`)}`;
}

// ---------------------------------------------------------------- fiche d'un succès
export function badgeSheetHtml(id) {
  const b = BY_ID[id]; if (!b) return '';
  const c = stats(), st = badgeState(b, c), um = unlockedMap();
  const shown = st.got >= 0 ? st.got : 0;
  const tiers = b.tiers.map((t, i) => {
    const ok = i <= st.got, m = ok ? tierMat(b, i).c : LOCKED, date = um[`${b.id}:${i}`];
    return `<div class="trow ${ok ? 'ok' : ''}"><span class="mini" style="${mat(m)}"></span><div class="grow"><b>${tierLabel(b, i)}</b><div class="tiny muted">${b.txt(t)}</div></div>${ok ? `<span class="tiny muted">${date ? cap(fdate(date, { day: 'numeric', month: 'short' })) : ''}</span><span class="ck">${svg('check')}</span>` : `<span class="tiny muted">${b.fmt && !b.one ? '' : ''}</span>`}</div>`;
  }).join('');
  const prog = st.next ? `<div class="track" style="margin:12px 0 6px"><i style="--c:var(--signal);width:${Math.round(st.pct * 100)}%"></i></div><p class="small muted">${b.fmt ? `${b.fmt(st.v)} sur ${b.fmt(st.next)}` : `${n0(st.v)} sur ${n0(st.next)}`} pour le prochain palier.</p>` : `<p class="small" style="color:var(--done);margin-top:10px">Palier maximum atteint.</p>`;
  return `<div class="bsheet"><div class="bhero">${coin(b, st.got < 0 ? { got: -1 } : { got: shown }, 128, true)}</div>
    <h3 style="text-align:center;font-size:22px;margin-top:8px">${esc(b.nom)}</h3><p class="muted small" style="text-align:center">${b.cat}${st.got >= 0 ? ` · ${tierLabel(b, st.got)}` : ' · verrouillé'}</p>${prog}
    <div class="tiers">${tiers}</div><button class="btn primary block" style="margin-top:16px" data-act="closeSheet">Fermer</button></div>`;
}
