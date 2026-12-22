// Draws the exercise figure. Elbows and knees are solved from hand/foot positions so limbs keep their length.
const ARM = 19, LEG = 26, NS = 'http://www.w3.org/2000/svg';
function joint(p, q, len, sign) {
  let dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1e-6;
  const bend = Math.sqrt(Math.max(0, len * len - d * d / 4));
  return [p[0] + dx / 2 + sign * dy / d * bend, p[1] + dy / 2 - sign * dx / d * bend];
}
const r = n => Math.round(n * 10) / 10, P = pts => pts.map(p => p.map(r).join(',')).join(' ');
const line = (c, ...pts) => `<polyline class="${c}" points="${P(pts)}"/>`;
function props(ex) {
  const p = ex.prop || {}; let s = p.table ? '' : '<line class="ground" x1="12" y1="124" x2="188" y2="124"/>';
  if (p.table) { const [x, y, w] = p.table; s = `<line class="ground" x1="12" y1="124" x2="188" y2="124"/><path class="prop" d="M${x} ${y}h${w}M${x + w - 6} ${y}v62"/>`; }
  if (p.wall) s += `<line class="prop" x1="${p.wall + 3}" y1="-16" x2="${p.wall + 3}" y2="124"/>`;
  if (p.box) { const [x, y, w] = p.box; s += `<path class="prop" d="M${x} ${y + 3}h${w}M${x + 3} ${y + 3}v${121 - y}M${x + w - 3} ${y + 3}v${121 - y}"/>`; }
  if (p.bar !== undefined) s += `<line class="prop" x1="60" y1="${p.bar}" x2="140" y2="${p.bar}"/>`;
  if (p.rail) s += `<path class="prop" d="M66 ${p.rail + 3}h70M72 ${p.rail + 3}v51M130 ${p.rail + 3}v51"/>`;
  return s;
}
function body(q, ex) {
  const d = Math.hypot(q.s[0] - q.h[0], q.s[1] - q.h[1]) || 1;
  const hd = q.hd || [(q.s[0] - q.h[0]) / d * 15, (q.s[1] - q.h[1]) / d * 15];
  let s = '';
  if (ex.band) s += line('band', q.a, ex.band);
  if (q.a2) s += line('far', q.s, joint(q.s, q.a2, ARM, ex.front ? 1 : -1), q.a2);
  if (q.f2) s += line('far', q.h, joint(q.h, q.f2, LEG, 1), q.f2);
  s += line('near', q.h, joint(q.h, q.f, LEG, ex.front ? -1 : 1), q.f, ...(q.t ? [q.t] : []));
  s += line('near', q.s, q.h);
  s += line('near arm', q.s, joint(q.s, q.a, ARM, -1), q.a);
  return s + `<circle class="head" cx="${r(q.s[0] + hd[0])}" cy="${r(q.s[1] + hd[1])}" r="9"/>`;
}
const mix = (a, b, t) => { const o = {}; for (const k in a) o[k] = b[k] ? [0, 1].map(i => a[k][i] + (b[k][i] - a[k][i]) * t) : a[k]; return o; };
export const still = (ex, i = 0) => `<svg class="fig" viewBox="0 -24 200 152" aria-hidden="true">${props(ex)}<g>${body(ex.p[Math.min(i, ex.p.length - 1)], ex)}</g></svg>`;
let raf = 0;
export function stop() { cancelAnimationFrame(raf); }
export function play(el, ex) {
  stop(); el.innerHTML = still(ex, ex.p.length - 1);
  if (ex.p.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const g = el.querySelector('g'), n = ex.p.length, t0 = performance.now();
  const seq = ex.loop ? [...ex.p, ex.p[0]] : [...ex.p, ...ex.p.slice(0, -1).reverse()];
  const leg = ex.slow ? 2000 : ex.mob ? 750 : 1000, pause = ex.loop ? 0 : 250;
  const tick = now => {
    if (!g.isConnected) return;
    const x = Math.max(0, now - t0) / (leg + pause), i = Math.floor(x) % (seq.length - 1), u = Math.min(1, (x % 1) * (leg + pause) / leg);
    g.innerHTML = body(mix(seq[i], seq[i + 1], ex.loop ? u : (1 - Math.cos(Math.PI * u)) / 2), ex);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
