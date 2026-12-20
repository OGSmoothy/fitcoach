export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const n0 = (x) => Math.round(x).toLocaleString('fr-FR');
export const n1 = (x) => (Math.round(x * 10) / 10).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const nf = (x, d = 1) => (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('fr-FR', { maximumFractionDigits: d });
export const num = (v) => { const x = parseFloat(String(v).replace(',', '.')); return Number.isFinite(x) ? x : null; };
export const fdate = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('fr-FR', o); };
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.max(0, t) % 60).padStart(2, '0')}`;

export const SESS_COL = { push: 'var(--strength)', pull: 'var(--strength)', legs: 'var(--strength)', half: 'var(--strength)', cardio: 'var(--run)' };

const ICONS = {
  today: '<path d="M4 12.5 12 5l8 7.5M6.5 11v8h11v-8"/>',
  train: '<path d="M3 9v6M6 6.5v11M18 6.5v11M21 9v6M6 12h12"/>',
  chart: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
};
export const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

// ---------- barre chargée de disques : un disque tous les 5 kg perdus ----------
const PLATES = [['#B7A8F5', 96], ['#B7A8F5', 96], ['#9CC0F5', 84], ['#9CC0F5', 84], ['#C9E06A', 72], ['#C9E06A', 72], ['#F2CB5C', 60], ['#F2CB5C', 60], ['#F3F2EE', 48], ['#F3F2EE', 46], ['#F3F2EE', 44], ['#F3F2EE', 42], ['#F3F2EE', 40]];
export function barbell(lostKg, total = 13) {
  const n = Math.max(1, Math.min(PLATES.length, total)), done = Math.min(n, Math.max(0, Math.floor(lostKg / 5)));
  const step = 208 / n, w = Math.min(26, step - 3);
  let x = 56, out = `<rect x="4" y="52" width="352" height="6" rx="3" fill="#3A3A40"/><rect x="40" y="38" width="10" height="34" rx="3" fill="#6B6B73"/>`;
  for (let i = 0; i < n; i++) {
    const [c, h] = PLATES[n === 1 ? 0 : Math.round(i * (PLATES.length - 1) / (n - 1))], y = 55 - h / 2;
    out += i < done
      ? `<rect class="plate" x="${x.toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${h}" rx="4" fill="${c}"/>`
      : i === done
        ? `<rect class="plate" x="${(x + .5).toFixed(1)}" y="${y + .5}" width="${(w - 1).toFixed(1)}" height="${h - 1}" rx="4" fill="#FF6B2C" fill-opacity=".12" stroke="#FF6B2C" stroke-width="1.8" stroke-dasharray="3 3"/>`
        : `<rect class="plate" x="${(x + .5).toFixed(1)}" y="${y + .5}" width="${(w - 1).toFixed(1)}" height="${h - 1}" rx="4" fill="none" stroke="#3A3A40" stroke-width="1.4" stroke-dasharray="3 3"/>`;
    x += step;
  }
  out += `<rect x="${(x + 2).toFixed(1)}" y="42" width="6" height="26" rx="2.5" fill="#6B6B73"/>`;
  return `<svg viewBox="0 0 360 110" role="img" aria-label="${done} disques sur ${n} chargés">${out}</svg>`;
}

// ---------- courbe de poids ----------
export function weightChart(raw, avg, goal, mid, proj) {
  if (!raw.length) return '<div class="empty small">Pèse-toi pour voir ta courbe.</div>';
  const W = 340, H = 190, pl = 34, pr = 10, pt = 12, pb = 24;
  const t0 = new Date(raw[0].d).getTime();
  const projEnd = proj ? new Date(proj.d1).getTime() : 0;
  const t1 = Math.max(new Date(raw[raw.length - 1].d).getTime(), projEnd);
  const span = Math.max(1, t1 - t0);
  const dmin = Math.min(...raw.map((p) => p.w)), showBand = mid >= dmin - 8;
  const ws = raw.map((p) => p.w).concat(showBand ? [goal, mid] : [], proj ? [proj.w1] : []);
  let lo = Math.floor(Math.min(...ws) - 1), hi = Math.ceil(Math.max(...ws) + 1);
  if (hi - lo < 6) hi = lo + 6;
  const X = (d) => pl + ((new Date(d).getTime() - t0) / span) * (W - pl - pr || 1);
  const Y = (w) => pt + (1 - (w - lo) / (hi - lo)) * (H - pt - pb);
  const single = raw.length === 1;
  const px = (d) => (single ? (W + pl - pr) / 2 : X(d));
  const path = (a) => a.map((p, i) => `${i ? 'L' : 'M'}${px(p.d).toFixed(1)} ${Y(p.w).toFixed(1)}`).join('');
  const step = (hi - lo) > 40 ? 10 : (hi - lo) > 16 ? 5 : 2;
  let grid = '';
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) grid += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#26262A"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  const dots = raw.map((p) => `<circle cx="${px(p.d).toFixed(1)}" cy="${Y(p.w).toFixed(1)}" r="2.6" fill="#55555B"/>`).join('');
  const a = fd(raw[0].d), b = fd(proj ? proj.d1 : raw[raw.length - 1].d);
  const lastAvg = avg[avg.length - 1];
  const dash = proj && lastAvg ? `<path d="M${px(lastAvg.d).toFixed(1)} ${Y(lastAvg.w).toFixed(1)}L${px(proj.d1).toFixed(1)} ${Y(proj.w1).toFixed(1)}" fill="none" stroke="var(--signal)" stroke-width="2.4" stroke-dasharray="2 6" stroke-linecap="round"/>` : '';
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de poids">
    ${showBand ? `<rect x="${pl}" y="${Y(mid)}" width="${W - pl - pr}" height="${Math.max(2, Y(goal) - Y(mid))}" fill="var(--trail)" opacity=".18"/>` : ''}${grid}
    <path d="${path(raw)}" fill="none" stroke="#55555B" stroke-width="1.2" stroke-linejoin="round"/>${dots}
    <path d="${path(avg)}" fill="none" stroke="var(--text)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${dash}${avg.length ? `<circle cx="${px(avg[avg.length - 1].d).toFixed(1)}" cy="${Y(avg[avg.length - 1].w).toFixed(1)}" r="5" fill="var(--text)"/>` : ''}<text x="${pl}" y="${H - 6}">${a}</text><text x="${W - pr}" y="${H - 6}" text-anchor="end">${b}</text></svg>`;
}
const fd = (s) => fdate(s, { day: 'numeric', month: 'short' });

