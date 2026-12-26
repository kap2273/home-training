import { EX, CHAINS, GROUPS, GOALS } from './exercises.js';
import * as P from './planner.js';
import * as G from './gym.js';
import * as flat from './figure.js';
import * as body from './body.js';
import { MUSCLES } from './moves.js';
import './gymmoves.js';
import gymScreens from './gymscreens.js';

const $ = s => document.querySelector(s), app = $('#app'), tabs = $('#tabs'), dlg = $('#dlg');
const KEY = 'home-training';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
let S = load() || {};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { notice('Could not save', 'Your phone did not let the app save. Free up some storage and try again.'); } };
const fmt = (s, o = { weekday: 'long', month: 'long', day: 'numeric' }) => P.parse(s).toLocaleDateString(undefined, o);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const clock = sec => { sec = Math.max(0, Math.floor(sec)); return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`; };
const amount = (e, n) => e.type === 'hold' ? `${n} sec${e.side ? ' each side' : ''}` : `${n} rep${n === 1 ? '' : 's'}${e.side ? ' each side' : ''}`;
let timer = 0, revive = null;
const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${{
  Today: '<circle cx="12" cy="12" r="9"/><path d="M10 8.6v6.8l5.4-3.4z"/>', Plan: '<circle cx="5.5" cy="18.5" r="2"/><circle cx="18.5" cy="5.5" r="2"/><path d="M7.5 18.5H16a3.2 3.2 0 0 0 0-6.4H8a3.2 3.2 0 0 1 0-6.5h8.5"/>',
  Exercises: '<path d="M7 7v10M4 9.5v5M17 7v10M20 9.5v5M7 12h10"/>', Progress: '<path d="M4 19h16M6.5 15v-3M12 15V8M17.5 15V5"/>', voice: '<path d="M4 10v4h3.5l4.5 3.8V6.2L7.5 10zM15.5 9.2a4 4 0 0 1 0 5.6M18 6.800a7.4 7.4 0 0 1 0 10.4"/>',
  Profile: '<circle cx="12" cy="8.2" r="3.7"/><path d="M4.8 20c.8-3.7 3.7-5.6 7.2-5.6s6.4 1.900 7.200 5.6"/>',
  list: '<path d="M9 7h10M9 12h10M9 17h10M5 7h.01M5 12h.01M5 17h.01"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', pause: '<path d="M9 6v12M15 6v12"/>', go: '<path d="M9 5l7 7-7 7"/>' }[n]}</svg>`;

// ---------- The 3D person (simple drawings are the fallback if a phone can't show 3D) ----------
const STAND = { id: 'stand', name: 'your body', p: [0] };
const me = () => S.profile ? P.look(S.profile, S.body.gain) : { sex: 'female', base: .12, m: {}, w: .35 };
const fig = {
  stop() { body.ok() ? body.stop() : flat.stop(); },
  play(el, ex, look = me(), glow = MUSCLES[ex.id] || {}, o) { if (body.ok()) body.play(el, ex, look, glow, o); else if (ex !== STAND && ex.p) flat.play(el, ex); },
};
const thumb = (id, big = '') => body.ok() ? `<img class="thumb" data-snap="${id}" data-big="${big}" alt="">` : `<span class="thumb">${EX[id] ? flat.still(EX[id], 1) : ''}</span>`;
const waiting = [], seen = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { seen.unobserve(e.target); if (waiting.push(e.target) === 1) requestAnimationFrame(nextThumb); } }, { rootMargin: '300px' });
function nextThumb() { const i = waiting.shift(); if (i?.isConnected) i.src = body.snap(i.dataset.snap, me(), MUSCLES[i.dataset.snap], ...(i.dataset.big ? [184, 160] : [])); if (waiting.length) requestAnimationFrame(nextThumb); }
const thumbs = root => root.querySelectorAll('[data-snap]:not([src])').forEach(i => seen.observe(i));
const works = id => { const n = Object.entries(MUSCLES[id]).sort((a, b) => b[1] - a[1]).map(([k]) => P.MUSCLE_NAMES[k].toLowerCase()).join(', '); return n[0].toUpperCase() + n.slice(1); };

function show(html, { full = false, tab = '' } = {}) {
  clearInterval(timer); fig.stop(); revive = null; waiting.length = 0;
  app.className = full ? 'full' : ''; if (!full) { void app.offsetWidth; app.className = 'enter'; } app.innerHTML = (MODED.includes(tab) && both() ? `<div class="seg wide" id="mode" role="group" aria-label="Where you train">${[['home', 'Home'], ['gym', 'Gym']].map(([v, n]) => `<button data-mode="${v}" aria-pressed="${(S.mode === 'gym') === (v === 'gym')}">${n}</button>`).join('')}</div>` : '') + html;
  if (MODED.includes(tab) && both()) on('[data-mode]', b => { if ((S.mode || 'home') === b.dataset.mode) return; S.mode = b.dataset.mode; save(); TABS[tab](); $(`[data-mode=${S.mode}]`).focus({ preventScroll: true }); });
  thumbs(app); tabs.hidden = !tab;
  if (tab) tabs.innerHTML = ['Today', 'Plan', 'Exercises', 'Progress', 'Profile'].map(t => `<button data-tab="${t}" ${t === tab ? 'aria-current="page"' : ''}>${icon(t)}${t}</button>`).join('');
  scrollTo(0, 0);
  const h = app.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
const on = (sel, fn, root = app) => root.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => fn(b)));
const TABS = { Today, Plan, Exercises, Progress, Profile }, MODED = ['Today', 'Plan', 'Exercises', 'Progress'], place = () => S.profile?.place || 'both', both = () => place() === 'both', inGym = () => place() === 'gym' || (both() && S.mode === 'gym');
const hello = () => S.profile.name ? `<p class="mute">Hi ${esc(S.profile.name)}</p>` : '';
tabs.addEventListener('click', e => { const t = e.target.closest('[data-tab]')?.dataset.tab; if (t) TABS[t](); });

function modal(html, after) { dlg.innerHTML = `<div class="stack gap">${html}</div>`; if (!dlg.open) dlg.showModal(); thumbs(dlg); on('[data-close]', () => dlg.close(), dlg); after?.(); }
const notice = (t, m) => modal(`<h2>${t}</h2><p class="mute">${m}</p><button class="btn" data-close>OK</button>`);
function ask(t, m, yes, fn, no = 'Cancel') { modal(`<h2>${t}</h2><p class="mute">${m}</p><button class="btn" id="yes">${yes}</button><button class="btn alt" data-close>${no}</button>`, () => on('#yes', () => { dlg.close(); fn(); }, dlg)); }
function details(id, m) {
  const e = EX[id], lv = {};
  if (m?.chain && !m.from && !m.practice && !S.run) { const now = P.current(S.profile, S.levels, m.chain)?.id; if (now === id) { lv.up = P.harder(S.profile, S.levels, m.chain, id); lv.down = P.easier(S.profile, m.chain, id); } else if (m.path && P.ready(S.profile, S.levels, m.chain)) { const c = CHAINS[m.chain], far = c.indexOf(id) - c.indexOf(now); if (far > 0 && (far <= 2 || m.chain === 'push')) lv.to = id; } }
  modal(`<div><h2>${e.name}</h2><p class="mute small">${works(id)}</p></div><div class="stage"></div><ol class="cues">${e.cues.map(c => `<li>${c}</li>`).join('')}</ol>${lv.up ? `<button class="btn" id="lvup">Skip to ${EX[lv.up].low}</button>` : ''}${lv.to ? `<button class="btn" id="lvto">Start here now</button>` : ''}${lv.down ? `<button class="btn alt" id="lvdown">Go back to ${EX[lv.down].low}</button>` : ''}${m && !m.path ? `<button class="btn alt" id="swap">${m.from ? 'Change this swap' : 'Swap this exercise'}</button>` : ''}<button class="${m ? 'link' : 'btn alt'}" data-close>Close</button>`, () => { fig.play(dlg.querySelector('.stage'), e); on('#swap', () => swapPick(m), dlg); on('#lvup', () => setLevel(m.chain, lv.up), dlg); on('#lvdown', () => setLevel(m.chain, lv.down), dlg); on('#lvto', () => setLevel(m.chain, lv.to), dlg); });
}

// ---------- Swapping an exercise ----------
/** The swaps that count for one workout: lasting ones, and any made just for that day. */
const swapsFor = index => { const o = { ...S.swaps }; if (S.once?.index === index) Object.assign(o, S.once.map); for (const k in o) if (!o[k]) delete o[k]; return o; };
const workout = (index, short = false) => P.buildWorkout(S.profile, S.levels, index, { swaps: swapsFor(index), short });
let swapKeep = false;
function setLevel(chain, to) {
  const old = P.goalPlans(S.profile, S.levels), from = P.current(S.profile, S.levels, chain), refresh = () => { const y = scrollY; ($('[data-tab=Plan][aria-current]') ? Plan : Today)(); scrollTo(0, y); };
  S.levels = { ...S.levels, [chain]: { id: to, target: EX[to].lo } }; S.body.best = { ...S.body.best, [chain]: Math.max(S.body.best[chain] ?? 0, P.bestScores(S.levels)[chain]) }; redate(); save(); refresh();
  modal(`<div><h2>${EX[to].name} is in your plan</h2><p class="mute">It replaces ${EX[from.id].low} from now on. If it’s too hard, your ratings bring it back down.</p></div>${movedDates(old)}<button class="btn" data-close>Done</button><button class="link" id="undo-level">Undo</button>`, () => on('#undo-level', () => { S.levels = { ...S.levels, [chain]: from }; redate(); save(); dlg.close(); refresh(); }, dlg));
}
function swapPick(m) {
  const from = m.from || m.id, run = m.live && S.run, inPlan = run ? run.steps.filter(x => x.chain).map(x => x.id) : m.others || [], list = P.swapOptions(S.profile, S.levels, m.chain, from, MUSCLES, [...new Set([...inPlan, m.id])]), note = o => o.step < 0 ? 'Easier' : o.step > 0 ? 'Harder' : 'Works similar muscles';
  const opts = [...(m.from ? [{ id: from, back: 1 }] : []), ...list];
  if (!opts.length) return notice('No good swap for this one', 'Nothing similar fits your level, equipment and pain settings. You can still skip it or do fewer reps.');
  modal(`<div class="stack"><h2>Swap ${EX[m.id].name}</h2><div class="seg wide" role="group" aria-label="How long">${[[0, 'Just today'], [1, 'From now on']].map(([v, n]) => `<button data-keep="${v}" aria-pressed="${swapKeep === !!v}">${n}</button>`).join('')}</div></div>
    <ul class="list">${opts.map(o => `<li><button class="item" data-to="${o.id}">${thumb(o.id)}<span class="grow"><b>${EX[o.id].name}</b><br><span class="mute small">${o.back ? 'Your planned exercise' : note(o)}</span></span></button></li>`).join('')}</ul><button class="btn alt" data-close>Cancel</button>`, () => {
    on('[data-keep]', b => { swapKeep = b.dataset.keep === '1'; dlg.querySelectorAll('[data-keep]').forEach(x => x.setAttribute('aria-pressed', x === b)); }, dlg);
    on('[data-to]', b => {
      const to = b.dataset.to, value = to === from ? null : to, index = S.done;
      if (swapKeep) { S.swaps = { ...S.swaps, [from]: value }; if (!value) delete S.swaps[from]; if (S.once) delete S.once.map[from]; }
      else S.once = { index, map: { ...(S.once?.index === index ? S.once.map : {}), [from]: value } };
      if (run) { run.steps = P.swapSteps(run.steps, run.i, m.chain, to); dlg.addEventListener('close', () => setTimeout(() => { if (S.run !== run) return; const rest = run.steps[run.i].kind === 'rest'; if (rest) { save(); player(); } else enter(run.i); }), { once: true }); }
      save(); dlg.close(); if (!run) Today();
    }, dlg);
  });
}

