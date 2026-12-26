// Plan rules: starting level, workout building, scheduling, goal dates and progression. No screen code here.
import { EX, CHAINS, GOALS } from './exercises.js';
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
export const today = () => iso(new Date());

export function usable(p, id) {
  const e = EX[id];
  return [e.equip, e.equip2].every(q => !q || p.equipment.includes(q)) && ![...e.flags].some(f => p.pain.includes(f));
}
export const avail = (p, chain) => CHAINS[chain].filter(id => usable(p, id));
/** All chosen goals. Plans saved before several goals were possible have just one. */
export const goalsOf = p => p.goals?.length ? p.goals : [p.goal];
const skillChains = p => [...new Set(goalsOf(p).filter(k => GOALS[k].target).map(k => GOALS[k].chain))];
export function goalBlocked(p, key) {
  const g = GOALS[key];
  if (g.equip && !p.equipment.includes(g.equip)) return 'Needs a pull-up bar';
  if (g.target ? !usable(p, g.target) : !avail(p, g.chain).length) return 'Not suitable with the pain you listed';
  return '';
}
// Where the person is on a chain. Falls back to the nearest easier exercise if equipment or pain changes.
export function current(p, levels, chain) {
  const list = avail(p, chain); if (!list.length) return null;
  const l = levels[chain];
  if (l && list.includes(l.id)) return { ...l };
  const at = l ? CHAINS[chain].indexOf(l.id) : 0;
  const id = list.filter(i => CHAINS[chain].indexOf(i) <= at).pop() || list[0];
  return { id, target: EX[id].lo };
}
export function startLevels(p) {
  const pick = (chain, n, table) => {
    const id = table.filter(t => n >= t[0]).pop()[1], e = EX[id];
    return { [chain]: { id, target: clamp(Math.round(n * .65), e.lo, e.hi) } };
  };
  const { pushups: u, squats: q, plank: k } = p.tests, pulls = p.tests.pullups || 0;
  const l = {
    ...pick('push', u, [[0, k >= 30 ? 'inclinepu' : 'wallpu'], [1, 'kneepu'], [3, 'negpu'], [5, 'pushup'], [20, 'diamond'], [30, 'decline']]),
    ...pick('legs', q, [[0, 'boxsq'], [12, 'squat'], [25, 'splitsq'], [40, 'revlunge']]),
    ...pick('core', k, [[0, 'deadbug'], [10, 'kneeplank'], [30, 'plank'], [60, 'hollowtuck']]),
    ...pick('bar', pulls, [[0, 'deadhang'], [1, 'negpull'], [2, 'chinup'], [4, 'pullup'], [12, 'explosive']]),
  };
  // Exercise-specific starts: the test number does not carry over directly to a harder or easier move.
  if (u < 5) l.push.target = EX[l.push.id].lo; if (u >= 20) l.push.target = EX[l.push.id].lo;
  if (q >= 25) l.legs.target = EX[l.legs.id].lo;
  if (k < 10 || k >= 60) l.core.target = EX[l.core.id].lo;
  if (pulls < 2 || pulls >= 12) l.bar.target = EX[l.bar.id].lo;
  for (const c in CHAINS) if (!l[c]) l[c] = { id: CHAINS[c][0], target: EX[CHAINS[c][0]].lo };
  l.back = { id: 'doorrow', target: EX.doorrow.lo }; // a real pull from day one
  if (u >= 10) l.hspu = { id: 'pikepu', target: 4 };
  return l;
}

