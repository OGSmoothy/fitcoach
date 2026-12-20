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

export const COL = { P: 'var(--red)', C: 'var(--blue)', L: 'var(--yellow)', W: 'var(--teal)', S: 'var(--green)' };
export const SESS_COL = { push: 'var(--red)', pull: 'var(--blue)', legs: 'var(--yellow)', half: 'var(--green)', cardio: 'var(--teal)' };

const ICONS = {
  today: '<path d="M4 12.5 12 5l8 7.5M6.5 11v8h11v-8"/>',
  meal: '<path d="M4 11h16a8 8 0 0 1-16 0ZM8 7c0-1.5 1.5-1.5 1.5-3M13 7c0-1.5 1.5-1.5 1.5-3"/>',
  train: '<path d="M3 9v6M6 6.5v11M18 6.5v11M21 9v6M6 12h12"/>',
  chart: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
  more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
  check: '<path d="M5 12.5 10 17.5 19 7"/>',
};
export const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

// ---------- barre chargée de disques : un disque tous les 5 kg perdus ----------
const PLATES = [['#E4483D', 96], ['#E4483D', 96], ['#4382EC', 84], ['#4382EC', 84], ['#F2C53D', 72], ['#F2C53D', 72], ['#38A86E', 60], ['#38A86E', 60], ['#F3F2EE', 48], ['#F3F2EE', 46], ['#F3F2EE', 44], ['#F3F2EE', 42], ['#F3F2EE', 40]];
export function barbell(lostKg) {
  const done = Math.min(PLATES.length, Math.max(0, Math.floor(lostKg / 5)));
  let x = 56, out = `<rect x="4" y="52" width="352" height="6" rx="3" fill="#59616A"/><rect x="40" y="38" width="10" height="34" rx="3" fill="#8F98A1"/>`;
  PLATES.forEach(([c, h], i) => {
    const y = 55 - h / 2, got = i < done;
    out += got
      ? `<rect class="plate" x="${x}" y="${y}" width="13" height="${h}" rx="4" fill="${c}"/>`
      : `<rect class="plate" x="${x + .5}" y="${y + .5}" width="12" height="${h - 1}" rx="4" fill="none" stroke="#3E454D" stroke-width="1.4" stroke-dasharray="3 3"/>`;
    x += 16;
  });
  out += `<rect x="${x + 2}" y="42" width="6" height="26" rx="2.5" fill="#8F98A1"/>`;
  return `<svg viewBox="0 0 360 110" role="img" aria-label="${done} disques sur ${PLATES.length} chargés">${out}</svg>`;
}

// ---------- anneau ----------
export function ring(value, max, color, center) {
  const r = 48, c = 2 * Math.PI * r, p = Math.max(0, Math.min(1, max ? value / max : 0));
  return `<div class="ring"><svg viewBox="0 0 112 112"><circle cx="56" cy="56" r="${r}" fill="none" stroke="var(--s2)" stroke-width="11"/><circle cx="56" cy="56" r="${r}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" style="transition:stroke-dashoffset .6s"/></svg><div class="c">${center}</div></div>`;
}
export function mbar(label, val, target, color, unit = 'g') {
  const pct = target ? Math.min(100, (val / target) * 100) : 0;
  return `<div class="mbar" style="--c:${color}"><div class="l"><span>${label}</span><span><b>${n0(val)}</b> <span class="muted">/ ${n0(target)} ${unit}</span></span></div><div class="track"><i style="width:${pct}%"></i></div></div>`;
}

// ---------- courbe de poids ----------
export function weightChart(raw, avg, goal, mid) {
  if (!raw.length) return '<div class="empty small">Pèse-toi pour voir ta courbe.</div>';
  const W = 340, H = 190, pl = 34, pr = 10, pt = 12, pb = 24;
  const t0 = new Date(raw[0].d).getTime(), t1 = new Date(raw[raw.length - 1].d).getTime();
  const span = Math.max(1, t1 - t0);
  const ws = raw.map((p) => p.w).concat(goal, mid);
  let lo = Math.floor(Math.min(...ws) - 1), hi = Math.ceil(Math.max(...ws) + 1);
  if (hi - lo < 6) hi = lo + 6;
  const X = (d) => pl + ((new Date(d).getTime() - t0) / span) * (W - pl - pr || 1);
  const Y = (w) => pt + (1 - (w - lo) / (hi - lo)) * (H - pt - pb);
  const single = raw.length === 1;
  const px = (d) => (single ? (W + pl - pr) / 2 : X(d));
  const path = (a) => a.map((p, i) => `${i ? 'L' : 'M'}${px(p.d).toFixed(1)} ${Y(p.w).toFixed(1)}`).join('');
  const step = (hi - lo) > 40 ? 10 : (hi - lo) > 16 ? 5 : 2;
  let grid = '';
  for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) grid += `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2A2F35"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  const dots = raw.map((p) => `<circle cx="${px(p.d).toFixed(1)}" cy="${Y(p.w).toFixed(1)}" r="2.6" fill="#59616A"/>`).join('');
  const a = fd(raw[0].d), b = fd(raw[raw.length - 1].d);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de poids">
    <rect x="${pl}" y="${Y(mid)}" width="${W - pl - pr}" height="${Math.max(2, Y(goal) - Y(mid))}" fill="var(--green)" opacity=".16"/>${grid}
    <path d="${path(raw)}" fill="none" stroke="#59616A" stroke-width="1.2" stroke-linejoin="round"/>${dots}
    <path d="${path(avg)}" fill="none" stroke="var(--text)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${avg.length ? `<circle cx="${px(avg[avg.length - 1].d).toFixed(1)}" cy="${Y(avg[avg.length - 1].w).toFixed(1)}" r="5" fill="var(--text)"/>` : ''}<text x="${pl}" y="${H - 6}">${a}</text><text x="${W - pr}" y="${H - 6}" text-anchor="end">${b}</text></svg>`;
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
