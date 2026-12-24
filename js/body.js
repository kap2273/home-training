// The 3D person: loads the body, shapes it (weight + each muscle), poses it with inverse kinematics and draws it.
import * as T from '../vendor/three.module.js';
import { MOVES } from './moves.js';
import { bodyMaterial, studio } from './look.js';
import { subdivider, sculpt } from './sculpt.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = () => new T.Quaternion(), X = V(1), rad = Math.PI / 180;
const rx = d => Q().setFromAxisAngle(X, d * rad), lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let data, bufs, R, scene, cam, mesh, geo, skel, bones, bi, props, key, ground;
let sub, skinD, forms = {}, base3, shape = null, J, D, glowMap = {};

export async function load() {
  const [j, b] = await Promise.all([fetch(new URL('../body/body.json', import.meta.url)).then(r => r.json()), fetch(new URL('../body/body.bin', import.meta.url)).then(r => { if (!r.ok) throw Error('body'); return r.arrayBuffer(); })]);
  const types = { Int16Array, Uint8Array, Uint16Array, Int8Array };
  data = j; bufs = j.buffers.map(o => new types[o.type](b, o.off, o.len)); bi = Object.fromEntries(j.bones.map((n, i) => [n, i]));
  R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: true });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; 
  scene = new T.Scene(); cam = new T.PerspectiveCamera(24, 1, .1, 40);
  key = studio(R, scene);
  sub = subdivider(bufs[data.quads], data.count); base3 = new Float32Array(data.count * 3);
  const bc = data.bones.length, dense = new Float32Array(data.count * bc), si = bufs[data.skinIndex], sw = bufs[data.skinWeight]; for (let i = 0; i < data.count; i++) for (let k = 0; k < 4; k++) dense[i * bc + si[i * 4 + k]] += sw[i * 4 + k] / 255;
  skinD = sub.run(dense, bc, undefined, true); const n = sub.N, sI = new Uint8Array(n * 4), sW = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { let t = 0; for (let k = 0; k < 4; k++) { let b = 0, v = -1; for (let j = 0; j < bc; j++) { const x = skinD[i * bc + j]; if (x > v && !(k > 0 && (sI[i * 4] === j || (k > 1 && sI[i * 4 + 1] === j) || (k > 2 && sI[i * 4 + 2] === j)))) { v = x; b = j; } } sI[i * 4 + k] = b; sW[i * 4 + k] = v; t += v; } for (let k = 0; k < 4; k++) sW[i * 4 + k] /= t; }
  geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('normal', new T.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('rp', new T.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('glow', new T.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('cut', new T.BufferAttribute(new Float32Array(n), 1));
  geo.setAttribute('skinIndex', new T.BufferAttribute(sI, 4)); geo.setAttribute('skinWeight', new T.BufferAttribute(sW, 4)); geo.setIndex(new T.BufferAttribute(sub.index, 1));
  geo.setAttribute('ao', new T.BufferAttribute(new Float32Array(n), 1));
  const mat = bodyMaterial();
  mesh = new T.SkinnedMesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
  bones = data.bones.map(() => new T.Bone()); skel = new T.Skeleton(bones, bones.map(() => new T.Matrix4())); bones.forEach(b => scene.add(b)); mesh.bind(skel, new T.Matrix4()); scene.add(mesh);
  props = new T.Group(); scene.add(props);
  ground = new T.Mesh(new T.PlaneGeometry(12, 12), new T.ShadowMaterial({ opacity: .42 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  return true;
}
export const ok = () => !!mesh;

// ---- Shape: a grid of 3 muscle x 3 weight bodies gives the overall build; sculpted muscles go on top ----
export const SLOPE = { fill: .018, wide: .044, drop: .010 };
const armShare = b => { const k = /^(upperarm|lowerarm|wrist|finger|metacarpal|thumb|hand)/.test(b) ? 1 : /^shoulder01/.test(b) ? .75 : /^clavicle/.test(b) ? .35 : 0; return b.endsWith('.L') ? k : -k; }; // how far each bone moves outward as the shoulders broaden
function form(sex) {
  if (forms[sex]) return forms[sex];
  const S = data.sexes[sex], mid = Float32Array.from(bufs[S.pos[4]], x => x * data.scale * 2), pos = sub.run(mid, 3), t = new T.BufferGeometry(); t.setAttribute('position', new T.BufferAttribute(pos, 3)); t.setIndex(geo.index); t.computeVertexNormals();
  const nrm = t.attributes.normal.array, bc = data.bones.length, J0 = S.joints[4], ids = s => Object.fromEntries(Object.entries({ arm: ['upperarm01' + s], fore: ['lowerarm01' + s, 'lowerarm02' + s], sh: ['shoulder01' + s, 'clavicle' + s], leg: ['upperleg01' + s], shin: ['lowerleg01' + s] }).map(([k, v]) => [k, v.map(n => bi[n])])), id = { '.L': ids('.L'), '.R': ids('.R') };
  const weight = (i, s) => { const o = {}; for (const k in id[s]) { let v = 0; for (const b of id[s][k]) v += skinD[i * bc + b]; o[k] = v; } return o; };
  const f = sculpt({ pos, nrm, N: sub.N, weight, J: J0, sex, regions: data.regions });
  f.arm = new Float32Array(sub.N); f.armW = new Float32Array(sub.N); data.bones.forEach((b, j) => { const k = armShare(b); if (k) for (let i = 0; i < sub.N; i++) { const v = skinD[i * bc + j] * k; f.arm[i] += v; f.armW[i] += Math.abs(v); } });
  f.ao = sub.run(Float32Array.from(bufs[S.ao], x => x / 255), 1, undefined, true);
  f.nrm = nrm; f.grow = sub.run(Float32Array.from(bufs[S.grow], x => x / 255), data.regions.length, undefined, true); f.headN = sub.run(Float32Array.from(bufs[S.headN]), 3, undefined, true);
  for (let i = 0; i < sub.N; i++) { // the head is one clean surface, so its soft shading comes from its direction only
    const n = Math.hypot(f.headN[i * 3], f.headN[i * 3 + 1], f.headN[i * 3 + 2]) / 126; if (n < .02) continue; const y = clamp((f.headN[i * 3 + 1] / 126 / n + .95) / .8, 0, 1), k = clamp((n - .1) / .6, 0, 1); f.ao[i] = lerp(f.ao[i], .5 + .45 * y * y * (3 - 2 * y), k); }
  { // the neck runs down into the shoulders in one slope: fill the corner beside the neck, lower the shelf next to it
    const SX = J0['upperarm01.L'][0], yh = J0['upperleg01.L'][1], T = J0['upperarm01.L'][1] - yh, k = sex === 'male' ? 1 : .75, G = SLOPE; f.slope = [];
    for (let i = 0; i < sub.N; i++) { const o = i * 3, x = Math.abs(pos[o]), y = pos[o + 1] - yh, z = pos[o + 2]; if (y < .95 * T || y > 1.5 * T || x > 1.3 * SX) continue; const hd = clamp(1 - 2 * Math.hypot(f.headN[o], f.headN[o + 1], f.headN[o + 2]) / 126, 0, 1), e = (v, w) => Math.exp(-((v / w) ** 2));
      const a = k * hd * G.fill * e(Math.hypot(x - .43 * SX, y - 1.25 * T), G.wide) * e(z + .005, .06), t = clamp((y / T - 1.0) / .14, 0, 1), d = k * G.drop * e(x / SX - .74, .2) * t * t * (3 - 2 * t); if (a + d > .0001) f.slope.push([i, Math.sign(pos[o]) * a * .6, a * .8 - d]); } }
  return forms[sex] = f;
}
/** Evens out the skin between the neck, collarbones and shoulders, where several muscles meet. */
function relax(F, out) {
  if (!F.zone) {
    const n = sub.N, nb = Array.from({ length: n }, () => new Set()), ix = sub.index; for (let i = 0; i < ix.length; i += 3) for (let k = 0; k < 3; k++) { const a = ix[i + k], b = ix[i + (k + 1) % 3]; nb[a].add(b); nb[b].add(a); }
    const st = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, ids = [], w = [], list = [], bone = [];
    for (let i = 0; i < n; i++) { const X = Math.abs(F.uv[i * 3]), Y = F.uv[i * 3 + 1], f = F.uv[i * 3 + 2], z = st(.86, .97, Y) * (1 - st(1.0, 1.25, X)) * (1 - st(1.34, 1.42, Y)) * st(-.9, -.3, f); if (z < .01) continue; ids.push(i); w.push(z); list.push([...nb[i]]); bone.push(Math.exp(-(((Y - (1.075 + .05 * X)) / .022) ** 2)) * st(.1, .22, X) * (1 - st(.62, .85, X)) * st(.1, .5, f)); }
    F.zone = { ids, w, list, bone };
    for (const v of [F.def, F.defCut]) for (let k = 0; k < 2; k++) { const t = list.map(l => l.reduce((a, j) => a + v[j], 0) / l.length); ids.forEach((i, q) => { v[i] += (t[q] - v[i]) * .6; }); } // soften, so the lines never follow the mesh in steps
  }
  const { ids, w, list, bone } = F.zone, t = new Float32Array(ids.length * 3);
  for (let k = 0; k < 14; k++) {
    for (let q = 0; q < ids.length; q++) { const l = list[q]; let x = 0, y = 0, z = 0; for (const j of l) { x += out[j * 3]; y += out[j * 3 + 1]; z += out[j * 3 + 2]; } t[q * 3] = x / l.length; t[q * 3 + 1] = y / l.length; t[q * 3 + 2] = z / l.length; }
    for (let q = 0; q < ids.length; q++) { const o = ids[q] * 3, a = w[q] * .7; for (let c = 0; c < 3; c++) out[o + c] += (t[q * 3 + c] - out[o + c]) * a; }
  }
  return bone;
}
const PARTS = ['position', 'normal', 'cut', 'rp', 'ao'], recent = new Map(); // the last few bodies, so switching between them is instant
export function setShape(s) {
  const k = JSON.stringify(s); if (k === shape) return; shape = k;
  const old = recent.get(k); if (old) { recent.delete(k); recent.set(k, old); PARTS.forEach((p, i) => { geo.attributes[p].array.set(old.a[i]); geo.attributes[p].needsUpdate = true; }); mesh.material.userData.top.value = s.sex === 'female' ? 1 : 0; J = old.J; measure(); return; }
  const S = data.sexes[s.sex], F = form(s.sex), n0 = data.count, n = sub.N, rs = data.regions, C = rs.length, g0 = bufs[S.grow], P = S.pos.map(i => bufs[i]), out = geo.attributes.position.array, q = data.scale;
  const w = clamp(s.w, 0, 1) * 2, wi = Math.min(1, Math.floor(w)), wf = w - wi, vals = rs.map(r => clamp(s.m[r] ?? s.base, 0, 1)), mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const src = vals.map((v, r) => rs[r] === 'forearms' ? v * .55 : /ceps$/.test(rs[r]) ? v * .85 : v), broad = (s.sex === 'male' ? .03 : .01) * (vals[rs.indexOf('shoulders')] + vals[rs.indexOf('back')]) / 2;
  for (let i = 0; i < n0; i++) {
    let m = 0, tot = 0; for (let r = 0; r < C; r++) { const g = g0[i * C + r]; m += g * src[r]; tot += g; }
    m = (m + Math.max(0, 255 - tot) * mean) / Math.max(255, tot) * (s.sex === 'male' ? 1.9 : 1.45); const mi = Math.min(1, Math.floor(m)), mf = m - mi;
    for (let a = 0; a < 3; a++) { const v = i * 3 + a, g = (x, y) => x === 1 && y === 1 ? 0 : P[x * 3 + y][v]; base3[v] = P[4][v] * q * 2 + q * lerp(lerp(g(mi, wi), g(mi, wi + 1), wf), lerp(g(mi + 1, wi), g(mi + 1, wi + 1), wf), mf); }
  }
  sub.run(base3, 3, out);
  const cut = geo.attributes.cut.array, lean = 1 - .8 * clamp((s.w - .25) / .75, 0, 1), am = vals.map((v, r) => v ** 1.1 * F.amp[r]), wide = (s.sex === 'male' ? .02 : .009) * vals[rs.indexOf('back')];
  for (let i = 0; i < n; i++) {
    let d = 0, m = 0, t = 0; for (let r = 0; r < C; r++) { const o = i * C + r; d += F.B[o] * am[r]; m += F.grow[o] * vals[r]; t += F.grow[o]; }
    m = t > .05 ? m / t : mean; const c = F.cut[i] * Math.min(1, m * 1.25) ** 1.25 * lean; cut[i] = c; d -= c * (s.sex === 'male' ? .0048 : .0034);
    const o = i * 3; out[o] += F.nrm[o] * d + Math.sign(F.uv[o]) * wide * F.side[i] * (1 - F.armW[i]) + F.arm[i] * broad; out[o + 1] += F.nrm[o + 1] * d; out[o + 2] += F.nrm[o + 2] * d;
  }
  for (const [i, x, y] of F.slope) { out[i * 3] += x; out[i * 3 + 1] += y; }
  { relax(F, out); const mm = clamp(mean * 1.3, 0, 1), k = (.5 + .5 * mm) * (.35 + .65 * lean) * (s.sex === 'male' ? 1 : .6), kc = (.45 + .55 * mm) * lean;
    F.zone.ids.forEach((i, q) => { const o = i * 3, hd = clamp(1 - 1.6 * Math.hypot(F.headN[o], F.headN[o + 1], F.headN[o + 2]) / 126, 0, 1); for (let a = 0; a < 3; a++) out[o + a] += F.nrm[o + a] * F.def[i] * k * hd; cut[i] = Math.max(cut[i] * (1 - F.zone.w[q]), F.defCut[i] * kc * hd); }); }
  geo.attributes.rp.array.set(F.uv); geo.attributes.ao.array.set(F.ao); geo.attributes.ao.needsUpdate = true; geo.attributes.position.needsUpdate = geo.attributes.rp.needsUpdate = geo.attributes.cut.needsUpdate = true; geo.computeVertexNormals();
  const N = geo.attributes.normal.array; for (let i = 0; i < n; i++) { const o = i * 3, h = Math.min(1, Math.hypot(F.headN[o], F.headN[o + 1], F.headN[o + 2]) / 126); if (h > .02) { let l = 0; for (let a = 0; a < 3; a++) { N[o + a] = N[o + a] * (1 - h) + F.headN[o + a] / 127; l += N[o + a] ** 2; } l = Math.sqrt(l) || 1; for (let a = 0; a < 3; a++) N[o + a] /= l; } }
  mesh.material.userData.top.value = s.sex === 'female' ? 1 : 0;
  const mm = mean * (s.sex === 'male' ? 1.9 : 1.45), mi = Math.min(1, Math.floor(mm)), mf = mm - mi; J = {};
  for (const b of data.bones) { const g = (x, y) => S.joints[x * 3 + y][b]; const v = [0, 1, 2, 3, 4, 5].map(a => lerp(lerp(g(mi, wi)[a], g(mi, wi + 1)[a], wf), lerp(g(mi + 1, wi)[a], g(mi + 1, wi + 1)[a], wf), mf)); { const o = armShare(b) * broad; v[0] += o; v[3] += o; } J[b] = V(v[0], v[1], v[2]); J[b].tail = V(v[3], v[4], v[5]); }
  recent.set(k, { a: PARTS.map(p => geo.attributes[p].array.slice()), J }); if (recent.size > 4) recent.delete(recent.keys().next().value);
  measure();
}
/** Limb lengths and rest directions, measured from the current body. */
function measure() {
  const out = geo.attributes.position.array, n = sub.N;
  let low = 9; for (let i = 1; i < n * 3; i += 3) if (out[i] < low) low = out[i];
  const d = (a, b) => J[a].distanceTo(J[b]), ball = J['toe1-1.L'].clone().sub(J['foot.L']);
  D = { thigh: d('upperleg01.L', 'lowerleg01.L'), shin: d('lowerleg01.L', 'foot.L'), upper: d('upperarm01.L', 'lowerarm01.L'), fore: d('lowerarm01.L', 'wrist.L'), sh: J['upperarm01.L'].y - J['upperleg01.L'].y, shX: J['upperarm01.L'].x, hipX: J['upperleg01.L'].x, ank: J['foot.L'].y - low, ballY: -ball.y, ballZ: ball.z, wrist: .032 };
  D.leg = D.thigh + D.shin; D.arm = D.upper + D.fore; D.hip = D.ank + D.leg * .998; D.toe = D.ank - D.ballY;
  setGlow(glowMap, true); restFrames();
}
export function setGlow(map, force) {
  if (!force && map === glowMap) return; glowMap = map || {};
  if (!shape) return; const g = form(JSON.parse(shape).sex).M, a = geo.attributes.glow.array, R = data.regions.length, u = data.regions.map(r => glowMap[r] || 0);
  // glow = how far inside the working muscle (the edge is drawn sharp), how hard it works, and the part that shows through the shorts
  const under = data.regions.map(r => /^(glutes|hipflexors|chest|back)$/.test(r));
  for (let i = 0; i < sub.N; i++) { let m = 0, l = 0, w = 0, g0 = 0; for (let r = 0; r < R; r++) if (u[r]) { const v = g[i * R + r]; m = Math.max(m, v); const k = v * v * u[r]; l += k * u[r]; w += k; if (under[r]) g0 = Math.max(g0, v); } a[i * 3] = m; a[i * 3 + 1] = w ? l / w : 0; a[i * 3 + 2] = g0; } geo.attributes.glow.needsUpdate = true;
}

// ---- Posing ----
const frame = (dir, pole) => { const y = dir.clone().normalize(), z = pole.clone().addScaledVector(y, -pole.dot(y)); if (z.lengthSq() < 1e-8) z.set(y.y, y.z, y.x).cross(y); z.normalize(); return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y, z), y, z)); };
let F;
function restFrames() {
  F = {};
  for (const [s, k] of [['.L', 1], ['.R', -1]]) {
    const a = J['upperarm01' + s], e = J['lowerarm01' + s], w = J['wrist' + s], u = e.clone().sub(a), f = w.clone().sub(e), out = e.clone().sub(a.clone().lerp(w, D.upper / D.arm));
    const fd = J['finger3-1' + s].clone().sub(w), across = J['finger2-1' + s].clone().sub(J['finger5-1' + s]), palm = V().crossVectors(across, fd).multiplyScalar(k).normalize(); if (palm.dot(V(-k, -1, 0)) < 0) palm.negate();
    const hip = J['upperleg01' + s], kn = J['lowerleg01' + s], an = J['foot' + s];
    F[s] = { up: frame(u, out).invert(), fo: frame(f, out).invert(), hand: frame(fd, palm).invert(), fd: fd.normalize(), palm, th: frame(kn.clone().sub(hip), V(0, 0, 1)).invert(), sh: frame(an.clone().sub(kn), V(0, 0, 1)).invert() };
  }
}
function ik(a, t, l1, l2, hint) {
  const d = t.clone().sub(a), len = clamp(d.length(), Math.abs(l1 - l2) + .01, l1 + l2 - .0005); d.normalize();
  const x = (l1 * l1 - l2 * l2 + len * len) / (2 * len), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = hint.clone().addScaledVector(d, -hint.dot(d)).normalize();
  return { mid: a.clone().addScaledVector(d, x).addScaledVector(p, h), end: a.clone().addScaledVector(d, len), pole: p };
}
const parent = n => { if (/^clavicle/.test(n)) return 'spine01'; if (/^upperleg/.test(n)) return 'root'; const s = n.slice(-2), i = n.match(/^finger(\d)-(\d)/); if (i) return +i[2] > 1 ? `finger${i[1]}-${i[2] - 1}${s}` : 'wrist' + s;
  return ({ root: '', spine05: 'root', spine04: 'spine05', spine03: 'spine04', spine02: 'spine03', spine01: 'spine02', neck01: 'spine01', neck02: 'neck01', neck03: 'neck02', head: 'neck03' })[n] ?? ({ shoulder01: 'clavicle', upperarm01: 'shoulder01', lowerarm01: 'upperarm01', lowerarm02: 'lowerarm01', wrist: 'lowerarm02', lowerleg01: 'upperleg01', foot: 'lowerleg01', 'toe1-1': 'foot' })[n.slice(0, -2)] + s; };
/* Pose: p [x,y,z] hip centre; pitch/roll/yaw of the pelvis; bend/side/twist added at the chest; head pitch relative to the chest.
   Each of aL aR: at [x,y,z] wrist, el [x,y,z] elbow direction, hand 'floor'|'grip'|'', fd finger direction, pn palm direction.
   Each of lL lR: at ankle, kn knee direction, fp foot pitch (0 flat) or fr pitch relative to shin, tp toe pitch. */
function apply(q) {
  const P = {}, B = {}, put = n => { const p = parent(n); P[n] = P[p].clone().add(J[n].clone().sub(J[p]).applyQuaternion(B[p])); };
  const E = (p = 0, y = 0, r = 0) => Q().setFromEuler(new T.Euler(p * rad, y * rad, r * rad, 'YXZ'));
  const R0 = E(q.pitch, q.yaw, q.roll), Rp = R0.clone().multiply(E(0, q.spin || 0, 0)), Rc = R0.clone().multiply(E(q.bend, q.twist, q.side)), Rh = Rc.clone().multiply(E(q.head || 0, q.look || 0, 0));
  const hc = V(0, J['upperleg01.L'].y, J['upperleg01.L'].z);
  B.root = Rp; P.root = V(...q.p).add(J.root.clone().sub(hc).applyQuaternion(Rp));
  for (const [n, t] of [['spine05', .15], ['spine04', .4], ['spine03', .65], ['spine02', .88], ['spine01', 1]]) { put(n); B[n] = Rp.clone().slerp(Rc, t); }
  for (const [n, t] of [['neck01', .3], ['neck02', .6], ['neck03', .85], ['head', 1]]) { put(n); B[n] = Rc.clone().slerp(Rh, t); }
  for (const [s, k] of [['.L', 1], ['.R', -1]]) {
    const A = q['a' + s[1]], f = F[s], at = V(...A.at), hint = V(...A.el);
    put('clavicle' + s);
    // The collarbone follows part of the way when an arm is raised or reaches.
    const rest = V(k * .72, -.69, .05).applyQuaternion(Rc), sh0 = P['clavicle' + s].clone().add(J['upperarm01' + s].clone().sub(J['clavicle' + s]).applyQuaternion(Rc)), want = at.clone().sub(sh0).normalize();
    const up = clamp(want.dot(V(0, 1, 0).applyQuaternion(Rc)), -1, 1), fw = want.dot(V(0, 0, 1).applyQuaternion(Rc));
    const lift = Math.max(0, up + .15) * 26 + (A.shrug || 0), rot = E(0, -k * clamp(fw, -.7, .9) * 9, k * lift);
    B['clavicle' + s] = Rc.clone().multiply(rot); put('shoulder01' + s); B['shoulder01' + s] = B['clavicle' + s].clone(); put('upperarm01' + s);
    const S = P['upperarm01' + s], r = ik(S, at, D.upper, D.fore, hint);
    B['upperarm01' + s] = frame(r.mid.clone().sub(S), r.pole).multiply(f.up);
    B['shoulder01' + s] = B['clavicle' + s].clone().slerp(B['upperarm01' + s], .42);
    put('lowerarm01' + s); const fdir = r.end.clone().sub(r.mid).normalize(), Rf = frame(fdir, r.pole).multiply(f.fo);
    let Rw = Rf.clone(); if (A.hand) { const fd = V(...(A.fd || [0, 0, 1])), pn = V(...(A.pn || [0, -1, 0])); Rw = frame(fd, pn).multiply(f.hand); }
    const rel = Rw.clone().multiply(Rf.clone().invert()), pr = V(rel.x, rel.y, rel.z).dot(fdir), tw = Q().set(fdir.x * pr, fdir.y * pr, fdir.z * pr, rel.w); tw.length() < 1e-4 ? tw.identity() : tw.normalize();
    B['lowerarm01' + s] = Q().slerp(tw, .25).multiply(Rf); put('lowerarm02' + s); B['lowerarm02' + s] = Q().slerp(tw, .7).multiply(Rf);
    P['wrist' + s] = r.end; B['wrist' + s] = Rw;
    const palm = f.palm.clone().applyQuaternion(Rw), fw2 = f.fd.clone().applyQuaternion(Rw), ax = V().crossVectors(fw2, palm).normalize();
    for (let g = 1; g <= 5; g++) for (let j = 1; j <= 3; j++) {
      const n = `finger${g}-${j}${s}`; if (!J[n]) continue; put(n); let rr = Rw.clone();
      if (A.hand === 'floor') { const d = J[n].tail.clone().sub(J[n]).applyQuaternion(Rw).normalize(), fl = d.clone().addScaledVector(palm, -d.dot(palm) * (g === 1 ? .8 : 1)).normalize(); rr = Q().setFromUnitVectors(d, fl).multiply(Rw); }
      else if (A.hand === 'rest') rr = Q().setFromAxisAngle(ax, (g === 1 ? [4, 10, 14] : [14 + g * 2, 34 + g * 3, 50 + g * 3])[j - 1] * rad).multiply(Rw);
      else if (A.hand === 'grip') rr = Q().setFromAxisAngle(ax, (g === 1 ? [10, 30, 45] : [55, 125, 165])[j - 1] * rad).multiply(Rw);
      B[n] = rr;
    }
    const L = q['l' + s[1]]; put('upperleg01' + s); const H = P['upperleg01' + s], l = ik(H, V(...L.at), D.thigh, D.shin, V(...L.kn));
    B['upperleg01' + s] = frame(l.mid.clone().sub(H), l.pole).multiply(f.th); put('lowerleg01' + s);
    B['lowerleg01' + s] = frame(l.end.clone().sub(l.mid), l.pole).multiply(f.sh); put('foot' + s);
    const yaw = Q().setFromAxisAngle(V(0, 1, 0), (L.fy ?? k * 8) * rad), Fr = L.fr !== undefined ? B['lowerleg01' + s].clone().multiply(rx(L.fr)) : yaw.clone().multiply(rx(L.fp || 0));
    B['foot' + s] = Fr; put('toe1-1' + s); B['toe1-1' + s] = L.tp !== undefined ? yaw.clone().multiply(rx(L.tp)) : Fr;
  }
  data.bones.forEach((n, i) => {
    const b = bones[i], h = J[n]; b.quaternion.copy(B[n]); b.position.copy(P[n]).sub(h.clone().applyQuaternion(B[n])); b.updateMatrixWorld(true);
  });
  for (const m of props.children) if (m.fit) m.fit(P, B); else if (m.band) { const h = P['wrist' + m.band.s].clone().add(V(0, 0, .07)), g = m.band.a.clone().sub(h); m.position.copy(h).addScaledVector(g, .5); m.scale.y = g.length(); m.quaternion.setFromUnitVectors(V(0, 1, 0), g.normalize()); }
  return P;
}
const mix = (a, b, t) => typeof a === 'number' ? lerp(a, b ?? a, t) : Array.isArray(a) ? a.map((x, i) => lerp(x, b[i], t)) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map(k => [k, b && k in b ? mix(a[k], b[k], t) : a[k]])) : a;

// ---- Scene for one exercise ----
const M = (c, r = .8) => new T.MeshStandardMaterial({ color: c, roughness: r });
function slab(w, h, d, x, y, z, m) { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; props.add(b); return b; }
function rod(a, b, r, m) { const g = V(...b).sub(V(...a)), c = new T.Mesh(new T.CylinderGeometry(r, r, g.length(), 18), m); c.position.set(...a).addScaledVector(g, .5); c.quaternion.setFromUnitVectors(V(0, 1, 0), g.normalize()); c.castShadow = true; props.add(c); return c; }
let cur = null;
const STEEL = () => M(0xa2a2ab, .35), IRON = () => M(0x5c5c66, .6), PAD = () => M(0x33333a, .9), FRAME = () => M(0x4b4b52), tone = t => ({ steel: STEEL, iron: IRON, pad: PAD })[t]?.() || FRAME();
const UP = V(0, 1, 0);
/** Middle of a closed fist, and the direction a handle runs through it. */
const fist = (P, B, s) => { const q = B['wrist' + s], fd = F[s].fd.clone().applyQuaternion(q), pm = F[s].palm.clone().applyQuaternion(q); return { c: P['wrist' + s].clone().addScaledVector(fd, .075).addScaledVector(pm, .03), ax: V().crossVectors(fd, pm).normalize(), fd }; };
const cyl = (r, h, mat, g, x = 0, y = 0, z = 0) => { const c = new T.Mesh(new T.CylinderGeometry(r, r, h, 24), mat); c.position.set(x, y, z); c.castShadow = true; g.add(c); return c; };
const group = fit => { const g = new T.Group(); g.fit = (P, B) => fit(g, P, B); props.add(g); return g; };
/** A thin line or rod that always joins two moving points. */
const link = (r, mat, ends) => { const g = group((g, P, B) => { const [a, b] = ends(P, B), d = b.clone().sub(a); g.position.copy(a).addScaledVector(d, .5); g.scale.y = Math.max(.001, d.length()); g.quaternion.setFromUnitVectors(UP, d.normalize()); }); cyl(r, 1, mat, g); return g; };
const both = (P, B) => { const l = fist(P, B, '.L').c, r = fist(P, B, '.R').c; return { l, r, c: l.clone().add(r).multiplyScalar(.5) }; }, midOf = (P, n) => P[n + '.L'].clone().add(P[n + '.R']).multiplyScalar(.5);
const CABLE = () => M(0xb9b9c2, .5), SIDES = [['.L', 1], ['.R', -1]];
/** Gym equipment. Pieces that are held follow the hands or feet on every frame. */
const GEAR = {
  slab: (w, h, d, at, pitch = 0, t = 'pad') => { slab(w, h, d, ...at, tone(t)).rotation.x = pitch * rad; },
  rod: (a, b, r = .02, t) => rod(a, b, r, tone(t)),
  barbell: ({ half = .72, r = .2, at, off = [0, 0, 0] }) => { const g = group((g, P, B) => { if (at) { g.position.copy(P[at] || midOf(P, at)).add(V(...off)); g.quaternion.setFromUnitVectors(UP, V(1)); } else { const h = both(P, B); g.position.copy(h.c); g.quaternion.setFromUnitVectors(UP, h.l.sub(h.r).normalize()); } }); cyl(.014, half * 2, STEEL(), g); for (const k of [1, -1]) { cyl(r, .035, IRON(), g, 0, k * (half - .1)); cyl(r * .72, .03, PAD(), g, 0, k * (half - .06)); cyl(.025, .03, STEEL(), g, 0, k * (half - .13)); } },
  dumbbells: ({ only = '' } = {}) => { for (const [s] of SIDES) if (!only || only === s) { const g = group((g, P, B) => { const f = fist(P, B, s); g.position.copy(f.c); g.quaternion.setFromUnitVectors(UP, f.ax); }); cyl(.014, .2, STEEL(), g); for (const k of [1, -1]) cyl(.052, .062, IRON(), g, 0, k * .092); } },
  dumbbell: ({ along = 'y', off = 0 } = {}) => { const g = group((g, P, B) => { const h = both(P, B), f = fist(P, B, '.L').fd.add(fist(P, B, '.R').fd).normalize(), ax = along === 'hand' ? f : V(0, 1, 0); g.position.copy(h.c).addScaledVector(ax, off); g.quaternion.setFromUnitVectors(UP, ax); }); cyl(.016, .2, STEEL(), g); for (const k of [1, -1]) cyl(.062, .075, IRON(), g, 0, k * .1); },
  handle: ({ half = .2, to }) => { const g = group((g, P, B) => { const h = both(P, B); g.position.copy(h.c); g.quaternion.setFromUnitVectors(UP, h.l.sub(h.r).normalize()); }); cyl(.014, half * 2, STEEL(), g); link(.005, CABLE(), (P, B) => [both(P, B).c, V(...to)]); },
  grips: ({ to, only = '' }) => { for (const [s, k] of SIDES) { if (only && only !== s) continue; const g = group((g, P, B) => { const f = fist(P, B, s); g.position.copy(f.c); g.quaternion.setFromUnitVectors(UP, f.ax); }); cyl(.014, .12, STEEL(), g); if (to) link(.005, CABLE(), (P, B) => [fist(P, B, s).c, V(k * to[0], to[1], to[2])]); } },
  rope: ({ to, gap = .14 }) => { const knot = (P, B) => { const c = both(P, B).c, t = V(...to); return c.addScaledVector(t.sub(c).normalize(), gap); }; for (const [s] of SIDES) link(.013, M(0xc9c4b8, .9), (P, B) => [fist(P, B, s).c, knot(P, B)]); link(.005, CABLE(), (P, B) => [knot(P, B), V(...to)]); },
  lever: ({ from, r = .02 }) => { GEAR.grips({}); for (const [s, k] of SIDES) link(r, FRAME(), (P, B) => [fist(P, B, s).c, V(k * from[0], from[1], from[2])]); },
  roller: ({ at = 'foot', off, pivot, half = .2, r = .055 }) => { const mid = P => midOf(P, at).add(V(...(typeof off === 'function' ? off(P) : off))), g = group((g, P) => { g.position.copy(mid(P)); g.quaternion.setFromUnitVectors(UP, V(1)); }); cyl(r, half * 2, PAD(), g); if (pivot) link(.018, FRAME(), P => [mid(P).add(V(-half - .02)), V(-half - .02, ...pivot)]); },
  sled: ({ d, off = .09, w = .5, h = .34, rail }) => { const g = group((g, P) => { g.position.copy(midOf(P, 'foot')).addScaledVector(V(...d), off).add(V(0, d[2] * .06, -d[1] * .06)); g.quaternion.setFromUnitVectors(V(0, 0, 1), V(...d)); }); const m = new T.Mesh(new T.BoxGeometry(w, h, .03), FRAME()); m.castShadow = m.receiveShadow = true; g.add(m); for (const k of [1, -1]) { const p = cyl(.14, .05, IRON(), g, k * (w / 2 + .05), 0, .1); p.rotation.z = Math.PI / 2; } if (rail) for (const k of [1, -1]) rod([k * .2, ...rail[0]], [k * .2, ...rail[1]], .018, FRAME()); },
  yoke: ({ y = .07 }) => { for (const [s, k] of SIDES) { const g = group((g, P) => { g.position.copy(P['upperarm01' + s]).add(V(-k * .05, y, 0)); }); const m = new T.Mesh(new T.BoxGeometry(.1, .05, .2), PAD()); m.castShadow = true; g.add(m); link(.02, FRAME(), P => [P['upperarm01' + s].clone().add(V(-k * .05, y, -.05)), P['upperarm01' + s].clone().add(V(-k * .05, y + .02, -.42))]); } },
  kneepads: ({ x = .08 }) => { for (const [s, k] of SIDES) { const g = group((g, P) => { const a = P['upperleg01' + s], n = P['lowerleg01' + s], d = n.clone().sub(a).normalize(); g.position.copy(a).lerp(n, .82).add(V(k * x, 0, 0).applyQuaternion(Q().setFromUnitVectors(V(0, 0, 1), V(d.x, 0, d.z).normalize()))); g.quaternion.setFromUnitVectors(V(0, 0, 1), d); }); const m = new T.Mesh(new T.BoxGeometry(.05, .15, .2), PAD()); m.castShadow = true; g.add(m); } },
  /** A bar fixed to the floor at one end, with the plates at the other. */
  landmine: ({ from, r = .17 }) => { link(.016, STEEL(), (P, B) => { const c = both(P, B).c, a = V(...from); return [a, c.add(c.clone().sub(a).normalize().multiplyScalar(.34))]; }); const g = group((g, P, B) => { const c = both(P, B).c, d = c.clone().sub(V(...from)).normalize(); g.position.copy(c).addScaledVector(d, .27); g.quaternion.setFromUnitVectors(UP, d); }); cyl(r, .05, IRON(), g); cyl(r * .7, .06, PAD(), g); const h = group((g, P, B) => { const q = both(P, B); g.position.copy(q.c); g.quaternion.setFromUnitVectors(UP, q.l.sub(q.r).normalize()); }); cyl(.014, .3, STEEL(), h); },
  backpad: ({ off = .15, len = .62 }) => { const g = group((g, P) => { const a = P.root, d = P.spine01.clone().sub(a).normalize(), n = V(0, d.z, -d.y); if (n.z > 0) n.negate(); g.position.copy(a).addScaledVector(d, .26).addScaledVector(n, off); g.quaternion.setFromUnitVectors(UP, d); }); const m = new T.Mesh(new T.BoxGeometry(.36, len, .07), PAD()); m.castShadow = true; g.add(m); },
  cuff: ({ s = '.R', to }) => { link(.005, CABLE(), P => [P['foot' + s].clone().add(V(0, .05, 0)), V(...to)]); },
};
function stage(id) {
  const mv = MOVES[id](D); if (mv.f) mv.k = [mv.f(0), mv.f(.5), mv.f(1)]; const list = mv.k.map(q => q); props.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); props.clear();
  const grey = M(0x4b4b52), dark = M(0x24242a, .95);
  for (const [t, ...a] of mv.props || []) {
    if (GEAR[t]) { GEAR[t](...a); continue; }
    if (t === 'mat') slab(a[2] || .75, .012, a[1] - a[0], 0, -.007, (a[0] + a[1]) / 2, dark);
    if (t === 'box') slab(a[3] || .5, a[2], a[1] - a[0], 0, a[2] / 2, (a[0] + a[1]) / 2, grey);
    if (t === 'chair') { const [z0, z1, h, back] = a; slab(.46, .04, z1 - z0, 0, h - .02, (z0 + z1) / 2, grey); for (const x of [-.2, .2]) for (const z of [z0 + .03, z1 - .03]) rod([x, 0, z], [x, h - .03, z], .014, grey); if (back) slab(.46, .36, .025, 0, h + .24, back < 0 ? z0 : z1, grey); }
    if (t === 'wall') { const w = slab(1.5, a[1] || 2.1, .04, a[2] || 0, (a[1] || 2.1) / 2, a[0] + Math.sign(a[0] || 1) * .02 * (a[3] || 1), M(0x3a3a41)); w.castShadow = false; }
    if (t === 'post') { slab(.09, 2.1, .1, a[1] ?? .34, 1.05, a[0], grey); if (a[1] === undefined) slab(.09, 2.1, .1, -.34, 1.05, a[0], grey); }
    if (t === 'bar') rod([-.62, a[0], a[1]], [.62, a[0], a[1]], .016, M(0x8d8d96, .35));
    if (t === 'rails') for (const x of [-a[0], a[0]]) { rod([x, a[1], -.45], [x, a[1], .45], .018, M(0x8d8d96, .35)); for (const z of [-.38, .38]) rod([x, 0, z], [x, a[1], z], .014, grey); }
    if (t === 'table') { slab(1.1, .04, a[1] - a[0], 0, a[2], (a[0] + a[1]) / 2, grey); for (const x of [-.5, .5]) rod([x, 0, a[1] - .05], [x, a[2], a[1] - .05], .022, grey); }
    if (t === 'band') for (const s of ['.L', '.R']) { const m = new T.Mesh(new T.CylinderGeometry(.006, .006, 1, 8), M(0xff6a2b)); m.band = { s, a: V(0, a[0], a[1]) }; props.add(m); }
    if (t === 'towel') slab(.42, .012, a[1] || .2, 0, .006, a[0], M(0x9a5a3d)).towel = 1;
  }
  const pts = [], hd = V(); let low = 9;
  list.forEach(q => { const P = apply(q); for (const n in P) if (!/^neck|spine0/.test(n)) { pts.push(P[n].clone()); low = Math.min(low, P[n].y); } hd.copy(J.head.tail).sub(J.head).multiplyScalar(1.45); pts.push(hd.applyQuaternion(bones[bi.head].quaternion).add(P.head).clone()); });
  for (const p of mv.pts || []) pts.push(V(...p));
  const air = mv.air ?? (!mv.f && low > .25); ground.visible = !air; if (mv.props?.some(p => p[0] === 'bar')) pts.push(V(.4, 2.17, 0), V(-.4, 2.17, 0));
  cur = { id, mv, list, pts, air }; return cur;
}
function camera(az, aspect, pad = 1.04, crop) {
  const el = mvEl(), all = cur.pts, pts = crop ? all.filter(p => p.y > D.hip - .2) : all;
  const dir = V(Math.sin(az * rad) * Math.cos(el * rad), Math.sin(el * rad), Math.cos(az * rad) * Math.cos(el * rad)), right = V(dir.z, 0, -dir.x).normalize(), up = V().crossVectors(dir, right), tv = Math.tan(cam.fov * rad / 2), edge = .085;
  // Fit every joint of every frame, including perspective; a few rounds settle the centre.
  const c = V(); for (const p of pts) c.addScaledVector(p, 1 / pts.length); let d = 4;
  for (let i = 0; i < 6; i++) {
    let u0 = 9, u1 = -9, r0 = 9, r1 = -9, near = 0;
    for (const p of pts) { const q = p.clone().sub(c), z = d - q.dot(dir), y = q.dot(up), x = q.dot(right); u0 = Math.min(u0, (y - edge) / z); u1 = Math.max(u1, (y + edge) / z); r0 = Math.min(r0, (x - edge) / z); r1 = Math.max(r1, (x + edge) / z); }
    c.addScaledVector(up, (u0 + u1) / 2 * d).addScaledVector(right, (r0 + r1) / 2 * d); d *= Math.max((u1 - u0) / 2 / tv, (r1 - r0) / 2 / (tv * aspect));
  }
  if (crop === 'bust') { c.copy(J.neck01).add(V(0, -.1, .05)).applyMatrix4(bones[bi.spine01].matrixWorld); d = .36 / tv; pad = 1; }
  if (crop === 'head') { const b = bones[bi.head]; c.copy(J.head).add(V(0, .03, .02)).applyMatrix4(b.matrixWorld); d = .24 / tv; pad = 1; }
  cam.aspect = aspect; cam.position.copy(c).addScaledVector(dir, d * pad); cam.lookAt(c); cam.updateProjectionMatrix();
  const L = (l, a, y, r) => { l.position.set(Math.sin((az + a) * rad) * r, y, Math.cos((az + a) * rad) * r).add(V(c.x, 0, c.z)); l.target.position.set(c.x, c.y * .6, c.z); l.target.updateMatrixWorld(); };
  L(key, -34, 4.4, 3); scene.environmentRotation.y = az * rad; L(scene.rim, 150, 2.6, 4); L(scene.rim2, 70, 1.6, 4);
}
const mvEl = () => cur.mv.el ?? 9, azOf = mv => mv.az ?? 58;
function draw(w, h, px, az, pad, crop) { R.setPixelRatio(px); R.setSize(w, h, false); camera(az, w / h, pad, crop); R.render(scene, cam); }