// Each muscle is trained about three times a week, or twice on four days, with a day between hard sessions.
const TYPES = {
  A: { name: 'Full body A', slots: [['push', 3], ['pull', 3], ['legs', 3], ['core', 3], ['over', 2]] },
  B: { name: 'Full body B', slots: [['push', 3], ['pull', 3], ['hinge', 3], ['side', 2], ['legs', 2]] },
  U: { name: 'Upper body', slots: [['push', 4], ['pull', 4], ['over', 3], ['core', 3]] },
  L: { name: 'Legs and core', slots: [['legs', 4], ['core', 3], ['hinge', 4], ['side', 2]] },
  F: { name: 'Full body', slots: [['push', 3], ['pull', 3], ['legs', 3], ['core', 3]] },
  M: { name: 'Mobility day', light: 1, slots: [] },
};
const WEEK = { 1: 'AB', 2: 'AB', 3: 'AB', 4: 'ULUL', 5: 'ULULF', 6: 'ULULUL', 7: 'ULULULM' };
export const KIND = { push: 'push', dip: 'push', hspu: 'push', handstand: 'push', planche: 'push', back: 'pull', bar: 'pull', lever: 'pull', legs: 'legs', hinge: 'legs', core: 'core', side: 'core', lsit: 'core' };
export const SKILLS = ['handstand', 'planche', 'lever', 'lsit'];
// ---- Order of skills: some need a base first, so the plan builds that base before it. ----
const GATE = { hspu: ['push', 'pushup'], planche: ['push', 'pushup'], dip: ['push', 'pushup'], lever: ['bar', 'chinup'] };
const rank = (levels, c) => CHAINS[c].indexOf(levels[c]?.id);
export const ready = (p, levels, chain) => { const g = GATE[chain]; return !g || rank({ [g[0]]: current(p, levels, g[0]) || {} }, g[0]) >= CHAINS[g[0]].indexOf(g[1]); };
const mayStart = (p, levels, chain, id) => !(chain === 'hspu' && id !== 'pikehold') || ready(p, levels, 'hspu');
const PUSHUP = CHAINS.push.indexOf('pushup');
/** How fast this person is likely to move, 1 = typical. Light, young and already holding a plank means faster. */
export function speed(p) {
  const bmi = p.weight && p.height ? p.weight / (p.height / 100) ** 2 : 0, k = p.tests?.plank ?? 30; let x = 1;
  if (bmi) x += bmi < 25 ? -.12 : bmi >= 30 ? .25 : 0;
  if (p.age) x += p.age <= 35 ? -.1 : p.age >= 50 ? .2 : 0;
  x += k >= 45 ? -.12 : k < 20 ? .15 : 0;
  return clamp(clamp(x, .65, 1.5) * (p.learn || 1), .4, 2.2);
}
/** Learns from the ratings: mostly easy sets mean faster progress than expected, mostly hard sets slower. */
export function learn(p, log) {
  const n = log.filter(l => l.feel).length; if (!n) return p.learn || 1;
  const lean = log.reduce((t, l) => t + (l.feel === 'easy' ? 1 : l.feel === 'hard' ? -1 : 0), 0) / n;
  return +clamp((p.learn || 1) * (1 - .06 * lean), .6, 1.5).toFixed(3);
}
// ---- Weekly tries at the real thing, for goals counted in reps. ----
const TRY = { pushup: 9, pistol: 2, pullup: 2, hspu: 1, muscleup: 1 }; // how many steps early it is safe to try
export const hasDone = (p, key) => !!p.won?.[key];
export function goalTry(p, levels, index) {
  const week = WEEK[p.days.length]; if ('LM'.includes(week[index % week.length]) && !p.goals?.includes('pistol')) return null;
  const every = Math.max(1, Math.min(3, Math.round(p.days.length * .6))); let turn = 0;
  for (let i = 0; i < index % 420; i++) if (!'LM'.includes(week[i % week.length])) turn++;
  if (turn % every || 'LM'.includes(week[index % week.length])) return null;
  const can = goalsOf(p).filter(k => { const g = GOALS[k]; if (!(k in TRY) || hasDone(p, k) || !usable(p, g.target) || (k === 'pushup' && p.tests.pushups > 0)) return false; const at = rank({ [g.chain]: current(p, levels, g.chain) || {} }, g.chain), end = CHAINS[g.chain].indexOf(g.target); return at < end && end - at <= TRY[k]; });
  return can.length ? can[Math.floor(turn / every) % can.length] : null;
}
/** The exercises for one workout, before sets are fitted to the time. */
function pickMain(p, levels, index, swaps) {
  const week = WEEK[p.days.length], key = week[index % week.length], base = TYPES[key].slots.map(([c, n]) => [c === 'pull' ? (p.equipment.includes('bar') ? 'bar' : 'back') : c === 'over' ? (p.equipment.includes('dip') && usable(p, 'dips') && ready(p, levels, 'dip') ? 'dip' : 'hspu') : c, n, c]);
  const goals = [...new Set([...skillChains(p), ...(goalsOf(p).includes('strength') ? ['push'] : [])].map(c => ready(p, levels, c) ? c : GATE[c][0]))], has = c => base.some(x => x[0] === c);
  const legDays = week.includes('L'), can = goals.filter(c => !has(c) && (key === 'L' ? c === 'lsit' || c === 'legs' : !(c === 'legs' && legDays)));
  let turn = 0; for (let i = 0; i < index % 420; i++) if (!'LM'.includes(week[i % week.length])) turn++;
  // At most two extra skills in one workout. More than that take turns.
  const n = Math.min(2, can.length), at = can.length > n ? turn * n % can.length : turn % (can.length || 1), extra = Array.from({ length: n }, (_, i) => can[(at + i) % can.length]);
  let slots = base;
  for (const c of extra) { const drop = c === 'lsit' ? ['core', 'over', 'side'] : ['over', 'side', 'core'], i = drop.map(d => slots.findIndex(x => x[2] === d && !goals.includes(x[0]))).find(x => x >= 0); if (i >= 0) slots = slots.filter((_, q) => q !== i); }
  const mine = slots.filter(x => goals.includes(x[0])).map(([c, q]) => [c, Math.min(5, q + 1)]), rest = slots.filter(x => !goals.includes(x[0]));
  // Easy push-up practice on leg days, until the first full push-up. Practising often is what makes it click.
  const practice = key === 'L' && goals.includes('push') && current(p, levels, 'push') && rank({ push: current(p, levels, 'push') || {} }, 'push') < PUSHUP;
  if (practice) slots = slots.filter(x => x[0] !== 'side');
  const seen = new Set(), main = [];
  for (const [chain, sets, , easy] of [...(practice ? [['push', 3, 'push', 1]] : []), ...mine.flatMap(x => KIND[x[0]] === 'push' ? [x, ...rest.filter(y => KIND[y[0]] === 'pull')] : [x]), ...extra.map(c => [c, 3]), ...rest]) {
    const c = current(p, levels, chain); if (!c || seen.has(c.id)) continue;
    const to = swaps?.[c.id], ok = to && EX[to] && !seen.has(to) && usable(p, to), m = ok ? { id: to, target: matchTarget(c.id, c.target, to), from: c.id, planned: c.target } : c;
    seen.add(c.id); seen.add(m.id); main.push({ chain, sets, goal: goals.includes(chain), ...m, ...(easy ? { practice: true, target: Math.max(2, Math.round(m.target * .6)), ...(m.from ? { planned: Math.max(2, Math.round(m.planned * .6)) } : {}) } : {}) });
  }
  return { key, main };
}
/** Pairs exercises for different muscles: one works while the other rests. */
function pairUp(main) {
  const left = [...main], out = [];
  while (left.length) { const a = left.shift(), i = left.findIndex(b => KIND[b.chain] !== KIND[a.chain] && !(KIND[a.chain] === 'legs' && b.chain === 'hinge')); out.push(i < 0 ? [a] : [a, left.splice(i, 1)[0]]); }
  return out;
}
const WARM = { A: ['march', 'jacks', 'armcircle', 'goodmorning', 'wristrock'], L: ['march', 'jacks', 'goodmorning', 'deepsquat'] };
const COOL = { A: ['child', 'cheststretch', 'fold', 'hipflexor'], L: ['hipflexor', 'fold', 'backtwist', 'child'] };
const MOB = ['march', 'armcircle', 'wristrock', 'goodmorning', 'deepsquat', 'downdog', 'hipflexor', 'cobra', 'fold', 'backtwist', 'cheststretch', 'child'];
const READY = 5;

