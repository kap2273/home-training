// Finer body: splits every face in four, then sculpts each muscle by hand-placed shapes measured from the skeleton.
const ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const g = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), hump = (x, a, b, p = 1) => x <= a || x >= b ? 0 : Math.sin(Math.PI * (x - a) / (b - a)) ** p;

/** Catmull-Clark subdivision, prepared once so new body shapes only need the weighted sums. */
export function subdivider(quads, n) {
  const F = quads.length / 4, edges = new Map(), E = [], fe = new Uint32Array(F * 4);
  for (let f = 0; f < F; f++) for (let k = 0; k < 4; k++) { const a = quads[f * 4 + k], b = quads[f * 4 + (k + 1) % 4], key = a < b ? a * 65536 + b : b * 65536 + a; let e = edges.get(key); if (e === undefined) { e = E.length; edges.set(key, e); E.push([a, b, f, -1]); } else E[e][3] = f; fe[f * 4 + k] = e; }
  const val = new Uint8Array(n), rim = new Uint8Array(n), N = n + F + E.length; for (const [a, b, , f2] of E) { val[a]++; val[b]++; if (f2 < 0) rim[a] = rim[b] = 1; }
  const index = new Uint32Array(F * 24); let o = 0;
  for (let f = 0; f < F; f++) for (let k = 0; k < 4; k++) { const v = quads[f * 4 + k], e1 = n + F + fe[f * 4 + k], e0 = n + F + fe[f * 4 + (k + 3) % 4], c = n + f; index[o++] = v; index[o++] = e1; index[o++] = c; index[o++] = v; index[o++] = c; index[o++] = e0; }
  const run = (src, c, out = new Float32Array(N * c), linear) => {
    for (let f = 0; f < F; f++) for (let a = 0; a < c; a++) out[(n + f) * c + a] = (src[quads[f * 4] * c + a] + src[quads[f * 4 + 1] * c + a] + src[quads[f * 4 + 2] * c + a] + src[quads[f * 4 + 3] * c + a]) / 4;
    const acc = linear ? null : new Float32Array(n * c);
    for (let i = 0; i < E.length; i++) { const [p, q, f1, f2] = E[i], d = (n + F + i) * c; for (let a = 0; a < c; a++) { const m = src[p * c + a] + src[q * c + a]; out[d + a] = linear || f2 < 0 ? m / 2 : (m + out[(n + f1) * c + a] + out[(n + f2) * c + a]) / 4; if (acc) { acc[p * c + a] += m; acc[q * c + a] += m; } } }
    if (acc) for (let f = 0; f < F; f++) for (let k = 0; k < 4; k++) { const v = quads[f * 4 + k]; for (let a = 0; a < c; a++) acc[v * c + a] += out[(n + f) * c + a]; }
    for (let v = 0; v < n; v++) { const k = val[v]; for (let a = 0; a < c; a++) out[v * c + a] = !acc || rim[v] ? src[v * c + a] : (acc[v * c + a] / k + (k - 3) * src[v * c + a]) / k; }
    return out;
  };
  return { N, index, run };
}

export const AMP = { chest: .021, shoulders: .018, biceps: .016, triceps: .015, forearms: .005, back: .017, lowback: .009, abs: .0075, obliques: .007, glutes: .014, quads: .016, hamstrings: .014, calves: .014, hipflexors: 0 };
const HER = { chest: .25, shoulders: .42, biceps: .48, triceps: .45, forearms: .3, back: .35, lowback: .7, abs: .75, obliques: .6, glutes: .95, quads: .72, hamstrings: .75, calves: .7, hipflexors: 0 };

