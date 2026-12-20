import { SESSIONS, JOURS, CARDIO_TYPES, SUPPS } from './data.js';
import * as St from './store.js';
import * as Pf from './profil.js';
import * as Gd from './guide.js';
import { $, $$, esc, n0, nf, num, fdate, cap, mmss, SESS_COL, barbell, weightChart, weekBars, barChart, lineChart, spark, marks, sheet, closeSheet, toast, patch } from './ui.js';

const { today, addDays, wd, kind, day, setDay, save } = St;
const st = () => St.S; // l'état peut être remplacé après une restauration
const ui = { tab: 'today', range: 30, seg: 'poids', exi: 0, lock: '' };
const SESS_SHORT = { push: 'Push', pull: 'Pull', legs: 'Legs', half: 'Half', cardio: 'Cardio' };
const KEYS = ['push', 'pull', 'legs', 'half'];
const checkSvg = '<svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg>';
const buzz = (p = 15) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* pas de vibreur */ } };

const kindColor = (k) => (k.type === 'lift' ? SESS_COL[k.key] : k.type === 'cardio' ? SESS_COL.cardio : 'var(--muted)');
const age = () => { const b = new Date(st().settings.birth), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };
const sessionsOn = (d) => st().sessions.filter((s) => s.date === d);
const sname = (key) => (key === 'cardio' ? 'Cardio fondamental' : SESSIONS[key].nom);
const sdate = (d) => fdate(d, { day: 'numeric', month: 'short' });
const pct = (a, b) => (b ? ((a - b) / b) * 100 : null);
const delta = (v, unit = ' %', d = 0, inv = false) => (v === null || v === undefined ? '' : `<b class="${(v >= 0) !== inv ? 'up' : 'down'}">${v >= 0 ? '+' : '−'}${nf(Math.abs(v), d)}${unit}</b>`);

// =====================================================================
// ACCUEIL : une seule chose à faire, puis le reste de la journée
// =====================================================================
const weighForm = (val, btn = 'Enregistrer') => `<form class="weighst" data-form="weigh"><div class="wrow"><button type="button" class="round" data-act="wstep" data-d="-0.1" aria-label="Moins 0,1 kilo">−</button><label class="wval"><input type="text" inputmode="decimal" autocomplete="off" name="w" value="${nf(val)}" aria-label="Poids en kilos"><span>kg</span></label><button type="button" class="round" data-act="wstep" data-d="0.1" aria-label="Plus 0,1 kilo">+</button></div><button class="btn dark block">${btn}</button></form>`;

function todayCard({ tag, title, sub, body, btn, act, extra = '' }) {
  return `<div class="card today"><div class="row between"><span class="badge dark">${tag}</span></div><h3>${title}</h3><p class="muted small">${sub}</p>${body || ''}${btn ? `<button class="btn dark block" style="margin-top:18px" data-act="${act}" ${extra}>${btn}</button>` : ''}</div>`;
}

function home() {
  const s = st(), d = today(), k = kind(d), dd = day(d), live = s.live;
  const cw = St.currentWeight(), lost = s.settings.startW - cw, nextPlate = 5 * (Math.floor(Math.max(0, lost) / 5) + 1) - Math.max(0, lost);
  const diff = Math.round((new Date(d) - new Date(s.settings.start)) / 864e5), pre = diff < 0;
  const dayTag = pre ? `Départ dans ${-diff} jour${-diff > 1 ? 's' : ''}` : `Jour ${diff + 1}`;
  const waterT = s.settings.water[St.dayType(d)], water = dd.water || 0, steps = dd.steps || 0, stepsT = s.settings.steps;
  const todaySess = sessionsOn(d).filter((x) => (k.type === 'lift' ? x.key === k.key : k.type === 'cardio' ? x.key === 'cardio' : false));
  const sessDone = k.type === 'repos' || todaySess.length > 0;

  let action;
  if (live) action = todayCard({ tag: 'En cours', title: `${SESSIONS[live.key].nom}`, sub: `${live.ex.reduce((n, e) => n + e.sets.filter((t) => t.done).length, 0)} séries validées sur ${live.ex.reduce((n, e) => n + e.sets.length, 0)}`, btn: 'Reprendre la séance', act: 'tab', extra: 'data-tab="train"' });
  else if (St.weighWindow().due) action = todayCard({ tag: 'À faire', title: 'Pèse-toi', sub: 'Pesée de la semaine, une fois le dimanche à 18 h.', body: `<div style="margin-top:14px">${weighForm(cw)}</div>` });
  else if (pre) {
    const nx = nextLift(d);
    action = `<div class="card"><div class="row"><span class="plateicon" style="--c:var(--signal)">${-diff}</span><div class="grow"><h3 style="margin:0">Le cycle démarre ${fdate(s.settings.start, { weekday: 'long', day: 'numeric', month: 'long' })}</h3><p class="muted small">${nx ? `Première séance : ${SESSIONS[nx.key].nom}. ` : ''}Tu peux déjà t'échauffer en notant ton poids de départ.</p></div></div></div>`;
  } else if (!sessDone) {
    if (k.type === 'lift') { const S0 = SESSIONS[k.key]; action = todayCard({ tag: "Aujourd'hui", title: S0.nom, sub: `${S0.cible} · ${S0.ex.length} exercices`, btn: 'Commencer la séance', act: 'startSession', extra: `data-key="${k.key}"` }); }
    else action = todayCard({ tag: "Aujourd'hui", title: 'Cardio fondamental', sub: `45 min à allure facile, ${zone2()}`, btn: 'Noter ma séance', act: 'cardioSheet' });
  } else if (water < waterT) action = todayCard({ tag: 'Ensuite', title: `Encore ${nf(waterT - water, 2)} L d'eau`, sub: `Objectif du jour : ${nf(waterT)} L.`, btn: 'Ajouter 0,5 L', act: 'water', extra: 'data-d="0.5"' });
  else if (steps < stepsT) action = todayCard({ tag: 'Ensuite', title: `Encore ${n0(stepsT - steps)} pas`, sub: `Objectif du jour : ${n0(stepsT)} pas.`, btn: 'Noter mes pas', act: 'focusSteps' });
  else action = `<div class="card"><div class="row">${marks.done}<div class="grow"><h3 style="margin:0">Journée bouclée</h3><p class="muted small">Poids, séance, eau et pas : tout est fait.</p></div></div></div>`;

  const week = St.weekStart(d);
  const strip = [...Array(7)].map((_, i) => {
    const dt = addDays(week, i), kk = kind(dt), done = sessionsOn(dt).length > 0, isT = dt === d;
    const mk = done ? marks.done : isT ? (kk.type === 'repos' ? marks.rest : marks.today) : kk.type === 'repos' ? marks.rest : dt < d ? (dt < s.settings.start ? marks.planned('#3A3A40') : marks.missed) : marks.planned(kindColor(kk));
    const lab = kk.type === 'lift' ? SESS_SHORT[kk.key] : kk.type === 'cardio' ? 'Cardio' : 'Repos';
    return `<div><span class="${isT ? 'today-l' : ''}">${JOURS[i][0]}</span>${mk}<span class="kind">${lab}</span></div>`;
  }).join('');
  const suppsDone = SUPPS.filter((x) => (dd.supp || {})[x.id]).length;
  const track = (v, max) => `<div class="track" style="margin-top:8px"><i style="--c:var(--text);width:${Math.min(100, max ? (v / max) * 100 : 0)}%"></i></div>`;

  return `
  ${mast({ kicker: salut(), left: cdChip(), title: cap(fdate(d, { weekday: 'long' })), sub: `${fdate(d, { month: 'long', year: 'numeric' })} · ${pre ? `J-${-diff}` : `Jour ${diff + 1}`}`, num: fdate(d, { day: 'numeric' }) })}
  ${ticker()}
  ${action}
  <h2>Poids</h2>
  <section class="hero card" aria-label="Poids"><div class="row between"><div class="num big">${nf(cw)}<small>kg</small></div>${dd.w ? '<button class="btn small" data-act="weighSheet">Modifier</button>' : ''}</div>
    ${nextWeigh()}
    ${barbell(lost, Math.ceil((s.settings.startW - s.settings.goalW) / 5))}
    <div class="meta"><span>${lost > 0 ? `−${nf(lost)} kg depuis le départ` : `Départ à ${nf(s.settings.startW)} kg`}</span><span class="${cw > s.settings.midW ? 'next' : 'muted'}">${cw > s.settings.midW ? `Prochain disque dans ${nf(nextPlate)} kg` : 'Zone objectif atteinte'}</span></div></section>
  <h2>Eau et pas</h2>
  <div class="card"><div class="step"><button class="round" data-act="water" data-d="-0.25" aria-label="Retirer 0,25 litre">−</button><div class="v"><div class="num">${nf(water, 2)} <span class="muted" style="font-size:18px">/ ${nf(waterT)} L</span></div>${track(water, waterT)}<div class="tiny muted" style="margin-top:4px">Eau</div></div><button class="round" data-act="water" data-d="0.25" aria-label="Ajouter 0,25 litre">+</button></div>
    <hr class="hr"><label class="stepsrow" for="stepsin"><div class="grow"><div class="num"><input class="stepin" id="stepsin" type="text" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" placeholder="0" data-change="steps" value="${steps ? String(steps) : ''}" aria-label="Nombre de pas"> <span class="muted" style="font-size:18px">/ ${n0(stepsT)}</span></div>${track(steps, stepsT)}<div class="tiny muted" style="margin-top:4px">Pas · touche le nombre pour le saisir</div></div></label></div>
  ${energyCard(d, cw, k, sessDone)}
  <h2>Cette semaine</h2><div class="card"><div class="week">${strip}</div></div>
  <button class="card sesscard" data-act="suppsSheet" style="display:flex"><div class="grow"><h3>Compléments</h3><p class="muted small">${suppsDone} sur ${SUPPS.length} pris aujourd'hui</p></div><span class="btn small">Cocher</span></button>`;
}
function energyCard(d, cw, k, sessDone) {
  const a = St.activityKcal(d), T = St.deficitTarget(), wk = St.weekActivity(d), steps = (st().days[d] && st().days[d].steps) || 0;
  const planned = St.plannedKcal(d);
  const sessSub = a.n ? `${a.n} séance${a.n > 1 ? 's' : ''} faite${a.n > 1 ? 's' : ''}` : k.type === 'repos' ? 'Pas de séance prévue' : `À faire, environ ${n0(planned)} kcal`;
  const ic = { lift: '<path d="M3 9v6M6 6.5v11M18 6.5v11M21 9v6M6 12h12"/>', foot: '<ellipse cx="9" cy="8.5" rx="3" ry="4.6"/><ellipse cx="16" cy="15.5" rx="3" ry="4.6"/>' };
  const row = (i, t, sub, v) => `<div class="brow"><span class="bic"><svg viewBox="0 0 24 24" aria-hidden="true">${ic[i]}</svg></span><div class="grow"><b>${t}</b><div class="tiny muted">${sub}</div></div><b class="bv">${n0(v)} <small>kcal</small></b></div>`;
  const left = Math.max(0, T.perDay - a.total), cover = T.perDay ? Math.min(100, (a.total / T.perDay) * 100) : 0;
  const goal = T.kg <= 0
    ? `<div class="row between"><div><div class="tiny muted">Objectif du programme</div><div class="num" style="font-size:22px">Atteint</div></div><div class="tiny muted" style="text-align:right">${nf(T.goalW)} kg : tu passes en maintien.</div></div>`
    : `<div class="tiny muted">Objectif du programme</div><div class="num goalnum">−${n0(T.perDay)}<small>kcal par jour</small></div><div class="small muted" style="margin-top:6px">soit ${nf(T.rate)} kg perdus par semaine, ${nf(T.goalW)} kg atteints vers le ${fdate(T.goalDate, { day: 'numeric', month: 'long', year: 'numeric' })}</div>
      <div class="track" style="margin-top:12px"><i style="--c:var(--signal);width:${cover}%"></i></div>
      <p class="small muted" style="margin-top:10px">${a.total ? `L'activité couvre ${Math.round(cover)} % de l'objectif du jour : ${left ? `il reste environ <b style="color:var(--text)">${n0(left)} kcal</b> à économiser dans l'assiette.` : "ton activité suffit, rien à économiser dans l'assiette."}` : "Dès que tu bouges, ton activité vient réduire ce qu'il reste à économiser dans l'assiette."}</p>
      ${T.pct > 1 ? `<p class="tiny" style="margin-top:8px;color:var(--amber)">Ce rythme dépasse 1 % du poids par semaine, c'est exigeant. Tu peux baisser le rythme dans Plus, Réglages.</p>` : ''}`;
  return `<h2>Dépense du jour</h2><div class="card burn">
    <div class="num" style="font-size:44px">${n0(a.total)}<small>kcal</small></div><div class="muted small" style="margin:4px 0 14px">brûlées par ton activité aujourd'hui</div>
    ${row('lift', 'Séance', sessSub, a.sess)}${row('foot', 'Pas', `${n0(steps)} pas`, a.steps)}
    <div class="tiny muted" style="margin-top:10px">Cette semaine : ${n0(wk)} kcal d'activité.</div>
    <hr class="hr">${goal}
    <p class="tiny muted" style="margin-top:12px">Estimations moyennes d'après ton poids, la durée des séances et tes pas. 1 kg de graisse correspond à environ ${n0(St.KCAL_KG)} kcal.</p></div>`;
}

