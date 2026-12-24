// How the 3D person moves for each exercise. D holds the body's own measurements (metres), so hands and feet meet the floor on any body.
// Axes: x = the person's left, y = up, z = forward. Pitch 0 = upright, 90 = face down, -90 = on the back, 180 = upside down.
const c = d => Math.cos(d * Math.PI / 180), s = d => Math.sin(d * Math.PI / 180), acos = x => Math.acos(Math.max(-1, Math.min(1, x))) * 180 / Math.PI;
export const arms = f => ({ aL: f(1), aR: f(-1) });
export const legs = f => ({ lL: f(1), lR: f(-1) });
const WR = .04; // wrist height above a surface when the palm is flat
// Ankle position when the ball of the foot stays at (y, z) and the heel is lifted by pitch.
export const heel = (D, z, p, y = 0) => [y + D.toe + D.ballY * c(p) + D.ballZ * s(p), z + D.ballY * s(p) - D.ballZ * c(p)];
export const tip = (D, p, a, b = 0) => [p[1] + D.sh * c(a + b * .45), p[2] + D.sh * s(a + b * .45)]; // shoulder height and depth
export const flat = (D, o = {}) => k => ({ at: [k * (D.hipX + (o.w ?? .02)), D.ank, o.z || 0], kn: [k * (o.k ?? .2), 0, 1], fp: 0, fy: k * (o.fy ?? 8) });

export function stand(D, o = {}) {
  return { p: [0, D.hip, 0], pitch: 0, bend: 0, head: 0, ...arms(k => ({ at: [k * (D.shX + .085), D.hip + D.sh - D.arm * .955, .055], el: [k * .45, 0, -1], hand: 'rest', fd: [-k * .05, -1, .12], pn: [-k, 0, -.25] })), ...legs(flat(D)), ...o };
}
const reach = (D, p, a, b = 0, y = 0) => { const [sy, sz] = tip(D, p, a, b); return arms(k => ({ at: [k * .1, sy + y, sz + D.arm * .93], el: [k * .5, -1, 0] })); };

// ---- Straight body on hands and feet (or knees) ----
function plank(D, o) {
  const knees = o.knees, B = (knees ? D.thigh : D.leg * .998) + D.sh, w = o.w ?? .07, x = D.shX + w, hy = (o.hy || 0) + WR, off = o.hz || 0, straight = Math.sqrt((D.arm * .985) ** 2 - w * w - off * off);
  const at = h => {
    const sy = hy + h; let a, an = [knees ? .055 : 0, 0], fp = 70;
    for (let i = 0; i < 6; i++) { a = acos((sy - an[0]) / B); if (!knees) { fp = Math.max(0, Math.min(82, a - (o.hy ? 12 : 2))); an = heel(D, 0, fp, o.fy || 0); } }
    const L = knees ? D.thigh : D.leg * .998, p = [0, an[0] + L * c(a), an[1] + L * s(a)];
    return { sz: p[2] + D.sh * s(a), q: { p, pitch: a, bend: 0, head: o.head ?? -12, ...legs(k => knees ? { at: [k * (D.hipX - .01), .17, -D.shin * .94], kn: [0, -1, .3], fr: 45 } : { at: [k * (D.hipX - .02), ...an], kn: [0, -1, .2], fp, tp: 0, fy: 0 }) } };
  };
  const top = at(straight), hz = top.sz + off;
  const hands = q => ({ ...q, ...arms(k => ({ at: [k * x, hy, hz], el: [k * (o.tight ? .25 : .75), .25, -.8], hand: 'floor', fd: [k * (o.turn || .06), 0, 1] })) });
  return { hands, top: hands(top.q), low: hands(at(o.low ?? .15).q), at, hz, hip: top.q.p, x };
}
const mat = (a, b) => ['mat', a, b];
const push = (D, o = {}) => { const P = plank(D, o); return { k: [P.top, P.low], props: [mat(-.15, P.hz + .45), ...(o.props?.(P) || [])], az: o.az ?? 58, el: 8 }; };
function forearm(D, knees) {
  const P = plank(D, { knees, w: .02 }), h = D.upper + .045, a = P.at(h - WR), z = a.sz;
  return { k: [{ ...a.q, head: -8, ...arms(k => ({ at: [k * .13, .045, z + D.fore], el: [k * .1, -1, -.2], hand: 'floor', fd: [0, 0, 1] })) }], props: [mat(-.15, z + .55)], az: 62, el: 8 };
}

// ---- Squats and lunges ----
const squatPose = (D, y, z, a, o = {}) => ({ p: [0, y, z], pitch: a, bend: o.b ?? -6, head: -a * .6, ...reach(D, [0, y, z], a, o.b ?? -6, o.r || 0), ...legs(flat(D, { w: .05, k: .3, fy: 14 })) });
const hips = (D, p, a, b = 0) => { const [sy, sz] = tip(D, p, a, b); return arms(k => ({ at: [k * (D.hipX + .1), p[1] + .1, p[2] + .06], el: [k, 0, -.5] })); };
export const lunge = (D, y, z, front, back, o = {}) => { const p = [0, y, z], a = o.a ?? 4, [by, bz] = back.at ? back.at : heel(D, back.z, back.fp); return { p, pitch: a, bend: 0, head: 0, ...hips(D, p, a), lL: { at: [D.hipX, D.ank, front], kn: [.05, 0, 1], fp: 0, fy: 2 }, lR: { at: [-D.hipX, by, bz], kn: [-.05, -.3, 1], ...(back.at ? { fp: back.fp } : { fp: back.fp, tp: 0 }), fy: -2 } }; };
const oneLeg = (D, y, z, a, free) => { const p = [0, y, z]; return { p, pitch: a, bend: -4, head: -a * .5, ...reach(D, p, a), lL: { at: [D.hipX * .6, D.ank, 0], kn: [.12, 0, 1], fp: 0, fy: 5 }, lR: { at: [-D.hipX, ...free], kn: [0, 1, .4], fr: 0 } }; };