/** Clean outlines for the orange highlight: 1 deep inside a muscle, 0 outside. */
const lobe = (u, c, h, t, a, b, skew = 1, soft = .62) => { const s = (t - a) / (b - a); if (s <= 0 || s >= 1) return 0; const w = h * Math.sin(Math.PI * s ** skew) ** soft; return Math.max(0, 1 - ((u - c) / w) ** 2); };
function shapeMask(M, o, at, { X, Y, f, up, B, W, torso, limb, G }) {
  for (const k in at) M[o + at[k]] = Math.min(1, B[o + at[k]]);
  const set = (k, v) => { M[o + at[k]] = Math.max(0, Math.min(1, v)); }, sm = (x, w) => ss(-w, w, x);
  { const bk = ss(.45, .0, f) * torso, lat = bk * sm(Y - (.37 + .30 * X ** 1.6), .035) * sm(.885 - .05 * X - Y, .03) * sm(X - .075, .03), v = (Y - .60) / .46, w = Y < 1.06 ? .05 + .60 * Math.max(0, v) ** 1.7 : .65 - .42 * ss(1.06, 1.3, Y), trap = Math.max(ss(.3, -.05, f), ss(.45, .7, up)) * torso * sm(w - X, .05) * sm(X - .03, .02) * sm(Y - .62, .03) * sm(1.3 - Y, .03); set('back', Math.max(lat, trap)); }
  const wrap = q => q.pa < -Math.PI / 2 ? q.pa + 2 * Math.PI : q.pa;
  if (W.leg > .02 || W.shin > .02) { const q = limb(G.leg), t = q.t, u = q.pa, un = wrap(q), k = Math.min(1, W.leg * 1.6); if (Y < .15) {
    set('quads', k * Math.max(lobe(u, .06, .56, t, -.05, .86, .9), lobe(u, 1.06, .62, t, .02, .9, .95), lobe(u, -.78, .5, t, .3, .97, 1.5)));
    set('hamstrings', k * Math.max(lobe(un, Math.PI - .5, .6, t, .12, .98), lobe(un, Math.PI + .52, .58, t, .12, .98))); } }
  if (W.shin > .02) { const q = limb(G.shin), un = wrap(q); set('calves', Math.min(1, W.shin * 1.5) * Math.max(lobe(un, Math.PI - .62, .78, q.t, -.03, .56, .9), lobe(un, Math.PI + .6, .74, q.t, -.03, .5, .9))); }
  if (W.fore > .02) { const q = limb(G.fore), k = Math.min(1, W.fore * 1.4), un = wrap(q); set('forearms', k * Math.max(lobe(q.pa, 1.0, 1.0, q.t, -.06, .78, .8), lobe(q.pa, -.75, .95, q.t, -.02, .7, .8))); } else set('forearms', 0);
  set('shoulders', M[o + at.shoulders] * ss(.74, .9, X)); set('obliques', M[o + at.obliques] * torso * (1 - ss(.02, .1, W.fore + W.arm)) * (1 - ss(1.12, 1.2, X)));
  set('lowback', torso * ss(.0, .4, -f) * lobe(X, .2, .19, Y, .02, .56));
  if (W.arm > .02) { const q = limb(G.arm), k = Math.min(1, W.arm * 1.5), un = wrap(q); set('biceps', k * lobe(q.pa, .05, 1.15, q.t, .26, .98)); set('triceps', k * Math.max(lobe(un, Math.PI - .62, .86, q.t, .2, .88, .85), lobe(un, Math.PI + .55, .8, q.t, .2, .94, .85))); }
}
/** Neck cords, throat hollow and collarbone. Returns metres of lift (+) or groove (-), and how dark the groove is. */
function neckLines(X, Y, f, up, SX, T) {
  const x = X * SX, y = Y * T, fr = ss(0, .4, f); let d = 0, c = 0;
  const ax = .055 * SX, ay = 1.09 * T, dx = .285 * SX, dy = .31 * T, L = Math.hypot(dx, dy), t = ((x - ax) * dx + (y - ay) * dy) / (L * L), q = ((x - ax) * -dy + (y - ay) * dx) / L;
  const cord = fr * ss(-.02, .12, t) * (1 - ss(.85, 1.1, t)), notch = fr * g(X, 0, .055) * g(Y, 1.115, .042);
  d -= .012 * notch; d += cord * (.011 * g(q, 0, .010) - .006 * g(q, .021, .008)); c = Math.max(.55 * notch, .55 * cord * g(q, .021, .009));
  const v = (Y - (1.075 + .115 * X + .018 * Math.sin(X * Math.PI * 1.25))) * T, k = ss(.05, .13, X) * (1 - ss(.62, .92, X)), top = ss(-.25, .2, f + .3 * up), h = ss(.15, .6, f) * (1 - ss(.55, .85, up)) * g(X, .36, .15);
  d += .0125 * k * top * (1 - .7 * ss(.6, .9, up)) * g(v, 0, .0085) - .0095 * k * fr * g(v, -.024, .012) - .013 * h * g(v, .026, .014);
  return [d, Math.max(c, .8 * k * fr * g(v, -.019, .010), .7 * h * g(v, .022, .012))];
}
/** For each vertex: how much each muscle bulges (0-1), where the grooves between muscles run, and the clothing. */
export function sculpt({ pos, nrm, N, weight, J, sex, regions }) {
  const R = regions.length, B = new Float32Array(N * R), M = new Float32Array(N * R), cut = new Float32Array(N), side = new Float32Array(N), uv = new Float32Array(N * 3), def = new Float32Array(N), defCut = new Float32Array(N), at = Object.fromEntries(regions.map((r, i) => [r, i]));
  const yH = J['upperleg01.L'][1], T = J['upperarm01.L'][1] - yH, SX = J['upperarm01.L'][0];
  const rel = (n, m, s) => { const a = J[n + s].slice(0, 3), b = J[m + s].slice(0, 3), d = b.map((x, i) => x - a[i]), L = Math.hypot(...d); return { a, d: d.map(x => x / L), L }; };
  const seg = {}; for (const s of ['.L', '.R']) seg[s] = { arm: rel('upperarm01', 'lowerarm01', s), fore: rel('lowerarm01', 'wrist', s), leg: rel('upperleg01', 'lowerleg01', s), shin: rel('lowerleg01', 'foot', s) };
  for (let i = 0; i < N; i++) {
    const p = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]], n = [nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2]], k = p[0] >= 0 ? 1 : -1, s = k > 0 ? '.L' : '.R', X = Math.abs(p[0]) / SX, Y = (p[1] - yH) / T, f = n[2], b = -n[2], G = seg[s];
    uv[i * 3] = p[0] / SX; uv[i * 3 + 1] = Y; uv[i * 3 + 2] = f;
    if (Y > .9 && Y < 1.5 && X < 1.2) [def[i], defCut[i]] = neckLines(X, Y, f, n[1], SX, T);
    const W = weight(i, s), put = (r, v) => { const q = i * R + at[r]; if (v > B[q]) B[q] = Math.min(1.25, v); }; let c = 0; const groove = v => { if (v > c) c = v; };
    // Where on a limb: t along it, and the direction the skin faces (front, outside).
    const limb = q => { const v = [p[0] - q.a[0], p[1] - q.a[1], p[2] - q.a[2]], t = (v[0] * q.d[0] + v[1] * q.d[1] + v[2] * q.d[2]) / q.L, z = [-q.d[2] * q.d[0], -q.d[2] * q.d[1], 1 - q.d[2] * q.d[2]], l = Math.hypot(...z), fr = (n[0] * z[0] + n[1] * z[1] + n[2] * z[2]) / l, o = [q.d[1] * z[2] - q.d[2] * z[1], q.d[2] * z[0] - q.d[0] * z[2], q.d[0] * z[1] - q.d[1] * z[0]], ou = -k * (n[0] * o[0] + n[1] * o[1] + n[2] * o[2]) / l; const vz = (v[0] * z[0] + v[1] * z[1] + v[2] * z[2]) / l, vo = -k * (v[0] * o[0] + v[1] * o[1] + v[2] * o[2]) / l; return { t, fr, ou: ou, ph: Math.atan2(ou, fr), pa: Math.atan2(vo, vz) }; };
    const torso = 1 - ss(.35, .8, W.arm + W.fore);
    if (torso > 0 && Y > -.35 && Y < 1.35) {
      // Chest
      const Yb = .672 - .035 * Math.sin(Math.PI * Math.min(1, Math.max(0, (X - .05) / .85))) + .13 * ss(.62, 1.02, X), v = (Y - Yb) / (.99 - Yb), fr = ss(.05, .42, f);
      put('chest', torso * fr * ss(.015, .13, X) * (1 - ss(.95, 1.12, X)) * ss(-.02, .13, v) * (1 - .8 * ss(.38, 1.08, v)));
      groove(torso * fr * g(Y, Yb - .006, .017) * ss(.1, .22, X) * (1 - ss(.82, 1, X)) * .95); groove(fr * g(X, 0, .036) * ss(.66, .72, Y) * (1 - ss(.88, .98, Y)) * .7);
      groove(torso * fr * g(Y, 1.0, .02) * ss(.12, .3, X) * (1 - ss(.7, .9, X)) * .35); // under the collarbone
      // Abs: three pairs of blocks and a flat lower panel
      const rows = [.09, .325, .438, .545, .65], ar = ss(.25, .55, f); for (let q = 0; q < 4; q++) put('abs', ar * hump(Y, rows[q] + .004, rows[q + 1] - .004, .5) * hump(X, .02, .37 - (q ? 0 : .05), .42) * (q ? 1 : .55));
      const inA = ar * (1 - ss(.33, .4, X)); for (let q = 1; q < 4; q++) groove(inA * g(Y, rows[q], .0125) * .85);
      groove(ar * g(X, 0, .03) * ss(.12, .24, Y) * (1 - ss(.62, .68, Y)) * .8); groove(ss(.1, .4, f) * g(X, .4 - .05 * ss(.3, .1, Y), .034) * ss(.1, .22, Y) * (1 - ss(.6, .67, Y)) * .75);
      // Side abs, the finger-like muscles on the ribs, and the V line at the hips
      put('obliques', torso * ss(-.45, -.05, f) * (1 - ss(.8, .97, f)) * ss(.43, .55, X) * hump(Y, .1, .52, .6));
      for (let q = 0; q < 4; q++) put('obliques', torso * ss(-.05, .3, f) * g(X, .72 + .035 * q, .11) * g(Y, .47 + .064 * q + .12 * (X - .74), .019) * .95);
      const vx = X - .54, vy = (Y - .1) - .43 * vx; groove(ss(-.1, .3, f) * g(vy, 0, .022) * ss(.18, .32, X) * (1 - ss(.8, .95, X)) * .7);
      // Back
      const bk = ss(.05, .5, b); put('back', torso * ss(.3, -.25, f) * ss(.5, .85, X) * ss(.36, .6, Y) * (1 - ss(.82, .98, Y)));
      put('back', torso * bk * g(X, .52, .3) * g(Y, .83, .17) * .95); put('back', ss(-.1, .5, n[1]) * ss(.12, .3, X) * (1 - ss(.62, .92, X)) * ss(1, 1.08, Y) * (1 - ss(1.22, 1.32, Y)) * .95); put('back', bk * g(X, .14, .12) * hump(Y, .62, 1.2, .7) * .7);
      groove(bk * g(X, 0, .05) * ss(.05, .2, Y) * (1 - ss(1, 1.12, Y))); groove(torso * bk * g(X, .3 + .2 * (1 - Y), .045) * ss(.62, .72, Y) * (1 - ss(.93, 1.02, Y)) * .55); groove(torso * bk * g(Y, .67 + .16 * (X - .5), .025) * ss(.35, .5, X) * (1 - ss(.75, .95, X)) * .45);
      put('lowback', bk * g(X, .17, .11) * hump(Y, .02, .6, .6));
      put('hipflexors', ss(.05, .5, f) * g(X, .52 - .5 * Y, .2) * hump(Y, -.24, .2, .8) * .8);
    }
    if (Y > -.45 && Y < .4 && W.arm < .2) { const e = ((X - .44) / .6) ** 2 + ((Y - .0) / .27) ** 2; put('glutes', ss(-.05, .35, b) * Math.sqrt(Math.max(0, 1 - e))); groove(ss(.2, .6, b) * g(X, 0, .06) * hump(Y, -.25, .2) * .8); }
    if (W.arm + W.sh > .02 && X > .55 && Y > .1) {
      const q = limb(G.arm), t = q.t, a = Math.min(1, W.arm + W.sh), wa = ss(.2, .75, W.arm);
      put('shoulders', a * ss(-.36, -.05, t) * (1 - ss(.2, .47, t)) * ss(-.55, .05, q.ou) * (1 - .22 * (g(q.ph, .55, .13) + g(q.ph, 2.35, .16))));
      groove(a * ss(.1, .5, q.fr) * g(t, -.17 + .1 * (1 - q.fr), .045) * ss(.78, .9, Y) * .7); groove(wa * ss(-.1, .3, q.ou) * g(t, .43 - .07 * Math.abs(q.fr), .035) * .75);
      put('biceps', wa * ss(-.05, .55, q.fr) * hump(t, .3, .97, .85)); put('triceps', wa * ss(-.05, .5, -q.fr) * (hump(t, .24, .82, .75) * (1 - .3 * g(q.ph, Math.PI, .25) * ss(.5, .62, t))));
      groove(wa * g(q.fr, -.06, .17) * hump(t, .4, .95, .5) * .8); groove(wa * ss(.4, .8, -q.fr) * g(t, .8, .045) * .5);
    }
    if (W.fore > .05) { const q = limb(G.fore), t = q.t; put('forearms', W.fore * ss(-.02, .24, t) * (1 - ss(.3, .8, t)) * (.7 + .3 * q.ou)); groove(W.fore * g(q.ph, .6, .16) * hump(t, .05, .65, .7) * .4); }
    if (W.leg > .05 && Y < .15) {
      const q = limb(G.leg), t = q.t, u = q.ph, un = u < -Math.PI / 2 ? u + 2 * Math.PI : u;
      put('quads', W.leg * g(u, 0, .5) * hump(t, .08, .88, .7)); put('quads', W.leg * g(u, 1.12, .55) * hump(t, .12, .9, .7)); put('quads', W.leg * g(u, -.8, .48) * g(t, .79, .125) * 1.15);
      groove(W.leg * g(u, .52 + .08 * t, .12) * hump(t, .3, .86, .8) * .5); groove(W.leg * g(u, -.42, .12) * hump(t, .5, .86, .9) * .3); groove(W.leg * ss(.3, .7, q.fr) * g(t, .93, .02) * .25);
      put('hamstrings', W.leg * (g(un, Math.PI - .48, .42) + g(un, Math.PI + .5, .42)) * hump(t, .16, .93, .75)); groove(W.leg * (g(un, Math.PI, .13) * hump(t, .4, .98, .7) * .5 + g(u, 1.85, .16) * hump(t, .25, .9, .6) * .6));
    }
    if (W.shin > .05) { const q = limb(G.shin), t = q.t, un = q.ph < -Math.PI / 2 ? q.ph + 2 * Math.PI : q.ph; put('calves', W.shin * (g(un, Math.PI - .55, .48) * hump(t, -.02, .5, .8) + g(un, Math.PI + .55, .5) * hump(t, -.02, .56, .8))); groove(W.shin * g(un, Math.PI, .14) * hump(t, .08, .55, .7) * .55); groove(W.shin * ss(.2, .7, -q.fr) * g(t, .53, .03) * .5); groove(W.shin * g(un, 1.35, .15) * hump(t, .1, .55, .9) * .2); }
    shapeMask(M, i * R, at, { X, Y, f, up: n[1], B, W, torso, limb, G });
    const cl = X < 1.6 && Y > -.4 && Y < .2 ? 1 : sex === 'female' && Y > .5 && Y < .86 && X < 1.05 ? 1 : 0; cut[i] = Math.min(1, c) * (1 - .85 * cl); side[i] = ss(.55, .95, X) * torso * hump(Y, .4, .98, .7) * (1 - ss(.35, .8, f));
  }
  const amp = Float32Array.from(regions, r => AMP[r] * (sex === 'female' ? HER[r] : 1)); return { B, M, cut, side, uv, amp, def, defCut };
}