function nextLift(from) { for (let i = 0; i < 8; i++) { const dt = addDays(from, i), k = kind(dt); if (k.type === 'lift' && dt >= st().settings.start) return { ...k, date: dt }; } return null; }
function nextWeigh() {
  const w = St.weighWindow();
  return `<div class="nextw${w.due ? ' due' : ''}" id="nw"><i></i><span>${w.due ? 'Pesée de la semaine à faire maintenant' : `Prochaine pesée dans <b>${cdText(w.next - Date.now())}</b>`}</span></div>`;
}
function weighSheet() { sheet(`<h3 style="margin-bottom:14px">Poids du jour</h3>${weighForm(St.currentWeight(), 'Modifier')}`); }

// =====================================================================
// SÉANCE
// =====================================================================
function training() {
  const s = st();
  if (s.live) return liveView();
  const d = today(), k = kind(d);
  const lastOf = (key) => s.sessions.filter((x) => x.key === key).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0];
  const dur = (S0) => Math.round(S0.ex.length * 8 + 5);
  const zl = (key) => { const z = Gd.SESSION_ZONES[key].main; return z.slice(0, 4).map(Gd.zoneName).join(', '); };
  let hero;
  if (k.type === 'lift') {
    const S0 = SESSIONS[k.key], last = lastOf(k.key), done = s.sessions.some((x) => x.date === d && x.key === k.key);
    hero = `<section class="shero" style="--c:${SESS_COL[k.key]}"><div class="shero-in"><div class="shero-t"><span class="tag now">${done ? 'Terminée aujourd\'hui' : 'Séance du jour'}</span><h2>${S0.nom}</h2><p class="muted small">${S0.cible}</p>
      <div class="shero-m"><span><b>${S0.ex.length}</b> exercices</span><span><b>${dur(S0)}</b> min</span>${last ? `<span>dernière fois ${sdate(last.date)}</span>` : ''}</div></div>
      <div class="shero-map">${Gd.bodyMap(Gd.SESSION_ZONES[k.key].main, [])}</div></div>
      <div class="shero-b"><button class="btn primary big" data-act="startSession" data-key="${k.key}">${done ? 'Refaire la séance' : 'Lancer la séance'}</button><button class="btn ghost" data-act="sessPreview" data-key="${k.key}">Exercices</button></div></section>`;
  } else if (k.type === 'cardio') {
    hero = `<section class="shero" style="--c:${SESS_COL.cardio}"><div class="shero-in"><div class="shero-t"><span class="tag now">Séance du jour</span><h2>Cardio fondamental</h2><p class="muted small">Zone 2 : ${zone2()}</p><div class="shero-m"><span>30 à 60 <b>min</b></span><span>allure facile</span></div></div></div><div class="shero-b"><button class="btn primary big" data-act="cardioSheet">Enregistrer mon cardio</button></div></section>`;
  } else {
    const nx = nextLift(d);
    hero = `<section class="shero rest"><div class="shero-in"><div class="shero-t"><span class="tag">Repos</span><h2>Jour de récupération</h2><p class="muted small">${nx ? `Prochaine séance : ${SESSIONS[nx.key].nom}, ${JOURS[SESSIONS[nx.key].jourIdx].toLowerCase()}.` : 'Profite pour te reposer.'} Tu peux quand même lancer une séance ci-dessous.</p></div></div></section>`;
  }
  const card = (key) => {
    const S0 = SESSIONS[key], last = lastOf(key);
    return `<button class="scard" data-act="sessPreview" data-key="${key}" style="--c:${SESS_COL[key]}"><div class="scard-map">${Gd.bodyMap(Gd.SESSION_ZONES[key].main, [], { small: true })}</div><div class="scard-b"><b>${S0.nom}</b><span class="tiny muted">${JOURS[S0.jourIdx]}, ${S0.ex.length} exos, ${dur(S0)} min</span><span class="tiny muted">${zl(key)}</span>${last ? `<span class="tiny" style="color:var(--signal)">dernière fois ${sdate(last.date)}</span>` : ''}</div></button>`;
  };
  const hist = s.sessions.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 6);
  const guide = KEYS.map((key, n) => { const open = ui.lock === key, S0 = SESSIONS[key]; return `<div class="locker${open ? ' open' : ''}" style="--c:${SESS_COL[key]}"><button class="lk-door" data-act="locker" data-key="${key}" aria-expanded="${open}"><span class="lk-num">${n + 1}</span><span class="lk-vents"><i></i><i></i><i></i></span><span class="lk-t"><b>${S0.nom}</b><span class="tiny muted">${S0.ex.length} exercices</span></span><span class="lk-lock"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></span></button><div class="lk-in"><div class="lk-box">${S0.ex.map((e) => `<button class="grow" data-act="guide" data-n="${esc(e.n)}"><span>${esc(e.n)}</span><span class="tiny muted">${esc((Gd.EX[e.n] || {}).tags || '')}</span><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>`).join('')}</div></div></div>`; }).join('');
  return `${mast({ kicker: '4 séances de force, 1 cardio', title: 'Séance' })}
    ${hero}
    <h2>Toutes les séances</h2>
    <div class="sgrid">${KEYS.map(card).join('')}</div>
    <button class="card sesscard" data-act="cardioSheet" style="display:flex"><div class="plateicon" style="--c:${SESS_COL.cardio}">C</div><div class="grow"><h3>Cardio fondamental${k.type === 'cardio' ? ' <span class="tag now">aujourd\'hui</span>' : ''}</h3><p class="muted small">${JOURS[s.settings.cardioDay]} · zone 2, ${zone2()}</p></div></button>
    <h2>Guide des exercices</h2><p class="muted small" style="margin:-4px 0 10px">Ouvre un casier pour voir ses exercices.</p><div class="lockers">${guide}</div>
    <h2>Dernières séances</h2><div class="card">${hist.length ? hist.map(histRow).join('') : '<p class="empty small">Tes séances terminées apparaîtront ici.</p>'}</div>
    <div class="card flat small muted"><b style="color:var(--text)">Repos entre les séries :</b> entre 1 min 30 et 3 min selon l'exercice. <b style="color:var(--text)">RIR :</b> nombre de répétitions que tu gardes en réserve à la fin de la série. Filme ta 2ᵉ série de chaque exercice.</div>`;
}
const zone2 = () => { const m = 220 - age(); return `environ ${Math.round(m * 0.6)} à ${Math.round(m * 0.7)} bpm`; };
const histRow = (x) => `<button class="hist" data-act="sessSheet" data-id="${x.id}"><div><b>${sname(x.key)}</b><div class="muted small">${cap(fdate(x.date, { weekday: 'short', day: 'numeric', month: 'short' }))}</div></div><div class="small muted" style="text-align:right">${x.key === 'cardio' ? `${esc(x.type)}, ${x.min} min` : `${n0(x.vol)} kg · ${x.dur} min`}</div></button>`;

