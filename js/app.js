import { FOODS, FOOD_BY_NAME, FOOD_TYPES, MEALS, SESSIONS, JOURS, CARDIO_TYPES, SUPPS, MESURES, CHECKIN_Q } from './data.js';
import * as St from './store.js';
import { $, $$, esc, n0, n1, nf, num, fdate, cap, mmss, COL, SESS_COL, icon, barbell, ring, mbar, weightChart, sheet, closeSheet, toast } from './ui.js';

const { today, addDays, wd, kind, nutType, day, setDay, save } = St;
const st = () => St.S; // l'état peut être remplacé après une restauration
const ui = { tab: 'today', range: 30, mealsDate: null };
const SESS_SHORT = { push: 'Push', pull: 'Pull', legs: 'Legs', half: 'Half', cardio: 'Cardio' };
const checkSvg = '<svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg>';

const kindLabel = (k) => (k.type === 'lift' ? SESSIONS[k.key].nom : k.type === 'cardio' ? 'Cardio fondamental' : 'Repos');
const kindColor = (k) => (k.type === 'lift' ? SESS_COL[k.key] : k.type === 'cardio' ? SESS_COL.cardio : 'var(--muted)');
const age = () => { const b = new Date(st().settings.birth), n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n < new Date(n.getFullYear(), b.getMonth(), b.getDate())) a--; return a; };
const sessionsOn = (d) => st().sessions.filter((s) => s.date === d);
const fmtQty = (name, q) => {
  const f = FOOD_BY_NAME[name];
  if (f && f.unit === 'u') return `${nf(q, 2)} pièce${q > 1 ? 's' : ''}`;
  return `${n0(q * 100)} g`;
};

// =====================================================================
// ACCUEIL
// =====================================================================
function home() {
  const s = st(), d = today(), k = kind(d), type = nutType(d), tg = s.settings.targets[type], c = St.consumed(d), dd = day(d);
  const cw = St.currentWeight(), lost = s.settings.startW - cw, nextPlate = 5 * (Math.floor(Math.max(0, lost) / 5) + 1) - Math.max(0, lost);
  const diff = Math.round((new Date(d) - new Date(s.settings.start)) / 864e5);
  const dayTag = diff < 0 ? `Départ dans ${-diff} jour${-diff > 1 ? 's' : ''}` : `Jour ${diff + 1}`;
  const restKcal = tg.kcal - c.k;
  const waterT = s.settings.water[type], water = dd.water || 0;
  const todaySess = sessionsOn(d).filter((x) => (k.type === 'lift' ? x.key === k.key : k.type === 'cardio' ? x.key === 'cardio' : false));

  let sessCard;
  if (k.type === 'lift') {
    const S0 = SESSIONS[k.key];
    sessCard = todaySess.length
      ? `<div class="card"><div class="row"><div class="plateicon" style="--c:${kindColor(k)}">${checkSvg.replace('<svg', '<svg width="26" height="26" fill="none" stroke="#15171A" stroke-width="3"')}</div><div class="grow"><h3>${S0.nom} terminé</h3><p class="muted small">Volume ${n0(todaySess[0].vol)} kg · ${todaySess[0].dur} min</p></div></div></div>`
      : `<button class="card sesscard" data-act="startSession" data-key="${k.key}" style="display:flex"><div class="plateicon" style="--c:${kindColor(k)}">${SESS_SHORT[k.key][0]}</div><div class="grow"><h3>${S0.nom}</h3><p class="muted small">${S0.cible} · ${S0.ex.length} exercices</p></div><span class="btn primary small">Commencer</span></button>`;
  } else if (k.type === 'cardio') {
    sessCard = todaySess.length
      ? `<div class="card"><h3>Cardio fait</h3><p class="muted small">${todaySess[0].type}, ${todaySess[0].min} min</p></div>`
      : `<button class="card sesscard" data-act="cardioSheet" style="display:flex"><div class="plateicon" style="--c:${SESS_COL.cardio}">C</div><div class="grow"><h3>Cardio fondamental</h3><p class="muted small">45 min en zone 2, tu dois pouvoir parler</p></div><span class="btn primary small">Noter</span></button>`;
  } else {
    sessCard = `<div class="card"><h3>Jour de repos</h3><p class="muted small">Tes objectifs : ${n0(s.settings.steps)} pas et ${nf(waterT)} L d'eau.</p></div>`;
  }

  const week = St.weekStart(d);
  const strip = [...Array(7)].map((_, i) => {
    const dt = addDays(week, i), kk = kind(dt), done = sessionsOn(dt).length > 0;
    const lab = kk.type === 'lift' ? SESS_SHORT[kk.key] : kk.type === 'cardio' ? 'Cardio' : 'Repos';
    return `<div class="${dt === d ? 'today' : ''}">${JOURS[i].slice(0, 3)}<span class="p ${kk.type === 'repos' ? 'rest' : ''} ${done ? 'done' : ''}" ${kk.type !== 'repos' ? `style="background:${kindColor(kk)}"` : ''}>${kk.type === 'repos' ? '–' : lab}</span></div>`;
  }).join('');

  const suppsDone = SUPPS.filter((x) => (dd.supp || {})[x.id]).length;
  const checkinCard = wd(d) === 6 && !s.checkins[d]
    ? `<button class="card sesscard" data-act="goCheckin" style="display:flex"><div class="grow"><h3>Check-in du dimanche</h3><p class="muted small">Fais le bilan de ta semaine.</p></div><span class="btn primary small">Ouvrir</span></button>` : '';

  return `
  <div class="top"><div><div class="date">${cap(fdate(d))}</div><h1>Aujourd'hui</h1></div><span class="badge"><i class="dot" style="--c:${kindColor(k)}"></i>${dayTag}</span></div>
  <section class="hero" aria-label="Poids">
    <div class="num big">${nf(cw)}<small>kg</small></div>
    ${barbell(lost)}
    <div class="meta"><span>${lost > 0 ? `−${nf(lost)} kg depuis le départ` : `Départ à ${nf(s.settings.startW)} kg`}</span><span class="muted">${cw > s.settings.midW ? `Prochain disque dans ${nf(nextPlate)} kg` : 'Zone objectif atteinte'}</span></div>
    <form class="weigh" data-form="weigh"><input type="text" inputmode="decimal" autocomplete="off" step="0.1" min="30" max="400" name="w" placeholder="${dd.w ? 'Poids du jour : ' + nf(dd.w) : 'Poids du matin, en kg'}" aria-label="Poids du matin en kilos"><button class="btn primary">${dd.w ? 'Modifier' : 'Enregistrer'}</button></form>
  </section>
  <h2>Séance</h2>${sessCard}
  <h2>Nutrition</h2>
  <div class="card"><div class="row">
    ${ring(c.k, tg.kcal, restKcal < 0 ? 'var(--red)' : 'var(--text)', `<span class="num">${n0(Math.abs(restKcal))}</span><span class="tiny muted">${restKcal < 0 ? 'kcal en trop' : 'kcal restantes'}</span>`)}
    <div class="grow">${mbar('Protéines', c.p, tg.p, COL.P)}${mbar('Glucides', c.c, tg.c, COL.C)}${mbar('Lipides', c.l, tg.l, COL.L)}</div></div>
    <button class="btn block ghost" style="margin-top:14px" data-act="tab" data-tab="meals">Voir les repas du jour</button></div>
  <div class="card"><div class="step"><button class="round" data-act="water" data-d="-0.25" aria-label="Retirer 0,25 litre">−</button><div class="v"><div class="num">${nf(water, 2)} <span class="muted" style="font-size:20px">/ ${nf(waterT)} L</span></div><div class="track" style="margin-top:8px"><i style="--c:${COL.W};width:${Math.min(100, (water / waterT) * 100)}%"></i></div><div class="tiny muted" style="margin-top:4px">Eau</div></div><button class="round" data-act="water" data-d="0.25" aria-label="Ajouter 0,25 litre">+</button></div>
    <hr class="hr"><label class="row between"><span>Pas du jour<span class="tiny muted"> · objectif ${n0(s.settings.steps)}</span></span><input type="number" inputmode="numeric" min="0" data-change="steps" value="${dd.steps ?? ''}" placeholder="0" style="width:110px;text-align:right" aria-label="Nombre de pas"></label>
    <div class="track" style="margin-top:8px"><i style="--c:${COL.S};width:${Math.min(100, ((dd.steps || 0) / s.settings.steps) * 100)}%"></i></div></div>
  ${checkinCard}
  <button class="card sesscard" data-act="suppsSheet" style="display:flex"><div class="grow"><h3>Compléments</h3><p class="muted small">${suppsDone} sur ${SUPPS.length} pris aujourd'hui</p></div><span class="btn small">Cocher</span></button>
  <h2>Cette semaine</h2><div class="card"><div class="week">${strip}</div></div>`;
}