// ---- On the back ----
const LY = .115;
const back = (D, o = {}) => ({ p: [0, LY, 0], pitch: -90, bend: 0, head: 6, spin: 0, ...arms(k => ({ at: [k * (D.shX + .13), WR, -D.sh + D.arm * .93], el: [k, .1, 0], hand: 'floor', fd: [k * .1, 0, 1] })), ...legs(k => ({ at: [k * D.hipX, D.ank, .4], kn: [k * .1, 1, .2], fp: 0, fy: k * 4 })), ...o });
const bridge = (D, h = .36, foot = .36) => { const a = Math.asin((h - LY) / D.sh) * 180 / Math.PI, z = -D.sh + D.sh * c(a), b = back(D); return { ...b, p: [0, h, z], pitch: -90 - a, bend: 8, head: a * .8, ...legs(k => ({ at: [k * D.hipX, D.ank, foot], kn: [k * .1, 1, .2], fp: 0, fy: k * 4 })) }; };
const straightUp = D => arms(k => ({ at: [k * D.shX, LY + D.arm * .97, -D.sh], el: [k, 0, .4] }));
const tableLeg = (D, k) => ({ at: [k * D.hipX, LY + D.thigh - .02, D.shin * .97], kn: [0, 1, 0], fr: 15 });

// ---- Face down ----
const prone = (D, lift, o = {}) => ({ p: [0, .11, 0], pitch: 90, bend: -lift, head: -14, ...arms(k => ({ at: [k * .2, .07 + D.sh * s(lift) * .9 + (lift ? .06 : 0), D.sh + D.arm * .9], el: [k, -.2, 0], hand: 'floor', fd: [0, 0, 1] })), ...legs(k => ({ at: [k * D.hipX, .085 + (o.legs ?? lift) * .0125, -D.leg * .985], kn: [0, -1, 0], fr: 58 })), ...o.q });

// ---- Hands and knees ----
const QY = D => D.thigh + .055;
const four = (D, dz = 0, o = {}) => { const y = QY(D), sy = WR + D.arm * .97, a = acos((sy - y) / D.sh), z = D.sh * s(a); return { p: [0, y, dz], pitch: a, bend: 0, head: -8, ...arms(k => ({ at: [k * D.shX, WR, z], el: [k * .4, 0, -1], hand: 'floor', fd: [0, 0, 1] })), ...legs(k => ({ at: [k * D.hipX, .075, -D.shin * .99], kn: [0, -.5, 1], fr: 56 })), ...o }; };

// ---- Bar ----
const BAR = 2.15, BZ = 0;
const grip = (D, o = {}) => arms(k => ({ at: [k * (o.w ?? .23), BAR - .065, BZ], el: o.under ? [k * .15, -1, .5] : [k * .75, -1, .1], hand: 'grip', fd: [0, 1, 0], pn: [0, 0, o.under ? -1 : 1], shrug: o.shrug || 0 }));
const under = (p, k, D, o = {}) => ({ at: [k * D.hipX * .8, p[1] - D.leg * .985, p[2] + (o.z ?? -.05)], kn: [0, 0, 1], fr: 30 });
const hang = (D, d = 0, o = {}) => { const p = [0, BAR - .065 - D.arm - D.sh - .045 + d, o.z || 0]; return { p, pitch: o.a || 0, bend: o.b || 0, head: o.h || 0, ...grip(D, o), ...legs(k => under(p, k, D)) }; };
const pull = (D, o = {}) => { const sy = BAR - (o.gap ?? .1), p = [0, sy - D.sh * c(10), -.05]; return { p, pitch: -12, bend: 4, head: -6, ...grip(D, o), ...legs(k => under(p, k, D, { z: .08 })) }; };
const pullup = o => D => ({ k: [hang(D, 0, o), pull(D, o)], props: [['bar', BAR, BZ]], az: o?.az ?? 150, el: 2 });
const lever = (D, leg) => { const y = BAR - .4, p = [0, y, D.sh - .23]; return { p, pitch: -90, bend: 0, head: 5, ...grip(D), ...legs(k => leg(k, p)) }; };

// ---- Upside down ----
const inv = (D, o = {}) => { const h = o.h ?? 0, y = WR + D.arm + D.sh + .035 - h, z = o.z || 0, l = o.lean || 0, p = [0, y, z + (D.sh + D.arm) * s(l)]; return { p, pitch: 180 - l * .8, bend: o.b || 0, head: o.head ?? -14, ...arms(k => ({ at: [k * (D.shX + .05), WR, z], el: [k * .8, 0, -.7], hand: 'floor', fd: [k * .06, 0, 1] })), ...legs(k => ({ at: [k * .07, y + D.leg * .995 * c(l), p[2] + (o.dz ?? D.leg * s(l))], kn: [0, 0, -1], fr: 55 })) }; };
const pike = D => { const y = .62, a = 131, p = [0, y, 0], sy = y + D.sh * c(a), sz = D.sh * s(a), hz = sz + Math.sqrt(Math.max(.02, (D.arm * .985) ** 2 - (sy - WR) ** 2)), fp = 32, [ay] = heel(D, 0, fp), az = -Math.sqrt((D.leg * .995) ** 2 - (y - ay) ** 2); return { p, hz, ank: [ay, az], fp, q: { p, pitch: a, bend: 0, head: -4, ...arms(k => ({ at: [k * (D.shX + .04), WR, hz], el: [k * .8, 0, -.7], hand: 'floor', fd: [0, 0, 1] })), ...legs(k => ({ at: [k * D.hipX, ay, az], kn: [0, -.3, 1], fp, tp: 0, fy: 0 })) } }; };