export function seconds(steps) {
  return steps.reduce((t, s) => t + (s.kind === 'rest' ? s.sec : EX[s.id].type === 'hold' ? s.target + READY : s.target * (EX[s.id].slow ? 6 : 3.5) * (EX[s.id].side ? 2 : 1) + 10), 0);
}
// ---- Swaps: another exercise stands in, at the matching point of its own rep range. The plan underneath keeps progressing. ----
export const matchTarget = (from, target, to) => { const a = EX[from], b = EX[to]; return Math.round(b.lo + clamp((target - a.lo) / Math.max(1, a.hi - a.lo), 0, 1) * (b.hi - b.lo)); };
export function swapOptions(p, levels, chain, id, muscles, skip = []) {
  const SKILL = SKILLS, mine = skillChains(p), own = CHAINS[chain], at = own.indexOf(id), size = m => Math.sqrt(Object.values(m).reduce((t, v) => t + v * v, 0)), a = muscles[id], out = [];
  for (const c in CHAINS) if (c === chain || mine.includes(c) || !SKILL.includes(c)) CHAINS[c].forEach((x, i) => {
    if (x === id || skip.includes(x) || !usable(p, x) || out.some(o => o.id === x)) return;
    const step = c === chain ? i - at : 0; if (c === chain ? step > 1 || step < -2 : i > CHAINS[c].indexOf(current(p, levels, c)?.id)) return; // nothing far beyond the person's level
    const b = muscles[x], like = Object.keys(a).reduce((t, k) => t + a[k] * (b[k] || 0), 0) / size(a) / size(b);
    if (like > .55 || (c === chain && Math.abs(step) === 1)) out.push({ id: x, step, like: like - Math.abs(step) * .04 });
  });
  return out.sort((x, y) => y.like - x.like).slice(0, 5);
}
export const setSteps = b => EX[b.id].type === 'hold' && EX[b.id].side ? [{ ...b, side: 'Left side' }, { ...b, side: 'Right side' }] : [b];
/** Swaps an exercise in the middle of a workout, from step i on. */
export function swapSteps(steps, i, chain, to) {
  const out = steps.slice(0, i); let last = 0;
  for (const s of steps.slice(i)) {
    if (s.chain !== chain) { out.push(s); continue; }
    if (s.set === last) continue; last = s.set;
    const from = s.from || s.id, planned = s.planned ?? s.target, { side, from: f0, planned: p0, ...b } = s, e = EX[to];
    out.push(...setSteps(to === from ? { ...b, id: to, target: planned } : { ...b, id: to, target: matchTarget(from, planned, to), from, planned, max: b.max && e.type === 'reps' && !e.slow }));
  }
  return out;
}
const nextUp = (p, levels, chain, id) => { const list = avail(p, chain), x = list[list.indexOf(id) + 1]; return x && list.includes(id) && mayStart(p, levels, chain, x) ? x : null; };
export const harder = nextUp;
export const easier = (p, chain, id) => { const list = avail(p, chain); return list[list.indexOf(id) - 1] || null; };
/** Moves the rest of this workout's sets, from step i on, to another exercise on the same path. */
export function levelSteps(steps, i, chain, to, short = false) {
  const out = steps.slice(0, i), e = EX[to]; let last = 0;
  for (const s of steps.slice(i)) {
    if (s.chain !== chain || s.practice) { out.push(s); continue; }
    if (s.set === last) continue; last = s.set;
    const { side, from, planned, ...b } = s; out.push(...setSteps({ ...b, id: to, target: e.lo, max: !short && s.set === s.sets && e.type === 'reps' && !e.slow }));
  }
  return out;
}
/** After a set is rated, changes the sets still to come. Returns the new steps and a short note for the screen. */
export function adapt(p, levels, steps, i, chain, feel, { done = 0, failed = false, short = false } = {}) {
  const s = steps.slice(i).find(x => x.chain === chain); if (!s || (feel === 'ok' && !failed)) return { steps, note: '' };
  const e = EX[s.id], hold = e.type === 'hold', unit = hold ? 'sec' : 'reps'; let t = s.target;
  if (failed) t = Math.max(1, Math.min(t, done || Math.round(t * .7)));
  else if (feel === 'easy') {
    t += Math.max(hold && e.hi > 20 ? 5 : 2, Math.round(t * .25));
    const up = t > e.hi && !s.practice && !s.from && nextUp(p, levels, chain, s.id);
    if (up) return { steps: levelSteps(steps, i, chain, up, short), note: `Easy, so you’re moving up to ${EX[up].low}.` };
    t = Math.min(t, Math.max(e.hi, s.target));
  } else t = Math.max(1, Math.min(t, Math.ceil(e.lo * .7)), t - Math.max(hold && e.hi > 20 ? 3 : 1, Math.round(t * .15)));
  if (t === s.target) return { steps, note: '' };
  return { steps: steps.map((x, q) => q < i || x.chain !== chain ? x : { ...x, target: t, ...(x.from ? { planned: matchTarget(x.id, t, x.from) } : {}) }), note: `${t > s.target ? 'Easy, so the next set goes up' : 'The next set is lighter'}: ${s.target} → ${t} ${unit}.` };
}
/** A log with swapped sets translated back to the planned exercise, for progression. */
export const asPlanned = log => log.map(l => !l.from ? l : { ...l, id: l.from, target: l.planned, done: l.done >= l.target ? Math.round(l.planned * (l.max ? l.done / l.target : 1)) : Math.min(l.planned - 1, Math.floor(l.planned * l.done / l.target)) });