// =====================================================================
// REPAS
// =====================================================================
function meals() {
  const s = st(), d = today(), type = nutType(d), tg = s.settings.targets[type], c = St.consumed(d), dd = day(d);
  const cards = MEALS.map((m) => {
    const t = St.mealTotals(m, type), done = !!(dd.meals || {})[m.id];
    return `<article class="card meal ${done ? 'done' : ''}">
      <header><button class="check" data-act="toggleMeal" data-id="${m.id}" aria-pressed="${done}" aria-label="Repas mangé : ${m.nom}">${checkSvg}</button>
      <div class="grow"><h3>${m.nom}</h3><div class="mini"><b>${n0(t.k)} kcal</b><span style="--c:${COL.P}" title="Protéines">P ${n0(t.p)}</span><span style="--c:${COL.C}" title="Glucides">G ${n0(t.c)}</span><span style="--c:${COL.L}" title="Lipides">L ${n0(t.l)}</span></div></div><span class="tiny muted">${m.heure}</span></header>
      ${m[type].map(([n, q, o]) => `<div class="ing ${o === 'libre' ? 'free' : ''}"><span>${esc(n)}</span><span class="q">${o === 'libre' ? (q ? n0(q * 100) + ' g, libre' : 'à volonté') : fmtQty(n, q)}</span></div>`).join('')}
    </article>`;
  }).join('');
  const extras = (dd.extras || []).map((e, i) => `<div class="ing"><span>${esc(e.name)} <span class="muted">· ${esc(e.label)}</span></span><span class="q">${n0(e.k)} kcal <button class="btn small ghost" style="min-height:30px;padding:0 9px;margin-left:6px" data-act="delExtra" data-i="${i}" aria-label="Supprimer ${esc(e.name)}">✕</button></span></div>`).join('');
  return `
  <div class="top"><div><div class="date">${cap(fdate(d))}</div><h1>Repas</h1></div></div>
  <div class="seg" role="group" aria-label="Type de journée"><button aria-pressed="${type === 'train'}" data-act="override" data-v="train">Jour d'entraînement</button><button aria-pressed="${type === 'rest'}" data-act="override" data-v="rest">Jour de repos</button></div>
  <div class="card"><div class="row between"><div><span class="num" style="font-size:44px">${n0(c.k)}</span><span class="muted"> / ${n0(tg.kcal)} kcal</span></div></div>
    ${mbar('Protéines', c.p, tg.p, COL.P)}${mbar('Glucides', c.c, tg.c, COL.C)}${mbar('Lipides', c.l, tg.l, COL.L)}</div>
  ${cards}
  <div class="card"><h3>Ajouts hors plan</h3>${extras || '<p class="muted small">Un écart, un aliment en plus : ajoute-le pour garder tes totaux justes.</p>'}<button class="btn block" style="margin-top:12px" data-act="foodSheet">Ajouter un aliment</button></div>
  <button class="btn block ghost" data-act="groceries">Liste de courses de la semaine</button>`;
}