// ---- Sitting supports ----
const sit = (D, y, leg, o = {}) => ({ p: [0, y, 0], pitch: o.a ?? -4, bend: o.b ?? 14, head: -8, ...arms(k => ({ at: [k * (D.shX + .05), WR, o.hz ?? .07], el: [k * .3, 0, -1], hand: 'floor', fd: [k * .2, 0, 1], shrug: o.shrug ?? -12 })), ...legs(k => leg(k, y)) });
const out = (D, dy) => (k, y) => ({ at: [k * .06, y + dy, D.leg * .985], kn: [0, 1, 0], fr: 25 });
const tuck = (k, y) => ({ at: [k * .06, y - .01, .22], kn: [0, 1, .3], fr: 30 });

const side = (D, knees) => {
  const L = (knees ? D.thigh : D.leg) + D.sh, sc = D.upper + .05 + D.shX * .97, a = Math.asin((sc - .12) / L) * 180 / Math.PI, l = (knees ? D.thigh : D.leg) * .995, p = [0, .12 + l * s(a), l * c(a)], sz = p[2] + D.sh * c(a);
  const leg = k => { const y = .12 + k * D.hipX * .62; return knees ? { at: [-D.shin * .93, y, -.12], kn: [1, 0, -.4], fr: 45 } : { at: [k * .02, y, 0], kn: [1, 0, 0], fr: 8 }; };
  return { k: [{ p, pitch: 0, yaw: 90, roll: 90 - a, bend: 0, head: 0, lL: leg(1), lR: leg(-1), aR: { at: [D.fore, .045, sz - .02], el: [-.1, -1, 0], hand: 'floor', fd: [1, 0, 0] }, aL: { at: [.02, sc + D.shX + D.arm * .97, sz + .02], el: [-1, 0, 0] } }], props: [mat(-.2, sz + .3)], az: 66, el: 7 };
};
const wallSide = (z, sgn) => ['wall', z, 2.05, -.42, 1, sgn];