const seqOf = (ex, n) => { const a = [...Array(n).keys()]; return n < 2 ? [0, 0] : ex.loop ? [...a, 0] : [...a, ...a.slice(0, -1).reverse()]; };
let raf = 0, live = null, quality = 2; // quality drops on slower phones to keep movement smooth
export function stop() { cancelAnimationFrame(raf); live = null; }
function at(ex, ms) {
  if (cur.mv.f) { const go = cur.mv.ms || 1500, x = Math.max(0, ms) / (go + 280), u = Math.min(1, (x % 1) * (go + 280) / go), e = u * u * (3 - 2 * u); return cur.mv.f(Math.floor(x) % 2 ? 1 - e : e); }
  const L = cur.list, s = seqOf(ex, L.length); if (L.length < 2) { const q = structuredClone(L[0]); if (cur.mv.still) return q; const b = Math.sin(ms / 900) * .5 + .5; q.bend = (q.bend || 0) - b * .8; return q; }
  const go = cur.mv.ms || (ex.slow ? 2600 : ex.mob ? 1100 : 1250), hold = ex.loop ? 0 : 320, x = Math.max(0, ms) / (go + hold), i = Math.floor(x) % (s.length - 1), u = Math.min(1, (x % 1) * (go + hold) / go);
  return mix(L[s[i]], L[s[i + 1]], ex.loop ? u : u * u * (3 - 2 * u));
}
/** Plays an exercise in el. Drag to turn the body. */
export function play(el, ex, look, glow, opt = {}) {
  stop(); setShape(look); glowMap = null; setGlow(glow); stage(ex.id);
  const c = R.domElement; c.className = 'body3d'; el.replaceChildren(c); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `3D demonstration of ${ex.name}`);
  const L = live = { el, ex, off: 0, t0: performance.now(), spin: opt.spin, px: Math.min(2, devicePixelRatio || 1, quality), n: 0, t: performance.now() }, quiet = matchMedia('(prefers-reduced-motion: reduce)').matches; let drag = null;
  c.onpointerdown = e => { drag = { x: e.clientX, o: L.off }; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (drag) { L.off = drag.o - (e.clientX - drag.x) * .6; if (quiet) once(); } }; c.onpointerup = c.onpointercancel = () => { drag = null; };
  const once = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; apply(quiet ? cur.list.at(-1) : at(ex, performance.now() - L.t0)); draw(w, h, L.px, azOf(cur.mv) + L.off, opt.pad); };
  const tick = () => { if (live !== L || !c.isConnected) return; if (cur.id !== ex.id) stage(ex.id); if (L.spin && !drag) L.off += .25; once(); if (++L.n === 40) { const now = performance.now(), ms = (now - L.t) / 40; L.n = 0; L.t = now; if (ms > 40 && ms < 200 && L.px > 1.2) L.px = quality = Math.max(1.2, L.px * .8); } raf = requestAnimationFrame(tick); };
  L.once = once; if (quiet) once(); else tick();
}
/** Prepares a smooth change from one body to another. Call the result with 0-1. */
export function morph(from, to) {
  const G = geo.attributes, keys = ['position', 'normal', 'cut'], grab = l => { setShape(l); return { a: keys.map(k => G[k].array.slice()), J }; }, B = grab(to), A = grab(from);
  return u => {
    if (u >= 1) { setShape(to); if (cur) stage(cur.id); return; }
    shape = JSON.stringify({ ...to, step: u }); keys.forEach((k, q) => { const o = G[k].array, a = A.a[q], b = B.a[q]; for (let i = 0; i < o.length; i++) o[i] = a[i] + (b[i] - a[i]) * u; G[k].needsUpdate = true; });
    J = {}; for (const b in A.J) { J[b] = A.J[b].clone().lerp(B.J[b], u); J[b].tail = A.J[b].tail.clone().lerp(B.J[b].tail, u); }
    measure(); if (cur) stage(cur.id);
  };
}
/** A still picture as a data URL. */
const cache = new Map();
export function snap(id, look, glow, w = 132, h = 100, o = {}) {
  const k = JSON.stringify([id, look, glow, w, h, o]); if (cache.has(k)) return cache.get(k);
  const keep = live && { shape, glow: glowMap, id: cur.id };
  setShape(look); glowMap = null; setGlow(glow); stage(id); apply(cur.list[Math.min(o.frame ?? cur.mv.thumb ?? 1, cur.list.length - 1)]); draw(w, h, 2, o.az ?? azOf(cur.mv), o.pad ?? 1, o.crop);
  const url = R.domElement.toDataURL('image/webp', .85); cache.set(k, url); if (cache.size > 260) cache.delete(cache.keys().next().value);
  if (keep) { setShape(JSON.parse(keep.shape)); glowMap = null; setGlow(keep.glow); stage(keep.id); live.once(); }
  return url;
}