function foodSheet() {
  const types = Object.entries(FOOD_TYPES);
  sheet(`<h3 style="margin-bottom:12px">Ajouter un aliment</h3>
    <input type="text" id="fq" placeholder="Rechercher : poulet, riz, banane…" aria-label="Rechercher un aliment" autocomplete="off">
    <div class="range" style="margin:10px 0 4px;flex-wrap:wrap"><button aria-pressed="true" data-t="">Tous</button>${types.map(([k, v]) => `<button aria-pressed="false" data-t="${k}">${v}</button>`).join('')}</div>
    <div class="list" id="fl"></div>`, (root) => {
    let t = '';
    const list = $('#fl', root), q = $('#fq', root);
    const draw = () => {
      const w = q.value.trim().toLowerCase();
      const r = FOODS.filter((f) => (!t || f.t === t) && (!w || f.name.toLowerCase().includes(w))).slice(0, 40);
      list.innerHTML = r.map((f) => `<button class="item" data-n="${esc(f.name)}"><span>${esc(f.name)}</span><span class="muted small">${n0(f.k)} kcal / ${f.unit === 'u' ? 'pièce' : '100 g'}</span></button>`).join('') || '<p class="empty small">Aucun aliment trouvé.</p>';
    };
    q.addEventListener('input', draw);
    root.addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]'); if (b) { t = b.dataset.t; $$('[data-t]', root).forEach((x) => x.setAttribute('aria-pressed', x === b)); draw(); return; }
      const it = e.target.closest('.item'); if (it) qtySheet(it.dataset.n);
    });
    draw();
  });
}
function qtySheet(name) {
  const f = FOOD_BY_NAME[name], piece = f.unit === 'u';
  sheet(`<h3>${esc(name)}</h3><p class="muted small" style="margin:6px 0 14px">${n0(f.k)} kcal, ${nf(f.p)} g de protéines, ${nf(f.c)} g de glucides, ${nf(f.l)} g de lipides ${piece ? 'par pièce' : 'pour 100 g'}.</p>
    <label class="field"><span>${piece ? 'Nombre de pièces' : 'Quantité en grammes'}</span><input type="text" inputmode="decimal" autocomplete="off" id="qq" value="${piece ? 1 : 100}" min="0" step="${piece ? 0.5 : 5}"></label>
    <button class="btn primary block" style="margin-top:14px" id="qok">Ajouter à aujourd'hui</button>`, (root) => {
    $('#qok', root).onclick = () => {
      const v = num($('#qq', root).value); if (!v || v <= 0) return;
      const q = piece ? v : v / 100, m = St.macros(name, q), d = today();
      setDay(d, { extras: [...(day(d).extras || []), { name, label: piece ? `${nf(v)} pièce${v > 1 ? 's' : ''}` : `${n0(v)} g`, ...m }] });
      closeSheet(); render();
    };
  });
}
function groceries() {
  const agg = {};
  const kinds = [...Array(7)].map((_, i) => (St.kind(addDays(St.weekStart(today()), i)).type === 'lift' ? 'train' : 'rest'));
  kinds.forEach((t) => MEALS.forEach((m) => m[t].forEach(([n, q, o]) => { if (o === 'libre' && !q) return; agg[n] = (agg[n] || 0) + q; })));
  const by = {};
  Object.entries(agg).forEach(([n, q]) => { const f = FOOD_BY_NAME[n]; const t = f ? f.t : 'F'; (by[t] = by[t] || []).push([n, q]); });
  const html = Object.entries(FOOD_TYPES).filter(([k]) => by[k]).map(([k, label]) => `<h3 style="margin:16px 0 4px;font-size:20px">${label}</h3>${by[k].sort().map(([n, q]) => `<div class="ing"><span>${esc(n)}</span><span class="q">${FOOD_BY_NAME[n].unit === 'u' ? nf(Math.ceil(q), 0) + ' pièces' : n0(Math.ceil((q * 100) / 10) * 10) + ' g'}</span></div>`).join('')}`).join('');
  sheet(`<h3 style="font-size:28px">Courses de la semaine</h3><p class="muted small" style="margin-top:6px">Quantités brutes pour 7 jours selon tes jours d'entraînement et de repos. Les légumes à volonté ne sont pas comptés.</p>${html}<button class="btn block" style="margin-top:16px" data-act="closeSheet">Fermer</button>`);
}