export const MOVES = {
  stand: D => ({ k: [stand(D)], az: 24, el: 3, pad: .9 }),
  wallpu: D => { const B = D.leg + D.sh, f = a => { const p = [0, D.ank + D.leg * .998 * c(a), D.leg * .998 * s(a)]; return { p, pitch: a, bend: 0, head: -4, ...legs(k => ({ at: [k * D.hipX, D.ank, 0], kn: [0, 0, 1], fp: 0, fy: 3 })) }; }, W = B * s(11) + D.arm * .95 + WR, low = Math.asin((W - WR - .16) / B) * 180 / Math.PI, y = D.ank + B * c(17) - .03, h = q => ({ ...q, ...arms(k => ({ at: [k * (D.shX + .05), y, W - WR], el: [k * .8, -.8, -.3], hand: 'floor', fd: [0, 1, 0], pn: [0, 0, 1] })) }); return { k: [h(f(11)), h(f(low))], props: [wallSide(W)], az: 98, el: 5 }; },
  inclinepu: D => push(D, { hy: .5, low: .15, props: P => [['box', P.hz - .1, P.hz + .32, .5, .7]] }),
  kneepu: D => push(D, { knees: true }), negpu: D => push(D), pushup: D => push(D),
  diamond: D => push(D, { w: -.09, tight: 1, turn: -.35 }),
  decline: D => push(D, { fy: .45, props: () => [['chair', -.4, .1, .45]] }),
  archer: D => { const P = plank(D, { w: .2 }), q = P.top, l = structuredClone(P.low); l.p[0] = .17; l.pitch += 0; const wide = x => { x.aR.at[0] = -(D.shX + .34); x.aR.fd = [-1, 0, .3]; return x; }; return { k: [wide(structuredClone(q)), wide(l)], props: [mat(-.15, P.hz + .45)], az: 40, el: 14 }; },
  dips: D => { const y = .98, f = (sh, a) => { const p = [0, y + sh - D.sh * c(a), -D.sh * s(a) + .03]; return { p, pitch: a, bend: 0, head: 0, ...arms(k => ({ at: [k * .27, y + .02, .02], el: [k * .25, .1, -1], hand: 'grip', fd: [0, -.5, 1], pn: [0, -1, -.5] })), ...legs(k => ({ at: [k * .07, p[1] - .6, -.36], kn: [0, 0, 1], fr: 50 })) }; }; return { k: [f(D.arm * .97, 4), f(.2, 24)], props: [['rails', .27, y - .03]], az: 48, el: 6 }; },

  boxsq: D => ({ k: [squatPose(D, D.hip, 0, 0, { b: 0 }), squatPose(D, .53, -.31, 30)], props: [['chair', -.62, -.18, .44, -1]], az: 52 }),
  squat: D => ({ k: [squatPose(D, D.hip, 0, 0, { b: 0 }), squatPose(D, .41, -.23, 34)], az: 48 }),
  splitsq: D => ({ k: [lunge(D, .74, 0, .34, { z: -.32, fp: 42 }), lunge(D, .47, 0, .34, { z: -.32, fp: 66 })], az: 60 }),
  revlunge: D => ({ k: [lunge(D, D.hip, 0, 0, { z: D.ballZ, fp: 0 }), lunge(D, .47, -.33, 0, { z: -.66, fp: 66 })], az: 60 }),
  bulgarian: D => ({ k: [lunge(D, .76, 0, .2, { at: [.5, -.55], fp: 62 }), lunge(D, .5, -.06, .2, { at: [.5, -.55], fp: 78 }, { a: 14 })], props: [['chair', -.85, -.42, .42]], az: 60 }),
  boxpistol: D => ({ k: [oneLeg(D, D.hip, 0, 0, [.2, .3]), oneLeg(D, .53, -.31, 30, [.36, .4])], props: [['chair', -.62, -.18, .44, -1]], az: 48 }),
  pistol: D => ({ k: [oneLeg(D, D.hip, 0, 0, [.2, .3]), oneLeg(D, .36, -.2, 36, [.3, .52])], az: 48 }),

  bridge: D => ({ k: [back(D, bridgeLow(D)), bridge(D)], props: [mat(-.85, .6)], az: 68, el: 10 }),
  marchbridge: D => { const u = bridge(D), f = o => ({ ...u, ...o }), up = k => ({ at: [k * D.hipX, u.p[1] + D.thigh * .93, D.shin * .85 + .05], kn: [0, 1, 0], fp: 10 }); return { k: [f({ lL: up(1) }), u, f({ lR: up(-1) })], props: [mat(-.85, .6)], az: 68, el: 10 }; },
  slbridge: D => { const l = back(D, bridgeLow(D)), u = bridge(D); return { k: [{ ...l, lR: { at: [-D.hipX, .42, .68], kn: [0, 1, 0], fr: 20 } }, { ...u, lR: { at: [-D.hipX, .56, .66], kn: [0, 1, 0], fr: 20 } }], props: [mat(-.85, .6)], az: 68, el: 10 }; },
  towelcurl: D => { const f = (h, z) => { const q = bridge(D, h, z); q.lL.fp = q.lR.fp = -22; return q; }; return { k: [f(.36, .36), f(.22, .7)], props: [mat(-.85, .2), ['towel', .55, .55]], az: 68, el: 10 }; },

  superman: D => ({ k: [prone(D, 0), prone(D, 15)], props: [mat(-.95, 1.05)], az: 64, el: 9 }),
  snowangel: D => { const f = (x, z, fd) => prone(D, 8, { legs: 0, q: arms(k => ({ at: [k * x, .19, D.sh + z], el: [k * .3, 1, 0], hand: 'floor', fd: [k * fd[0], 0, fd[1]] })) }); return { k: [f(.19, .4, [0, 1]), f(.57, .02, [1, 0]), f(.27, -.41, [.1, -1])], props: [mat(-.95, 1.05, .8)], az: 50, el: 24 }; },
  doorrow: D => { const B = D.leg, f = a => { const p = [0, D.ank + B * .998 * c(a), B * .998 * s(a)]; return { p, pitch: a, bend: 0, head: 4, ...arms(k => ({ at: [k * .41, 1.12, .06], el: [k * .4, -.3, -1], hand: 'grip', fd: [0, .4, 1], pn: [-k, 0, 0] })), ...legs(k => ({ at: [k * D.hipX, D.ank, 0], kn: [0, 0, 1], fp: 0, fy: 4 })) }; }; return { k: [f(-22), f(-7)], props: [['post', .1]], az: 118, el: 6 }; },
  bandrow: D => { const f = q => stand(D, { ...arms(q), ...legs(flat(D, { w: .04 })) }), y = D.hip + .3; return { k: [f(k => ({ at: [k * .1, y + .05, D.arm * .93], el: [k * .4, -1, -.2], hand: 'grip', fd: [0, 0, 1], pn: [-k, 0, 0] })), f(k => ({ at: [k * .2, y - .1, .12], el: [k * .3, -.2, -1], hand: 'grip', fd: [0, 0, 1], pn: [-k, 0, 0] }))], props: [['wall', 1.15, 2.05, -.42], ['band', y + .05, 1.13]], az: 92, el: 5 }; },
  tablerow: D => { const T = .8, y = T + .0, B = D.leg + D.sh, f = sy => { const a = Math.asin((sy - .07) / B) * 180 / Math.PI, p = [0, .07 + D.leg * .998 * s(a), -D.leg * .998 * c(a)]; return { z: p[2] - D.sh * c(a), q: { p, pitch: -90 + a, bend: 0, head: 4, ...legs(k => ({ at: [k * D.hipX, .07, 0], kn: [0, 1, 0], fr: 6 })) } }; }, lo = f(y - D.arm * .97), hi = f(y - .22), z = lo.z + .03, g = q => ({ ...q, ...arms(k => ({ at: [k * .26, y - .03, z], el: [k * .8, -1, 0], hand: 'grip', fd: [0, .7, .7], pn: [0, -.5, 1] })) }); return { k: [g(lo.q), g(hi.q)], props: [['table', z + .03, .18, T + .04], mat(-1.45, .15)], az: 102, el: 4 }; },

  deadhang: D => ({ k: [hang(D)], props: [['bar', BAR, BZ]], az: 40, el: 0 }),
  scappull: D => ({ k: [hang(D), hang(D, .055, { shrug: -16, a: -5, b: -4, z: .02 })], props: [['bar', BAR, BZ]], az: 150, el: 2 }),
  negpull: D => { const p = pullup()(D); return { ...p, k: [...p.k].reverse(), thumb: 0 }; }, bandpull: pullup(), pullup: pullup(), chinup: pullup({ under: 1, w: .17, az: 42 }), explosive: pullup({ gap: -.04 }),
  muscleup: D => { const over = (sh, a, z) => { const p = [0, BAR + sh - D.sh * c(a), z - D.sh * s(a)]; return { p, pitch: a, bend: 0, head: 0, ...grip(D), ...legs(k => under(p, k, D, { z: .02 })) }; }, t = over(.12, 40, .16), u = over(D.arm * .96, 6, .06); for (const q of [t, u]) for (const [n, k] of [['aL', 1], ['aR', -1]]) q[n] = { ...q[n], at: [k * .23, BAR + .05, -.02], el: [k * .4, .4, -1], fd: [0, -.3, 1], pn: [0, -1, -.2] }; return { k: [hang(D), pull(D, { gap: 0 }), t, u], props: [['bar', BAR, BZ]], az: 62, el: 2, thumb: 3 }; },
  kneeraise: D => { const h = hang(D), u = hang(D, 0, { a: -12, b: 8 }); return { k: [h, { ...u, ...legs(k => ({ at: [k * .07, u.p[1] - .22, .3], kn: [0, 1, .6], fr: 25 })) }], props: [['bar', BAR, BZ]], az: 60, el: 2 }; },
  tucklever: D => ({ k: [lever(D, (k, p) => ({ at: [k * .06, p[1] + .08, p[2] + .12], kn: [0, 1, -.4], fr: 35 }))], props: [['bar', BAR, BZ]], az: 72, el: 2 }),
  advlever: D => ({ k: [lever(D, (k, p) => ({ at: [k * .06, p[1] + D.thigh * .9, p[2] + D.shin * .9], kn: [0, 1, 0], fr: 35 }))], props: [['bar', BAR, BZ]], az: 72, el: 2 }),
  frontlever: D => ({ k: [lever(D, (k, p) => ({ at: [k * .05, p[1], p[2] + D.leg * .995], kn: [0, 1, 0], fr: 45 }))], props: [['bar', BAR, BZ]], az: 72, el: 2 }),

  deadbug: D => { const b = back(D, { ...straightUp(D), ...legs(k => tableLeg(D, k)) }); return { k: [{ ...b, aR: { at: [-.2, LY + .03, -D.sh - D.arm * .93], el: [-1, 0, 0] }, lL: { at: [D.hipX, .2, D.leg * .96], kn: [0, 1, 0], fr: 20 } }, b, { ...b, aL: { at: [.2, LY + .03, -D.sh - D.arm * .93], el: [1, 0, 0] }, lR: { at: [-D.hipX, .2, D.leg * .96], kn: [0, 1, 0], fr: 20 } }], props: [mat(-1, .9)], az: 66, el: 10, thumb: 0 }; },
  kneeplank: D => forearm(D, true), plank: D => forearm(D, false),
  hollowtuck: D => ({ k: [back(D, { bend: 26, head: 14, ...arms(k => ({ at: [k * .24, .3, -D.sh + D.arm * .97], el: [k, 0, 0] })), ...legs(k => tableLeg(D, k)) })], props: [mat(-.85, .6)], az: 68, el: 9 }),
  legraise: D => { const f = (y, z) => back(D, legs(k => ({ at: [k * .06, y, z], kn: [0, 1, 0], fr: 30 }))); return { k: [f(.16, D.leg * .985), f(LY + D.leg * .97, .1)], props: [mat(-.85, .9)], az: 66, el: 9 }; },
  hollow: D => ({ k: [back(D, { bend: 24, head: 10, ...arms(k => ({ at: [k * .17, .36, -D.sh - D.arm * .86], el: [k, 0, 0] })), ...legs(k => ({ at: [k * .06, .31, D.leg * .96], kn: [0, 1, 0], fr: 45 })) })], props: [mat(-1.05, .9)], az: 68, el: 9 }),
  birddog: D => { const b = four(D), y = QY(D); return { k: [{ ...b, aR: { at: [-D.shX, y + .06, D.sh + D.arm * .95], el: [-1, -.3, 0] }, lL: { at: [D.hipX, y + .03, -D.leg * .985], kn: [0, -1, 0], fr: 30 } }, b, { ...b, aL: { at: [D.shX, y + .06, D.sh + D.arm * .95], el: [1, -.3, 0] }, lR: { at: [-D.hipX, y + .03, -D.leg * .985], kn: [0, -1, 0], fr: 30 } }], props: [mat(-.6, .8)], az: 62, el: 8, thumb: 0 }; },
  sideknee: D => side(D, true), sideplank: D => side(D, false),
  climbers: D => { const P = plank(D, { w: .04 }), q = P.top, f = n => { const x = structuredClone(q), k = n === 'lL' ? 1 : -1, [y, z] = heel(D, P.hip[2] + .08, 70); x[n] = { ...x[n], at: [k * D.hipX, y + .05, z], kn: [k * .1, -.3, 1] }; return x; }; return { k: [f('lL'), f('lR')], props: [mat(-.15, P.hz + .45)], az: 60, el: 8, ms: 650, thumb: 0 }; },

  pikehold: D => ({ k: [pike(D).q], props: [mat(-.7, .95)], az: 66, el: 7 }), downdog: D => { const q = pike(D).q, b = k => { const x = structuredClone(q), n = k > 0 ? 'lL' : 'lR', [y, z] = heel(D, q.lL.at[2] + .12, 48); x[n] = { ...x[n], fp: 48, at: [x[n].at[0], y, z] }; x.p[1] -= .015; return x; }; return { k: [b(1), b(-1)], props: [mat(-.7, .95)], az: 66, el: 7 }; },
  pikepu: D => { const P = pike(D), y = .53, z = P.ank[1] + Math.sqrt((D.leg * .99) ** 2 - (y - P.ank[0]) ** 2), sy = .2, a = 360 - acos((sy - y) / D.sh) - 0, q = structuredClone(P.q); q.p = [0, y, z]; q.pitch = 360 - a; q.head = -22; return { k: [P.q, q], props: [mat(-.7, .95)], az: 66, el: 7 }; },
  walll: D => { const q = inv(D); return { k: [{ ...q, ...legs(k => ({ at: [k * D.hipX, q.p[1], -D.leg * .99], kn: [0, -1, 0], fr: 0 })) }], props: [['wall', -D.leg - D.ank, 2.05, -.42], mat(-.6, .4)], az: 74, el: 4 }; },
  wallwalk: D => { const W = -.34, top = inv(D, { lean: -7 }), P = plank(D, { w: .05 }), a = structuredClone(P.top); a.p[1] += .06; for (const n of ['lL', 'lR']) a[n] = { at: [a[n].at[0], .2, W + .14], kn: [0, -1, .2], fr: 10 }; const sh = z => q => { q.p[2] += z; for (const n of ['aL', 'aR', 'lL', 'lR']) q[n].at[2] += z; return q; }, b = inv(D, { lean: 0 }); b.p = [0, .8, .3]; b.pitch = 137; for (const n of ['aL', 'aR']) b[n].at[2] = .3 + D.sh * s(137) + .06; for (const [n, k] of [['lL', 1], ['lR', -1]]) b[n] = { at: [k * .08, 1.1, W + .17], kn: [0, -.6, -1], fr: 20 }; const t = sh(.0)(top); for (const n of ['lL', 'lR']) t[n].at[2] = W + .12; return { k: [a, b, t], props: [['wall', W, 2.05, -.42], mat(W, 1.5)], az: 80, el: 4 }; },
  chesths: D => { const q = inv(D, { lean: -8 }); return { k: [q], props: [['wall', q.lL.at[2] - .11, 2.05, -.42], mat(-.35, .45)], az: 74, el: 2 }; },
  freehs: D => ({ k: [inv(D, { lean: -1.2 }), inv(D, { lean: 1.2 })], props: [mat(-.5, .5)], az: 60, el: 2, ms: 1500 }),
  elevpike: D => { const y = WR + D.arm + D.sh * c(14) + .02, ay = heel(D, 0, 40, .45)[0], az = -Math.sqrt((D.leg * .99) ** 2 - (y - ay) ** 2), f = (y, a) => { const z = az + Math.sqrt((D.leg * .985) ** 2 - (y - ay) ** 2); return { p: [0, y, z], pitch: a, bend: 0, head: -16, ...arms(k => ({ at: [k * (D.shX + .05), WR, D.sh * s(14) + .03], el: [k * .8, 0, -.7], hand: 'floor', fd: [0, 0, 1] })), ...legs(k => ({ at: [k * D.hipX, ay, az], kn: [0, -.2, 1], fp: 40, tp: 0, fy: 0 })) }; }; return { k: [f(y, 166), f(y - .21, 160)], props: [['chair', az - .32, az + .2, .45], mat(-.2, .6)], az: 64, el: 5 }; },
  neghspu: D => hs(D), hspu: D => hs(D),

  seatlift: D => { const o = { a: -8, b: 6, hz: .24, shrug: 0 }; return { k: [sit(D, LY, out(D, -.045), o), sit(D, LY, out(D, .13), o)], props: [mat(-.35, .9)], az: 56, el: 8 }; },
  footsupport: D => ({ k: [sit(D, .15, (k, y) => ({ at: [k * .07, .06, D.leg * .98], kn: [0, 1, 0], fr: 5 }))], props: [mat(-.35, .9)], az: 56, el: 7 }),
  tuckl: D => ({ k: [sit(D, .16, tuck)], props: [mat(-.35, .6)], az: 56, el: 7 }),
  onelegl: D => ({ k: [{ ...sit(D, .16, tuck), lL: out(D, .02)(1, .16) }], props: [mat(-.35, .9)], az: 56, el: 7 }),
  lsit: D => ({ k: [sit(D, .16, out(D, .03))], props: [mat(-.35, .9)], az: 56, el: 7 }),
  leanplanche: D => { const P = plank(D, { hz: -.17, w: .03, turn: .5 }); return { k: [P.top], props: [mat(-.15, P.hz + .55)], az: 62, el: 8 }; },
  pseudopu: D => push(D, { hz: -.15, w: .03, turn: .5, tight: 1 }),
  frog: D => { const p = [0, .55, -.08], a = 98, [sy, sz] = tip(D, p, a); return { k: [{ p, pitch: a, bend: 16, head: -30, ...arms(k => ({ at: [k * (D.shX + .02), WR, sz - .14], el: [k * .7, .2, -.8], hand: 'floor', fd: [k * .2, 0, 1] })), ...legs(k => ({ at: [k * .06, .3, -.1], kn: [k * .9, -.1, 1], fr: 40 })) }], props: [mat(-.4, .75)], az: 52, el: 7 }; },
  tuckplanche: D => { const y = .47, p = [0, y, 0], sz = D.sh; return { k: [{ p, pitch: 92, bend: 12, head: -26, ...arms(k => ({ at: [k * (D.shX + .02), WR, sz - .2], el: [k * .3, 0, -1], hand: 'floor', fd: [k * .4, 0, 1] })), ...legs(k => ({ at: [k * .06, y - .16, -.02], kn: [0, -.5, 1], fr: 40 })) }], props: [mat(-.35, .85)], az: 58, el: 7 }; },

  march: D => { const f = k => { const q = stand(D), up = k > 0 ? 'lL' : 'lR', A = (n, z) => { const m = n === 'aL' ? 1 : -1; q[n] = { at: [m * (D.shX + .06), D.hip + D.sh - .22 + Math.abs(z) * .1, z], el: [m * .3, -.2, -1] }; }; q[up] = { at: [k * D.hipX, D.ank + .34, .2], kn: [0, 0, 1], fp: 8, fy: 0 }; A(k > 0 ? 'aR' : 'aL', .26); A(k > 0 ? 'aL' : 'aR', -.12); return q; }; return { k: [f(1), f(-1)], az: 44, ms: 700, thumb: 0 }; },
  jacks: D => { const f = (x, y, w, h) => stand(D, { p: [0, h, 0], ...arms(k => ({ at: [k * x, y, .02], el: [k * .4, 0, -1] })), ...legs(k => ({ at: [k * w, D.ank, 0], kn: [k * .2, 0, 1], fp: 0, fy: k * 12 })) }), S = D.hip + D.sh, h = Math.sqrt((D.leg * .99) ** 2 - .2 ** 2) + D.ank; return { k: [f(D.shX + .1, S - .43, .07, D.hip), f(D.shX + .43, S + .05, .18, (D.hip + h) / 2 + .03), f(D.shX + .02, S + .47, .29, h)], az: 16, el: 4, ms: 420, thumb: 2 }; },
  armcircle: D => { const S = D.hip + D.sh, f = (y, z) => stand(D, arms(k => ({ at: [k * (D.shX + .06), S + y, z], el: [k, 0, -.2] }))); return { k: [f(-D.arm * .97, .02), f(0, D.arm * .97), f(D.arm + .02, 0), f(.05, -D.arm * .72)], az: 52, thumb: 1 }; },
  goodmorning: D => { const p = [0, .77, -.17]; return { k: [stand(D, hips(D, [0, D.hip, 0], 0)), { p, pitch: 68, bend: -6, head: -22, ...hips(D, p, 68), ...arms(k => ({ at: [k * (D.hipX + .09), p[1] + .02, p[2] + .13], el: [k, .6, -.2] })), ...legs(flat(D)) }], az: 68 }; },
  wristrock: D => { const f = z => { const q = four(D, z), y = q.p[1]; return q; }; return { k: [f(-.05), f(.1)], props: [mat(-.6, .85)], az: 62, el: 8 }; },
  deepsquat: D => { const p = [0, .3, -.17], q = squatPose(D, p[1], p[2], 22); return { k: [{ ...q, ...arms(k => ({ at: [k * .025, .56, .2], el: [k, -.5, 0], hand: 'floor', fd: [0, 1, .3], pn: [-k, 0, 0] })), ...legs(k => ({ at: [k * (D.hipX + .09), D.ank, 0], kn: [k * .7, 0, 1], fp: 0, fy: k * 25 })) }], az: 36, el: 8 }; },
  hipflexor: D => { const f = z => { const p = [0, .455, z]; return { p, pitch: 0, bend: -4, head: 0, ...arms(k => ({ at: [k * .06 + .06, .6, z + .24], el: [k, -.3, -.3] })), lL: { at: [D.hipX, D.ank, .36], kn: [0, 0, 1], fp: 0, fy: 0 }, lR: { at: [-D.hipX, .075, -.55], kn: [0, -1, 1], fr: 58 } }; }; return { k: [f(-.06), f(.07)], props: [mat(-.75, .1)], az: 62, el: 7, ms: 1900 }; },
  cobra: D => { const b = 38, q = prone(D, b, { legs: 0 }), sy = .11 + D.sh * s(b) * .66, sz = D.sh * .93; return { k: [{ ...q, head: -18, ...arms(k => ({ at: [k * (D.shX + .06), WR, sz + .04], el: [k * .2, .3, -1], hand: 'floor', fd: [0, 0, 1] })) }], props: [mat(-.95, .8)], az: 62, el: 8 }; },
  fold: D => { const p = [0, .79, -.1], a = 122, [sy, sz] = tip(D, p, a, 30); return { k: [{ p, pitch: a - 8, bend: 34, head: 10, ...arms(k => ({ at: [k * .14, .16, sz + .06], el: [k, 0, .2] })), ...legs(flat(D)) }], az: 70 }; },
  child: D => { const p = [0, .19, -.17]; return { k: [{ p, pitch: 88, bend: 14, head: 0, ...arms(k => ({ at: [k * .2, .05, p[2] + D.sh + D.arm * .9], el: [k, .2, 0], hand: 'floor', fd: [0, 0, 1] })), ...legs(k => ({ at: [k * D.hipX, .075, -.24], kn: [k * .25, -.1, 1], fr: 58 })) }], props: [mat(-.45, .95)], az: 62, el: 9 }; },
  cheststretch: D => { const S = D.hip + D.sh; return { k: [stand(D, { p: [0, D.hip, .04], twist: -14, look: -14, aL: { at: [D.shX + .23, S + .2, -.02], el: [1, -.8, -.1], hand: 'floor', fd: [0, 1, 0], pn: [0, 0, 1] } })], props: [['post', .08, D.shX + .23]], az: 22 }; },
  backtwist: D => ({ k: [back(D, { spin: -58, p: [0, .14, 0], look: 40, ...arms(k => ({ at: [k * (D.shX + D.arm * .93), .05, -D.sh], el: [0, -.2, 1], hand: 'floor', fd: [k, 0, 0], pn: [0, 1, 0] })), ...legs(k => ({ at: [-.42 + k * .03, .13 + k * .055, .4], kn: [-1, .45, -.35], fr: 30 })) })], props: [mat(-.85, .7, 1.1)], az: 38, el: 30 }),
};
function bridgeLow(D) { return legs(k => ({ at: [k * D.hipX, D.ank, .36], kn: [k * .1, 1, .2], fp: 0, fy: k * 4 })); }
function hs(D) { const f = h => { const q = inv(D, { h, head: 4 }); q.pitch = 177; for (const n of ['lL', 'lR']) { q[n].at[2] = .13; q[n].at[1] -= .01; } return q; }; return { k: [f(0), f(.17)], props: [['wall', .22, 2.05, -.42], mat(-.45, .2)], az: 104, el: 2 }; }