// ---------- feuille modale, message ----------
export function sheet(html, onMount) {
  closeSheet();
  const bg = document.createElement('div');
  bg.className = 'sheet-bg'; bg.id = 'sheet';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  bg.addEventListener('click', (e) => { if (e.target === bg) closeSheet(); });
  document.body.appendChild(bg);
  if (onMount) onMount(bg.firstElementChild);
  return bg;
}
export const closeSheet = () => { const s = $('#sheet'); if (s) { s.remove(); document.dispatchEvent(new Event('sheetclose')); } };
export function toast(html, actions = [], ms = 6000) {
  $$('.toast').forEach((t) => t.remove());
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status');
  t.innerHTML = `<div class="grow small">${html}</div>${actions.map((a, i) => `<button class="btn small ${a.primary ? 'primary' : ''}" data-i="${i}">${esc(a.label)}</button>`).join('')}`;
  t.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { actions[+b.dataset.i].run(); t.remove(); } });
  document.body.appendChild(t);
  if (ms) setTimeout(() => t.remove(), ms);
}

// ---------- pastilles de statut : lisibles par la couleur et par la forme ----------
const SV = (inner) => `<svg class="mark" viewBox="0 0 34 34" aria-hidden="true">${inner}</svg>`;
export const marks = {
  done: SV('<circle cx="17" cy="17" r="15" fill="#62D07A"/><path d="M10.5 17.5l4.5 4.5 8.5-9.5" stroke="#0E0E0F" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  missed: SV('<rect x="2" y="2" width="30" height="30" rx="9" fill="#FF5A5F"/><path d="M11.5 11.5l11 11M22.5 11.5l-11 11" stroke="#0E0E0F" stroke-width="3" stroke-linecap="round"/>'),
  today: SV('<circle cx="17" cy="17" r="14" fill="none" stroke="#FF6B2C" stroke-width="3.2"/><circle cx="17" cy="17" r="5.5" fill="#FF6B2C"/>'),
  rest: SV('<path d="M10 17h14" stroke="#55555B" stroke-width="3" stroke-linecap="round"/>'),
  planned: (c) => SV(`<circle cx="17" cy="17" r="13.5" fill="none" stroke="${c}" stroke-width="2.4"/>`),
  over: SV('<path d="M17 4 31 29H3Z" fill="#7BA7F0" stroke="#7BA7F0" stroke-width="3" stroke-linejoin="round"/>'),
};

// ---------- régularité : plein = fait, hachuré = prévu ----------
export function weekBars(weeks) {
  const W = 340, H = 140, pl = 8, pr = 8, pt = 8, pb = 22, max = 5, bw = 26;
  const gap = (W - pl - pr - bw * weeks.length) / Math.max(1, weeks.length - 1);
  const Y = (v) => pt + (1 - v / max) * (H - pt - pb);
  let g = '';
  for (let v = 1; v <= max; v++) g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#26262A"/>`;
  const bars = weeks.map((w, i) => {
    const x = pl + i * (bw + gap);
    let y = Y(0), out = '';
    const seg = (n, fill) => { if (n <= 0) return; const h = Y(0) - Y(n); y -= h; out += `<rect x="${x}" y="${y}" width="${bw}" height="${h - 2}" rx="6" fill="${fill}"/>`; };
    seg(w.lifts, '#B7A8F5'); seg(w.cardio, '#FF8A50'); if (w.plan) seg(Math.max(0, max - w.lifts - w.cardio), 'url(#hatch)');
    return `${out}<text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle" ${w.now ? 'style="fill:#FF6B2C;font-weight:700"' : ''}>${w.label}</text>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Séances faites par semaine"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="2" height="6" fill="#4A4A51"/></pattern></defs>${g}${bars}</svg>`;
}

// ---------- graphiques de performance ----------
/** Mini courbe sans axes. */
export function spark(vals, color = 'var(--strength)', w = 96, h = 34) {
  if (vals.length < 2) return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><circle cx="${w - 4}" cy="${h / 2}" r="3.5" fill="${color}"/></svg>`;
  const lo = Math.min(...vals), hi = Math.max(...vals), r = hi - lo || 1;
  const pts = vals.map((v, i) => [3 + (i / (vals.length - 1)) * (w - 8), h - 4 - ((v - lo) / r) * (h - 10)]);
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('')}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${pts[pts.length - 1][0].toFixed(1)}" cy="${pts[pts.length - 1][1].toFixed(1)}" r="3.6" fill="${color}"/></svg>`;
}
/** Courbe avec axes, une valeur par point (séances). */
export function lineChart(points, color = 'var(--strength)', unit = 'kg') {
  if (!points.length) return '';
  const W = 340, H = 170, pl = 38, pr = 12, pt = 14, pb = 26;
  const ys = points.map((p) => p.y), lo0 = Math.min(...ys), hi0 = Math.max(...ys);
  const pad = Math.max(1, (hi0 - lo0) * 0.2), lo = Math.floor(lo0 - pad), hi = Math.ceil(hi0 + pad);
  const X = (i) => (points.length === 1 ? (pl + W - pr) / 2 : pl + (i / (points.length - 1)) * (W - pl - pr)), Y = (v) => pt + (1 - (v - lo) / (hi - lo || 1)) * (H - pt - pb);
  const step = (hi - lo) > 40 ? 10 : (hi - lo) > 16 ? 5 : (hi - lo) > 6 ? 2 : 1;
  let g = ''; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) g += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#26262A"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p.y).toFixed(1)}`).join('');
  const dots = points.map((p, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${i === points.length - 1 ? 5 : 3.2}" fill="${i === points.length - 1 ? color : '#0E0E0F'}" stroke="${color}" stroke-width="2"/>`).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution en ${unit}">${g}<path d="${path}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>${dots}<text x="${pl}" y="${H - 6}">${points[0].x}</text><text x="${W - pr}" y="${H - 6}" text-anchor="end">${points[points.length - 1].x}</text></svg>`;
}
/** Barres par semaine : plein = fait, hachuré = objectif non atteint de la semaine en cours. */
export function barChart(items, { color = 'var(--strength)', fmt = (v) => v } = {}) {
  const W = 340, H = 150, pl = 6, pr = 6, pt = 16, pb = 22;
  const max = Math.max(1, ...items.map((i) => i.v)), bw = 28, gap = (W - pl - pr - bw * items.length) / Math.max(1, items.length - 1);
  const Y = (v) => pt + (1 - v / max) * (H - pt - pb);
  const bars = items.map((it, i) => {
    const x = pl + i * (bw + gap), y = Y(it.v), h = Math.max(it.v ? 3 : 0, H - pb - y);
    return `<rect x="${x.toFixed(1)}" y="${(H - pb - h).toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="7" fill="${it.now ? 'var(--signal)' : color}"${it.v ? '' : ' opacity=".25"'}/>${it.v ? `<text x="${(x + bw / 2).toFixed(1)}" y="${(H - pb - h - 5).toFixed(1)}" text-anchor="middle" style="fill:#F3F2EE">${fmt(it.v)}</text>` : ''}<text x="${(x + bw / 2).toFixed(1)}" y="${H - 6}" text-anchor="middle" ${it.now ? 'style="fill:#FF6B2C;font-weight:700"' : ''}>${it.label}</text>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Évolution par semaine"><line x1="${pl}" x2="${W - pr}" y1="${H - pb}" y2="${H - pb}" stroke="#26262A"/>${bars}</svg>`;
}


// Met à jour le DOM existant au lieu de le reconstruire : pas de clignotement, le focus, le défilement et les animations restent.
export function patch(root, html) {
  const t = document.createElement('template'); t.innerHTML = html; sync(root, t.content);
}
function sync(a, b) {
  const an = [...a.childNodes], bn = [...b.childNodes];
  for (let i = 0; i < Math.max(an.length, bn.length); i++) {
    const x = an[i], y = bn[i];
    if (!y) { x.remove(); continue; }
    if (!x) { a.appendChild(y); continue; }
    if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName) { a.replaceChild(y, x); continue; }
    if (x.nodeType !== 1) { if (x.data !== y.data) x.data = y.data; continue; }
    if (x.hasAttribute('data-keep')) continue;
    for (const at of [...x.attributes]) if (!y.hasAttribute(at.name)) x.removeAttribute(at.name);
    for (const at of y.attributes) if (x.getAttribute(at.name) !== at.value) x.setAttribute(at.name, at.value);
    const tag = x.nodeName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') {
      if (document.activeElement !== x) { const v = tag === 'TEXTAREA' ? y.textContent : (y.getAttribute('value') ?? ''); if (x.type === 'checkbox' || x.type === 'radio') x.checked = y.hasAttribute('checked'); else if (x.value !== v) x.value = v; }
      if (tag === 'TEXTAREA') continue;
    } else if (tag === 'OPTION') x.selected = y.hasAttribute('selected');
    sync(x, y);
  }
}