// =====================================================================
// SÉANCE
// =====================================================================
function training() {
  const s = st();
  if (s.live) return liveView();
  const d = today(), k = kind(d);
  const keys = ['push', 'pull', 'legs', 'half'];
  const card = (key) => {
    const S0 = SESSIONS[key], last = s.sessions.filter((x) => x.key === key).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0];
    return `<button class="card sesscard" data-act="startSession" data-key="${key}" style="display:flex"><div class="plateicon" style="--c:${SESS_COL[key]}">${S0.nom[0]}</div><div class="grow"><h3>${S0.nom}${k.key === key ? ' <span class="tag">aujourd\'hui</span>' : ''}</h3><p class="muted small">${JOURS[S0.jourIdx]} · ${S0.ex.length} exercices${last ? ` · dernière fois ${fdate(last.date, { day: 'numeric', month: 'short' })}` : ''}</p></div></button>`;
  };
  const hist = s.sessions.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 6);
  return `<div class="top"><div><div class="date">4 séances de force, 1 cardio</div><h1>Séance</h1></div></div>
    ${keys.map(card).join('')}
    <button class="card sesscard" data-act="cardioSheet" style="display:flex"><div class="plateicon" style="--c:${SESS_COL.cardio}">C</div><div class="grow"><h3>Cardio fondamental${k.type === 'cardio' ? ' <span class="tag">aujourd\'hui</span>' : ''}</h3><p class="muted small">${JOURS[s.settings.cardioDay]} · zone 2, ${zone2()}</p></div></button>
    <h2>Dernières séances</h2><div class="card">${hist.length ? hist.map(histRow).join('') : '<p class="empty small">Tes séances terminées apparaîtront ici.</p>'}</div>
    <div class="card flat small muted"><b style="color:var(--text)">Repos entre les séries :</b> entre 1 min 30 et 3 min selon l'exercice. <b style="color:var(--text)">RIR :</b> nombre de répétitions que tu gardes en réserve à la fin de la série. Filme ta 2ᵉ série de chaque exercice.</div>`;
}
const zone2 = () => { const m = 220 - age(); return `environ ${Math.round(m * 0.6)} à ${Math.round(m * 0.7)} bpm`; };
const histRow = (x) => `<div class="hist"><div><b>${x.key === 'cardio' ? 'Cardio fondamental' : SESSIONS[x.key].nom}</b><div class="muted small">${cap(fdate(x.date, { weekday: 'short', day: 'numeric', month: 'short' }))}</div></div><div class="small muted" style="text-align:right">${x.key === 'cardio' ? `${x.type}, ${x.min} min` : `${n0(x.vol)} kg · ${x.dur} min`}</div></div>`;