// ---------- Setup ----------
let D, step;
const blank = () => ({ units: 'metric', days: [], equipment: [], pain: [], tests: {}, goal: '', goals: [], date: '' });
const opt = (k, v, name, sub, o = {}) => `<button class="opt" data-k="${k}" data-v="${v}" aria-pressed="${!!o.on}" ${o.off ? 'disabled' : ''}><b>${name}</b>${sub ? `<span>${sub}</span>` : ''}</button>`;
const field = (id, label, unit, v, o = '') => `<label class="field" for="${id}">${label}<span class="in"><input id="${id}" type="number" inputmode="${o.includes('step') ? 'decimal' : 'numeric'}" value="${v ?? ''}" ${o}><span class="mute">${unit}</span></span></label>`;
const read = (id, lo, hi, what) => { const v = $('#' + id).value, n = Number(v); if (v === '' || !Number.isFinite(n) || n < lo || n > hi) { $('#' + id).focus(); throw Error(`Enter ${what} between ${lo} and ${hi}.`); } return n; };
const whole = (...a) => Math.round(read(...a));
const need = (ok, m) => { if (!ok) throw Error(m); };
const DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const draftLevels = () => !S.profile || JSON.stringify(S.profile.tests) !== JSON.stringify(D.tests) ? P.startLevels(D) : S.levels;
const picks = (k, list, look) => `<div class="bodies">${Object.entries(list).map(([v, b]) => `<button class="opt body" data-k="${k}" data-v="${v}" aria-pressed="${D[k] === v}">${body.ok() ? `<img src="${body.snap('stand', look(v), {}, 170, 215, { pad: 1, az: 20, crop: true })}" alt="">` : ''}<b>${b.name}</b></button>`).join('')}</div>`;
const atHome = () => D.place !== 'gym', atGym = () => D.place !== 'home', perWeek = (k, now) => `<div class="days five" role="group" aria-label="Days a week">${[2, 3, 4, 5, 6].map(n => `<button class="opt" data-k="${k}" data-v="${n}" aria-pressed="${+now === n}">${n}</button>`).join('')}</div>`;
const STEPS = [
  { title: 'Where will you train?', sub: 'You only get the questions that fit.', html: () => [['home', 'At home', 'Bodyweight workouts, no gym needed'], ['gym', 'At the gym', 'Machines, cables and weights'], ['both', 'Both', 'Switch between them any day']].map(([v, n, t]) => opt('place', v, n, t, { on: D.place === v })).join(''), read: () => need(D.place, 'Choose one to continue.') },
  { title: 'What’s your name?', sub: 'It stays on your phone.', html: () => `<label class="field" for="name">Name<span class="in"><input id="name" type="text" maxlength="30" autocomplete="given-name" autocapitalize="words" value="${esc(D.name)}"></span></label>`, read: () => { const n = $('#name').value.trim(); if (!n) { $('#name').focus(); throw Error('Enter your name to continue.'); } D.name = n; } },
  { title: 'About you', sub: 'Sets your daily protein and water goals.', html: () => {
      const im = D.units === 'imperial', inch = D.height ? Math.round(D.height / 2.54) : 0;
      return `<div class="two">${opt('units', 'metric', 'cm and kg', '', { on: !im })}${opt('units', 'imperial', 'ft and lb', '', { on: im })}</div>
      ${field('age', 'Age', 'years', D.age)}
      ${im ? `<div class="two">${field('ft', 'Height', 'ft', inch ? Math.floor(inch / 12) : '')}${field('inch', '&nbsp;', 'in', inch ? inch % 12 : '', 'aria-label="Height, inches"')}</div>${field('weight', 'Weight', 'lb', D.weight ? Math.round(D.weight * 2.2046) : '')}` : `${field('height', 'Height', 'cm', D.height ? Math.round(D.height) : '')}${field('weight', 'Weight', 'kg', D.weight ? Math.round(D.weight * 10) / 10 : '', 'step="0.1"')}`}
      <label class="field" for="sex">Sex<span class="in"><select id="sex"><option value="">Choose</option>${[['female', 'Female'], ['male', 'Male'], ['none', 'Prefer not to say']].map(([v, n]) => `<option value="${v}" ${D.sex === v ? 'selected' : ''}>${n}</option>`).join('')}</select></span></label>`; },
    read: () => {
      D.age = whole('age', 13, 100, 'an age');
      if (D.units === 'imperial') { const f = whole('ft', 3, 8, 'feet'), i = whole('inch', 0, 11, 'inches'); D.height = (f * 12 + i) * 2.54; D.weight = read('weight', 60, 660, 'a weight') / 2.2046; }
      else { D.height = read('height', 100, 240, 'a height'); D.weight = read('weight', 27, 300, 'a weight'); }
      D.sex = $('#sex').value; need(D.sex, 'Choose an option for sex.');
    } },
  { title: 'Which is closest to you now?', sub: 'This becomes the person who shows you each exercise. It’s only a starting point, so a rough match is fine.', html: () => { D.figure ||= D.sex === 'male' ? 'male' : 'female'; return `<div class="two">${opt('figure', 'female', 'Female figure', '', { on: D.figure === 'female' })}${opt('figure', 'male', 'Male figure', '', { on: D.figure === 'male' })}</div>${picks('body', P.NOW, v => P.look({ figure: D.figure, body: v, aim: 'toned' }))}`; }, read: () => need(D.body, 'Choose the closest body type.') },
  { title: 'What do you want to work toward?', sub: 'Your person starts as you are now and builds muscle as you get stronger.', html: () => picks('aim', P.AIM, v => P.look({ figure: D.figure, body: D.body, aim: v }, P.fullGain())) + '<p class="mute small">These pictures are for motivation. Real results depend on your body, food, sleep and time.</p>', read: () => need(D.aim, 'Choose one to continue.') },
  { title: 'Any pain or injuries?', sub: 'I’ll leave out exercises that load these areas. Pick all that apply.', html: () => [['w', 'Wrists or shoulders'], ['k', 'Knees or ankles'], ['b', 'Lower back']].map(([v, n]) => opt('pain', v, n, '', { on: D.pain.includes(v) })).join('') + opt('pain', 'none', 'None', '', { on: D.noPain && !D.pain.length }) + '<p class="mute small">If you have a medical condition, are pregnant or are recovering from an injury, check with a doctor before you start.</p>', read: () => need(D.pain.length || D.noPain, 'Choose an area, or None.') },
  { title: 'What do you eat?', sub: 'So the quick protein buttons show food you eat.', html: () => Object.entries(DIETS).map(([v, n]) => opt('food', v, n, '', { on: D.food === v })).join(''), read: () => need(D.food, 'Choose one to continue.') },
  { title: 'What can you use at home?', when: atHome, sub: 'Leave blank for just the floor, a wall and a chair.', html: () => [['table', 'Heavy, stable table', 'For rows. It must not tip.'], ['bar', 'Pull-up bar', 'At home or in a park'], ['band', 'Resistance bands'], ['dip', 'Dip bars or rings']].map(([v, n, s]) => opt('equipment', v, n, s, { on: D.equipment.includes(v) })).join(''), read() {} },
  { title: 'Quick strength test', when: atHome, sub: 'Warm up, then do as many as you can with good form. Rest between tests. A careful guess is fine too.', html: () => field('pushups', 'Full push-ups in a row', 'reps', D.tests.pushups) + field('squats', 'Squats in a row', 'reps', D.tests.squats) + field('plank', 'Longest plank', 'sec', D.tests.plank) + (D.equipment.includes('bar') ? field('pullups', 'Pull-ups in a row', 'reps', D.tests.pullups) : '') + '<p class="mute small">Can’t do any? Enter 0.</p><button class="btn alt" id="unsure">I’m not sure, start me easy</button>',
    read: () => { D.tests = { pushups: whole('pushups', 0, 200, 'push-ups'), squats: whole('squats', 0, 500, 'squats'), plank: whole('plank', 0, 1200, 'plank seconds'), pullups: D.equipment.includes('bar') ? whole('pullups', 0, 60, 'pull-ups') : 0 }; } },
  { title: 'What are your goals?', when: () => atHome() && P.goalsOf(S.profile || {}).some(k => k && k !== 'strength'), sub: 'Pick as many as you like. The more skills you pick, the longer each one takes.', html: () => Object.entries(GOALS).map(([k, g]) => { const no = P.goalBlocked(D, k); return opt('goals', k, g.name, no || (k === 'strength' ? 'Balanced training for your whole body' : 'Skill'), { on: !no && D.goals.includes(k), off: no }); }).join(''), read: () => { D.goals = Object.keys(GOALS).filter(k => D.goals.includes(k) && !P.goalBlocked(D, k)); need(D.goals.length, 'Choose at least one goal to continue.'); D.goal = D.goals[0]; } },
  { title: 'How many days a week at home?', when: atHome, sub: 'No fixed days. Your workouts follow an order, and the next one waits for you.', html: () => perWeek('per', D.per) + '<p class="mute small">Three to five works best. With fewer days, each workout trains more muscles.</p>', read: () => need(D.per, 'Choose how many days.') },
  { title: 'How much gym experience do you have?', when: atGym, sub: 'Sets your first weights and exercises.', html: () => [['new', 'New to it', 'Less than 6 months'], ['some', 'Some', '6 months to 2 years'], ['lots', 'Experienced', 'More than 2 years']].map(([v, n, t]) => opt('exp', v, n, t, { on: D.exp === v })).join(''), read: () => need(D.exp, 'Choose one to continue.') },
  { title: 'How many days a week at the gym?', when: atGym, sub: 'Sets which muscles you train each day. You can change the order later.', html: () => perWeek('gymDays', D.gymDays), read: () => need(D.gymDays, 'Choose how many days.') },
];
function setup(i = 0) {
  const list = STEPS.filter(x => !x.when || x.when()); step = i; const s = list[i];
  show(`<div class="prog" style="flex:none" role="progressbar" aria-label="Setup progress" aria-valuenow="${i + 1}" aria-valuemin="1" aria-valuemax="${list.length}">${list.map((_, k) => `<i style="--w:${k <= i ? 100 : 0}%"></i>`).join('')}</div>
    <div class="stack"><h1>${s.title}</h1><p class="mute">${s.sub}</p></div><div class="stack gap">${s.html()}</div>
    <div class="end stack"><p class="err" role="alert"></p><button class="btn" id="next">${i === list.length - 1 ? 'Make my plan' : 'Continue'}</button><button class="link" id="back">${i ? 'Back' : S.profile ? 'Cancel' : ''}</button></div>`);
  if (!i && !S.profile) $('#back').remove();
  on('#unsure', () => { for (const k of ['pushups', 'squats', 'plank', 'pullups']) if ($('#' + k)) $('#' + k).value = 0; $('#next').click(); });
  if ($('#name')) $('#name').onkeydown = e => { if (e.key === 'Enter') $('#next').click(); };
  on('.opt', b => {
    const { k, v } = b.dataset;
    if (k === 'units') { if (v !== D.units) { D.units = v; const age = $('#age').value, sex = $('#sex').value; D.age = age; D.sex = sex; setup(i); } return; }
    if (k === 'figure') { if (v !== D.figure) { D.figure = v; setup(i); } return; }
    if (k === 'pain') { if (v === 'none') { D.pain = []; D.noPain = !D.noPain; } else { D.noPain = false; D.pain = D.pain.includes(v) ? D.pain.filter(y => y !== v) : [...D.pain, v]; } app.querySelectorAll('[data-k=pain]').forEach(o => o.setAttribute('aria-pressed', o.dataset.v === 'none' ? D.noPain : D.pain.includes(o.dataset.v))); }
    else if (Array.isArray(D[k])) { const x = v; D[k] = D[k].includes(x) ? D[k].filter(y => y !== x) : [...D[k], x]; b.setAttribute('aria-pressed', D[k].includes(x)); }
    else { D[k] = /^\d$/.test(v) ? +v : v; app.querySelectorAll(`[data-k=${k}]`).forEach(o => o.setAttribute('aria-pressed', o === b)); }
    $('.err').textContent = '';
  });
  on('#next', () => { try { s.read(); } catch (e) { $('.err').textContent = e.message; return; } i < list.length - 1 ? setup(i + 1) : ready(); });
  on('#back', () => i ? setup(i - 1) : Today());
}
/** An honest date: early, mid or late in the month. */
const around = d => { const n = P.parse(d).getDate(); return `${n <= 10 ? 'early' : n <= 20 ? 'mid' : 'late'} ${fmt(d, { month: 'long', year: 'numeric' })}`.replace(/^mid /, 'mid-'); };
const when = g => g.reached ? 'Reached' : around(g.fullDate).replace(/^./, c => c.toUpperCase());
const goalName = g => GOALS[g.key].name;
/** The last setup screen: what the answers turned into. */
function ready() {
  const old = S.profile, first = !old, count = old?.days?.length;
  if (atHome()) { if (!count || Math.max(2, Math.min(6, count)) !== D.per) D.days = P.SPREAD[D.per]; } else { if (!D.days.length) D.days = P.SPREAD[3]; if (D.tests.pushups === undefined) D.tests = { pushups: 0, squats: 0, plank: 0, pullups: 0 }; }
  D.goals = D.goals.filter(k => GOALS[k] && !P.goalBlocked(D, k)); if (!D.goals.length) D.goals = ['strength']; D.goal = D.goals[0];
  const levels = draftLevels(); if (D.auto !== false || !D.date) { D.auto = true; D.date = P.soonest(D, levels); }
  const retest = first || JSON.stringify(old.tests) !== JSON.stringify(D.tests), all = atHome() ? P.goalPlans(D, levels) : [], g = structuredClone(S.gym || G.fresh()); if (atGym()) G.setup(g, { days: D.gymDays, exp: D.exp, pain: D.pain });
  show(`<div class="stack"><h1>Your plan is ready, ${esc(D.name)}</h1><p class="mute">Do the next workout whenever you train. If you miss a day, it waits for you.</p></div>
    ${atHome() ? `<section class="card stack"><h2>At home</h2><p class="mute">${D.days.length} days a week, about 25 minutes each</p><ul class="list">${all.map(x => `<li style="padding:12px 0"><div class="row"><b>${goalName(x)}</b><span style="flex:none">${when(x)}</span></div><span class="mute small">${x.win}</span></li>`).join('')}</ul></section>` : ''}
    ${atGym() ? `<section class="card stack"><h2>At the gym</h2><ol class="list">${g.days.map((d, i) => `<li class="row" style="padding:12px 0;justify-content:flex-start"><b class="num place">${i + 1}</b><span>${G.dayName(d)}</span></li>`).join('')}</ol></section>` : ''}
    <p class="mute small">${atHome() ? 'Dates are estimates. Sleep, food and how often you train all change them.' : 'First weights are a guess. Go lighter if they feel heavy, and the app adjusts.'}</p>
    <div class="end stack"><button class="btn" id="go">${first ? 'Start' : 'Save my answers'}</button><button class="link" id="back">Change my answers</button></div>`);
  on('#back', () => setup(0));
  on('#go', () => {
    const fresh = !S.body || old?.body !== D.body, scores = P.bestScores(levels);
    S = { done: 0, history: [], ...S, rules: 3, order: 1, profile: D, levels, run: null, tests: retest || !S.tests ? [...(S.tests || []), { date: P.today(), ...D.tests }] : S.tests, body: { gain: fresh ? {} : S.body.gain, best: fresh || retest ? scores : S.body.best, start: fresh || retest ? scores : S.body.start } };
    S.nextDue ||= P.today(); if (atGym()) S.gym = g; S.mode = D.place === 'both' ? S.mode || 'gym' : D.place;
    save(); Today();
  });
}
/** Plans from before workouts followed an order: the next workout is open now, or tomorrow if today is done. */
function modernize() { if (!S.profile || S.order) return; S.nextDue = S.history?.at(-1)?.date === P.today() || S.gym?.history.at(-1)?.date === P.today() ? P.addDays(P.today(), 1) : P.today(); S.order = 1; save(); }