function startSession(key) {
  const s = st(), sess = SESSIONS[key];
  s.live = {
    key, start: Date.now(),
    ex: sess.ex.map((e) => {
      const prev = St.lastSets(e.n, key), sug = St.suggest(e, key);
      const sets = e.reps.map((r, i) => {
        const p = prev ? (prev[i] || prev[prev.length - 1]) : null;
        return { kg: sug ? String(sug.kg) : p ? String(p.kg) : '', reps: p ? String(sug && sug.kind === 'up' ? St.repRange(r)[0] : p.reps) : '', done: false };
      });
      return { n: e.n, epaule: !!e.epaule, note: e.note || '', reps: e.reps, rir: e.rir, prev, sug, sets };
    }),
  };
  ui.exi = 0; save(); wake(true); ui.tab = 'train'; render(); window.scrollTo(0, 0);
}
function liveView() {
  const L = st().live, S0 = SESSIONS[L.key], rest = st().settings.rest;
  const total = L.ex.reduce((n, e) => n + e.sets.length, 0), done = L.ex.reduce((n, e) => n + e.sets.filter((t) => t.done).length, 0);
  if (ui.exi >= L.ex.length || ui.exi < 0) ui.exi = 0;
  const i = ui.exi, e = L.ex[i], exDone = (x) => x.sets.every((t) => t.done), allDone = exDone(e), last = i === L.ex.length - 1;
  const nav = `<div class="exnav" role="tablist" aria-label="Exercices">${L.ex.map((x, j) => `<button role="tab" aria-selected="${j === i}" class="${exDone(x) ? 'ok' : ''}" data-act="exgo" data-i="${j}" aria-label="${esc(x.n)}">${exDone(x) ? '<svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg>' : j + 1}</button>`).join('')}</div>`;
  const G = Gd.EX[e.n];
  const setRow = (t, j) => `<div class="set big ${t.done ? 'done' : ''}"><span class="n">${j + 1}</span>
    <div class="stp"><button data-act="sstep" data-i="${i}" data-j="${j}" data-k="kg" data-d="-2.5" aria-label="Moins 2,5 kilos">−</button><label><input type="text" inputmode="decimal" autocomplete="off" data-set="${i}.${j}.kg" value="${esc(t.kg)}" placeholder="kg" aria-label="Charge série ${j + 1}, en kilos"><small>kg</small></label><button data-act="sstep" data-i="${i}" data-j="${j}" data-k="kg" data-d="2.5" aria-label="Plus 2,5 kilos">+</button></div>
    <div class="stp"><button data-act="sstep" data-i="${i}" data-j="${j}" data-k="reps" data-d="-1" aria-label="Moins une répétition">−</button><label><input type="text" inputmode="numeric" autocomplete="off" data-set="${i}.${j}.reps" value="${esc(t.reps)}" placeholder="${e.reps[j]}" aria-label="Répétitions série ${j + 1}"><small>reps</small></label><button data-act="sstep" data-i="${i}" data-j="${j}" data-k="reps" data-d="1" aria-label="Plus une répétition">+</button></div>
    <button class="ok" data-act="setDone" data-i="${i}" data-j="${j}" aria-pressed="${t.done}" aria-label="Valider la série ${j + 1}"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg></button></div>`;
  return `${mast({ kicker: `<span id="elapsed">${mmss(Math.floor((Date.now() - L.start) / 1000))}</span> · ${done} / ${total} séries`, title: S0.nom, right: '<button class="btn small ghost danger" data-act="cancelSession">Abandonner</button>' })}
  <div class="track" style="margin:-6px 0 12px"><i style="--c:var(--signal);width:${total ? (done / total) * 100 : 0}%"></i></div>
  ${nav}
  <section class="focus${allDone ? ' alldone' : ''}">
    <div class="focus-fig">${G ? Gd.figure(e.n) : ''}<button class="focus-guide" data-act="guide" data-n="${esc(e.n)}">Comment faire ?</button></div>
    <div class="focus-h"><span class="tiny muted">Exercice ${i + 1} sur ${L.ex.length}</span><h3>${esc(e.n)}${e.epaule ? '<span class="tag epaule">épaule</span>' : ''}</h3>${G ? `<div class="chips">${G.main.map((z) => `<span class="chip on">${Gd.zoneName(z)}</span>`).join('')}${G.sec.map((z) => `<span class="chip">${Gd.zoneName(z)}</span>`).join('')}</div>` : ''}${e.note ? `<div class="tiny muted" style="margin-top:6px">${esc(e.note)}</div>` : ''}</div>
    ${i === 0 && !L.ex.some((x) => x.sets.some((t) => t.done)) ? `<div class="warm"><b>Échauffement :</b> monte à 25 %, 50 % puis 75 % de ta charge avant les séries de travail.</div>` : ''}
    ${e.epaule ? '<div class="warm sh"><b>Épaule droite :</b> charges progressives, arrête dès que tu sens de l\'instabilité.</div>' : ''}
    ${e.sug ? `<div class="sug ${e.sug.kind}">${e.sug.kind === 'up' ? '↑' : e.sug.kind === 'down' ? '↓' : '='} ${esc(e.sug.text)}</div>` : ''}
    <div class="sets">${e.sets.map(setRow).join('')}</div>
    <div class="setinfo">RIR visé : ${e.rir.slice(0, e.sets.length).join(' / ')}${e.prev ? ` · dernière fois : ${e.prev.filter((t) => t.done).map((t) => `${nf(+t.kg)}×${t.reps}`).join(', ')}` : ''}</div>
    ${allDone ? '<div class="exok"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg>Exercice terminé</div>' : ''}
  </section>
  <div class="range" role="group" aria-label="Temps de repos">${[90, 120, 180].map((v) => `<button data-act="restSet" data-v="${v}" aria-pressed="${rest === v}">Repos ${mmss(v)}</button>`).join('')}</div>
  <div class="fnav">${i > 0 ? `<button class="btn ghost" data-act="exgo" data-i="${i - 1}">Précédent</button>` : '<span></span>'}${last ? `<button class="btn primary${done === total ? ' pulse' : ''}" data-act="finishSession">Terminer la séance</button>` : `<button class="btn primary${allDone ? ' pulse' : ''}" data-act="exgo" data-i="${i + 1}">Exercice suivant</button>`}</div>`;
}
function sessPreview(key) {
  const S0 = SESSIONS[key];
  sheet(`<h3 style="font-size:22px">${S0.nom}</h3><p class="muted small" style="margin:4px 0 10px">${S0.cible}</p><div class="gd-map">${Gd.bodyMap(Gd.SESSION_ZONES[key].main, [])}</div>
    <div class="plist">${S0.ex.map((e, i) => `<button class="grow" data-act="guide" data-n="${esc(e.n)}"><b class="pn">${i + 1}</b><span>${esc(e.n)}<span class="tiny muted" style="display:block">${e.reps.length} séries · ${esc(e.reps[0])} reps</span></span><svg viewBox="0 0 24 24"><path d="m9 6 6 6-6 6"/></svg></button>`).join('')}</div>
    <button class="btn primary block" style="margin-top:14px" data-act="startSession" data-key="${key}">Lancer la séance</button>`);
}
// petites étincelles autour d'un élément, au moment d'une victoire
function burst(el, n = 12) {
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = el.getBoundingClientRect(), box = document.createElement('div'); box.className = 'burst';
  box.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px`;
  for (let i = 0; i < n; i++) { const p = document.createElement('i'), a = (i / n) * 6.283 + Math.random() * .4, d = 34 + Math.random() * 44; p.style.cssText = `--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;--h:${Math.round(Math.random() * 60 + 10)}`; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 900);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti';
  for (let i = 0; i < 46; i++) { const p = document.createElement('i'); p.style.cssText = `left:${Math.random() * 100}%;--h:${Math.round(Math.random() * 360)};--dl:${(Math.random() * .5).toFixed(2)}s;--dr:${(1.6 + Math.random() * 1.2).toFixed(2)}s;--rx:${Math.round(Math.random() * 540 - 270)}deg`; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 3400);
}
function finishSession() {
  const s = st(), L = s.live;
  const ex = L.ex.map((e) => ({ n: e.n, sets: e.sets.filter((t) => t.done).map((t) => ({ kg: num(t.kg) || 0, reps: Math.round(num(t.reps) || 0), done: true })) })).filter((e) => e.sets.length);
  if (!ex.length) { toast('Valide au moins une série avec le bouton coche avant de terminer.'); return; }
  const id = Date.now(), vol = St.volume(ex), dur = Math.max(1, Math.round((id - L.start) / 60000));
  const prev = s.sessions.filter((x) => x.key === L.key).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0];
  s.sessions.push({ id, date: today(), key: L.key, vol, dur, ex });
  const prs = St.prEvents().filter((x) => x.id === id), nsets = ex.reduce((n, e) => n + e.sets.length, 0);
  s.live = null; save(); stopRest(); wake(false); buzz([40, 60, 40]); render(); window.scrollTo(0, 0);
  const dv = prev && prev.vol ? Math.round(pct(vol, prev.vol)) : null;
  confetti();
  sheet(`<h3 style="font-size:22px">${SESSIONS[L.key].nom} terminé</h3>
    <div class="grid2" style="margin:16px 0"><div class="card" style="margin:0"><div class="num" style="font-size:26px">${n0(vol)}</div><div class="muted small">kg de volume</div></div><div class="card" style="margin:0"><div class="num" style="font-size:26px">${dur}</div><div class="muted small">minutes, ${nsets} séries</div></div></div>
    ${dv !== null ? `<p class="${dv >= 0 ? 'up' : 'down'}"><b>${dv >= 0 ? '+' : ''}${dv} %</b> de volume par rapport à ta dernière séance ${SESSIONS[L.key].nom}.</p>` : '<p class="muted small">C\'est ta première séance de ce type : elle sert de référence.</p>'}
    ${prs.length ? `<h3 style="margin:16px 0 6px;font-size:15px">Nouveaux records</h3>${prs.map((p) => `<div class="ing" style="border-top:0"><span>${esc(p.n)}</span><span class="q"><b style="color:var(--text)">${nf(p.kg)} kg × ${p.reps}</b> ${delta(p.gain, ' %', 1)}</span></div>`).join('')}` : ''}
    <button class="btn primary block" style="margin-top:18px" data-act="closeSheet">Fermer</button>`);
}
function cardioSheet() {
  const d = today();
  sheet(`<h3 style="font-size:22px">Cardio fondamental</h3><p class="muted small" style="margin:6px 0 14px">Allure facile, en zone 2 : ${zone2()} (estimation d'après ton âge). Si tu ne peux plus parler, ralentis.</p>
    <div class="stack"><label class="field"><span>Activité</span><select id="ct">${CARDIO_TYPES.map((c) => `<option>${c}</option>`).join('')}</select></label>
    <div class="grid2"><label class="field"><span>Durée en minutes</span><input type="number" inputmode="numeric" id="cm" value="45" min="1"></label><label class="field"><span>FC moyenne (facultatif)</span><input type="number" inputmode="numeric" id="ch" placeholder="bpm"></label></div></div>
    <button class="btn primary block" style="margin-top:16px" id="cok">Enregistrer</button>`, (root) => {
    $('#cok', root).onclick = () => {
      const min = Math.round(num($('#cm', root).value) || 0); if (!min) return;
      st().sessions.push({ id: Date.now(), date: d, key: 'cardio', type: $('#ct', root).value, min, hr: num($('#ch', root).value) || null, vol: 0, dur: min });
      save(); closeSheet(); render();
    };
  });
}
function sessSheet(id) {
  const x = st().sessions.find((q) => q.id === id); if (!x) return;
  const prs = St.prEvents().filter((p) => p.id === id).map((p) => p.n);
  const body = x.key === 'cardio'
    ? `<div class="grid2" style="margin:14px 0"><div class="card" style="margin:0"><div class="num" style="font-size:24px">${x.min}</div><div class="muted small">minutes, ${esc(x.type)}</div></div><div class="card" style="margin:0"><div class="num" style="font-size:24px">${x.hr || '–'}</div><div class="muted small">FC moyenne</div></div></div>`
    : `<div class="grid2" style="margin:14px 0"><div class="card" style="margin:0"><div class="num" style="font-size:24px">${n0(x.vol)}</div><div class="muted small">kg de volume</div></div><div class="card" style="margin:0"><div class="num" style="font-size:24px">${x.dur}</div><div class="muted small">minutes</div></div></div>
      ${(x.ex || []).map((e) => `<div class="ing"><span>${esc(e.n)}${prs.includes(e.n) ? ' <span class="tag now">record</span>' : ''}</span><span class="q">${e.sets.map((t) => `${nf(t.kg)}×${t.reps}`).join(', ')}</span></div>`).join('')}`;
  sheet(`<h3 style="font-size:20px">${sname(x.key)}</h3><p class="muted small" style="margin-top:4px">${cap(fdate(x.date))}</p>${body}
    <div class="grid2" style="margin-top:16px"><button class="btn danger" data-act="delSession" data-id="${id}">Supprimer</button><button class="btn primary" data-act="closeSheet">Fermer</button></div>`);
}

// ---------- minuteur de repos ----------
let rest = { t: 0, iv: null };
function startRest(sec) {
  stopRest(); rest.t = Date.now() + sec * 1000;
  const bar = $('#timer'); bar.classList.add('on'); bar.classList.remove('end');
  const tick = () => {
    const left = Math.ceil((rest.t - Date.now()) / 1000);
    $('#timer .num').textContent = mmss(left);
    if (left <= 0) { clearInterval(rest.iv); bar.classList.add('end'); $('#timer .num').textContent = 'Go'; beep(); buzz([250, 120, 250]); setTimeout(stopRest, 5000); }
  };
  rest.iv = setInterval(tick, 250); tick();
}
function stopRest() { clearInterval(rest.iv); const b = $('#timer'); if (b) b.classList.remove('on', 'end'); }
function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.setValueAtTime(.2, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .5); o.start(); o.stop(a.currentTime + .5); } catch { /* son indisponible */ } }

// ---------- écran allumé pendant la séance ----------
let wl = null;
async function wake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); }
    else if (!on && wl) { await wl.release(); wl = null; }
  } catch { /* non pris en charge */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && st().live) wake(true); });

// =====================================================================
// SUIVI : poids, force, cardio
// =====================================================================
function progress() {
  const seg = `<div class="seg" role="group" aria-label="Rubrique">${[['poids', 'Poids'], ['force', 'Force'], ['cardio', 'Cardio']].map(([v, l]) => `<button data-act="seg" data-v="${v}" aria-pressed="${ui.seg === v}">${l}</button>`).join('')}</div>`;
  const body = { poids: weightTab, force: forceTab, cardio: cardioTab }[ui.seg]();
  return `${mast({ kicker: { poids: 'Perte de poids', force: 'Performances', cardio: 'Cardio fondamental' }[ui.seg], title: 'Suivi' })}${seg}${body}`;
}

function weightTab() {
  const s = st(), all = St.weights(), avgAll = St.trend(all), dd = day(today());
  const from = ui.range ? addDays(today(), -ui.range) : '0000-00-00';
  const raw = all.filter((p) => p.d >= from), avg = avgAll.filter((p) => p.d >= from);
  const cw = St.currentWeight(), lost = s.settings.startW - cw;
  const last7 = avgAll.length ? avgAll[avgAll.length - 1].w : cw;
  const prevAvg = avgAll.filter((p) => p.d <= addDays(today(), -7)).pop();
  const wk = prevAvg ? last7 - prevAvg.w : null;
  const pr = St.projection();
  let proj = null, projCard;
  if (pr && pr.slope < -0.005) {
    const target = pr.mid || pr.goal, days = target ? Math.min(100, Math.round((new Date(target) - new Date(pr.last.d)) / 864e5) + 7) : 28;
    proj = { d1: addDays(pr.last.d, days), w1: pr.at(days) };
    projCard = `<div class="card"><h3>Projection</h3><p class="muted small" style="margin-bottom:12px">Au rythme actuel de <b style="color:var(--text)">−${nf(Math.abs(pr.perWeek), 2)} kg par semaine</b> (4 dernières semaines).</p>
      <div class="ing" style="border-top:0"><span>${s.settings.midW} kg</span><span class="q"><b style="color:var(--text)">${pr.mid ? cap(fdate(pr.mid, { day: 'numeric', month: 'long', year: 'numeric' })) : 'déjà atteint'}</b></span></div>
      <div class="ing"><span>${s.settings.goalW} kg</span><span class="q"><b style="color:var(--text)">${pr.goal ? cap(fdate(pr.goal, { day: 'numeric', month: 'long', year: 'numeric' })) : '–'}</b></span></div></div>`;
  } else projCard = `<div class="card"><h3>Projection</h3><p class="muted small">${pr ? 'Ton poids ne baisse pas pour l\'instant : la projection reviendra quand la tendance repartira.' : 'Il faut au moins trois pesées hebdomadaires (trois dimanches) pour estimer à quelle date tu atteindras tes objectifs.'}</p></div>`;
  const recent = all.slice(-7).reverse();
  const ww = St.weighWindow();
  return `<div class="card"><h3>Pesée de la semaine</h3>${ww.due || dd.w ? weighForm(cw, dd.w ? 'Modifier' : 'Enregistrer') : `<p class="muted small">Une pesée par semaine, le dimanche à 18 h. Dernier poids : ${nf(cw)} kg.</p>${nextWeigh()}`}</div>
  <div class="grid2"><div class="card"><div class="num" style="font-size:28px">${lost > 0 ? '−' : ''}${nf(Math.abs(lost))}</div><div class="muted small">kg depuis le départ</div></div>
  <div class="card"><div class="num ${wk === null ? '' : wk <= 0 ? 'up' : 'down'}" style="font-size:28px">${wk === null ? '–' : (wk > 0 ? '+' : wk < 0 ? '−' : '') + nf(Math.abs(wk))}</div><div class="muted small">kg sur 7 jours (moyenne)</div></div></div>
  ${projCard}
  <div class="card"><div class="range" role="group" aria-label="Période">${[[30, '30 jours'], [90, '90 jours'], [0, 'Tout']].map(([v, l]) => `<button data-act="range" data-v="${v}" aria-pressed="${ui.range === v}">${l}</button>`).join('')}</div>
  ${weightChart(raw, avg, s.settings.goalW, s.settings.midW, proj)}<p class="tiny muted" style="margin-top:6px">Ligne épaisse : moyenne sur 7 jours. Pointillés orange : projection. Zone verte : objectif ${s.settings.goalW} à ${s.settings.midW} kg.</p></div>
  ${recent.length ? `<h2>Dernières pesées</h2><div class="card">${recent.map((p, i) => { const q = recent[i + 1]; return `<div class="ing" style="border-top:${i ? '1px solid var(--line)' : '0'}"><span>${cap(fdate(p.d, { weekday: 'short', day: 'numeric', month: 'short' }))}</span><span class="q"><b style="color:var(--text)">${nf(p.w)} kg</b> ${q ? delta(p.w - q.w, '', 1, true) : ''}</span></div>`; }).join('')}</div>` : ''}`;
}

function weekStats() {
  const s = st();
  return St.weeklyLoad(8).map((w, i, a) => ({ lifts: Math.min(4, w.lifts), cardio: Math.min(1, w.cardio), now: w.now, plan: w.now || w.b >= s.settings.start, label: fdate(w.a, { day: 'numeric', month: 'numeric' }) }));
}

function forceTab() {
  const s = st(), lifts = St.liftSessions(), wl8 = St.weeklyLoad(8), cur = wl8[7], prv = wl8[6];
  if (!lifts.length) return `<div class="card"><p class="empty small">Tes performances apparaîtront ici dès ta première séance de force : volume, charges estimées, records et progression par exercice.</p></div><h2>Régularité</h2><div class="card">${weekBars(weekStats())}</div>`;
  const exs = St.allExercises().map((n) => ({ n, h: St.exHistory(n) })).filter((x) => x.h.length);
  const gains = exs.filter((x) => x.h.length > 1).map((x) => pct(x.h[x.h.length - 1].e1rm, x.h[0].e1rm));
  const avgGain = gains.length ? gains.reduce((a, b) => a + b, 0) / gains.length : null;
  const dv = prv.vol ? pct(cur.vol, prv.vol) : null;
  const prs = St.prEvents().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 6);
  const perSess = KEYS.map((key) => {
    const l = lifts.filter((x) => x.key === key); if (!l.length) return `<div class="hist" style="cursor:default"><div><b>${SESSIONS[key].nom}</b><div class="muted small">Pas encore faite</div></div></div>`;
    const v = l.map((x) => x.vol), lastV = v[v.length - 1], d = v.length > 1 ? pct(lastV, v[v.length - 2]) : null;
    return `<div class="hist" style="cursor:default"><div><b>${SESSIONS[key].nom}</b><div class="muted small">${l.length} séance${l.length > 1 ? 's' : ''} · ${n0(lastV)} kg ${delta(d)}</div></div>${spark(v.slice(-8))}</div>`;
  }).join('');
  return `<div class="grid2">
    <div class="card"><div class="num" style="font-size:28px">${lifts.length}</div><div class="muted small">séances de force</div></div>
    <div class="card"><div class="num" style="font-size:28px">${n0(cur.vol)}<small>kg</small></div><div class="muted small">volume cette semaine ${delta(dv)}</div></div>
    <div class="card"><div class="num" style="font-size:28px">${cur.sets}</div><div class="muted small">séries cette semaine</div></div>
    <div class="card"><div class="num ${avgGain === null ? '' : avgGain >= 0 ? 'up' : 'down'}" style="font-size:28px">${avgGain === null ? '–' : (avgGain >= 0 ? '+' : '−') + nf(Math.abs(avgGain)) + ' %'}</div><div class="muted small">de force estimée en moyenne</div></div></div>
  <h2>Régularité</h2><div class="card">${weekBars(weekStats())}<div class="legend"><span><i style="--c:var(--strength)"></i>Force faite</span><span><i style="--c:var(--run)"></i>Cardio fait</span><span><i style="--c:#4A4A51"></i>Prévu</span></div></div>
  <h2>Volume par semaine</h2><div class="card">${barChart(wl8.map((w) => ({ v: w.vol, now: w.now, label: fdate(w.a, { day: 'numeric', month: 'numeric' }) })), { fmt: (v) => (v >= 1000 ? nf(v / 1000, 1) + 't' : n0(v)) })}<p class="tiny muted" style="margin-top:6px">Poids total soulevé (charge × répétitions). Orange : semaine en cours.</p></div>
  <h2>Par séance</h2><div class="card">${perSess}</div>
  <h2>Exercices</h2><div class="card"><p class="tiny muted" style="margin-bottom:6px">Charge estimée à 1 répétition (formule d'Epley). Touche un exercice pour le détail.</p>${exs.map((x) => {
    const l = x.h[x.h.length - 1], d = x.h.length > 1 ? pct(l.e1rm, x.h[0].e1rm) : null, isPR = x.h.length > 1 && l.e1rm >= Math.max(...x.h.map((q) => q.e1rm));
    return `<button class="hist exrow" data-act="exSheet" data-n="${esc(x.n)}"><div class="grow"><b>${esc(x.n)}${isPR ? ' <span class="tag now">record</span>' : ''}</b><div class="muted small">${nf(l.best.kg)} kg × ${l.best.reps} · ≈ ${nf(l.e1rm, 0)} kg ${delta(d)}</div></div>${spark(x.h.map((q) => q.e1rm).slice(-10))}</button>`;
  }).join('')}</div>
  ${prs.length ? `<h2>Derniers records</h2><div class="card">${prs.map((p, i) => `<div class="ing" style="border-top:${i ? '1px solid var(--line)' : '0'}"><span>${esc(p.n)}<div class="tiny muted">${sdate(p.date)}</div></span><span class="q"><b style="color:var(--text)">${nf(p.kg)} kg × ${p.reps}</b> ${delta(p.gain, ' %', 1)}</span></div>`).join('')}</div>` : ''}
  <h2>Historique</h2><div class="card">${s.sessions.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 12).map(histRow).join('')}</div>`;
}

function cardioTab() {
  const s = st(), cs = s.sessions.filter((x) => x.key === 'cardio').sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const wl8 = St.weeklyLoad(8), cur = wl8[7], tot = cs.reduce((n, x) => n + x.min, 0), hrs = cs.filter((x) => x.hr);
  if (!cs.length) return `<div class="card"><p class="empty small">Note ta première séance de cardio (zone 2, ${zone2()}) pour suivre ton temps par semaine.</p><button class="btn primary block" data-act="cardioSheet">Noter une séance</button></div>`;
  return `<div class="grid2">
    <div class="card"><div class="num" style="font-size:28px">${cur.min}<small>min</small></div><div class="muted small">cette semaine</div></div>
    <div class="card"><div class="num" style="font-size:28px">${cs.length}</div><div class="muted small">séances au total</div></div>
    <div class="card"><div class="num" style="font-size:28px">${Math.round(tot / cs.length)}<small>min</small></div><div class="muted small">durée moyenne</div></div>
    <div class="card"><div class="num" style="font-size:28px">${hrs.length ? Math.round(hrs.reduce((n, x) => n + x.hr, 0) / hrs.length) : '–'}<small>bpm</small></div><div class="muted small">FC moyenne</div></div></div>
  <h2>Minutes par semaine</h2><div class="card">${barChart(wl8.map((w) => ({ v: w.min, now: w.now, label: fdate(w.a, { day: 'numeric', month: 'numeric' }) })), { color: 'var(--run)' })}</div>
  <h2>Historique</h2><div class="card">${cs.slice(0, 12).map(histRow).join('')}</div>`;
}

function exSheet(name) {
  const h = St.exHistory(name); if (!h.length) return;
  const l = h[h.length - 1], first = h[0], key = KEYS.find((k) => SESSIONS[k].ex.some((e) => e.n === name)), def = key && SESSIONS[key].ex.find((e) => e.n === name);
  const sug = def ? St.suggest(def, key) : null, best = h.reduce((m, x) => (x.e1rm > m.e1rm ? x : m), h[0]);
  sheet(`<h3 style="font-size:19px">${esc(name)}</h3>
    <div class="grid2" style="margin:14px 0"><div class="card" style="margin:0"><div class="num" style="font-size:24px">${nf(best.e1rm, 0)}<small>kg</small></div><div class="muted small">record estimé à 1 rép.</div></div><div class="card" style="margin:0"><div class="num" style="font-size:24px">${h.length > 1 ? (l.e1rm >= first.e1rm ? '+' : '−') + nf(Math.abs(pct(l.e1rm, first.e1rm))) + ' %' : '–'}</div><div class="muted small">depuis la 1ʳᵉ séance</div></div></div>
    ${h.length > 1 ? `<div class="card" style="margin:0 0 12px">${lineChart(h.map((x) => ({ x: sdate(x.date), y: Math.round(x.e1rm * 10) / 10 })))}</div>` : ''}
    ${sug ? `<div class="sug ${sug.kind}" style="margin-bottom:10px">${sug.kind === 'up' ? '↑' : sug.kind === 'down' ? '↓' : '='} ${esc(sug.text)}</div>` : ''}
    ${h.slice().reverse().map((x) => `<div class="ing"><span>${sdate(x.date)}</span><span class="q">${x.sets.map((t) => `${nf(t.kg)}×${t.reps}`).join(', ')}</span></div>`).join('')}
    <button class="btn primary block" style="margin-top:16px" data-act="closeSheet">Fermer</button>`);
}

// =====================================================================
// PLUS : compléments, réglages, sauvegarde
// =====================================================================
function more() {
  const s = st();
  const f = (k, v, l) => `<label class="field"><span>${l}</span><input type="text" inputmode="decimal" autocomplete="off" name="${k}" value="${v}"></label>`;
  return `${mast({ kicker: 'Compléments, réglages, sauvegarde', title: 'Plus' })}
  <h2 style="margin-top:8px">Compléments</h2><div class="card">${SUPPS.map((x) => `<div class="ing"><span><b>${x.nom}</b> <span class="muted">${x.marque}</span><div class="tiny muted">${x.quand}</div></span><span class="q">${x.dose}</span></div>`).join('')}</div>
  <h2>Réglages</h2>
  <form class="card" data-form="settings"><div class="grid2">
    ${f('startW', s.settings.startW, 'Poids de départ (kg)')}${f('goalW', s.settings.goalW, 'Objectif final (kg)')}${f('midW', s.settings.midW, 'Objectif intermédiaire (kg)')}
    <label class="field"><span>Début du cycle</span><input type="date" name="start" value="${s.settings.start}"></label>
    ${f('steps', s.settings.steps, 'Pas par jour')}${f('wt', s.settings.water.train, 'Eau jour d\'entraînement (L)')}${f('wr', s.settings.water.rest, 'Eau jour de repos (L)')}
    ${f('wl', nf(s.settings.weeklyLoss || 0.8), 'Perte visée par semaine (kg)')}
    <label class="field"><span>Pseudo du profil</span><input type="text" name="name" data-live="name" maxlength="16" value="${esc(s.settings.name || '')}" placeholder="Joueur 1" autocomplete="off"></label>
    <label class="field"><span>Heure d'entraînement</span><input type="time" name="trainTime" value="${s.settings.trainTime || '18:00'}"></label>
    <label class="field"><span>Jour du cardio</span><select name="cardioDay">${[2, 5, 6].map((i) => `<option value="${i}" ${s.settings.cardioDay === i ? 'selected' : ''}>${JOURS[i]}</option>`).join('')}</select></label></div>
    <button class="btn primary block" style="margin-top:16px">Enregistrer les réglages</button></form>
  <h2>Sauvegarde</h2>
  <div class="card"><div class="row between"><span class="sync ${St.sync.etat}" id="syncbadge"><i></i>${syncLabel()}</span><button class="btn small" data-act="pushNow">Sauvegarder</button></div>
    <p class="muted small" style="margin:12px 0 8px">Ta clé de sauvegarde identifie tes données. Garde-la pour retrouver ton suivi sur un autre téléphone.</p>
    <code class="key" id="key">${St.cle()}</code>
    <div class="grid2" style="margin-top:10px"><button class="btn small" data-act="copyKey">Copier la clé</button><button class="btn small" data-act="restoreSheet">Restaurer avec une clé</button>
    <button class="btn small" data-act="exportJson">Exporter un fichier</button><label class="btn small">Importer un fichier<input type="file" accept="application/json" hidden data-change="import"></label></div></div>
  <button class="btn block ghost danger" data-act="reset">Effacer toutes les données de ce téléphone</button>`;
}
const syncLabel = () => ({ inactif: 'Pas encore sauvegardé', attente: 'Modifications en attente', envoi: 'Envoi en cours', ok: `Sauvegardé à ${new Date(St.sync.quand).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`, erreur: 'Échec de la sauvegarde, nouvel essai à la prochaine modification' }[St.sync.etat]);
St.onSync(() => { const b = $('#syncbadge'); if (b) { b.className = `sync ${St.sync.etat}`; b.innerHTML = `<i></i>${syncLabel()}`; } });


// Prochain entraînement (force ou cardio, pas encore fait) et compte à rebours jusqu'à l'heure habituelle.
function nextTraining() {
  const s = st(), d0 = today(), [hh, mm] = (s.settings.trainTime || '18:00').split(':').map(Number);
  for (let i = 0; i < 9; i++) {
    const dt = addDays(d0, i);
    if (dt < s.settings.start) continue;
    const k = kind(dt);
    if (k.type === 'repos') continue;
    if (sessionsOn(dt).some((x) => (k.type === 'lift' ? x.key === k.key : x.key === 'cardio'))) continue;
    const [y, m, dd] = dt.split('-').map(Number);
    return { dt, at: new Date(y, m - 1, dd, hh || 0, mm || 0), nom: k.type === 'lift' ? SESSIONS[k.key].nom : 'Cardio' };
  }
  return null;
}
function cdText(ms) {
  const t = Math.max(0, Math.floor(ms / 1000)), j = Math.floor(t / 86400), h = Math.floor((t % 86400) / 3600), m = Math.floor((t % 3600) / 60), sec = t % 60, p = (n) => String(n).padStart(2, '0');
  return j ? `${j} j ${p(h)} h` : h ? `${h} h ${p(m)}` : `${p(m)}:${p(sec)}`;
}
function countdown() {
  if (st().live) return { nom: SESSIONS[st().live.key].nom, txt: 'En cours', go: true };
  const n = nextTraining();
  if (!n) return null;
  const ms = n.at - Date.now();
  return ms <= 0 ? { nom: n.nom, txt: "À toi de jouer", go: true } : { nom: n.nom, txt: cdText(ms), go: false };
}
const cdChip = () => { const c = countdown(); return c ? `<div class="cd${c.go ? ' go' : ''}" id="cd" aria-live="off"><span class="cd-n">${c.nom}</span><b class="cd-t">${c.txt}</b></div>` : ''; };
const tickNw = () => { const e = $('#nw'); if (e) e.outerHTML = nextWeigh(); };
const tickCd = () => { tickNw(); const e = $('#cd'); if (!e) return; const c = countdown(); if (!c) return; e.className = `cd${c.go ? ' go' : ''}`; e.innerHTML = `<span class="cd-n">${c.nom}</span><b class="cd-t">${c.txt}</b>`; };
const ticker = () => {
  const item = '<span class="tk">MY PERSONAL COACH</span><i class="tk-sep"></i>';
  const half = item.repeat(3);
  return `<div class="ticker" aria-hidden="true" data-keep><div class="ticker-track" style="animation-delay:-${((Date.now() / 1000) % 60).toFixed(2)}s"><div>${half}</div><div>${half}</div></div></div>`;
};

// En-tête commun : logo, titre, repère de contexte, et un grand chiffre pour l'accueil.
const salut = () => { const h = new Date().getHours(); return h < 5 ? 'Encore debout' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir'; };
const mast = ({ kicker, title, sub = '', right = '', left = '', num = '' }) => `<header class="mast${num ? ' big' : ''}">
  <div class="mast-bar"><div class="mast-l"><img class="mark" src="icons/logo.svg" alt="MPC" width="36" height="36">${left}</div>${right}</div>
  <div class="mast-main"><div class="mast-t"><div class="kick"><i></i>${kicker}</div><h1>${title}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${num ? `<div class="mast-num" aria-hidden="true">${num}</div>` : ''}</div>
</header>`;

// =====================================================================
// RENDU et ACTIONS
// =====================================================================
function profil() {
  const L = Pf.level();
  Pf.markSeen();
  return `${mast({ kicker: `Niveau ${L.n}`, title: 'Profil', sub: `${esc(st().settings.name || 'Joueur 1')}, ${L.title.toLowerCase()}` })}${Pf.body()}`;
}
const VIEWS = { today: home, train: training, progress, more, profil };
export function render() {
  const v = $('#view'), y = window.scrollY, k = ui.tab + (ui.tab === 'progress' ? ui.seg : '') + (ui.tab === 'train' && st().live ? `.${ui.exi}` : '');
  if (k !== render.k) { render.k = k; v.innerHTML = VIEWS[ui.tab](); v.classList.remove('enter'); void v.offsetWidth; v.classList.add('enter'); }
  else patch(v, VIEWS[ui.tab]());
  $$('.tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === ui.tab ? 'page' : 'false'));
  window.scrollTo(0, y);
  newBadges();
}
let nbBusy = false;
function newBadges() {
  if (nbBusy) return; nbBusy = true;
  try {
    const f = Pf.checkAchievements();
    if (f.length) {
      const top = f[f.length - 1];
      toast(`<b>Succès débloqué</b><div class="small">${esc(top.b.nom)}, ${Pf.tierLabel(top.b, top.i)}${f.length > 1 ? ` et ${f.length - 1} autre${f.length > 2 ? 's' : ''}` : ''}</div>`, [{ label: 'Voir', primary: true, run: () => { ui.tab = 'profil'; render(); window.scrollTo(0, 0); } }], 5000);
    }
  } catch (e) { console.error(e); } finally { nbBusy = false; }
}
setInterval(() => { tickCd(); const e = $('#elapsed'); if (e && st().live) e.textContent = mmss(Math.floor((Date.now() - st().live.start) / 1000)); }, 1000);

// Inclinaison 3D : la carte suit le doigt, la médaille se fait tourner à la main.
function tilt(coin) {
  if (!coin) return;
  const box = coin.parentElement; let x0 = null, r0 = 0;
  box.style.touchAction = 'none';
  box.addEventListener('pointerdown', (e) => { x0 = e.clientX; r0 = parseFloat(coin.style.getPropertyValue('--ry')) || 0; coin.classList.add('drag'); box.setPointerCapture(e.pointerId); });
  box.addEventListener('pointermove', (e) => { if (x0 !== null) coin.style.setProperty('--ry', `${r0 + (e.clientX - x0) * 1.2}deg`); });
  const end = () => { x0 = null; };
  box.addEventListener('pointerup', end); box.addEventListener('pointercancel', end);
}
function cardTilt(e) {
  const w = e.target.closest && e.target.closest('.pcard-wrap'); if (!w) return;
  const c = w.firstElementChild, b = w.getBoundingClientRect();
  const px = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)), py = Math.max(0, Math.min(1, (e.clientY - b.top) / b.height));
  c.style.setProperty('--ry', `${(px - .5) * 30}deg`); c.style.setProperty('--rx', `${(.5 - py) * 24}deg`);
  c.style.setProperty('--mx', `${px * 100}%`); c.style.setProperty('--my', `${py * 100}%`);
  w.classList.add('live');
}
// Gyroscope : la carte s'incline avec le téléphone et le reflet suit l'inclinaison.
let gyro = { on: false, rx: 0, ry: 0, base: null };
function onGyro(e) {
  if (e.gamma == null || e.beta == null || ui.tab !== 'profil') return;
  const c = $('.pcard'), w = $('.pcard-wrap'); if (!c || (w && w.classList.contains('live'))) return;
  if (!gyro.on) { gyro.on = true; document.body.classList.add('gyro'); }
  if (gyro.base === null) gyro.base = Math.max(20, Math.min(70, e.beta));
  const clamp = (v, m) => Math.max(-m, Math.min(m, v));
  const ty = clamp(e.gamma, 35) / 35, tx = clamp(e.beta - gyro.base, 35) / 35;
  gyro.ry += (ty * 24 - gyro.ry) * .25; gyro.rx += (-tx * 20 - gyro.rx) * .25;
  const px = .5 + gyro.ry / 60, py = .5 - gyro.rx / 50, shine = Math.min(1, Math.hypot(gyro.rx / 20, gyro.ry / 24));
  c.style.setProperty('--ry', `${gyro.ry.toFixed(1)}deg`); c.style.setProperty('--rx', `${gyro.rx.toFixed(1)}deg`);
  c.style.setProperty('--mx', `${(px * 100).toFixed(0)}%`); c.style.setProperty('--my', `${(py * 100).toFixed(0)}%`); c.style.setProperty('--shine', shine.toFixed(2));
}
async function enableGyro(quiet) {
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r !== 'granted') { if (!quiet) toast('Accès au gyroscope refusé. Autorise-le dans les réglages de Safari pour ce site.'); return; }
    }
    window.removeEventListener('deviceorientation', onGyro); window.addEventListener('deviceorientation', onGyro);
    localStorage.setItem('mpc.gyro', '1');
  } catch { if (!quiet) toast('Le gyroscope n\'est pas disponible sur cet appareil.'); }
}
function cardRest(e) { const w = e.target.closest && e.target.closest('.pcard-wrap'); if (!w) return; const c = w.firstElementChild; ['--rx', '--ry', '--mx', '--my'].forEach((k) => c.style.removeProperty(k)); w.classList.remove('live'); }

const A = {
  tab: (el) => { ui.tab = el.dataset.tab; render(); window.scrollTo(0, 0); },
  seg: (el) => { ui.seg = el.dataset.v; render(); },
  closeSheet: () => closeSheet(),
  locker: (el) => { ui.lock = ui.lock === el.dataset.key ? '' : el.dataset.key; render(); },
  gyro: () => enableGyro(),
  guide: (el) => { const n = el.dataset.n, r = St.records().find((x) => x.n === n); sheet(Gd.guideHtml(n, r ? `${nf(r.e1rm, 0)} kg (${nf(r.kg)} kg × ${r.reps})` : '')); },
  figpause: () => { const f = $('#gfig'); if (f) { if (f.animationsPaused()) f.unpauseAnimations(); else f.pauseAnimations(); } },
  sessPreview: (el) => sessPreview(el.dataset.key),
  exgo: (el) => { ui.exi = +el.dataset.i; render(); window.scrollTo(0, 0); },
  sstep: (el) => {
    const t = st().live.ex[+el.dataset.i].sets[+el.dataset.j], k = el.dataset.k, v = Math.max(0, Math.round(((num(t[k]) || 0) + +el.dataset.d) * 100) / 100);
    t[k] = String(v); const inp = $(`[data-set="${el.dataset.i}.${el.dataset.j}.${k}"]`); if (inp) inp.value = nf(v, 2); save(); buzz(8);
  },
  pacc: (el) => { Pf.ui.open[el.dataset.id] = !Pf.ui.open[el.dataset.id]; render(); },
  badge: (el) => sheet(Pf.badgeSheetHtml(el.dataset.id), (r) => tilt($('.coin3', r), 14)),
  pfilter: (el) => { Pf.ui.filter = el.dataset.v; render(); },
  profileEdit: () => sheet(`<h3 style="font-size:20px;margin-bottom:10px">Ton pseudo</h3><form data-form="name"><label class="field"><span>Pseudo affiché sur ta carte</span><input type="text" name="name" data-live="name" maxlength="16" value="${esc(st().settings.name || '')}" placeholder="Joueur 1" autocomplete="off"></label><button class="btn primary block" style="margin-top:14px">Enregistrer</button></form>`),
  water: (el) => { const d = today(); setDay(d, { water: Math.max(0, Math.round(((day(d).water || 0) + +el.dataset.d) * 100) / 100) }); buzz(10); render(); },
  steps: (el) => { const d = today(); setDay(d, { steps: Math.max(0, (day(d).steps || 0) + +el.dataset.d) }); buzz(10); render(); },
  focusSteps: () => { const i = $('#stepsin'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); i.select(); } },
  wstep: (el) => { const inp = el.closest('form').elements.w, v = (num(inp.value) ?? St.currentWeight()) + +el.dataset.d; inp.value = nf(Math.round(v * 10) / 10); buzz(8); },
  weighSheet,
  startSession: (el) => startSession(el.dataset.key),
  cardioSheet: () => cardioSheet(),
  sessSheet: (el) => sessSheet(+el.dataset.id),
  exSheet: (el) => exSheet(el.dataset.n),
  delSession: (el) => { if (confirm('Supprimer cette séance de ton historique ?')) { const s = st(); s.sessions = s.sessions.filter((x) => x.id !== +el.dataset.id); save(); closeSheet(); render(); } },
  suppsSheet: () => suppsSheet(),
  restSet: (el) => { st().settings.rest = +el.dataset.v; save(); render(); },
  setDone: (el) => {
    const t = st().live.ex[+el.dataset.i].sets[+el.dataset.j];
    if (!t.done && !(num(t.reps) > 0)) { toast('Entre le nombre de répétitions, puis valide la série.'); return; }
    t.done = !t.done; save(); render();
    if (t.done) {
      buzz(18); startRest(st().settings.rest);
      const b = $(`.ok[data-i="${el.dataset.i}"][data-j="${el.dataset.j}"]`); if (b) burst(b);
      if (st().live.ex[+el.dataset.i].sets.every((x) => x.done)) { buzz([30, 50, 30, 50, 60]); const f = $('.focus'); if (f) burst($('.exok') || f, 22); }
    } else stopRest();
  },
  finishSession, cancelSession: () => { if (confirm('Abandonner cette séance ? Les séries saisies seront perdues.')) { st().live = null; save(); stopRest(); wake(false); render(); } },
  range: (el) => { ui.range = +el.dataset.v; render(); },
  pushNow: async () => { await St.push(); toast(St.sync.etat === 'ok' ? 'Sauvegarde envoyée.' : 'La sauvegarde a échoué. Vérifie ta connexion.'); },
  copyKey: async () => { try { await navigator.clipboard.writeText(St.cle()); toast('Clé copiée.'); } catch { toast('Copie impossible : sélectionne la clé à la main.'); } },
  restoreSheet: () => sheet(`<h3>Restaurer avec une clé</h3><p class="muted small" style="margin:6px 0 14px">Colle la clé de l'autre téléphone. Les données de celui-ci seront remplacées.</p><input type="text" id="rk" placeholder="64 caractères" autocomplete="off" autocapitalize="off"><button class="btn primary block" style="margin-top:14px" id="rok">Restaurer</button>`, (r) => {
    $('#rok', r).onclick = async () => {
      const k = $('#rk', r).value.trim().toLowerCase(); if (!/^[0-9a-f]{64}$/.test(k)) { toast('Clé invalide : 64 caractères, chiffres et lettres a à f.'); return; }
      try { const x = await St.fetchRemote(k); if (!x) { toast('Aucune sauvegarde pour cette clé.'); return; } St.setCle(k); St.replaceState(x.data); closeSheet(); render(); toast('Données restaurées.'); } catch { toast('Connexion impossible. Réessaie avec du réseau.'); }
    };
  }),
  exportJson: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(st(), null, 1)], { type: 'application/json' })); a.download = `mpc-${today()}.json`; a.click(); },
  reset: () => { if (confirm('Effacer toutes les données de ce téléphone ? Une nouvelle clé de sauvegarde sera créée. Copie ta clé actuelle avant si tu veux pouvoir retrouver ta sauvegarde en ligne.')) { St.wipe(); location.reload(); } },
};
function suppsSheet() {
  const d = today(), dd = day(d).supp || {};
  sheet(`<h3 style="font-size:20px;margin-bottom:8px">Compléments du jour</h3>${SUPPS.map((x) => `<div class="ing" style="align-items:center;border-top:1px solid var(--line)"><span><b>${x.nom}</b> · ${x.dose}<div class="tiny muted">${x.quand}</div></span><button class="check" data-sp="${x.id}" aria-pressed="${!!dd[x.id]}" aria-label="${x.nom} pris">${checkSvg}</button></div>`).join('')}<button class="btn primary block" style="margin-top:16px" data-act="closeSheet">Terminé</button>`, (root) => {
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-sp]'); if (!b) return; const m = { ...(day(d).supp || {}) }; m[b.dataset.sp] = !m[b.dataset.sp]; setDay(d, { supp: m }); b.setAttribute('aria-pressed', !!m[b.dataset.sp]); buzz(8); });
  });
}