function startSession(key) {
  const sess = SESSIONS[key];
  const s = st();
  s.live = {
    key, start: Date.now(),
    ex: sess.ex.map((e) => {
      const prev = St.lastSets(e.n, key);
      return { n: e.n, epaule: !!e.epaule, note: e.note || '', reps: e.reps, rir: e.rir, prev,
        sets: e.reps.map((_, i) => ({ kg: prev ? (prev[i] || prev[prev.length - 1]).kg : '', reps: '', done: false })) };
    }),
  };
  save(); ui.tab = 'train'; render(); window.scrollTo(0, 0);
}
function liveView() {
  const L = st().live, S0 = SESSIONS[L.key], rest = st().settings.rest;
  const hasShoulder = L.ex.some((e) => e.epaule);
  return `<div class="top"><div><div class="date" id="elapsed">${mmss(Math.floor((Date.now() - L.start) / 1000))}</div><h1>${S0.nom}</h1></div><button class="btn small ghost danger" data-act="cancelSession">Abandonner</button></div>
  <div class="card flat small"><b>Échauffement :</b> monte à 25 %, puis 50 %, puis 75 % de ta charge avant les séries de travail.${hasShoulder ? '<br><b>Épaule droite :</b> charges progressives, arrête dès que tu sens de l\'instabilité.' : ''}</div>
  <div class="range" role="group" aria-label="Temps de repos">${[90, 120, 180].map((v) => `<button data-act="restSet" data-v="${v}" aria-pressed="${rest === v}">Repos ${mmss(v)}</button>`).join('')}</div>
  <div class="card">${L.ex.map((e, i) => `<section class="ex"><h4>${esc(e.n)}${e.epaule ? '<span class="tag epaule">épaule</span>' : ''}</h4>${e.note ? `<div class="tiny muted">${esc(e.note)}</div>` : ''}
    <div class="sets">${e.sets.map((t, j) => `<div class="set ${t.done ? 'done' : ''}"><span class="n">${j + 1}</span>
      <input type="text" inputmode="decimal" autocomplete="off" step="0.5" min="0" data-set="${i}.${j}.kg" value="${t.kg}" placeholder="kg" aria-label="Charge série ${j + 1}, en kilos">
      <input type="number" inputmode="numeric" min="0" data-set="${i}.${j}.reps" value="${t.reps}" placeholder="${e.reps[j]}" aria-label="Répétitions série ${j + 1}">
      <button class="ok" data-act="setDone" data-i="${i}" data-j="${j}" aria-pressed="${t.done}" aria-label="Valider la série ${j + 1}"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg></button></div>`).join('')}</div>
    <div class="setinfo">RIR visé : ${e.rir.slice(0, e.sets.length).join(' / ')}${e.prev ? ` · dernière fois : ${e.prev.filter((t) => t.done).map((t) => `${nf(+t.kg)}×${t.reps}`).join(', ')}` : ''}</div></section>`).join('')}</div>
  <button class="btn primary block" data-act="finishSession">Terminer la séance</button>`;
}
function finishSession() {
  const s = st(), L = s.live;
  const ex = L.ex.map((e) => ({ n: e.n, sets: e.sets.filter((t) => t.done).map((t) => ({ kg: +t.kg || 0, reps: +t.reps || 0, done: true })) })).filter((e) => e.sets.length);
  if (!ex.length) { toast('Valide au moins une série avec le bouton coche avant de terminer.'); return; }
  const id = Date.now(), vol = St.volume(ex), dur = Math.max(1, Math.round((id - L.start) / 60000));
  const prs = ex.filter((e) => { const m = Math.max(...e.sets.map((t) => t.kg)); return m > 0 && St.bestKg(e.n, id) > 0 && m > St.bestKg(e.n, id); }).map((e) => e.n);
  const prev = s.sessions.filter((x) => x.key === L.key).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)[0];
  s.sessions.push({ id, date: today(), key: L.key, vol, dur, ex });
  s.live = null; save(); stopRest(); render(); window.scrollTo(0, 0);
  const delta = prev && prev.vol ? Math.round(((vol - prev.vol) / prev.vol) * 100) : null;
  sheet(`<h3 style="font-size:32px">${SESSIONS[L.key].nom} terminé</h3>
    <div class="grid2" style="margin:16px 0"><div class="card" style="margin:0"><div class="num" style="font-size:40px">${n0(vol)}</div><div class="muted small">kg de volume</div></div><div class="card" style="margin:0"><div class="num" style="font-size:40px">${dur}</div><div class="muted small">minutes</div></div></div>
    ${delta !== null ? `<p class="${delta >= 0 ? 'up' : 'down'}"><b>${delta >= 0 ? '+' : ''}${delta} %</b> de volume par rapport à ta dernière séance ${SESSIONS[L.key].nom}.</p>` : '<p class="muted small">C\'est ta première séance de ce type : elle sert de référence.</p>'}
    ${prs.length ? `<p style="margin-top:10px"><b>Nouvelle charge max :</b> ${prs.map(esc).join(', ')}</p>` : ''}
    <button class="btn primary block" style="margin-top:18px" data-act="closeSheet">Fermer</button>`);
}
function cardioSheet() {
  const d = today();
  sheet(`<h3 style="font-size:30px">Cardio fondamental</h3><p class="muted small" style="margin:6px 0 14px">Allure facile, en zone 2 : ${zone2()} (estimation d'après ton âge). Si tu ne peux plus parler, ralentis.</p>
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

// ---------- minuteur de repos ----------
let rest = { t: 0, iv: null };
function startRest(sec) {
  stopRest(); rest.t = Date.now() + sec * 1000;
  const bar = $('#timer'); bar.classList.add('on'); bar.classList.remove('end');
  const tick = () => {
    const left = Math.ceil((rest.t - Date.now()) / 1000);
    $('#timer .num').textContent = mmss(left);
    if (left <= 0) { clearInterval(rest.iv); bar.classList.add('end'); $('#timer .num').textContent = 'Go'; beep(); if (navigator.vibrate) navigator.vibrate([250, 120, 250]); setTimeout(stopRest, 5000); }
  };
  rest.iv = setInterval(tick, 250); tick();
}
function stopRest() { clearInterval(rest.iv); const b = $('#timer'); if (b) b.classList.remove('on', 'end'); }
function beep() { try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 880; g.gain.setValueAtTime(.2, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .5); o.start(); o.stop(a.currentTime + .5); } catch { /* son indisponible */ } }

// =====================================================================
// SUIVI
// =====================================================================
function progress() {
  const s = st(), all = St.weights(), avgAll = St.trend(all);
  const from = ui.range ? addDays(today(), -ui.range) : '0000-00-00';
  const raw = all.filter((p) => p.d >= from), avg = avgAll.filter((p) => p.d >= from);
  const cw = St.currentWeight(), lost = s.settings.startW - cw;
  const last7 = avgAll.length ? avgAll[avgAll.length - 1].w : cw;
  const prevAvg = avgAll.filter((p) => p.d <= addDays(today(), -7)).pop();
  const wk = prevAvg ? last7 - prevAvg.w : null;
  const ms = Object.entries(s.measures).sort((a, b) => b[0].localeCompare(a[0]));
  const lastM = ms[0] ? ms[0][1] : {}, prevM = ms[1] ? ms[1][1] : {};
  const best = {};
  s.sessions.forEach((x) => (x.ex || []).forEach((e) => e.sets.forEach((t) => { if (t.kg > (best[e.n]?.kg || 0)) best[e.n] = { kg: t.kg, reps: t.reps }; })));
  const records = Object.entries(best).sort((a, b) => b[1].kg - a[1].kg).slice(0, 8);
  const hist = s.sessions.slice().sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 10);
  return `<div class="top"><div><div class="date">Poids, mesures, photos</div><h1>Suivi</h1></div></div>
  <div class="grid2"><div class="card"><div class="num" style="font-size:44px">${lost > 0 ? '−' : ''}${nf(Math.abs(lost))}</div><div class="muted small">kg depuis le départ</div></div>
  <div class="card"><div class="num ${wk === null ? '' : wk <= 0 ? 'up' : 'down'}" style="font-size:44px">${wk === null ? '–' : (wk > 0 ? '+' : wk < 0 ? '−' : '') + nf(Math.abs(wk))}</div><div class="muted small">kg sur 7 jours (moyenne)</div></div></div>
  <div class="card"><div class="range" role="group" aria-label="Période">${[[30, '30 jours'], [90, '90 jours'], [0, 'Tout']].map(([v, l]) => `<button data-act="range" data-v="${v}" aria-pressed="${ui.range === v}">${l}</button>`).join('')}</div>
  ${weightChart(raw, avg, s.settings.goalW, s.settings.midW)}<p class="tiny muted" style="margin-top:6px">Ligne épaisse : moyenne sur 7 jours. Bande verte : objectif ${s.settings.goalW} à ${s.settings.midW} kg.</p></div>
  <h2>Mensurations</h2><form class="card" data-form="measures"><p class="muted small" style="margin-bottom:12px">Une fois par semaine, au même moment de la journée.${ms[0] ? ` Dernière mesure le ${fdate(ms[0][0], { day: 'numeric', month: 'long' })}.` : ''}</p>
    <div class="grid2">${MESURES.map(([k, l]) => `<label class="field"><span>${l} ${k === 'mg' ? '' : '(cm)'}${lastM[k] && prevM[k] ? ` <b class="${lastM[k] - prevM[k] <= 0 ? 'up' : 'down'}">${lastM[k] - prevM[k] > 0 ? '+' : ''}${nf(lastM[k] - prevM[k])}</b>` : ''}</span><input type="text" inputmode="decimal" autocomplete="off" step="0.1" name="${k}" placeholder="${lastM[k] ?? ''}"></label>`).join('')}</div>
    <button class="btn primary block" style="margin-top:14px">Enregistrer les mesures</button></form>
  <h2>Photos</h2><div class="card"><p class="muted small" style="margin-bottom:12px">Gardées sur ce téléphone uniquement, elles ne sont pas dans la sauvegarde en ligne.</p><div class="photos" id="photos"></div>
    <label class="btn block" style="margin-top:12px">Ajouter une photo<input type="file" accept="image/*" hidden data-change="photo"></label></div>
  ${records.length ? `<h2>Charges max</h2><div class="card">${records.map(([n, r]) => `<div class="ing" style="border-top:0"><span>${esc(n)}</span><span class="q"><b style="color:var(--text)">${nf(r.kg)} kg</b> × ${r.reps}</span></div>`).join('')}</div>` : ''}
  <h2>Historique</h2><div class="card">${hist.length ? hist.map(histRow).join('') : '<p class="empty small">Rien pour l\'instant.</p>'}</div>`;
}
async function loadPhotos() {
  const box = $('#photos'); if (!box) return;
  const list = await St.photosAll();
  box.innerHTML = list.length ? list.map((p) => `<figure><img src="${p.url}" alt="Photo du ${fdate(p.date, { day: 'numeric', month: 'long' })}" loading="lazy"><figcaption>${fdate(p.date, { day: 'numeric', month: 'short' })} <button data-act="delPhoto" data-id="${p.id}" style="float:right" aria-label="Supprimer la photo">✕</button></figcaption></figure>`).join('') : '<p class="muted small" style="grid-column:1/-1">Pas encore de photo.</p>';
}
function resizeImage(file) {
  return new Promise((res, rej) => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => { const r = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * r; c.height = img.height * r; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u); res(c.toDataURL('image/jpeg', 0.8)); };
    img.onerror = rej; img.src = u;
  });
}

// =====================================================================
// PLUS : check-in, réglages, sauvegarde
// =====================================================================
function more() {
  const s = st(), d = today(), sun = wd(d) === 6 ? d : addDays(d, -(wd(d) + 1)), ci = s.checkins[sun] || {}, mon = addDays(sun, -6);
  const wRange = (a, b) => { const l = St.weights().filter((p) => p.d >= a && p.d <= b); return l.length ? l.reduce((t, p) => t + p.w, 0) / l.length : null; };
  const wA = wRange(mon, sun), wB = wRange(addDays(mon, -7), addDays(mon, -1));
  const lifts = s.sessions.filter((x) => x.date >= mon && x.date <= sun && x.key !== 'cardio').length, cardio = s.sessions.filter((x) => x.date >= mon && x.date <= sun && x.key === 'cardio').length;
  const full = [...Array(7)].filter((_, i) => { const m = day(addDays(mon, i)).meals || {}; return Object.values(m).filter(Boolean).length >= 4; }).length;
  const t = s.settings.targets;
  const f = (k, v, l) => `<label class="field"><span>${l}</span><input type="text" inputmode="decimal" autocomplete="off" step="any" name="${k}" value="${v}"></label>`;
  return `<div class="top"><div><div class="date">Bilan, réglages, sauvegarde</div><h1>Plus</h1></div></div>
  <h2 style="margin-top:8px">Check-in</h2>
  <form class="card" data-form="checkin"><h3>Semaine du ${fdate(mon, { day: 'numeric', month: 'long' })} au ${fdate(sun, { day: 'numeric', month: 'long' })}</h3>
    <div class="grid2" style="margin:12px 0"><div><div class="num" style="font-size:32px">${lifts} / 4</div><div class="tiny muted">séances de force</div></div><div><div class="num" style="font-size:32px">${cardio} / 1</div><div class="tiny muted">cardio</div></div>
    <div><div class="num" style="font-size:32px">${full} / 7</div><div class="tiny muted">jours avec 4 repas ou plus validés</div></div><div><div class="num" style="font-size:32px">${wA ? nf(wA) : '–'}${wA && wB ? ` <span class="${wA - wB <= 0 ? 'up' : 'down'}" style="font-size:20px">${wA - wB > 0 ? '+' : '−'}${nf(Math.abs(wA - wB))}</span>` : ''}</div><div class="tiny muted">poids moyen en kg</div></div></div>
    <div class="stack">${CHECKIN_Q.map(([k, l, h]) => `<label class="field"><span><b style="color:var(--text)">${l}</b> · ${h}</span><textarea name="${k}">${esc(ci[k] || '')}</textarea></label>`).join('')}</div>
    <input type="hidden" name="_date" value="${sun}"><button class="btn primary block" style="margin-top:14px">Enregistrer le check-in</button></form>
  <h2>Compléments</h2><div class="card">${SUPPS.map((x) => `<div class="ing"><span><b>${x.nom}</b> <span class="muted">${x.marque}</span><div class="tiny muted">${x.quand}</div></span><span class="q">${x.dose}</span></div>`).join('')}</div>
  <h2>Réglages</h2>
  <form class="card" data-form="settings"><div class="grid2">
    ${f('startW', s.settings.startW, 'Poids de départ (kg)')}${f('goalW', s.settings.goalW, 'Objectif final (kg)')}${f('midW', s.settings.midW, 'Objectif intermédiaire (kg)')}
    <label class="field"><span>Début du cycle</span><input type="date" name="start" value="${s.settings.start}"></label>
    ${f('steps', s.settings.steps, 'Pas par jour')}${f('wt', s.settings.water.train, 'Eau jour d\'entraînement (L)')}${f('wr', s.settings.water.rest, 'Eau jour de repos (L)')}
    <label class="field"><span>Jour du cardio</span><select name="cardioDay">${[2, 5, 6].map((i) => `<option value="${i}" ${s.settings.cardioDay === i ? 'selected' : ''}>${JOURS[i]}</option>`).join('')}</select></label></div>
    <h3 style="margin:16px 0 8px;font-size:20px">Cibles jour d'entraînement</h3><div class="grid2">${f('tk', t.train.kcal, 'Calories')}${f('tp', t.train.p, 'Protéines (g)')}${f('tc', t.train.c, 'Glucides (g)')}${f('tl', t.train.l, 'Lipides (g)')}</div>
    <h3 style="margin:16px 0 8px;font-size:20px">Cibles jour de repos</h3><div class="grid2">${f('rk', t.rest.kcal, 'Calories')}${f('rp', t.rest.p, 'Protéines (g)')}${f('rc', t.rest.c, 'Glucides (g)')}${f('rl', t.rest.l, 'Lipides (g)')}</div>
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

// =====================================================================
// RENDU et ACTIONS
// =====================================================================
const VIEWS = { today: home, meals, train: training, progress, more };
export function render() {
  const v = $('#view'), y = window.scrollY;
  v.innerHTML = VIEWS[ui.tab]();
  $$('.tabs button').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === ui.tab ? 'page' : 'false'));
  if (ui.tab === 'progress') loadPhotos();
  window.scrollTo(0, y);
}
setInterval(() => { const e = $('#elapsed'); if (e && st().live) e.textContent = mmss(Math.floor((Date.now() - st().live.start) / 1000)); }, 1000);