// Muscles each exercise works. 1 = main, lower = helping. Used for the glow and for muscle growth.
const m = (...a) => Object.fromEntries(a.map(x => x.split(':')).map(([k, v]) => [k, +(v || 1)]));
const PUSH = m('chest', 'triceps:.7', 'shoulders:.5'), SQUAT = m('quads', 'glutes:.7', 'hamstrings:.3'), BRIDGE = m('glutes', 'hamstrings:.7'), PULL = m('back', 'biceps:.7', 'forearms:.4'), HAND = m('shoulders', 'triceps:.6', 'back:.4', 'abs:.4'), SIT = m('abs', 'hipflexors:.8', 'triceps:.6', 'quads:.4'), LEVER = m('back', 'abs:.9', 'forearms:.4');
export const MUSCLES = {
  wallpu: PUSH, inclinepu: PUSH, kneepu: PUSH, negpu: PUSH, pushup: { ...PUSH, abs: .3 }, diamond: m('triceps', 'chest:.8', 'shoulders:.4'), decline: m('chest', 'shoulders:.8', 'triceps:.7'), archer: PUSH, dips: m('triceps', 'chest:.8', 'shoulders:.5'),
  boxsq: SQUAT, squat: SQUAT, splitsq: SQUAT, revlunge: SQUAT, bulgarian: SQUAT, boxpistol: SQUAT, pistol: { ...SQUAT, calves: .4 },
  bridge: BRIDGE, marchbridge: { ...BRIDGE, abs: .4 }, slbridge: BRIDGE, towelcurl: m('hamstrings', 'glutes:.7', 'calves:.4'),
  superman: m('lowback', 'glutes:.6', 'back:.5'), snowangel: m('back', 'shoulders:.6', 'lowback:.4'), doorrow: PULL, bandrow: PULL, tablerow: PULL,
  deadhang: m('forearms', 'back:.5', 'shoulders:.3'), scappull: m('back', 'forearms:.6'), negpull: PULL, bandpull: PULL, chinup: m('back', 'biceps', 'forearms:.4'), pullup: PULL, explosive: PULL, muscleup: m('back', 'triceps:.8', 'chest:.6', 'biceps:.5'), kneeraise: m('abs', 'hipflexors:.8', 'forearms:.4'), tucklever: LEVER, advlever: LEVER, frontlever: LEVER,
  deadbug: m('abs', 'hipflexors:.5'), kneeplank: m('abs', 'obliques:.6', 'shoulders:.3'), plank: m('abs', 'obliques:.6', 'shoulders:.4'), hollowtuck: m('abs', 'hipflexors:.5'), legraise: m('abs', 'hipflexors:.8'), hollow: m('abs', 'hipflexors:.6', 'quads:.3'),
  birddog: m('lowback', 'glutes:.7', 'shoulders:.4', 'abs:.4'), sideknee: m('obliques', 'abs:.5', 'shoulders:.4'), sideplank: m('obliques', 'abs:.5', 'shoulders:.5'), climbers: m('abs', 'hipflexors:.7', 'shoulders:.5', 'quads:.4'),
  pikehold: m('shoulders', 'triceps:.4', 'hamstrings:.3'), pikepu: m('shoulders', 'triceps:.7', 'chest:.3'), walll: HAND, wallwalk: HAND, chesths: HAND, freehs: HAND, elevpike: m('shoulders', 'triceps:.7', 'chest:.3'), neghspu: m('shoulders', 'triceps:.8'), hspu: m('shoulders', 'triceps:.8'),
  seatlift: m('hipflexors', 'abs:.8', 'quads:.6'), footsupport: SIT, tuckl: SIT, onelegl: SIT, lsit: SIT, leanplanche: m('shoulders', 'chest:.6', 'abs:.5', 'biceps:.4'), pseudopu: m('chest', 'shoulders:.9', 'triceps:.7'), frog: m('shoulders', 'forearms:.6', 'triceps:.5', 'abs:.4'), tuckplanche: m('shoulders', 'chest:.6', 'abs:.6', 'biceps:.4'),
  march: m('hipflexors', 'quads:.5'), jacks: m('calves', 'shoulders:.6', 'quads:.4'), armcircle: m('shoulders'), goodmorning: m('hamstrings', 'glutes:.6', 'lowback:.6'), wristrock: m('forearms'), deepsquat: m('glutes', 'quads:.5'), downdog: m('hamstrings', 'calves:.8', 'shoulders:.4'), hipflexor: m('hipflexors', 'quads:.6'), cobra: m('abs'), fold: m('hamstrings', 'lowback:.5', 'calves:.5'), child: m('back', 'lowback:.8'), cheststretch: m('chest', 'shoulders:.5'), backtwist: m('obliques', 'lowback:.7', 'glutes:.4'),
};