/** opt.swaps: { plannedId: newId }, opt.short: about 10 minutes instead of 20-30. */
export function buildWorkout(p, levels, index, opt = {}) {
  const { key, main } = pickMain(p, levels, index, opt.swaps), type = TYPES[key];
  const timed = (ids, sec, phase) => ids.filter(id => usable(p, id)).map(id => ({ kind: 'work', id, target: sec, phase, set: 1, sets: 1 }));
  if (key === 'M') {
    if (opt.short) { const steps = timed(MOB, 45, 'Mobility').slice(0, 11); return { key, name: type.name, light: true, short: true, main: [], steps, mins: Math.round(seconds(steps) / 60) }; }
    const ids = MOB.filter(id => usable(p, id)), rounds = Math.ceil(1320 / (ids.length * 65));
    const sec = Math.round((1320 / (ids.length * rounds) - READY) / 5) * 5;
    const steps = Array.from({ length: rounds }, (_, r) => timed(ids, sec, `Mobility, round ${r + 1}`)).flat();
    return { key, name: type.name, light: true, main: [], steps, mins: Math.round(seconds(steps) / 60) };
  }
  if (opt.short) { main.splice(3); for (const m of main) m.sets = 2; }
  let warm = timed(key === 'L' ? WARM.L : WARM.A, 35, 'Warm-up'), cool = timed(key === 'L' ? COOL.L : COOL.A, 40, 'Cool-down');
  if (opt.short) { warm = warm.slice(1, 3); cool = cool.slice(0, 1); }
  const real = opt.short ? null : goalTry(p, levels, index), tries = real ? [{ kind: 'work', id: GOALS[real].target, target: 1, phase: 'Goal try', set: 1, sets: 1, goalTry: real }, { kind: 'rest', sec: 60 }] : [];
  const make = () => {
    const mid = [];
    pairUp(main).forEach((pair, block) => {
      for (let n = 1; n <= Math.max(...pair.map(m => m.sets)); n++) for (const m of pair) {
        if (n > m.sets) continue;
        const e = EX[m.id];
        // The last set of each exercise goes to your limit. It shows how strong you are now and sets the next workout.
        const max = !opt.short && !m.practice && n === m.sets && e.type === 'reps' && !e.slow;
        mid.push(...setSteps({ kind: 'work', id: m.id, chain: m.chain, target: m.target, phase: 'Workout', set: n, sets: m.sets, max, block, ...(m.practice ? { practice: true } : {}), ...(m.from ? { from: m.from, planned: m.planned } : {}) }), { kind: 'rest', sec: 0 });
      }
    });
    if (cool.length && mid.length) mid.at(-1).sec = 30; else mid.pop();
    mid.forEach((x, i) => { if (x.kind === 'rest' && mid[i + 1]) x.sec = mid[i - 1].chain === mid[i + 1].chain ? (opt.short ? 45 : 75) : opt.short ? 30 : 45; });
    return [...warm, ...tries, ...mid, ...cool];
  };
  let steps = make();
  if (opt.short) {
    for (let i = 0; seconds(steps) > 690 && i < 4; i++) { if (main.length > 2) main.pop(); else if (main.some(m => m.sets > 1)) main.forEach(m => { m.sets = 1; }); steps = make(); }
    for (let i = 0; seconds(steps) < 540 && main.length && i < 6; i++) { const m = main.reduce((a, b) => b.sets < a.sets ? b : a); m.sets++; steps = make(); if (seconds(steps) > 690) { m.sets--; steps = make(); break; } }
    return { key, name: type.name, light: !!type.light, short: true, main, steps, mins: Math.round(seconds(steps) / 60) };
  }
  // Keep every session within 20-30 minutes.
  const most = list => list.reduce((a, b) => b.sets >= a.sets ? b : a), size = () => seconds(steps) / 60;
  for (let i = 0; size() > 29 && i < 12; i++) { const some = main.filter(m => !m.goal && m.sets > 2), m = some.length ? most(some) : most(main); if (m.sets <= 2) break; m.sets--; steps = make(); }
  for (let i = 0; size() < 26 && i < 12; i++) { const some = main.filter(m => m.sets < 5 && !m.practice); if (!some.length) break; const need = x => x.sets + (SKILLS.includes(x.chain) ? 1.5 : KIND[x.chain] === 'pull' ? -1 : 0), m = some.reduce((a, b) => need(b) < need(a) ? b : a); m.sets++; steps = make(); if (size() > 29) { m.sets--; steps = make(); break; } }
  // When injuries leave few exercises, extra mobility work fills the time.
  for (const id of MOB) { if (size() >= 21) break; if (!cool.some(x => x.id === id) && usable(p, id)) { cool.push(...timed([id], 40, 'Cool-down')); steps = make(); } }
  return { key, name: type.name, light: !!type.light, main, steps, mins: Math.round(seconds(steps) / 60) };
}