const A = {
  tab: (el) => { ui.tab = el.dataset.tab; render(); window.scrollTo(0, 0); },
  closeSheet: () => closeSheet(),
  water: (el) => { const d = today(); setDay(d, { water: Math.max(0, Math.round(((day(d).water || 0) + +el.dataset.d) * 100) / 100) }); render(); },
  startSession: (el) => startSession(el.dataset.key),
  cardioSheet: () => cardioSheet(),
  goCheckin: () => { ui.tab = 'more'; render(); setTimeout(() => $('[data-form=checkin]')?.scrollIntoView(), 30); },
  toggleMeal: (el) => { const d = today(), m = { ...(day(d).meals || {}) }; m[el.dataset.id] = !m[el.dataset.id]; setDay(d, { meals: m }); render(); },
  override: (el) => { const d = today(); setDay(d, { override: el.dataset.v, meals: {} }); render(); },
  foodSheet, groceries,
  delExtra: (el) => { const d = today(), ex = [...(day(d).extras || [])]; ex.splice(+el.dataset.i, 1); setDay(d, { extras: ex }); render(); },
  suppsSheet: () => suppsSheet(),
  restSet: (el) => { st().settings.rest = +el.dataset.v; save(); render(); },
  setDone: (el) => {
    const t = st().live.ex[+el.dataset.i].sets[+el.dataset.j];
    t.done = !t.done; save(); render();
    if (t.done) startRest(st().settings.rest); else stopRest();
  },
  finishSession, cancelSession: () => { if (confirm('Abandonner cette séance ? Les séries saisies seront perdues.')) { st().live = null; save(); stopRest(); render(); } },
  range: (el) => { ui.range = +el.dataset.v; render(); },
  delPhoto: async (el) => { await St.photoDel(+el.dataset.id); loadPhotos(); },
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
  sheet(`<h3 style="font-size:28px;margin-bottom:8px">Compléments du jour</h3>${SUPPS.map((x) => `<div class="ing" style="align-items:center;border-top:1px solid var(--line)"><span><b>${x.nom}</b> · ${x.dose}<div class="tiny muted">${x.quand}</div></span><button class="check" data-sp="${x.id}" aria-pressed="${!!dd[x.id]}" aria-label="${x.nom} pris">${checkSvg}</button></div>`).join('')}<button class="btn primary block" style="margin-top:16px" data-act="closeSheet">Terminé</button>`, (root) => {
    root.addEventListener('click', (e) => { const b = e.target.closest('[data-sp]'); if (!b) return; const m = { ...(day(d).supp || {}) }; m[b.dataset.sp] = !m[b.dataset.sp]; setDay(d, { supp: m }); b.setAttribute('aria-pressed', !!m[b.dataset.sp]); });
  });
}