// ---------- Tabs ----------
function mainList(w) {
  const real = w.steps?.find(x => x.goalTry);
  if (!w.main.length) return `<p class="mute">Gentle stretches and easy movement for your whole body.</p>`;
  return `<ul class="list">${real ? `<li><button class="item" data-ex="${real.id}">${thumb(real.id)}<span class="grow"><b>${EX[real.id].name}</b><br><span class="hot small">Goal try: one real rep</span></span><span class="chev">${icon('go')}</span></button></li>` : ''}${w.main.map(m => `<li><button class="item" data-ex="${m.id}">${thumb(m.id)}<span class="grow"><b>${EX[m.id].name}</b><br><span class="mute small">${m.sets} set${m.sets === 1 ? '' : 's'}, ${amount(EX[m.id], m.target)}${m.practice ? ', easy practice' : ''}${!m.practice && !w.short && EX[m.id].type === 'reps' && !EX[m.id].slow ? ', then your max' : ''}${m.from ? `<br>Instead of ${EX[m.from].low}` : ''}</span></span><span class="chev">${icon('go')}</span></button></li>`).join('')}</ul>`;
}
/** The muscles a workout trains hardest, for the orange highlight. */
const worked = w => { const g = {}; for (const m of w.main) for (const [k, v] of Object.entries(MUSCLES[m.id] || {})) if (v >= .7) g[k] = Math.max(g[k] || 0, v); return g; };
/** Days with a workout are orange. */
function week() {
  const now = P.today(), first = P.addDays(now, -((P.parse(now).getDay() + 6) % 7)), done = new Set([...S.history, ...(S.gym?.history || [])].map(h => h.date));
  return `<ol class="week" aria-label="This week">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = P.addDays(first, i), n = P.parse(d), is = done.has(d) ? 'done' : ''; return `<li class="${is} ${d === now ? 'now' : ''}" aria-label="${fmt(d)}${is ? ', workout done' : ''}"><span aria-hidden="true">${DAYN[n.getDay()].slice(0, 3)}</span><i aria-hidden="true">${n.getDate()}</i></li>`; }).join('')}</ol>`;
}
function Today() {
  if (inGym()) return gym.Today();
  const now = P.today(), next = P.schedule(S, 1)[0], due = next.due, short = S.short === now, w = workout(next.index, short), before = P.addDays(now, -1), tired = due && S.profile.days.length <= 3 && [S.history, S.gym?.history || []].some(h => h.at(-1)?.date === before);
  const run = S.run, glow = due ? worked(w) : {}, lit = Object.keys(glow).map(k => P.MUSCLE_NAMES[k].toLowerCase());
  show(`${week()}
    ${body.ok() ? `<div class="studio"><div class="stage hero"></div><div class="seg" role="group" aria-label="Your body">${[['Start', 'Day 1'], ['Now', 'Now'], ['Goal', 'Goal']].map(([v, n]) => `<button data-look="${v}" aria-pressed="${v === 'Now'}">${n}</button>`).join('')}</div></div>` : ''}
    <div class="stack">${hello()}<h1>${due ? w.name : 'Done for today'}</h1>
    ${due ? `<p class="facts"><span><b>${w.mins}</b> min</span>${w.main.length ? `<span><b>${w.main.length}</b> exercises</span>` : ''}</p>${lit.length ? `<p class="mute">${(t => t[0].toUpperCase() + t.slice(1))(lit.slice(0, 3).join(', '))}</p>` : ''}` : `<p class="mute">Next in your order: ${w.name.charAt(0).toLowerCase()}${w.name.slice(1)}</p>`}
    ${tired && !run ? '<p class="mute small">You trained yesterday. If you’re sore, rest today. This workout will wait.</p>' : ''}</div>
    ${run ? `<div class="card stack gap"><div><h2>Workout in progress</h2><p class="mute">${run.name}, ${clock(run.elapsed)} so far</p></div><button class="btn" id="resume">Continue workout</button><button class="link" id="drop">Discard it</button></div>` : `<div class="seg wide" role="group" aria-label="Workout length">${[[0, 'Full workout'], [1, 'Short, 10 min']].map(([v, n]) => `<button data-short="${v}" aria-pressed="${short === !!v}">${n}</button>`).join('')}</div><button class="btn ${due ? '' : 'alt'}" id="start">${due ? 'Start workout' : 'Do the next workout now'}</button>`}
    <section>${due ? '' : `<h2>${w.name}</h2>`}${mainList(w)}</section>
    ${!run && P.testDue(S.tests) && P.testList(S.profile).length ? `<section class="card stack gap"><div><h2>Monthly strength test</h2><p class="mute">Takes about 8 minutes. If you’ve improved, your plan moves up.</p></div><button class="btn alt" id="test">Take the test</button></section>` : ''}
    <section class="card stack gap" id="fuel"></section>
    ${body.ok() ? `<section class="card stack gap"><h2>Muscle growth</h2>${growth()}</section>` : ''}`, { tab: 'Today' });
  if (body.ok()) {
    let v = 'Now'; const draw = () => fig.play($('.stage'), STAND, P.look(S.profile, v === 'Now' ? S.body.gain : v === 'Goal' ? P.fullGain() : {}), v === 'Now' ? glow : {}, { spin: true });
    revive = draw; draw(); on('[data-look]', b => { v = b.dataset.look; app.querySelectorAll('[data-look]').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); });
  }
  fuel(); on('#test', () => strengthTest());
  on('[data-short]', b => { S.short = b.dataset.short === '1' ? now : ''; save(); const y = scrollY; Today(); scrollTo(0, y); });
  on('[data-ex]', b => { const m = w.main.find(x => x.id === b.dataset.ex); details(b.dataset.ex, run || !m ? null : { ...m, others: w.main.map(x => x.id) }); });
  on('#start', () => due ? begin(w) : ask('Train again today?', 'Your muscles get stronger while you rest. If you’re sore, wait until tomorrow.', 'Start workout', () => begin(w)));
  on('#resume', () => { S.run.paused = false; last = Date.now(); if (S.run.t) S.run.t.end = Date.now() + S.run.t.left * 1000; audio(); wake(); player(); });
  on('#drop', () => ask('Discard this workout?', 'The sets you did in it won’t be saved.', 'Discard', () => { S.run = null; save(); Today(); }, 'Keep it'));
}
const topGains = gain => Object.entries(gain).filter(x => x[1] >= .005).sort((a, b) => b[1] - a[1]);
function growth() {
  const g = topGains(S.body.gain).slice(0, 4);
  return g.length ? `<ul class="gains">${g.map(([k, v]) => `<li><span>${P.MUSCLE_NAMES[k]}</span><span class="bar"><i style="width:${Math.max(2, v * 100)}%"></i></span><span class="num mute">${Math.round(v * 100)}%</span></li>`).join('')}</ul><p class="mute small">From your day 1 body to your goal.</p>` : '<p class="mute small">Nothing yet. Finish a workout and the muscles you trained start to grow on your person.</p>';
}
let goalShown = '';
function Plan() {
  if (inGym()) return gym.Plan();
  const p = S.profile, all = P.goalPlans(p, S.levels), many = all.length > 1, g = all.find(x => x.key === goalShown) || all[0]; goalShown = g.key;
  const rows = P.schedule(S, 7).map(x => ({ ...x, w: workout(x.index) })), sets = P.weekSets(p, S.levels, S.done);
  const load = [['push', 'Chest, shoulders, triceps'], ['pull', 'Back and biceps'], ['legs', 'Legs and glutes'], ['core', 'Core'], ['skill', 'Skill practice']].filter(([k]) => sets[k]);
  const goal = x => `<li><button class="item goal" ${many ? `data-goal="${x.key}" aria-pressed="${x === g}"` : 'disabled'}><span class="grow"><b>${goalName(x)}</b><br><span class="mute small">${x.wall ? `Against the wall: ${around(x.wall)}. ` : ''}${x.win}</span></span><span class="when ${x.reached ? 'hot' : ''}">${when(x)}</span></button></li>`;
  show(`<h1>Your plan</h1>
    <section class="card stack gap"><h2>${many ? 'Your goals' : 'Your goal'}</h2><ul class="list">${all.map(goal).join('')}</ul>${g.ok ? '' : `<p class="mute small">By ${fmt(p.date, { month: 'long', day: 'numeric' })}: ${g.milestone.charAt(0).toLowerCase()}${g.milestone.slice(1)}.</p>`}<p class="mute small">${many ? 'Tap a goal to see its steps. ' : ''}Dates are set for your age, weight and strength, and assume you do most workouts. Do it sooner and it counts right away.</p></section>
    <section class="stack" id="steps"><h2>${many ? `Steps to ${goalName(g).charAt(0).toLowerCase()}${goalName(g).slice(1)}`.replace('l-sit', 'L-sit') : 'Your steps'}</h2><ol class="path">${g.steps.map((x, i) => `<li class="${i ? '' : 'here'}"><button class="item" data-ex="${x.id}" data-chain="${x.chain}"><span class="grow"><b>${EX[x.id].name}</b><br><span class="small ${i ? 'mute' : 'hot'}">${i ? around(x.date).replace(/^./, c => c.toUpperCase()) : 'You are here'}</span></span>${thumb(x.id)}</button></li>`).join('')}</ol></section>
    <section class="card stack gap"><h2>Your training week</h2><ul class="gains">${load.map(([k, n]) => `<li><span>${n}</span><span class="num"><b>${sets[k]}</b> <span class="mute">sets</span></span></li>`).join('')}</ul><p class="mute small">${Math.min(sets.push, sets.pull, sets.legs) >= 10 ? 'Every main muscle gets 10 or more sets a week, the range research links to the most growth.' : 'Research links 10 or more sets a week to the most growth. Training one more day a week gets you closer.'}</p></section>
    <section class="stack"><div><h2>Your order</h2><p class="mute small">Do the next one whenever you train. If you miss a day, it waits.</p></div><ul class="list">${rows.map((r, i) => `<li><button class="item" data-row="${i}"><b class="num place">${i + 1}</b><span class="grow"><b>${r.w.name}</b>${i ? '' : ' <span class="hot small">Next</span>'}<br><span class="mute small">${r.w.main.slice(0, 3).map(m => EX[m.id].low).join(', ').replace(/^./, c => c.toUpperCase()) || 'Stretching and easy movement'}</span></span><span class="chev">${icon('go')}</span></button></li>`).join('')}</ul></section>`, { tab: 'Plan' });
  on('[data-ex]', b => details(b.dataset.ex, { chain: b.dataset.chain, path: true }));
  on('[data-goal]', b => { goalShown = b.dataset.goal; const y = scrollY; Plan(); scrollTo(0, y); $(`[data-goal=${goalShown}]`).focus({ preventScroll: true }); });
  on('[data-row]', b => { const r = rows[b.dataset.row]; modal(`<div><h2>${r.w.name}</h2><p class="mute">About ${r.w.mins} min</p></div>${mainList(r.w)}<button class="btn alt" data-close>Close</button>`, () => on('[data-ex]', x => details(x.dataset.ex), dlg)); });
}
let group = '';
function Exercises() {
  if (inGym()) return gym.Exercises();
  const seen = new Set(), sets = [...Object.entries(CHAINS).map(([c, ids]) => [c, GROUPS[c], ids.filter(i => !seen.has(i) && seen.add(i))]), ['mob', 'Warm-up and stretches', Object.values(EX).filter(e => e.mob).map(e => e.id)]].filter(x => x[2].length);
  const p = S.profile, tile = id => { const e = EX[id], ok = P.usable(p, id); return `<button class="tile ${ok ? '' : 'off'}" data-ex="${id}">${thumb(id, 1)}<span><b>${e.name}</b>${ok ? '' : `<span class="mute small">${e.equip && !p.equipment.includes(e.equip) ? 'Needs equipment' : 'Left out for you'}</span>`}</span></button>`; };
  const list = () => sets.filter(x => !group || x[0] === group).map(([, n, ids]) => `<section class="stack gap"><h2>${n}</h2><div class="tiles">${ids.map(tile).join('')}</div></section>`).join('');
  show(`<h1>Exercises</h1><div class="chips" role="group" aria-label="Show">${[['', 'All'], ...sets].map(([c, n]) => `<button data-group="${c}" aria-pressed="${c === group}">${n}</button>`).join('')}</div><div id="lib" class="stack" style="gap:34px">${list()}</div>`, { tab: 'Exercises' });
  const wire = () => { thumbs(app); on('#lib [data-ex]', b => details(b.dataset.ex)); }; wire();
  on('[data-group]', b => { group = b.dataset.group; app.querySelectorAll('[data-group]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#lib').innerHTML = list(); wire(); });
}
function Profile() {
  const swapped = Object.entries(S.swaps || {}).filter(x => x[1]);
  const p = S.profile, hm = place() !== 'gym', eq = { table: 'table', bar: 'pull-up bar', band: 'bands', dip: 'dip bars or rings' }, pn = { w: 'wrists or shoulders', k: 'knees or ankles', b: 'lower back' };
  const row = (a, b) => `<li class="row" style="padding:14px 0"><span class="mute" style="flex:none">${a}</span><span style="text-align:right">${b}</span></li>`;
  show(`<h1>Profile</h1><ul class="list">${p.name ? row('Name', esc(p.name)) : ''}${row('Trains', { home: 'At home', gym: 'At the gym', both: 'Home and gym' }[place()])}${hm ? row(P.goalsOf(p).length > 1 ? 'Goals' : 'Goal', P.goalsOf(p).map(k => GOALS[k].name).join(', ')) + `<li><button class="item" id="when" style="padding:14px 0;min-height:0"><span class="mute grow">Target date</span><span>${fmt(p.date, { month: 'short', day: 'numeric', year: 'numeric' })}</span><span class="chev">${icon('go')}</span></button></li>` + row('Home workouts', `${p.days.length} a week`) + row('Equipment', p.equipment.map(e => eq[e]).join(', ') || 'Floor, wall, chair') : ''}${place() === 'home' ? '' : row('Gym order', `${(S.gym || G.fresh()).days.length} days`)}${row('Working around', p.pain.map(e => pn[e]).join(', ') || 'Nothing')}${row('Food', DIETS[p.food] || DIETS.veg)}<li class="row" style="padding:8px 0"><span class="mute" id="vl">Voice coach</span><button class="switch" id="voice" role="switch" aria-labelledby="vl" aria-checked="${voiceOn()}"></button></li>${swapped.length ? `<li><button class="item" id="swaps" style="padding:14px 0;min-height:0"><span class="mute grow">Lasting swaps</span><span>${swapped.length}</span><span class="chev">${icon('go')}</span></button></li>` : ''}</ul>
    <div class="stack"><button class="btn alt" id="edit">Change my answers</button><button class="btn alt" id="backup">Save a backup</button><button class="btn alt" id="restore">Restore a backup</button><button class="link" id="reset">Erase everything</button><input id="file" type="file" accept="application/json,.json" hidden></div>
    <p class="mute small">Everything is stored only on this device. Deleting the app from your home screen erases it, so save a backup first.</p>`, { tab: 'Profile' });
  on('#voice', b => { S.voice = !voiceOn(); save(); b.setAttribute('aria-checked', S.voice); if (S.voice) say('Voice coach is on.'); else hush(); });
  on('#swaps', () => modal(`<h2>Lasting swaps</h2><ul class="list">${swapped.map(([a, b]) => `<li class="row" style="padding:12px 0"><span><b>${EX[b].name}</b><br><span class="mute small">Instead of ${EX[a].low}</span></span><button class="link" data-undo="${a}">Undo</button></li>`).join('')}</ul><button class="btn alt" data-close>Close</button>`, () => on('[data-undo]', b => { delete S.swaps[b.dataset.undo]; save(); dlg.close(); Profile(); }, dlg)));
  on('#when', () => {
    const best = P.soonest(p, S.levels), put = (d, auto) => { S.profile = { ...p, date: d, auto }; save(); dlg.close(); Profile(); };
    modal(`<h2>Target date</h2><label class="field">Date<span class="in"><input type="date" id="date" min="${P.addDays(P.today(), 7)}" value="${p.date}"></span></label><p class="mute small">The soonest realistic date is ${fmt(best, { month: 'long', day: 'numeric', year: 'numeric' })}.</p><button class="btn" id="keep">Save</button><button class="btn alt" id="best">Use the soonest date</button><button class="link" data-close>Cancel</button>`, () => { on('#keep', () => { const d = $('#date').value; if (d && d >= P.addDays(P.today(), 7)) put(d, d === best); }, dlg); on('#best', () => put(best, true), dlg); });
  });
  on('#edit', () => { D = { ...blank(), ...structuredClone(p), goals: P.goalsOf(p), place: place(), per: Math.max(2, Math.min(6, p.days.length)), noPain: !p.pain.length, food: p.food || 'veg' }; const n = S.gym?.days.length; if (n >= 2 && n <= 6) D.gymDays = n; setup(0); });
  on('#backup', async () => {
    const f = new File([JSON.stringify(S)], `training-backup-${P.today()}.json`, { type: 'application/json' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  });
  on('#restore', () => $('#file').click());
  $('#file').onchange = async e => {
    try {
      const b = JSON.parse(await e.target.files[0].text());
      if (!P.goalsOf(b.profile).every(k => GOALS[k]) || !Array.isArray(b.history) || !Number.isInteger(b.done) || !/^\d{4}-\d\d-\d\d$/.test(b.nextDue) || !Object.values(b.levels).every(l => EX[l.id])) throw 0;
      if (!b.body) throw 0; P.look(b.profile, b.body.gain); P.goalPlans(b.profile, b.levels); P.buildWorkout(b.profile, b.levels, b.done);
      ask('Replace what’s on this device?', `The backup has ${b.history.length} workouts. Your current plan and history will be overwritten.`, 'Replace', () => { S = { ...b, run: null }; modernize(); save(); Today(); });
    } catch { notice('Couldn’t open that file', 'Choose a backup file saved from this app.'); }
    if ($('#file')) $('#file').value = '';
  };
  on('#reset', () => ask('Erase everything?', 'This deletes your plan and history from this device. It can’t be undone.', 'Erase', () => { localStorage.removeItem(KEY); S = {}; D = blank(); welcome(); }));
}

// ---------- Progress ----------
const num = x => `<b class="num">${x}</b>`;
function Progress() {
  if (inGym()) return gym.Progress();
  const p = S.profile, h = S.history, best = {};
  for (const w of h) for (const x of w.log) if (x.done > 0) { const b = best[x.id] ||= { first: x.done, top: 0, date: w.date }; if (x.done > b.top) { b.top = x.done; b.date = w.date; } }
  const rows = Object.entries(best).sort((a, b) => (b[1].top - b[1].first) / b[1].first - (a[1].top - a[1].first) / a[1].first), short = (id, n) => `${n} ${EX[id].type === 'hold' ? 'sec' : n === 1 ? 'rep' : 'reps'}`, t = S.tests, a = t[0], z = t.at(-1), tl = P.testList(p), next = P.addDays(z.date, P.TEST_EVERY);
  const week = [...Array(7).keys()].map(i => P.addDays(P.today(), -i)), hit = week.filter(d => (S.food?.[d]?.p || 0) >= goalFood().p).length;
  show(`<h1>Progress</h1>
    <dl class="stats card"><div><dt>Workouts</dt><dd>${h.length}</dd></div><div><dt>Minutes</dt><dd>${Math.round(h.reduce((t, x) => t + x.seconds, 0) / 60)}</dd></div><div><dt>Sets</dt><dd>${h.reduce((t, x) => t + x.log.length, 0)}</dd></div></dl>
    ${P.goalPlans(p, S.levels).map(g => { const share = Math.round(P.goalShare(p, S.levels, S.body.start, g.key) * 100); return `<section class="card stack gap"><div class="row"><h2>${goalName(g)}</h2><span class="num mute">${share}%</span></div><div class="bar"><i style="width:${share}%"></i></div><p class="mute small">${g.reached ? 'Reached. Keep training it to get more.' : `${g.win}, around ${around(g.fullDate)}.${g.steps.length > 1 ? ` Next step: ${EX[g.steps[1].id].low}.` : ''}`}</p></section>`; }).join('')}
    ${tl.length ? `<section class="card stack gap"><h2>Strength test</h2><ul class="list">${tl.map(([k, id, n]) => `<li class="row" style="padding:12px 0"><span>${n}</span><span>${t.length > 1 && a[k] !== z[k] ? `<span class="mute num">${a[k] ?? 0} → </span>` : ''}${num(z[k] ?? 0)} <span class="mute">${id === 'plank' ? 'sec' : 'reps'}</span></span></li>`).join('')}</ul><p class="mute small">${P.testDue(t) ? 'It’s time for your monthly test.' : `Next test: ${fmt(next, { month: 'long', day: 'numeric' })}`}</p><button class="btn alt" id="test">${P.testDue(t) ? 'Take the test' : 'Test me now'}</button></section>` : ''}
    <section class="stack"><h2>Personal bests</h2>${rows.length ? `<ul class="list">${rows.map(([id, b]) => `<li><button class="item" data-ex="${id}">${thumb(id)}<span class="grow"><b>${EX[id].name}</b><br><span class="mute small">${b.top > b.first ? `Started at ${b.first}` : fmt(b.date, { month: 'short', day: 'numeric' })}</span></span>${b.top > b.first ? `<span class="hot">${num(short(id, b.top))}</span>` : num(short(id, b.top))}</button></li>`).join('')}</ul>` : '<p class="mute">Your best reps and holds show up here after your first workout.</p>'}</section>
    <section class="stack"><h2>Past workouts</h2>${h.length ? `<ul class="list" id="past"></ul><button class="link" id="more" hidden>Show older</button>` : '<p class="mute">Nothing yet. Your first one is waiting on the Today screen.</p>'}</section>
    <p class="mute small">Protein goal reached on ${hit} of the last 7 days.</p>`, { tab: 'Progress' });
  let n = 0; const more = () => { const l = h.map((x, i) => [x, i]).reverse().slice(n, n + 10); n += 10; $('#past').insertAdjacentHTML('beforeend', l.map(([x, i]) => `<li><button class="item" data-past="${i}"><span class="date"><span>${fmt(x.date, { month: 'short' })}</span><b class="num">${P.parse(x.date).getDate()}</b></span><span class="grow"><b>${x.name}</b><br><span class="mute small">${clock(x.seconds)}, ${x.log.length} sets</span></span><span class="chev">${icon('go')}</span></button></li>`).join('')); $('#more').hidden = n >= h.length; };
  if (h.length) { more(); on('#more', more); $('#past').onclick = e => { const b = e.target.closest('[data-past]'); if (b) past(h[b.dataset.past]); }; }
  on('[data-ex]', b => details(b.dataset.ex)); on('#test', () => strengthTest());
}
function past(w) {
  const ids = [...new Set(w.log.map(x => x.id))];
  modal(`<div><h2>${w.name}</h2><p class="mute">${fmt(w.date)}, ${clock(w.seconds)}. Felt ${{ easy: 'easy', ok: 'OK', hard: 'hard' }[w.feel]}.</p></div>${ids.length ? `<ul class="list">${ids.map(id => `<li style="padding:12px 0"><b>${EX[id].name}</b><br><span class="mute num">${w.log.filter(x => x.id === id).map(x => x.done).join(', ')} ${EX[id].type === 'hold' ? 'sec' : 'reps'}</span></li>`).join('')}</ul>` : '<p class="mute">Stretching and easy movement.</p>'}<button class="btn alt" data-close>Close</button>`);
}

// ---------- Monthly strength test ----------
function strengthTest(i = -1, got = {}) {
  const list = P.testList(S.profile), leave = () => { clearInterval(timer); hush(); Progress(); };
  if (i < 0) {
    show(`<div class="row"><button class="icon" id="quit" aria-label="Close test">${icon('x')}</button></div><div class="stack"><h1>Strength test</h1><p class="mute">${list.length} short tests, about ${list.length * 2 + 2} minutes. Do it fresh, not after a workout.</p></div><ol class="cues"><li>Warm up for two minutes: march on the spot, circle your arms, do a few easy squats.</li><li>In each test, stop when your form breaks.</li><li>Rest two minutes between tests.</li></ol><p class="mute small">A lower score never makes your plan easier. A better one moves it up.</p><button class="btn end" id="go">I’m warmed up</button>`, { full: true });
    on('#quit', leave); return on('#go', () => { audio(); strengthTest(0, got); });
  }
  const t = list[i]; if (!t) return testDone(got);
  const [k, id, name] = t, e = EX[id], was = S.tests.at(-1)[k] ?? 0, hold = e.type === 'hold', top = `<div class="row"><button class="icon" id="quit" aria-label="Leave test">${icon('x')}</button><div class="prog">${list.map((_, q) => `<i style="--w:${q < i ? 100 : 0}%"></i>`).join('')}</div></div>`;
  const quit = () => ask('Leave the test?', 'Your scores from this test won’t be saved.', 'Leave', leave, 'Keep going'), next = v => { got[k] = v; strengthTest(i + 1, got); };
  show(`${top}<div class="stack" style="gap:2px"><p class="mute small">Test ${i + 1} of ${list.length}</p><h1 style="font-size:31px">${name}</h1><p class="mute">${hold ? 'Hold as long as you can.' : 'Do as many as you can, then enter the number.'} Last time: ${was}${hold ? ' sec' : ''}</p></div><div class="stage test"></div>
    ${hold ? `<p class="num"><span class="big" id="count" role="timer">0</span><span class="unit">sec</span></p><div class="end stack"><button class="btn" id="hold">Start</button><button class="link" id="none">I can’t do this one today</button></div>` : `<div class="step"><button id="less" aria-label="One less">−</button><output class="big num" id="n" aria-live="polite">${was}</output><button id="more" aria-label="One more">+</button></div><div class="end stack"><button class="btn" id="ok">Save and continue</button><button class="link" id="none">I can’t do this one today</button></div>`}`, { full: true });
  fig.play($('.stage'), e); say(`${name}. ${hold ? 'Hold as long as you can.' : 'As many as you can.'}`);
  revive = () => fig.play($('.stage'), e); on('#quit', quit); on('#none', () => next(was));
  if (hold) {
    let t0 = 0; on('#hold', b => {
      if (t0) { clearInterval(timer); return next(Math.min(1200, Math.floor((Date.now() - t0) / 1000))); }
      t0 = Date.now(); wake(); beep(1180, .35); b.textContent = 'Stop'; $('#none').hidden = true; let said = 0;
      timer = setInterval(() => { const n = Math.floor((Date.now() - t0) / 1000); $('#count').textContent = n; if (n && n % 15 === 0 && n !== said) { said = n; say(`${n} seconds.`); } }, 200);
    });
  } else { let v = was; const set = d => { v = Math.max(0, Math.min(500, v + d)); $('#n').textContent = v; }; on('#less', () => set(-1)); on('#more', () => set(1)); on('#ok', () => next(v)); }
}
function testDone(got) {
  release(); const old = S.tests.at(-1), now = { ...S.profile.tests, ...got }, { levels, up } = P.applyTest(S.profile, S.levels, now), list = P.testList(S.profile);
  if (up.length) S.body = P.growMuscles(S.profile, S.body, S.body.start, levels, up.map(c => ({ chain: c, id: levels[c].id })), MUSCLES);
  if (now.pushups > 0 && !(S.profile.tests.pushups > 0) && P.goalsOf(S.profile).includes('pushup')) S.profile.won = { ...S.profile.won, pushup: P.today() };
  S.levels = levels; S.profile.tests = now; S.tests.push({ date: P.today(), ...now }); save();
  const better = list.some(([k]) => now[k] > (old[k] ?? 0)); say(better ? 'Test done. You got stronger.' : 'Test done.');
  show(`<div class="stack"><h1>${better ? 'You got stronger' : 'Test saved'}</h1><p class="mute">Next test: ${fmt(P.addDays(P.today(), P.TEST_EVERY), { month: 'long', day: 'numeric' })}</p></div>
    <ul class="list">${list.map(([k, id, n]) => `<li class="row" style="padding:16px 0"><span>${n}</span><span><span class="mute num">${old[k] ?? 0} → </span><span class="${now[k] > (old[k] ?? 0) ? 'hot' : ''}">${num(now[k])}</span> <span class="mute">${id === 'plank' ? 'sec' : 'reps'}</span></span></li>`).join('')}</ul>
    <section class="stack"><h2>Your plan</h2>${up.length ? `<ul class="list">${up.map(c => `<li style="padding:14px 0">${GROUPS[c]}: now ${EX[levels[c].id].low}, ${amount(EX[levels[c].id], levels[c].target)}</li>`).join('')}</ul>` : '<p class="mute">It already matches your level, so nothing changes.</p>'}</section><button class="btn end" id="home">Done</button>`, { full: true });
  app.classList.remove('full'); on('#home', Progress);
}

// ---------- Protein and water ----------
const DIETS = { all: 'Everything', egg: 'Vegetarian with eggs', veg: 'Vegetarian without eggs', vegan: 'Vegan' }, DAIRY = [['Glass of milk', 8], ['Paneer, 100 g', 18], ['Bowl of dal', 9], ['Chickpeas or rajma', 12], ['Bowl of curd', 7], ['Tofu, 100 g', 13], ['Handful of peanuts', 7], ['Protein shake', 24]];
const MENU = { veg: DAIRY, egg: [['2 eggs', 12], ...DAIRY], all: [['Chicken, 100 g', 30], ['2 eggs', 12], ['Fish, 100 g', 22], ['Lean beef, 100 g', 26], ['Greek yogurt, 170 g', 17], ...DAIRY], vegan: [['Tofu, 100 g', 13], ['Soya chunks, 50 g dry', 26], ['Bowl of dal', 9], ['Chickpeas or rajma', 12], ['Glass of soy milk', 7], ['Handful of peanuts', 7], ['Vegan protein shake', 20]] };
const goalFood = () => ({ p: S.aims?.p || P.proteinTarget(S.profile), w: S.aims?.w || P.waterTarget(S.profile) });
let lastFood = null;
function fuel() {
  const el = $('#fuel'); if (!el) return; const day = P.today(), d = S.food?.[day] || { p: 0, w: 0 }, g = goalFood(), FOODS = MENU[S.profile.food] || MENU.veg, pct = (a, b) => Math.min(100, a / b * 100);
  const put = (p, w) => { const x = S.food?.[day] || { p: 0, w: 0 }, all = { ...S.food, [day]: { p: Math.max(0, x.p + p), w: Math.max(0, x.w + w) } }, keep = P.addDays(day, -60); for (const k in all) if (k < keep) delete all[k]; S.food = all; save(); };
  const at = el.querySelector('.chips')?.scrollLeft || 0;
  el.innerHTML = `<div class="row"><h2>Protein and water</h2><button class="link" id="aims" style="padding:0">Goals</button></div>
    <div class="stack"><div class="row"><span>Protein</span><span>${num(d.p)} <span class="mute">of ${g.p} g</span></span></div><div class="bar"><i style="width:${pct(d.p, g.p)}%"></i></div></div>
    <div class="chips in-card" role="group" aria-label="Add protein">${FOODS.map(([n, v], i) => `<button data-food="${i}">${n} <span class="mute">+${v}</span></button>`).join('')}<button data-food="x">Other <span class="mute">+5</span></button></div>
    <div class="stack"><div class="row"><span>Water</span><span>${num(d.w)} <span class="mute">of ${g.w} glasses</span></span></div><div class="bar"><i style="width:${pct(d.w, g.w)}%"></i></div></div>
    <div class="two"><button class="btn alt" id="water">Add a glass</button><button class="btn alt" id="undo" ${lastFood?.day === day ? '' : 'disabled'}>Undo</button></div>`;
  el.querySelector('.chips').scrollLeft = at;
  const add = (p, w) => { put(p, w); lastFood = { day, p, w }; fuel(); };
  on('[data-food]', b => { const i = b.dataset.food; add(i === 'x' ? 5 : FOODS[i][1], 0); el.querySelector(`[data-food="${i}"]`).focus({ preventScroll: true }); }, el);
  on('#water', () => { add(0, 1); $('#water').focus({ preventScroll: true }); }, el); on('#undo', () => { put(-lastFood.p, -lastFood.w); lastFood = null; fuel(); }, el);
  on('#aims', () => {
    let { p, w } = goalFood(); const line = (k, n, v, u) => `<div class="stack"><p class="mute">${n}</p><div class="step"><button data-aim="${k}" data-d="-1" aria-label="Less ${n.toLowerCase()}">−</button><output class="num" id="aim-${k}" style="font-size:32px;font-weight:600">${v} ${u}</output><button data-aim="${k}" data-d="1" aria-label="More ${n.toLowerCase()}">+</button></div></div>`;
    modal(`<h2>Daily goals</h2>${line('p', 'Protein', p, 'g')}${line('w', 'Water, 250 ml glasses', w, '')}<p class="mute small">Set from your weight. The food numbers are rough averages. If you have kidney problems, ask your doctor before eating more protein.</p><button class="btn" id="keep">Save goals</button>`, () => {
      on('[data-aim]', b => { const q = +b.dataset.d; if (b.dataset.aim === 'p') p = Math.max(30, Math.min(250, p + q * 5)); else w = Math.max(3, Math.min(20, w + q)); $('#aim-p').textContent = `${p} g`; $('#aim-w').textContent = `${w}`; }, dlg);
      on('#keep', () => { S.aims = { p, w }; save(); dlg.close(); fuel(); }, dlg);
    });
  }, el);
}

// ---------- Guided workout ----------
let ac, last = 0, lock;
function audio() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} }
function beep(freq = 740, len = .12) {
  if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.value = freq; g.gain.setValueAtTime(.25, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
}
const voiceOn = () => S.voice !== false && 'speechSynthesis' in window;
const hush = () => { try { speechSynthesis.cancel(); } catch {} };
function say(text) { if (!voiceOn()) return; try { hush(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 1; speechSynthesis.speak(u); } catch {} }
/** What the coach says when a step starts. */
function cue(s, r) {
  const e = EX[s.id], times = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
  if (s.kind === 'rest') { const w = nextWork(r.i), n = EX[w.id]; return say(`Rest. ${s.sec} seconds. Next, ${n.name}${w.set > 1 ? `, set ${w.set}` : ''}.`); }
  const how = e.type === 'hold' ? `${times(s.target, 'second')}. Get ready.` : s.goalTry ? 'Try one real rep.' : s.max ? 'Last set. As many as you can with good form.' : `${times(s.target, 'rep')}${e.side ? ' on each side' : ''}.`;
  const prev = r.steps.slice(0, r.i).findLast(x => x.kind === 'work');
  say(`${s.set > 1 && prev?.id === s.id ? `Set ${s.set}. ` : `${e.name}${s.set > 1 ? `, set ${s.set}` : ''}. `}${s.side ? `${s.side}. ` : ''}${how}${s.set === 1 && s.chain && e.type === 'reps' ? ` ${e.cues[0]}` : ''}`);
}
async function wake() { try { lock = await navigator.wakeLock?.request('screen'); } catch {} }
const inPlayer = () => app.classList.contains('full') && (S.run ? !S.run.paused : S.gym?.run);
document.addEventListener('visibilitychange', () => { if (!document.hidden && inPlayer()) { wake(); ac?.resume(); } });

function begin(w) { audio(); wake(); lastSaid = ''; S.run = { name: w.short ? `${w.name}, short` : w.name, light: w.light, steps: w.steps, short: !!w.short, i: 0, log: [], elapsed: 0, t: null, paused: false }; last = Date.now(); enter(0); }
/** The goal skills that fit in five minutes after a gym workout. */
const skillPicks = () => P.goalsOf(S.profile).map(k => GOALS[k]).filter(g => P.SKILLS.includes(g.chain) && P.ready(S.profile, S.levels, g.chain)).map(g => ({ chain: g.chain, ...P.current(S.profile, S.levels, g.chain) })).filter((x, i, a) => x.id && a.findIndex(y => y.chain === x.chain) === i).slice(0, 2);
function practice() {
  const list = skillPicks(), steps = [];
  for (let n = 1; n <= (list.length > 1 ? 2 : 3); n++) for (const m of list) steps.push(...P.setSteps({ kind: 'work', id: m.id, chain: m.chain, target: m.target, phase: 'Skill practice', set: n, sets: list.length > 1 ? 2 : 3 }), { kind: 'rest', sec: 45 });
  steps.pop(); S.mode = 'home'; begin({ name: 'Skill practice', short: true, steps }); S.run.name = 'Skill practice'; S.run.extra = true; save();
}
function enter(i) {
  const r = S.run; r.i = i; const s = r.steps[i];
  if (!s) return finish();
  const hold = s.kind === 'work' && EX[s.id].type === 'hold';
  // Timers use an end time, so they stay right if the phone sleeps.
  r.t = s.kind === 'rest' ? { mode: 'rest', left: s.sec } : hold ? { mode: 'ready', left: 5 } : null;
  if (r.t) r.t.end = Date.now() + r.t.left * 1000;
  r.stepStart = r.elapsed; r.input = null; save(); player(); cue(s, r);
}
const FEELS = [['easy', 'Easy'], ['ok', 'Mid'], ['hard', 'Hard']];
const feelRow = `<div class="three" role="group" aria-label="How was that set?">${FEELS.map(([v, n]) => `<button class="btn feel" data-feel="${v}">${n}</button>`).join('')}</div>`;
/** Rates the set just done and changes the sets still to come. */
function rate(feel, from, how = {}) {
  const r = S.run, l = r.log.at(-1); if (!l) return;
  for (let i = r.log.length - 1; i >= 0 && r.log[i].chain === l.chain && r.log[i].set === l.set; i--) r.log[i].feel = feel;
  const a = P.adapt(S.profile, S.levels, r.steps, from, l.chain, feel, { ...how, short: !!r.short }); r.steps = a.steps; r.note = a.note;
}
/** Jumps the rest of this workout to an easier or harder exercise. */
function jumpTo(chain, to) { const r = S.run; r.steps = P.levelSteps(r.steps, r.i, chain, to, !!r.short); r.note = `Now doing ${EX[to].low}.`; if (r.steps[r.i].kind === 'rest') { save(); player(); } else enter(r.i); }
function record(done, feel) { const s = S.run.steps[S.run.i], r0 = S.run; r0.note = ''; r0.ask = false; if (s.goalTry && done) { S.run.won = s.goalTry; say('You did it. Goal reached.'); } if (s.chain) S.run.log.push({ chain: s.chain, id: s.id, set: s.set, target: s.target, max: !!s.max, done, ...(s.practice ? { practice: true } : {}), ...(s.from ? { from: s.from, planned: s.planned } : {}) });
  if (s.chain && done < s.target) rate('hard', r0.i + 1, { failed: true, done }); else if (s.chain && feel) rate(feel, r0.i + 1); else if (s.chain && EX[s.id].type === 'hold') r0.ask = true; // timed holds are rated during the rest
  enter(r0.i + 1); }
const nextWork = i => S.run.steps.slice(i).find(s => s.kind === 'work');
const label = s => { const e = EX[s.id]; return `${e.name}${s.sets > 1 ? `, set ${s.set} of ${s.sets}` : ''}${s.side ? `, ${s.side.toLowerCase()}` : ''}`; };

function player() {
  const r = S.run, s = r.steps[r.i], rest = s.kind === 'rest', w = rest ? nextWork(r.i) : s, e = EX[w.id], hold = e.type === 'hold';
  const parts = []; r.steps.forEach((x, i) => { const y = x.kind === 'rest' ? nextWork(i) || w : x, id = y.block != null ? `b${y.block}` : y.id; if (parts.at(-1)?.id !== id) parts.push({ id, a: i, b: i + 1 }); else parts.at(-1).b = i + 1; });
  const top = `<div class="row"><button class="icon" id="quit" aria-label="Leave workout">${icon('x')}</button><div class="prog" role="progressbar" aria-label="Workout progress" aria-valuemin="0" aria-valuemax="${r.steps.length}" aria-valuenow="${r.i}">${parts.map(q => `<i style="--w:${Math.max(0, Math.min(1, (r.i - q.a) / (q.b - q.a))) * 100}%"></i>`).join('')}</div><button class="icon" id="pause" aria-label="Pause">${icon('pause')}</button></div>`, total = `<span>Workout<b class="num" id="total">${clock(r.elapsed)}</b></span>`;
  if (r.input !== null) {
    show(`${top}<div class="stack"><h1>How many did you do?</h1><p class="mute">${e.name}${e.side ? ', on each side' : ''}</p></div>
      <div class="step end"><button id="less" aria-label="One less">−</button><output class="big num" id="n" aria-live="polite">${r.input}</output><button id="more" aria-label="One more">+</button></div>
      <div class="end stack">${s.max ? `<p class="mute small">How was it?</p>${feelRow}` : '<button class="btn" id="ok">Save and continue</button>'}<button class="link" id="undo">Back</button></div>`, { full: true });
    const max = s.max ? 200 : s.target - 1, set = d => { r.input = Math.max(0, Math.min(max, r.input + d)); $('#n').textContent = r.input; };
    on('#less', () => set(-1)); on('#more', () => set(1)); on('#ok', () => record(r.input)); on('[data-feel]', b => record(r.input, b.dataset.feel)); on('#undo', () => { r.input = null; player(); });
  } else if (rest) {
    show(`${top}<div class="stack gap"><h1>Rest</h1><div class="count"><p class="big num" id="count" role="timer">${Math.ceil(r.t.left)}</p><span class="side">${total}</span></div><div class="bar"><i id="meter"></i></div></div>
      ${r.ask ? `<div class="stack"><p class="mute small">How was that hold?</p>${feelRow}</div>` : r.note ? `<p class="hot note" role="status"><b>${r.note}</b></p>` : ''}<div class="stage"></div><div><p class="mute small">Up next</p><h2>${label(w)}</h2><p class="mute">${w.max ? `As many as you can, aim for ${w.target}+` : hold ? `${w.target} sec` : amount(e, w.target)}</p></div>
      <div class="end two"><button class="btn alt" id="add">Add 15 sec</button><button class="btn" id="skip">Skip rest</button></div>`, { full: true });
    on('[data-feel]', b => { r.ask = false; rate(b.dataset.feel, r.i); save(); player(); });
    on('#skip', () => enter(r.i + 1)); on('#add', () => { r.t.left += 15; r.t.end += 15000; paint(); });
  } else {
    const up = w.chain && !w.practice && !w.from && P.harder(S.profile, S.levels, w.chain, w.id);
    const n = hold ? w.target : w.max ? 'Max' : w.target, unit = hold ? 'sec' : w.max ? `aim for ${w.target}+` : `rep${w.target === 1 ? '' : 's'}${e.side ? ' each side' : ''}`;
    show(`${top}<div class="stack" style="gap:2px"><p class="mute small">${w.phase}${w.sets > 1 ? `, set ${w.set} of ${w.sets}` : ''}</p><h1 style="font-size:31px">${e.name}</h1>${w.side || e.half ? `<p class="hot"><b>${w.side || 'Switch sides halfway'}</b></p>` : ''}</div>
      <div class="stage"></div>
      <div class="stack gap"><div class="count"><p class="num"><span class="big" id="count" ${hold ? 'role="timer"' : ''}>${n}</span><span class="unit" id="unit">${unit}</span></p><span class="side">${hold ? total : `<span>This set<b class="num" id="set">0:00</b></span>${total}`}</span></div>${hold ? '<div class="bar"><i id="meter"></i></div>' : ''}</div>
      <ol class="cues">${e.cues.map(c => `<li>${c}</li>`).join('')}</ol>
      ${w.goalTry ? '<p class="mute small">Try one real rep with good form. It’s fine if it doesn’t happen yet. You get another try next week.</p>' : w.practice ? '<p class="mute small">Easy practice. Every rep should look perfect.</p>' : ''}${w.max ? '<p class="mute small">Stop when your form breaks. This number sets your next workout.</p>' : ''}<div class="end stack">${hold ? `<button class="btn alt" id="early">${w.chain ? 'Stop early' : 'Skip'}</button>${up ? '<button class="link" id="up">Too easy, skip to the next one</button>' : ''}` : w.goalTry ? '<div class="two"><button class="btn alt" id="notyet">Not yet</button><button class="btn" id="next">I did it</button></div>' : w.max ? '<button class="btn" id="count-in">I’m done</button>' : `${w.chain ? `<p class="mute small">Done? Tap how it felt.</p>${feelRow}` : '<button class="btn" id="next">Next</button>'}<div class="two"><button class="link" id="short">Couldn’t finish</button>${up ? '<button class="link" id="up">Too easy, skip it</button>' : ''}</div>`}</div>`, { full: true });
    on('#next', () => record(w.target)); on('#notyet', () => record(0)); on('[data-feel]', b => record(w.target, b.dataset.feel)); on('#up', () => jumpTo(w.chain, up)); on('#short', () => { r.input = Math.max(0, w.target - 1); player(); }); on('#count-in', () => { r.input = w.target; player(); });
    on('#early', () => record(r.t.mode === 'ready' ? 0 : Math.max(0, Math.floor(w.target - r.t.left))));
  }
  if ($('.stage')) fig.play($('.stage'), e);
  on('#pause', pause);
  on('#quit', () => { pause(() => ask('Leave this workout?', 'Your place is saved. You can continue from the Today screen.', 'Leave', () => { release(); Today(); }, 'Keep going')); });
  paint(); timer = setInterval(tick, 200);
}
const release = () => { lock?.release?.(); lock = null; };
function resumeRun() { const r = S.run; if (!r?.paused || !app.classList.contains('full')) return; r.paused = false; last = Date.now(); if (r.t) r.t.end = Date.now() + r.t.left * 1000; audio(); wake(); }
function pause(then) {
  const r = S.run; tick(); if (S.run !== r) return; r.paused = true; save(); hush();
  const sw = [r.steps[r.i].kind === 'rest' ? nextWork(r.i) : r.steps[r.i]].find(x => x.chain);
  if (typeof then === 'function') then(); else modal(`<h2>Paused</h2><p class="mute num">${clock(r.elapsed)} so far</p><button class="btn" data-close>Continue</button>${sw ? `<button class="btn alt" id="swap">Swap ${EX[sw.id].low}</button>` : ''}<button class="link" id="mute">${voiceOn() ? 'Turn voice off' : 'Turn voice on'}</button>`, () => {
    on('#swap', () => swapPick({ ...sw, live: true }), dlg); on('#mute', b => { S.voice = !voiceOn(); save(); b.textContent = voiceOn() ? 'Turn voice off' : 'Turn voice on'; }, dlg);
  });
}
dlg.addEventListener('close', () => { fig.stop(); revive?.(); setTimeout(() => { if (S.run?.paused && app.classList.contains('full') && !dlg.open) { resumeRun(); const st = $('.stage'), s = S.run.steps[S.run.i]; if (st) fig.play(st, EX[(s.kind === 'rest' ? nextWork(S.run.i) : s).id]); } }); });
let lastSave = 0, lastBeep = '', lastSaid = '';
function tick() {
  const r = S.run; if (!r || r.paused) return;
  const now = Date.now(); r.elapsed += Math.max(0, (now - last) / 1000); last = now;
  if (r.t && r.input === null) {
    r.t.left = (r.t.end - now) / 1000;
    const c = Math.ceil(r.t.left), k = `${r.i}${r.t.mode}${c}`;
    if (c > 0 && c <= 3 && lastBeep !== k) { lastBeep = k; beep(); }
    const st = r.steps[r.i], all = st.kind === 'rest' ? st.sec : st.target; // spoken time checks
    if (r.t.mode !== 'ready' && lastSaid !== k) { if (r.t.mode === 'hold' && all >= 20 && c === Math.round(all / 2)) { lastSaid = k; say(EX[st.id].half ? 'Switch sides.' : 'Halfway.'); } else if (c === 10 && all >= 25) { lastSaid = k; say('10 seconds.'); } }
    if (r.t.left <= 0) {
      beep(1180, .35);
      if (r.t.mode === 'ready') { const s = r.steps[r.i]; r.t = { mode: 'hold', left: s.target, end: now + s.target * 1000 }; say('Go.'); save(); }
      else if (r.t.mode === 'hold') return record(r.steps[r.i].target);
      else return enter(r.i + 1);
    }
  }
  if (now - lastSave > 3000) { lastSave = now; save(); }
  paint();
}
function paint() {
  const r = S.run; if (!r || !$('#total')) return;
  $('#total').textContent = clock(r.elapsed);
  if ($('#set')) $('#set').textContent = clock(r.elapsed - r.stepStart);
  if (r.t && $('#count')) { $('#count').textContent = Math.max(0, Math.ceil(r.t.left)); if ($('#meter')) { const s = r.steps[r.i], all = r.t.mode === 'rest' ? Math.max(s.sec, r.t.left) : r.t.mode === 'ready' ? 5 : s.target; $('#meter').style.width = `${r.t.mode === 'ready' ? 0 : Math.max(0, Math.min(1, r.t.left / all)) * 100}%`; } if ($('#unit')) $('#unit').textContent = r.t.mode === 'ready' ? 'get ready' : 'sec'; }
}
/** Keeps the target date on the soonest realistic day, unless the person chose their own. */
const redate = () => { if (S.profile.auto !== false) S.profile.date = P.soonest(S.profile, S.levels); };
/** How the goal dates changed since `old`. */
function movedDates(old) {
  const rows = P.goalPlans(S.profile, S.levels).map(g => { const o = old.find(x => x.key === g.key), d = o && !g.reached ? Math.round((P.parse(g.fullDate) - P.parse(o.fullDate)) / 864e5) : 0; return d ? `<li class="row" style="padding:14px 0"><span>${goalName(g)}<br><span class="mute small">${when(g)}</span></span><b class="${d < 0 ? 'hot' : 'mute'}" style="flex:none">${Math.abs(d)} day${Math.abs(d) === 1 ? '' : 's'} ${d < 0 ? 'sooner' : 'later'}</b></li>` : ''; }).join('');
  return rows ? `<section class="stack"><h2>Your goal dates moved</h2><ul class="list">${rows}</ul></section>` : '';
}
function finish() {
  const r = S.run; clearInterval(timer); release(); say('Workout done. Well done.'); r.i = r.steps.length; r.t = null;
  const done = feel => {
    const { levels, changes } = P.progress(S.profile, S.levels, P.asPlanned(r.log), feel), before = S.body.gain, dates = P.goalPlans(S.profile, S.levels);
    S.profile = { ...S.profile, learn: P.learn(S.profile, r.log) };
    S.body = P.growMuscles(S.profile, S.body, S.body.start, levels, r.log, MUSCLES);
    S.history.push({ date: P.today(), name: r.name, seconds: Math.round(r.elapsed), feel, log: r.log });
    for (const c of changes) { const l = r.log.findLast(x => x.chain === c.chain), n = levels[c.chain]; if (l?.from && n.id === l.from) { const a = P.matchTarget(l.from, l.planned, l.id), b = P.matchTarget(l.from, n.target, l.id), u = EX[l.id].type === 'hold' ? 'sec' : 'reps'; c.text = a === b ? `${EX[l.id].name}: stay at ${a} ${u}` : `${EX[l.id].name}: ${a} → ${b} ${u}`; } }
    S.levels = levels; if (r.won) { const w = P.winGoal(S.profile, S.levels, r.won); S.profile = w.profile; S.levels = w.levels; const c = changes.find(x => x.chain === GOALS[r.won].chain), l = S.levels[GOALS[r.won].chain]; if (c) { c.dir = 1; c.text = `${EX[l.id].name}: ${amount(EX[l.id], l.target)}`; } } if (r.extra) S.mode = 'gym'; else { S.done++; S.short = ''; S.once = null; S.nextDue = P.addDays(P.today(), 1); } redate(); S.run = null; save();
    const moved = movedDates(dates);
    const grew = topGains(Object.fromEntries(Object.entries(S.body.gain).map(([k, v]) => [k, v - (before[k] || 0)])));
    const reps = r.log.reduce((t, x) => t + (EX[x.id].type === 'hold' ? 0 : x.done), 0);
    show(`<div class="stack"><h1>${r.won ? `You did it: ${GOALS[r.won].name.toLowerCase()}` : 'Workout saved'}</h1><p class="mute">${r.extra ? 'Skill practice done' : `Next in your order: ${workout(S.done).name}`}</p></div><dl class="stats"><div><dt>Time</dt><dd>${clock(r.elapsed)}</dd></div><div><dt>Sets</dt><dd>${r.log.length}</dd></div><div><dt>Reps</dt><dd>${reps}</dd></div></dl>
      ${body.ok() && r.log.length ? `<div class="stage tall"></div><p>${grew.length ? `<b class="hot">You got stronger.</b> ${grew.slice(0, 4).map(([k, v]) => `${P.MUSCLE_NAMES[k]} +${Math.max(1, Math.round(v * 100))}%`).join(', ')} toward your goal.` : '<span class="mute">No growth this time. That’s normal: your muscles grow when you reach more reps or a harder exercise.</span>'}</p>` : ''}
      ${moved}${changes.length ? `<section class="stack"><h2>Next time</h2><ul class="list">${changes.map(c => `<li style="padding:14px 0" class="${c.dir > 0 ? '' : 'mute'}">${c.text}</li>`).join('')}</ul></section>` : ''}
      <p class="mute small">If anything caused sharp pain, add it under Profile and the plan leaves it out.</p><button class="btn end" id="home">Done</button>`, { full: true });
    app.classList.remove('full'); on('#home', Today);
    if (body.ok() && r.log.length) {
      const glow = Object.fromEntries(grew.map(([k, v]) => [k, .35 + .5 * v / grew[0][1]])), to = S.body.gain, t0 = performance.now(); let shown = -1, step;
      fig.play($('.stage'), STAND, P.look(S.profile, before), glow, { spin: true });
      const grow = () => { if (!$('#home')) return; const u = Math.min(1, Math.max(0, (performance.now() - t0 - 700) / 1800)), n = Math.round(u * 40); if (n !== shown) { shown = n; (step ??= body.morph(P.look(S.profile, before), P.look(S.profile, to)))(n / 40); } const fade = Math.max(0, 1 - Math.max(0, (performance.now() - t0 - 2300) / 900)); if (fade < 1) body.setGlow(Object.fromEntries(Object.entries(glow).map(([k, v]) => [k, v * fade]))); if (fade > 0) requestAnimationFrame(grow); };
      if (grew.length) requestAnimationFrame(grow);
    }
  };
  const n = v => r.log.filter(x => x.feel === v).length, all = r.log.length;
  done(n('hard') > all / 2 ? 'hard' : all && n('easy') > all / 2 ? 'easy' : 'ok');
}

// ---------- Gym mode ----------
const gym = gymScreens({
  get S() { return S; }, show, on, modal, notice, ask, save, thumb, thumbs, fmt, clock, icon, body, fig, STAND, P, FEELS, me, dlg, week, growth, fuel, audio, beep, say, hush, wake, release, practice, Today, redate,
  every: (fn, ms) => { clearInterval(timer); timer = setInterval(fn, ms); }, revive: fn => { revive = fn; },
  /** A gym workout takes the place of a home workout that was due. The home plan keeps its place. */
  replaceHome: () => { const due = S.nextDue <= P.today(); if (due) S.nextDue = P.addDays(P.today(), 1); redate(); return due && both(); },
  both, hello, skills: () => { if (S.run || !both()) return ''; const l = skillPicks().map(x => GROUPS[x.chain].toLowerCase().replace('l-sit', 'L-sit')); return l.join(' and '); },
});

function welcome() {
  D = blank();
  show(`<div class="stage hero" style="margin-top:4vh"></div><div class="stack"><h1>Get stronger, one workout at a time</h1><p class="mute">Answer a few questions and get a plan for home, the gym or both.</p></div><button class="btn end" id="go">Set up my plan</button>`, { full: true });
  fig.play($('.stage'), EX.pushup); on('#go', () => setup(0));
}
if (S.profile && !S.tests) { S.tests = [{ date: P.today(), ...S.profile.tests }]; save(); } // plans made before the monthly test existed
if (S.profile && S.levels && S.rules !== 3 && !S.run) {
  if (!S.done && !S.history?.length) { S.levels = P.startLevels(S.profile); const b = P.bestScores(S.levels); if (S.body) S.body = { gain: {}, best: b, start: b }; }
  else if (S.levels.back?.id === 'superman' || S.levels.back?.id === 'snowangel') { S.levels.back = { id: 'doorrow', target: EX.doorrow.lo }; const b = P.bestScores(S.levels).back; if (S.body) { S.body.best.back = b; S.body.start.back = b; } }
  if (S.profile.auto) S.profile.date = P.soonest(S.profile, S.levels);
  S.rules = 3; save();
}
if (S.profile?.body && S.body) modernize();
app.innerHTML = '<p class="mute" style="margin:auto">Getting ready…</p>';
await body.load().catch(e => console.warn('3D is not available, using simple drawings', e));
if (S.profile && !(S.profile.body && S.body)) { D = { ...blank(), ...S.profile }; S.run = null; setup(0); }
else if (S.profile) { if (S.run) { S.mode = 'home'; if (S.run.i >= S.run.steps.length) finish(); else { S.run.paused = true; Today(); } } else Today(); } else welcome();
let shown = P.today();
document.addEventListener('visibilitychange', () => { if (!document.hidden && P.today() !== shown) { shown = P.today(); if ($('[data-tab=Today][aria-current]') && !tabs.hidden) Today(); } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});