const FORMS = {
  name: (f) => { st().settings.name = f.name.value.trim().slice(0, 16); save(); closeSheet(); render(); },
  weigh: (f) => { const w = num(f.w.value); if (!w || w < 30 || w > 400) { toast('Entre un poids en kilos, par exemple 153,6.'); return; } setDay(today(), { w }); closeSheet(); render(); buzz(20); toast(`Poids enregistré : ${nf(w)} kg.`); },
  settings: (f) => {
    const g = (n) => num(f[n].value);
    const se = st().settings;
    Object.assign(se, { startW: g('startW') ?? se.startW, goalW: g('goalW') ?? se.goalW, midW: g('midW') ?? se.midW, steps: g('steps') ?? se.steps, start: f.start.value || se.start, cardioDay: +f.cardioDay.value, trainTime: f.trainTime.value || '18:00', name: (f.name.value || '').trim().slice(0, 16), weeklyLoss: Math.min(2, Math.max(0.1, g('wl') ?? se.weeklyLoss)), water: { train: g('wt') ?? se.water.train, rest: g('wr') ?? se.water.rest } });
    save(); render(); toast('Réglages enregistrés.');
  },
};
const CHANGE = {
  steps: (el) => { setDay(today(), { steps: Math.max(0, Math.round(num(el.value) || 0)) }); render(); },
  import: async (el) => { const f = el.files[0]; if (!f) return; try { const j = JSON.parse(await f.text()); if (j.v !== 1) throw 0; if (!confirm('Remplacer les données de ce téléphone par ce fichier ?')) return; St.replaceState(j); save(); render(); toast('Fichier importé.'); } catch { toast('Ce fichier n\'est pas une sauvegarde MPC.'); } },
};