const FORMS = {
  weigh: (f) => { const w = num(f.w.value); if (!w || w < 30 || w > 400) { toast('Entre un poids en kilos, par exemple 153,6.'); return; } setDay(today(), { w }); render(); toast(`Poids enregistré : ${nf(w)} kg.`); },
  measures: (f) => { const m = {}; MESURES.forEach(([k]) => { const v = num(f[k].value); if (v) m[k] = v; }); if (!Object.keys(m).length) { toast('Renseigne au moins une mesure.'); return; } const last = Object.entries(st().measures).sort((a, b) => b[0].localeCompare(a[0]))[0]; st().measures[today()] = { ...(last ? last[1] : {}), ...m }; save(); render(); toast('Mensurations enregistrées.'); },
  checkin: (f) => { const o = {}; CHECKIN_Q.forEach(([k]) => { o[k] = f[k].value.trim(); }); st().checkins[f._date.value] = o; save(); toast('Check-in enregistré.'); },
  settings: (f) => {
    const g = (n) => num(f[n].value);
    const se = st().settings;
    Object.assign(se, { startW: g('startW') ?? se.startW, goalW: g('goalW') ?? se.goalW, midW: g('midW') ?? se.midW, steps: g('steps') ?? se.steps, start: f.start.value || se.start, cardioDay: +f.cardioDay.value, water: { train: g('wt') ?? se.water.train, rest: g('wr') ?? se.water.rest },
      targets: { train: { kcal: g('tk') ?? se.targets.train.kcal, p: g('tp') ?? se.targets.train.p, c: g('tc') ?? se.targets.train.c, l: g('tl') ?? se.targets.train.l }, rest: { kcal: g('rk') ?? se.targets.rest.kcal, p: g('rp') ?? se.targets.rest.p, c: g('rc') ?? se.targets.rest.c, l: g('rl') ?? se.targets.rest.l } } });
    save(); render(); toast('Réglages enregistrés.');
  },
};
const CHANGE = {
  steps: (el) => { setDay(today(), { steps: Math.max(0, Math.round(num(el.value) || 0)) }); render(); },
  photo: async (el) => { const f = el.files[0]; if (!f) return; try { const url = await resizeImage(f); await St.photoAdd({ id: Date.now(), date: today(), url }); loadPhotos(); } catch { toast('Cette image ne peut pas être lue.'); } },
  import: async (el) => { const f = el.files[0]; if (!f) return; try { const j = JSON.parse(await f.text()); if (j.v !== 1) throw 0; if (!confirm('Remplacer les données de ce téléphone par ce fichier ?')) return; St.replaceState(j); save(); render(); toast('Fichier importé.'); } catch { toast('Ce fichier n\'est pas une sauvegarde MPC.'); } },
};