// ---- Dates ----
export const nextTraining = (days, from) => { for (let i = 0; i < 7; i++) { const d = addDays(from, i); if (days.includes(parse(d).getDay())) return d; } return from; };
/** Workouts follow an order, not the calendar. For date estimates, this many a week are spread out like this. */
export const SPREAD = { 1: [1], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] };
/** The next workouts in the order. The first one waits until it's done; after a workout the next one opens the day after. */
export const schedule = (state, count, now = today()) => Array.from({ length: count }, (_, i) => ({ index: state.done + i, due: i === 0 && state.nextDue <= now }));

// ---- Goal dates: walk through the real plan, day by day, and note when each exercise is reached. ----
const HORIZON = 365 * 12; let memo = ['', null];
function timeline(p, levels, now) {
  const id = JSON.stringify([goalsOf(p), p.days, p.equipment, p.pain, p.won, speed(p), levels, now]); if (memo[0] === id) return memo[1];
  const lv = {}, part = {}, last = {}, reach = {}; let ten = '';
  for (const c in CHAINS) { const x = current(p, levels, c); if (!x) continue; lv[c] = x; const e = EX[x.id]; part[c] = Math.min(.9, (x.target - e.lo) / (e.hi - e.lo + 1)); reach[c] = Object.fromEntries(CHAINS[c].slice(0, CHAINS[c].indexOf(x.id) + 1).map(k => [k, now])); }
  const pace = 1 / speed(p), start = rank(lv, 'push'), PU = PUSHUP; if (start > PU || (start === PU && part.push >= .7)) ten = now;
  const done = () => goalsOf(p).every(k => { const g = GOALS[k]; if (hasDone(p, k)) return true; return g.target ? reach[g.chain]?.[g.target] : ten && (start < PU || !lv.push || reach.push[avail(p, 'push')[Math.min(avail(p, 'push').indexOf(levels.push?.id) + 2, avail(p, 'push').length - 1)]]); });
  let date = nextTraining(p.days, now); const end = addDays(now, HORIZON);
  for (let i = 0; date < end && !done(); i++) {
    for (const { chain: c, practice } of pickMain(p, lv, i).main) {
      if (practice) part[c] += pace * .4 / (3 * EX[lv[c].id].weeks); else {
      const gap = last[c] ? Math.round((parse(date) - parse(last[c])) / 864e5) : 7 / 3; last[c] = date;
      // Sessions close together add less each, sessions far apart a little more.
      part[c] += pace * clamp(Math.sqrt(gap / (7 / 3)), .6, 1.7) / (3 * EX[lv[c].id].weeks); }
      if (c === 'push' && !ten && (rank(lv, c) > PU || (lv[c].id === 'pushup' && part[c] >= .7))) ten = date;
      if (part[c] < 1) continue;
      const list = avail(p, c), next = list[list.indexOf(lv[c].id) + 1];
      if (next && mayStart(p, lv, c, next)) { lv[c] = { id: next, target: EX[next].lo }; part[c] = 0; reach[c][next] = addDays(date, 1); } else part[c] = 1;
    }
    date = nextTraining(p.days, addDays(date, 1));
  }
  memo = [id, { reach, ten: ten || end, end }]; return memo[1];
}
export function goalPlan(p, levels, now = today(), key = goalsOf(p)[0]) {
  const g = GOALS[key], t = timeline(p, levels, now), list = avail(p, g.chain), cur = current(p, levels, g.chain), at = list.indexOf(cur.id), ten = !g.target && at <= list.indexOf('pushup') && t.ten !== now;
  const target = g.target || (ten ? 'pushup' : list[Math.min(at + 2, list.length - 1)]), goalAt = Math.max(at, list.indexOf(target)), on = (c, id) => t.reach[c]?.[id] || t.end;
  const row = c => id => ({ id, chain: c, date: on(c, id) });
  const gate = ready(p, levels, g.chain) ? null : GATE[g.chain], base = gate ? avail(p, gate[0]).filter(id => { const i = CHAINS[gate[0]].indexOf(id); return i >= CHAINS[gate[0]].indexOf(current(p, levels, gate[0]).id) && i <= CHAINS[gate[0]].indexOf(gate[1]); }).map(row(gate[0])) : [];
  const steps = [...base, ...list.slice(at, goalAt + 1).map(row(g.chain))];
  let date = ten ? t.ten : on(g.chain, target); if (!g.target) date = [date, addDays(now, 56)].sort()[1]; // new muscle takes about eight weeks to show
  if (hasDone(p, key)) date = p.won[key];
  const wall = key === 'handstand' && steps.find((x, i) => i && x.id === 'chesths')?.date || '';
  const met = steps.filter(s => s.date <= p.date).pop() || steps[0], need = Math.ceil((parse(date) - parse(now)) / 6048e5 - .01);
  return { key, wall, target: list[goalAt], ten, steps, need, available: Math.round((parse(p.date) - parse(now)) / 6048e5 * 10) / 10, ok: p.date >= date, fullDate: date, reached: !!g.target && date <= now,
    win: g.target ? (key === 'pushup' && p.tests.pushups > 0 ? '3 clean reps in a row' : g.win || '') : ten ? '10 full push-ups in a row' : `Work up to: ${EX[target].low}`,
    milestone: met === steps[0] ? `Build up your ${EX[met.id].low}` : `Reach the ${EX[met.id].low} step` };
}
export const goalPlans = (p, levels, now = today()) => goalsOf(p).map(k => goalPlan(p, levels, now, k));
/** The soonest realistic date for every chosen goal. */
export const soonest = (p, levels, now = today()) => goalPlans({ ...p, date: now }, levels, now).map(g => g.fullDate).concat(addDays(now, 7)).sort().pop();
/** Hard sets for each part of the body over the next training week. */
export function weekSets(p, levels, index) {
  const out = { push: 0, pull: 0, legs: 0, core: 0, skill: 0 };
  for (let i = 0; i < p.days.length; i++) for (const m of buildWorkout(p, levels, index + i).main) if (!m.practice) out[SKILLS.includes(m.chain) ? 'skill' : KIND[m.chain]] += m.sets;
  return out;
}
export const weekNames = p => [...WEEK[p.days.length]].slice(0, Math.max(p.days.length, 1)).map(k => TYPES[k].name);