export function init() {
  // iPhone : l'autorisation du capteur doit venir d'un geste, on la demande au premier toucher.
  if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
    const ask = () => { document.removeEventListener('pointerup', ask); if (!gyro.on) enableGyro(true); };
    document.addEventListener('pointerup', ask);
  }
  if (typeof DeviceOrientationEvent !== 'undefined' && (typeof DeviceOrientationEvent.requestPermission !== 'function' || localStorage.getItem('mpc.gyro'))) window.addEventListener('deviceorientation', onGyro);
  document.addEventListener('pointermove', cardTilt); document.addEventListener('pointerdown', cardTilt);
  document.addEventListener('pointerup', cardRest); document.addEventListener('pointerout', (e) => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('.pcard-wrap')) cardRest(e); });
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (el && A[el.dataset.act]) { e.preventDefault(); A[el.dataset.act](el); } });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el); });
  document.addEventListener('input', (e) => {
    if (e.target.dataset.live === 'name') { st().settings.name = e.target.value.trim().slice(0, 16); save(); const n = $('.pc-name'); if (n) n.textContent = st().settings.name || 'Joueur 1'; const pn = $('.pc-edit .pn'); if (pn) pn.textContent = st().settings.name || 'Joueur 1'; return; }
    const m = /^(\d+)\.(\d+)\.(kg|reps)$/.exec(e.target.dataset.set || ''); if (!m || !st().live) return;
    st().live.ex[+m[1]].sets[+m[2]][m[3]] = e.target.value; save();
  });
  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); FORMS[f.dataset.form](f.elements); } });
  $('#timer').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 'skip') stopRest(); else startRest(Math.max(5, Math.ceil((rest.t - Date.now()) / 1000) + 15)); });
  document.addEventListener('sheetclose', render);
  if (st().live) { ui.tab = 'train'; wake(true); }
  render();
  St.checkRemote().then((r) => {
    if (r.statut === 'restaure') { render(); toast('Ta sauvegarde en ligne a été restaurée.'); }
    else if (r.statut === 'plus-recent') toast('Une sauvegarde plus récente existe, faite depuis un autre appareil.', [{ label: 'Restaurer', primary: true, run: () => { St.replaceState(r.data); render(); } }], 0);
  });
}