export function init() {
  document.addEventListener('click', (e) => { const el = e.target.closest('[data-act]'); if (el && A[el.dataset.act]) { e.preventDefault(); A[el.dataset.act](el); } });
  document.addEventListener('change', (e) => { const el = e.target.closest('[data-change]'); if (el && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el); });
  document.addEventListener('input', (e) => {
    const m = /^(\d+)\.(\d+)\.(kg|reps)$/.exec(e.target.dataset.set || ''); if (!m) return;
    st().live.ex[+m[1]].sets[+m[2]][m[3]] = e.target.value; save();
  });
  document.addEventListener('submit', (e) => { const f = e.target.closest('[data-form]'); if (f) { e.preventDefault(); FORMS[f.dataset.form](f.elements); } });
  $('#timer').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.t === 'skip') stopRest(); else startRest(Math.max(5, Math.ceil((rest.t - Date.now()) / 1000) + 15)); });
  document.addEventListener('sheetclose', render);
  render();
  St.checkRemote().then((r) => {
    if (r.statut === 'restaure') { render(); toast('Ta sauvegarde en ligne a été restaurée.'); }
    else if (r.statut === 'plus-recent') toast('Une sauvegarde plus récente existe, faite depuis un autre appareil.', [{ label: 'Restaurer', primary: true, run: () => { St.replaceState(r.data); render(); } }], 0);
  });
}