// ---- Progression after a workout. log: [{chain,id,target,done,max}] ----
export function progress(p, levels, log, feel) {
  const next = structuredClone(levels), changes = []; log = log.filter(l => !l.practice);
  for (const chain of new Set(log.map(l => l.chain))) {
    const mine = log.filter(l => l.chain === chain), id = mine.at(-1).id, sets = mine.filter(l => l.id === id), target = sets.at(-1).target, e = EX[id], list = avail(p, chain), at = list.indexOf(id), old = list.includes(levels[chain]?.id) ? levels[chain] : { id, target };
    const rated = sets.filter(l => l.feel), easyN = rated.filter(l => l.feel === 'easy').length, hardN = rated.filter(l => l.feel === 'hard').length, felt = !rated.length ? feel : rated.at(-1).feel === 'hard' || hardN > rated.length / 2 ? 'hard' : easyN > rated.length / 2 ? 'easy' : 'ok';
    const unit = e.type === 'hold' ? ' sec' : ' reps', avg = sets.reduce((t, s) => t + Math.min(s.done, s.target), 0) / sets.length;
    let now = { id, target };
    if (sets.some(s => s.done < s.target)) {
      if (avg < e.lo * .7 && at > 0) { const b = EX[list[at - 1]]; now = { id: b.id, target: Math.round((b.lo + b.hi) / 2) }; }
      else if (avg < target * .8) now.target = Math.max(e.lo, Math.round(avg));
    } else {
      // The last set shows real strength, so the plan jumps straight to the right level.
      const best = Math.max(0, ...sets.filter(s => s.max).map(s => s.done)), easy = felt === 'easy' ? 2 : 1, can = i => list[i] && mayStart(p, next, chain, list[i]);
      if (felt !== 'hard') now.target += (e.type === 'hold' ? Math.max(3, Math.round(target * .1)) : 1) * easy;
      if (felt !== 'hard' && best > target) now.target = Math.max(now.target, Math.round(best * .8));
      if (now.target > e.hi || best >= e.hi + (felt === 'hard' ? 3 : 1)) {
        const jump = best >= e.hi * 2 && felt !== 'hard' && can(at + 2) ? 2 : 1;
        now = (target >= e.hi || best > e.hi) && can(at + jump) ? { id: list[at + jump], target: EX[list[at + jump]].lo } : { id, target: e.hi };
      }
    }
    if (now.id === old.id && id !== old.id) now.target = old.target; // the harder one was too much today: back to where you were
    next[chain] = now;
    const up = list.indexOf(now.id) - list.indexOf(old.id);
    changes.push({ chain, id: now.id, dir: up || Math.sign(now.target - old.target), text: up > 0 ? `New exercise: ${EX[now.id].name}` : up < 0 ? `Easier version next time: ${EX[now.id].name}` : now.target === old.target ? `${EX[now.id].name}: stay at ${now.target}${unit}` : `${EX[now.id].name}: ${old.target} → ${now.target}${unit}` });
  }
  return { levels: next, changes };
}

// ---- Body: m = muscle, w = weight, both 0-1 ----
export const NOW = {
  veryslim: { name: 'Very slim', m: .03, w: .04 }, slim: { name: 'Slim', m: .08, w: .3 }, average: { name: 'Average', m: .14, w: .5 },
  fuller: { name: 'Fuller', m: .1, w: .74 }, large: { name: 'Large', m: .14, w: 1 }, fit: { name: 'Already fit', m: .22, w: .4 },
};
export const AIM = { toned: { name: 'Toned', m: .27, w: .27 }, athletic: { name: 'Athletic', m: .64, w: .4 }, muscular: { name: 'Muscular', m: 1, w: .55 }, same: { name: 'My size, stronger', m: .45 } };
export const MUSCLE_NAMES = { chest: 'Chest', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', forearms: 'Forearms', back: 'Back', lowback: 'Lower back', abs: 'Abs', obliques: 'Side abs', glutes: 'Glutes', quads: 'Front thighs', hamstrings: 'Back thighs', calves: 'Calves', hipflexors: 'Hip flexors' };
/** The body to draw. gain is 0-1 per muscle: 0 = the starting body, 1 = the goal body. */
export function look(p, gain = {}) {
  const a = NOW[p.body], b = AIM[p.aim], keys = Object.keys(MUSCLE_NAMES), w = b.w ?? a.w, all = keys.reduce((t, k) => t + (gain[k] || 0), 0) / keys.length;
  return { sex: p.figure, base: a.m + (b.m - a.m) * all, m: Object.fromEntries(keys.map(k => [k, +(a.m + (b.m - a.m) * (gain[k] || 0)).toFixed(4)])), w: +(a.w + (w - a.w) * all).toFixed(4) };
}
export const fullGain = () => Object.fromEntries(Object.keys(MUSCLE_NAMES).map(k => [k, 1]));
const score = (chain, l) => CHAINS[chain].indexOf(l.id) + (l.target - EX[l.id].lo) / (EX[l.id].hi - EX[l.id].lo + 1);
export const bestScores = levels => Object.fromEntries(Object.keys(levels).map(c => [c, score(c, levels[c])]));
/** Muscles grow only when a trained exercise reaches a new personal best level. They never shrink after a bad day. */
export function growMuscles(p, body, start, levels, log, muscles) {
  const best = { ...body.best }, gain = { ...body.gain }, ends = {};
  for (const k of goalsOf(p)) { const g = GOALS[k]; if (g.target) ends[g.chain] = Math.max(ends[g.chain] ?? 0, CHAINS[g.chain].indexOf(g.target)); }
  for (const chain of new Set(log.map(l => l.chain))) {
    const now = score(chain, levels[chain]), up = now - (best[chain] ?? now); if (up <= 0) { best[chain] ??= now; continue; }
    // Full growth: reaching the goal exercise, or about six exercise levels on other muscles.
    const need = chain in ends ? Math.max(5, ends[chain] - (start[chain] ?? 0)) : 6;
    const works = muscles[log.find(l => l.chain === chain).id];
    // Muscle grows slowly even when skill jumps, so one workout adds at most 4%. The rest carries over to the next ones.
    const use = Math.min(up, .04 * need); for (const k in works) gain[k] = +Math.min(1, (gain[k] || 0) + use / need * works[k]).toFixed(4);
    best[chain] = +((best[chain] ?? now) + use).toFixed(4);
  }
  return { ...body, best, gain };
}

// ---- Goal progress, monthly strength test, daily protein and water ----
/** 0-1: how far from the starting level to the goal, including any base the skill needs first. */
export function goalShare(p, levels, start, key = goalsOf(p)[0]) {
  if (hasDone(p, key)) return 1;
  const g = GOALS[key], c = g.chain, PU = CHAINS.push.indexOf('pushup'), from0 = start?.[c] ?? 0, parts = [];
  const add = (chain, end) => { const from = Math.min(start?.[chain] ?? 0, end), cur = current(p, levels, chain); if (cur && end > from) parts.push([clamp(score(chain, cur), from, end) - from, end - from]); };
  if (g.target) { if (GATE[c] && usable(p, GATE[c][1])) add(GATE[c][0], CHAINS[GATE[c][0]].indexOf(GATE[c][1])); add(c, CHAINS[c].indexOf(g.target)); }
  else add(c, from0 < PU + .7 ? PU + .7 : Math.min(from0 + 2, CHAINS[c].length - .3));
  const all = parts.reduce((t, x) => t + x[1], 0); return all ? parts.reduce((t, x) => t + x[0], 0) / all : 1;
}
export const TEST_EVERY = 30;
export const testDue = (tests, now = today()) => addDays(tests.at(-1).date, TEST_EVERY) <= now;
export const testList = p => [['pushups', 'pushup', 'Push-ups'], ['squats', 'squat', 'Squats'], ['plank', 'plank', 'Plank'], ...(p.equipment.includes('bar') ? [['pullups', 'pullup', 'Pull-ups']] : [])].filter(t => usable(p, t[1]));
/** A better test moves an exercise up. A worse one never moves it down: training results count more than one tired day. */
export function applyTest(p, levels, tests) {
  const fresh = startLevels({ ...p, tests }), next = structuredClone(levels), up = [];
  const from = { push: 'pushups', hspu: 'pushups', legs: 'squats', core: 'plank', bar: 'pullups' };
  for (const c in from) if (tests[from[c]] > (p.tests[from[c]] || 0) && avail(p, c).includes(fresh[c].id) && score(c, fresh[c]) > score(c, levels[c])) { next[c] = fresh[c]; up.push(c); }
  return { levels: next, up };
}
/** Daily protein in grams: 1.6 g per kg (1.2 under 18), using a healthy weight when the person is well above it. */
export const proteinTarget = p => Math.round(Math.min(p.weight, 25 * (p.height / 100) ** 2) * (p.age < 18 ? 1.2 : 1.6) / 5) * 5;
export const waterTarget = p => clamp(Math.round(p.weight * 30 / 250), 6, 12); // glasses of 250 ml

/** After a successful try: note the goal and move training close to it. */
export function winGoal(p, levels, key, date = today()) {
  const g = GOALS[key], list = avail(p, g.chain), before = Math.max(0, list.indexOf(g.target) - 1), next = structuredClone(levels);
  if (list.indexOf(current(p, levels, g.chain).id) < before) next[g.chain] = { id: list[before], target: EX[list[before]].lo };
  return { profile: { ...p, won: { ...p.won, [key]: date } }, levels: next };
}
