// The gym screens. `app` hands over the shared pieces (saving, dialogs, the 3D person, sounds) from app.js.
import * as G from './gym.js';
import { MUSCLES } from './moves.js';
const { GX, GROUPS, UNIT } = G;

export default function gym(app) {
  const { on, modal, notice, ask, save, thumb, thumbs, fmt, clock, icon, body, fig, STAND, P, FEELS } = app, $ = s => document.querySelector(s), today = () => P.today();
  let refresh = null; const show = (...a) => { refresh = null; app.show(...a); }; // any new screen cancels a pending redraw
  const data = () => { const g = app.S.gym ||= G.fresh(); g.pain = app.S.profile?.pain || []; return g; }, num = x => `<b class="num">${x}</b>`, cap = s => s[0].toUpperCase() + s.slice(1), low = id => GX[id].name.charAt(0).toLowerCase() + GX[id].name.slice(1);
  const lb = (id, w) => GX[id].kind === 'body' && !w ? 'Body weight' : `${w} ${UNIT}${GX[id].kind === 'db' && !GX[id].one ? ' each' : ''}`, unit = id => G.isHold(id) ? 'sec' : 'reps';
  /** "65 lb × 12, 12, 10" */
  const setText = (id, sets) => { const runs = []; for (const s of sets) runs.at(-1)?.w === s.w ? runs.at(-1).r.push(s.r) : runs.push({ w: s.w, r: [s.r] }); return runs.map(x => GX[id].kind === 'body' && !x.w ? `${x.r.join(', ')} ${unit(id)}` : `${lb(id, x.w)} × ${x.r.join(', ')}${G.isHold(id) ? ' sec' : ''}`).join(', then '); };
  const goalText = (id, p) => `${lb(id, p.w)}, ${p.sets} sets of ${p.how === 'rep' && p.r > p.lo ? `${p.r}` : `${p.lo} to ${p.hi}`}${G.isHold(id) ? ' sec' : ''}${GX[id].side ? ' each side' : ''}`;
  const field = (k, name, val) => `<div class="load"><span class="mute small" id="l-${k}">${name}</span><div><button data-less="${k}" aria-label="Less ${name.toLowerCase()}">−</button><input id="in-${k}" type="number" inputmode="${k === 'w' ? 'decimal' : 'numeric'}" min="0" step="any" value="${val}" aria-labelledby="l-${k}"><button data-more="${k}" aria-label="More ${name.toLowerCase()}">+</button></div></div>`;
  const fields = (id, v) => `<div class="two">${field('w', GX[id].kind === 'body' ? `Added weight, ${UNIT}` : `Weight, ${UNIT}`, v.w)}${field('r', G.isHold(id) ? 'Seconds' : 'Reps', v.r)}</div>`, hop = (id, k) => k === 'w' ? G.stepOf(data(), id) : G.isHold(id) ? 5 : 1;
  const limit = (t, was) => { const f = (v, a, hi) => { v = v === '' ? NaN : Number(v); return v >= 0 && v <= hi ? v : a; }; return { w: Math.round(f(t.w, was.w, 2000) * 2) / 2, r: Math.round(f(t.r, was.r, 999)) }; };
  const works = id => cap(Object.entries(MUSCLES[id]).sort((a, b) => b[1] - a[1]).map(([k]) => P.MUSCLE_NAMES[k].toLowerCase()).join(', '));
  const glowOf = ids => { const o = {}; for (const id of ids) for (const [k, v] of Object.entries(MUSCLES[id])) if (v >= .7) o[k] = Math.max(o[k] || 0, v); return o; };
  const HOWTO = { bar: 'Count the bar too. A standard bar is 45 lb.', db: 'Enter the weight of one dumbbell.', stack: 'Enter the number on the weight stack.', plates: 'Enter only the plates you add.', body: 'Leave the weight at 0 unless you hold extra.' };

  // ---------- Today ----------
  let chosen = null; // a day picked instead of the next one, just for now
  function Today() {
    const g = data(), now = today(), run = g.run; if (chosen !== null && !g.days[chosen]) chosen = null; if (g.next >= g.days.length) g.next = 0;
    // Sets logged by hand today keep that day open until all of its exercises are in.
    const entry = G.entryOn(g, now), soft = entry?.log, logged = new Set(entry?.items.map(i => i.id)), late = G.overdue(g, now)[0];
    let day = run ? run.day : chosen ?? (soft && g.days[entry.day] ? entry.day : g.next), items = G.dayItems(g, g.days[day] || []);
    const done = !!entry && chosen === null && !run && (!soft || entry.day >= 0 && !!items.length && items.every(i => logged.has(i.id))); if (done) { day = g.next; items = G.dayItems(g, g.days[day] || []); }
    const groups = g.days[day] || [], left = items.filter(i => !logged.has(i.id)), todo = left.length ? left : items, extra = (entry?.items || []).filter(x => !items.some(i => i.id === x.id));
    const glow = items.length ? glowOf(items.map(i => i.id)) : Object.fromEntries(groups.flatMap(k => Object.keys(glowOf(Object.values(GX).filter(e => e.group === k && e.pick).map(e => e.id)))).map(k => [k, 1])), missing = groups.filter(k => !G.picked(g, k).length);
    const line = (id, text, on) => `<li class="lrow"><button class="item" data-gx="${id}">${thumb(id)}<span class="grow"><b>${GX[id].name}</b><br>${text}</span></button><button class="pill" data-log="${id}" aria-label="${on ? 'Edit' : 'Log'} ${low(id)}">${on ? 'Edit' : 'Log'}</button></li>`, did = id => `<span class="small hot">Today: ${setText(id, entry.items.find(x => x.id === id).sets)}</span>`;
    const row = i => { if (logged.has(i.id)) return line(i.id, did(i.id), 1); const p = G.suggest(g, i.id, i.main, now); return line(i.id, `<span class="small ${p.how === 'up' ? 'hot' : ''}">${p.how === 'new' ? 'First time: ' : ''}${goalText(i.id, p)}</span>${p.last ? `<br><span class="mute small">Last time: ${setText(i.id, p.last.sets)}</span>` : ''}`); };
    show(`${app.week()}
      ${body.ok() ? '<div class="studio"><div class="stage hero"></div></div>' : ''}
      <div class="stack">${app.hello()}<h1>${done ? 'Done for today' : G.dayName(groups)}</h1>${done ? `<p class="mute">Next in your order: ${G.dayName(groups).toLowerCase()}</p>` : `<p class="facts"><span>Day <b>${day + 1}</b> of ${g.days.length}</span>${items.length ? `<span><b>${items.length}</b> exercise${items.length === 1 ? '' : 's'}</span>${logged.size && left.length < items.length ? `<span><b>${items.length - left.length}</b> logged</span>` : `<span>about <b>${G.minutes(g, items)}</b> min</span>`}` : ''}</p>`}
      ${late && !run && !groups.includes(late.group) ? `<p class="mute small">You last trained ${GROUPS[late.group].toLowerCase()} ${late.days} days ago.</p>` : ''}</div>
      ${run ? `<div class="card stack gap"><div><h2>Workout in progress</h2><p class="mute">${run.name}, ${run.items.reduce((t, i) => t + i.sets.length, 0)} sets so far</p></div><button class="btn" id="resume">Continue workout</button><button class="link" id="drop">Discard it</button></div>`
        : `<div class="stack">${items.length ? `<button class="btn ${done ? 'alt' : ''}" id="start">${done ? 'Do the next one now' : left.length && left.length < items.length ? 'Start the rest as a workout' : 'Start workout'}</button>` : `<button class="btn" id="pick">Choose your exercises</button>`}<div class="two"><button class="btn alt" id="log">Log sets</button><button class="btn alt num" id="rest" data-rest>REST</button></div><button class="link" id="other">Train something else today</button></div>`}
      ${extra.length ? `<section class="stack"><h2>${done ? 'Done today' : 'Also logged today'}</h2><ul class="list">${extra.map(x => line(x.id, did(x.id), 1)).join('')}</ul></section>` : ''}
      ${G.groupsOf(g, groups).map(k => { const l = items.filter(i => GX[i.id].group === k); return `<section class="stack"><div class="row"><h2>${GROUPS[k]}</h2>${l.length ? `<button class="link" data-choose="${k}" style="padding:0">Change</button>` : ''}</div>${l.length ? `<ul class="list">${l.map(row).join('')}</ul>${tip(k) ? `<button class="link hot" data-review="${k}" style="text-align:left">Suggested: ${tip(k)}</button>` : ''}` : `<p class="mute">Nothing chosen yet.</p><button class="btn alt" data-choose="${k}">Choose ${G.ONE[k]} exercises</button>`}</section>`; }).join('')}
      <section class="card stack gap" id="fuel"></section>
      ${body.ok() ? `<section class="card stack gap"><h2>Muscle growth</h2>${app.growth()}</section>` : ''}`, { tab: 'Today' });
    if (body.ok()) { const draw = () => fig.play($('.stage'), STAND, app.me(), glow, { spin: true }); app.revive(draw); draw(); }
    app.fuel();
    on('[data-gx]', b => details(b.dataset.gx, Today)); on('[data-choose]', b => choose(b.dataset.choose)); on('#pick', () => choose(missing[0]));
    on('[data-review]', b => compare(b.dataset.review, Today)); on('#start', () => begin(day, todo)); on('#other', others);
    on('[data-log]', b => sheet(b.dataset.log, Today)); on('#log', () => pick(Today, today(), null, groups[0])); on('#rest', () => { if (!g.rest) startRest(); restBox(); }); paintRest();
    on('#resume', () => { app.audio(); app.wake(); last = Date.now(); if (run.rest) run.rest.end = Date.now() + run.rest.left * 1000; player(); });
    on('#drop', () => ask('Discard this workout?', 'The sets you did in it won’t be saved.', 'Discard', () => { data().run = null; save(); Today(); }, 'Keep it'));
  }
  function others() {
    const g = data(), seen = i => g.history.findLast(h => h.day === i && G.dayName(g.days[i]) === h.name)?.date;
    modal(`<div><h2>Train something else</h2><p class="mute small">Your order carries on from the day you pick.</p></div><ul class="list">${g.days.map((d, i) => `<li><button class="item" data-day="${i}"><span class="grow"><b>${G.dayName(d)}</b><br><span class="small ${i === g.next ? 'hot' : 'mute'}">${i === g.next ? 'Next in your order' : seen(i) ? `Last done ${G.ago(seen(i), today())}` : 'Not done yet'}</span></span><span class="chev">${icon('go')}</span></button></li>`).join('')}</ul><button class="btn alt" data-close>Cancel</button>`, () => on('[data-day]', b => { chosen = +b.dataset.day; app.dlg.close(); Today(); }, app.dlg));
  }

  // ---------- Choosing exercises ----------
  let group = 'chest', from = false;
  function choose(k) { group = k; from = true; Exercises(); }
  function Exercises(keep = false) {
    const g = data(), list = Object.values(GX).filter(e => e.group === group), mine = new Set(G.picked(g, group)), spare = new Set(G.backups(g, group)), y = scrollY, days = g.days.find(d => d.includes(group)) || [], rest = days.filter(k => k !== group && !G.picked(g, k).length)[0];
    const at = keep ? $('.chips')?.scrollLeft : null;
    show(`<div class="stack"><h1>Exercises</h1><p class="mute">Add the ones you do. They show up on ${G.ONE[group]} day.</p></div>
      <div class="chips" role="group" aria-label="Muscle">${Object.entries(GROUPS).map(([c, n]) => { const q = G.picked(g, c).length; return `<button data-group="${c}" aria-pressed="${c === group}">${n}${q ? ` ${q}` : ''}</button>`; }).join('')}</div>
      ${mine.size ? plan(group) : '<button class="btn alt" id="easy">Add the beginner picks for me</button>'}
      ${mine.size ? `<h2>All ${G.ONE[group]} exercises</h2>` : ''}
      <div class="tiles">${list.map(e => `<div class="gtile"><button class="tile" data-ex="${e.id}">${thumb(e.id, 1)}<span><b>${e.name}</b>${G.careful(g, e.id) ? `<span class="hot small">Careful: ${G.PAIN[G.careful(g, e.id)]}</span>` : e.free || e.pick ? `<span class="mute small">${[e.free ? 'No equipment' : '', e.pick ? 'good for beginners' : ''].filter(Boolean).join(', ').replace(/^g/, 'G')}</span>` : ''}</span></button><button class="add" data-add="${e.id}" aria-pressed="${mine.has(e.id)}" aria-label="${mine.has(e.id) ? 'Remove' : 'Add'} ${low(e.id)}">${mine.has(e.id) ? 'Added' : spare.has(e.id) ? 'Backup' : 'Add'}</button></div>`).join('')}</div>
      ${from ? `<button class="btn stick" id="back">${rest && mine.size ? `Next: ${GROUPS[rest].toLowerCase()}` : 'Done'}</button>` : ''}`, { tab: 'Exercises' });
    const sel = $('.chips [aria-pressed=true]'); $('.chips').scrollLeft = at ?? Math.max(0, sel.offsetLeft - 60); if (keep) scrollTo(0, y);
    on('[data-group]', b => { group = b.dataset.group; Exercises(true); scrollTo(0, 0); });
    on('[data-add]', b => { toggle(b.dataset.add); Exercises(true); $(`[data-add=${b.dataset.add}]`)?.focus({ preventScroll: true }); });
    on('[data-ex]', b => details(b.dataset.ex, () => Exercises(true)));
    on('[data-up]', b => { const l = [...G.picked(g, group)], i = l.indexOf(b.dataset.up); l.splice(i - 1, 0, l.splice(i, 1)[0]); G.setPicks(g, group, l); seen(group); save(); Exercises(true); ($(`[data-up=${b.dataset.up}]`) || $('h1')).focus({ preventScroll: true }); });
    on('[data-use]', b => { toggle(b.dataset.use, true); Exercises(true); }); on('#compare', () => compare(group, () => Exercises(true)));
    on('#easy', () => { for (const e of list) if (e.pick && !G.careful(g, e.id)) toggle(e.id, true); Exercises(true); });
    on('#back', () => { if (rest && mine.size) return choose(rest); from = false; Today(); });
  }
  function toggle(id, want) {
    const g = data(), k = GX[id].group, l = G.picked(g, k), has = l.includes(id); if (want === has) return;
    if (has) g.picks = { ...g.picks, [k]: l.filter(x => x !== id) }; else G.addPick(g, id); save();
  }
  // ---------- Best order, extras and backups ----------
  const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
  const words = r => cap([r.drop.length ? count(r.drop.length, 'extra') : '', r.moved ? 'better order' : '', r.add.length ? `${r.add.length} to add` : ''].filter(Boolean).join(', '));
  /** Leaves the current choice alone until it changes again. */
  const seen = k => { const g = data(); g.fine = { ...g.fine, [k]: G.review(g, k).sig }; };
  const tip = k => { const g = data(), r = G.review(g, k); return r.changed && g.fine?.[k] !== r.sig ? words(r).toLowerCase() : ''; };
  function plan(k) {
    const g = data(), l = G.picked(g, k), r = G.review(g, k), out = new Set(r.drop.map(x => x.id)), spare = G.backups(g, k), fresh = tip(k), item = (id, n, note, end) => `<li class="lrow"><button class="item" data-ex="${id}">${n ? `<b class="num place">${n}</b>` : ''}<span class="grow"><b>${GX[id].name}</b><br><span class="small mute">${note}</span></span></button>${end}</li>`;
    return `<section class="card stack gap"><div><h2>Your ${G.ONE[k]} order</h2>${g.focus === k ? '<p class="hot small">Your focus muscle, so it goes first</p>' : ''}</div><ol class="list">${l.map((id, i) => item(id, i + 1, `${GX[id].job}${out.has(id) && fresh ? '. <span class="hot">Maybe extra</span>' : ''}`, i ? `<button class="pill" data-up="${id}" aria-label="Move ${low(id)} up">Up</button>` : '')).join('')}</ol>
      ${r.changed ? `<button class="btn ${fresh ? '' : 'alt'}" id="compare">${fresh ? 'See suggested changes' : 'Compare my exercises'}</button>${fresh ? `<p class="mute small">${words(r)}</p>` : ''}` : '<p class="mute small">This order works well, and no two do the same job more than they need to.</p>'}
      ${spare.length ? `<div><h2>Backups</h2><p class="mute small">Not in your workout. Offered when a machine is busy.</p></div><ul class="list">${spare.map(id => item(id, 0, GX[id].job, `<button class="pill" data-use="${id}" aria-label="Use ${low(id)}">Use</button>`)).join('')}</ul>` : ''}</section>`;
  }
  /** The suggestion for one muscle. Nothing changes until it's accepted. */
  function compare(k, back, sel) {
    const g = data(), r = G.review(g, k), now = G.picked(g, k); sel ||= new Set(r.keep);
    const ids = G.bestOrder(g, [...sel]), note = id => { const d = r.drop.find(x => x.id === id), a = r.add.find(x => x.id === id), t = G.trend(g, id); return d ? 'You chose to keep this one.' : a ? 'New.' : t > 0 ? 'You’re improving on this.' : GX[id].big && ids[0] === id ? 'Do it first, while you’re fresh.' : ''; };
    const row = (id, text, on, off) => `<li class="lrow"><span class="grow say"><b>${GX[id].name}</b><br><span class="small mute">${text}</span></span><button class="pill" data-t="${id}" aria-label="${sel.has(id) ? on : off} ${low(id)}">${sel.has(id) ? on : off}</button></li>`;
    modal(`<div><h2>Suggested ${G.ONE[k]} workout</h2><p class="mute small">Biggest lifts first, small ones last.</p></div>
      <ol class="list">${ids.map((id, i) => `<li class="lrow say"><b class="num place">${i + 1}</b><span class="grow"><b>${GX[id].name}</b><br><span class="small mute">${GX[id].job}. ${note(id)}</span></span></li>`).join('')}</ol>
      ${r.drop.length ? `<div class="stack"><h2>Extra</h2><ul class="list">${r.drop.map(x => row(x.id, x.why, 'Drop', 'Keep')).join('')}</ul><p class="mute small">Extras become backups. Their history stays.</p></div>` : ''}
      ${r.add.length ? `<div class="stack"><h2>Worth adding</h2><ul class="list">${r.add.map(x => row(x.id, x.why, 'Remove', 'Add')).join('')}</ul></div>` : ''}
      <button class="btn" id="use">Use this workout</button><button class="btn alt" id="leave">Leave mine as it is</button><p class="mute small">This is a guide, not a rule. Hard sets, more weight over time, protein and sleep matter most for growth.</p>`, () => {
      on('[data-t]', b => { const id = b.dataset.t, y = app.dlg.scrollTop; sel.has(id) ? sel.delete(id) : sel.add(id); compare(k, back, sel); app.dlg.scrollTop = y; app.dlg.querySelector(`[data-t=${id}]`)?.focus({ preventScroll: true }); }, app.dlg);
      const end = () => { save(); app.dlg.close(); const y = scrollY; back(); scrollTo(0, y); };
      on('#use', () => { G.setPicks(g, k, ids); seen(k); end(); }, app.dlg); on('#leave', () => { seen(k); end(); }, app.dlg);
    });
  }
  function details(id, back, live = false) {
    const g = data(), e = GX[id], has = G.picked(g, e.group).includes(id), all = G.sessions(g, id), jump = G.stepOf(g, id);
    modal(`<div><h2>${e.name}</h2><p class="mute small">${works(id)}</p>${G.careful(g, id) ? `<p class="hot small">Careful: it can load your ${G.PAIN[G.careful(g, id)]}.</p>` : ''}</div><div class="stage"></div><ol class="cues">${e.cues.map(c => `<li>${c}</li>`).join('')}</ol>${e.free ? '' : `<p class="mute small">${HOWTO[e.kind]}</p>`}
      ${all.length ? `<div class="stack"><h2>Your progress</h2>${chart(id)}</div>` : ''}
      ${e.kind === 'body' ? '' : `<div class="stack"><p class="small">Weight goes up by</p><div class="seg wide" role="group" aria-label="Weight goes up by">${[2.5, 5, 10, 15, 20].map(v => `<button data-step="${v}" aria-pressed="${v === jump}">${v}</button>`).join('')}</div><p class="mute small">In lb. Set it to the next step on your machine or plates.</p></div>`}
      ${live ? '' : `<button class="btn" id="log">Log sets</button><button class="btn alt" id="tog">${has ? 'Remove from my exercises' : 'Add to my exercises'}</button>`}<button class="link" data-close>Close</button>`, () => {
      const draw = () => fig.play(app.dlg.querySelector('.stage'), e); draw(); wireChart(id, app.dlg);
      on('[data-step]', b => { g.step = { ...g.step, [id]: +b.dataset.step }; save(); app.dlg.querySelectorAll('[data-step]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (!live) back?.(); draw(); }, app.dlg);
      on('#log', () => sheet(id, back), app.dlg); on('#tog', () => { toggle(id); app.dlg.close(); back?.(); }, app.dlg);
    });
  }

  // ---------- Plan: the order of days ----------
  function Plan() {
    const g = data();
    show(`<div class="stack"><h1>Your gym order</h1><p class="mute">Each gym visit does the next day in the list. If you miss a day, it waits for you.</p></div>
      <ol class="list">${g.days.map((d, i) => { const n = G.dayItems(g, d).length; return `<li><button class="item" data-day="${i}"><span class="date"><span>Day</span><b class="num">${i + 1}</b></span><span class="grow"><b>${G.dayName(d)}</b><br><span class="small ${i === g.next ? 'hot' : 'mute'}">${i === g.next ? 'Next, ' : ''}${n ? `${n} exercise${n === 1 ? '' : 's'}` : 'no exercises yet'}</span></span><span class="chev">${icon('go')}</span></button></li>`; }).join('')}</ol>
      <button class="btn alt" id="add" ${g.days.length >= 7 ? 'disabled' : ''}>Add a day</button>
      <section class="card stack gap"><div><h2>Focus muscle</h2><p class="mute">Pick the one you want to grow most. It goes first on its day and has room for one more exercise.</p></div><div class="picks" role="group" aria-label="Focus muscle">${[['', 'None'], ...Object.entries(GROUPS)].map(([k, n]) => `<button data-focus="${k}" aria-pressed="${(g.focus || '') === k}">${n}</button>`).join('')}</div>${g.focus && !g.days.some(d => d.includes(g.focus)) ? `<p class="hot small">${GROUPS[g.focus]} isn’t on any day yet. Tap a day to add it.</p>` : ''}</section>
      ${app.both() ? `<section class="card stack"><h2>With your home plan</h2><p class="mute">A gym workout counts as that day’s workout. Your next home workout waits for you.${app.skills() ? ' After each gym workout you can add 5 minutes of skill practice.' : ''}</p></section>` : ''}
      <section class="card stack"><h2>How the weight is chosen</h2><p class="mute">Your first big lift of the day is 5 to 8 reps for strength. The rest are 8 to 15 for muscle. Reach the top number on every set and the weight goes up. Miss the bottom number and it goes down about 10%.</p></section>`, { tab: 'Plan' });
    on('[data-focus]', b => { g.focus = b.dataset.focus; save(); const y = scrollY; Plan(); scrollTo(0, y); $(`[data-focus="${g.focus}"]`).focus({ preventScroll: true }); }); on('[data-day]', b => edit(+b.dataset.day)); on('#add', () => edit(g.days.length));
  }
  function edit(i, draft) {
    const g = data(), isNew = i >= g.days.length, sel = draft || [...(g.days[i] || [])], n = g.days.length;
    const put = days => { g.days = days; if (g.next >= days.length) g.next = 0; chosen = null; save(); app.dlg.close(); Plan(); };
    modal(`<div><h2>Day ${i + 1}</h2><p class="mute small">Tap the muscles you want on this day.</p></div><div class="picks">${Object.entries(GROUPS).map(([k, name]) => `<button data-m="${k}" aria-pressed="${sel.includes(k)}">${name}</button>`).join('')}</div>
      <button class="btn" id="keep" ${sel.length ? '' : 'disabled'}>Save day</button>
      ${isNew ? '' : `<div class="two"><button class="btn alt" id="up" ${i ? '' : 'disabled'}>Move earlier</button><button class="btn alt" id="down" ${i < n - 1 ? '' : 'disabled'}>Move later</button></div>${i === g.next ? '' : '<button class="btn alt" id="next">Do this day next</button>'}${n > 1 ? '<button class="link" id="del">Delete this day</button>' : ''}`}<button class="link" data-close>Cancel</button>`, () => {
      on('[data-m]', b => { const k = b.dataset.m; sel.includes(k) ? sel.splice(sel.indexOf(k), 1) : sel.push(k); b.setAttribute('aria-pressed', sel.includes(k)); app.dlg.querySelector('#keep').disabled = !sel.length; }, app.dlg);
      const move = to => { const d = g.days.map(x => [...x]), nx = d[g.next]; d[i] = [...sel]; const it = d.splice(i, 1)[0]; d.splice(to, 0, it); g.next = i === g.next ? to : Math.max(0, d.indexOf(nx)); put(d); };
      on('#keep', () => put(isNew ? [...g.days, sel] : g.days.map((d, q) => q === i ? sel : d)), app.dlg); on('#up', () => sel.length && move(i - 1), app.dlg); on('#down', () => sel.length && move(i + 1), app.dlg);
      on('#next', () => { g.next = i; put(g.days); }, app.dlg); on('#del', () => { const d = g.days.filter((_, q) => q !== i); if (i < g.next) g.next--; put(d); }, app.dlg);
    });
  }

  // ---------- Progress ----------
  const spots = id => G.sessions(data(), id).map(x => { const w = GX[id].kind === 'body' ? 0 : G.working(x.sets, G.range(id, x.main)[0]); return { ...x, v: w || Math.max(...x.sets.map(s => s.r)) }; });
  /** One line: the weight used in each session. Tap or drag for the sets behind a point; the same numbers are listed below it. */
  function chart(id) {
    const all = spots(id).slice(-30), u = GX[id].kind === 'body' ? unit(id) : UNIT, W = 320, H = 150, l = 34, r = 14, t = 14, b = 24;
    if (all.length < 2) return `<p class="mute">${fmt(all[0].date, { month: 'long', day: 'numeric' })}: ${setText(id, all[0].sets)}. Your chart starts after the next session.</p>`;
    const vs = all.map(x => x.v), lo0 = Math.min(...vs), hi0 = Math.max(...vs), gap = [...(u === UNIT ? [] : [1, 2]), 5, 10, 20, 25, 50, 100, 200].find(s => (hi0 - lo0 || 5) / s <= 3) || 500, lo = Math.max(0, Math.floor(lo0 / gap) * gap - (lo0 === hi0 ? gap : 0)), hi = Math.max(lo + gap, Math.ceil(hi0 / gap) * gap);
    const d0 = P.parse(all[0].date), span = Math.max(1, P.parse(all.at(-1).date) - d0), x = p => l + (P.parse(p.date) - d0) / span * (W - l - r), y = v => t + (hi - v) / (hi - lo) * (H - t - b), ticks = []; for (let v = lo; v <= hi; v += gap) ticks.push(v);
    const short = d => fmt(d, { month: 'short', day: 'numeric' });
    return `<p class="small mute num" data-tip>${GX[id].kind === 'body' ? (G.isHold(id) ? 'Longest hold, seconds' : 'Most reps in a set') : `Weight in ${u}`}. Tap the line for details.</p><svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${GX[id].name}: from ${vs[0]} to ${vs.at(-1)} ${u} over ${all.length} sessions">
      ${ticks.map(v => `<line x1="${l}" x2="${W - r}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      <text x="${l}" y="${H - 4}">${short(all[0].date)}</text><text x="${W - r}" y="${H - 4}" text-anchor="end">${short(all.at(-1).date)}</text>
      <line class="cross" y1="${t}" y2="${H - b}" x1="-9" x2="-9"/><polyline points="${all.map(p => `${x(p).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')}"/>
      ${all.map((p, i) => all.length <= 14 || i === all.length - 1 ? `<circle cx="${x(p).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="4"/>` : '').join('')}<circle class="dot" cx="-9" cy="-9" r="6"/></svg>`;
  }
  function wireChart(id, root) {
    const s = root.querySelector('.chart'); if (!s) return; const all = spots(id).slice(-30), tip = root.querySelector('[data-tip]'), pts = s.querySelector('polyline').getAttribute('points').split(' ').map(p => p.split(',').map(Number));
    s.onpointerdown = s.onpointermove = e => { const b = s.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * 320, i = pts.reduce((a, p, k) => Math.abs(p[0] - px) < Math.abs(pts[a][0] - px) ? k : a, 0); tip.textContent = `${fmt(all[i].date, { month: 'short', day: 'numeric' })}: ${setText(id, all[i].sets)}`; const c = s.querySelector('.cross'), d = s.querySelector('.dot'); c.setAttribute('x1', pts[i][0]); c.setAttribute('x2', pts[i][0]); d.setAttribute('cx', pts[i][0]); d.setAttribute('cy', pts[i][1]); };
  }
  function Progress() {
    const g = data(), h = g.history, ids = [...new Set(h.flatMap(x => x.items.filter(i => i.sets.length).map(i => i.id)))], lifted = h.reduce((t, x) => t + G.volume(x.items), 0);
    const rows = ids.map(id => { const s = spots(id), b = G.best(s.flatMap(x => x.sets), id); return { id, first: s[0].v, now: s.at(-1).v, best: b, date: s.at(-1).date, n: s.length }; }).sort((a, b) => b.date.localeCompare(a.date) || (b.now - b.first) / (b.first || 1) - (a.now - a.first) / (a.first || 1));
    show(`<h1>Gym progress</h1><dl class="stats card"><div><dt>Workouts</dt><dd>${h.length}</dd></div><div><dt>Minutes</dt><dd>${Math.round(h.reduce((t, x) => t + x.seconds, 0) / 60)}</dd></div><div><dt>${UNIT} lifted</dt><dd>${big(lifted)}</dd></div></dl>
      <section class="stack"><h2>Your lifts</h2>${rows.length ? `<ul class="list">${rows.map(r => { const u = GX[r.id].kind === 'body' ? unit(r.id) : UNIT, d = r.now - r.first; return `<li><button class="item" data-lift="${r.id}">${thumb(r.id)}<span class="grow"><b>${GX[r.id].name}</b><br><span class="mute small">Best: ${setText(r.id, [r.best])}</span></span><span style="flex:none;text-align:right">${num(`${r.now} ${u}`)}${d > 0 ? `<br><span class="hot small num">+${d} ${u}</span>` : ''}</span></button></li>`; }).join('')}</ul>` : '<p class="mute">Your weights show up here after your first gym workout.</p>'}</section>
      <section class="stack"><h2>Past gym workouts</h2>${h.length ? '<ul class="list" id="past"></ul><button class="link" id="more" hidden>Show older</button>' : '<p class="mute">Nothing yet.</p>'}</section>`, { tab: 'Progress' });
    on('[data-lift]', b => lift(b.dataset.lift)); if (!h.length) return;
    let n = 0; const more = () => { $('#past').insertAdjacentHTML('beforeend', h.map((x, i) => [x, i]).reverse().slice(n, n += 10).map(([x, i]) => `<li><button class="item" data-past="${i}"><span class="date"><span>${fmt(x.date, { month: 'short' })}</span><b class="num">${P.parse(x.date).getDate()}</b></span><span class="grow"><b>${x.name}</b><br><span class="mute small">${x.log ? 'Logged by hand' : clock(x.seconds)}, ${x.items.reduce((t, k) => t + k.sets.length, 0)} sets</span></span><span class="chev">${icon('go')}</span></button></li>`).join('')); $('#more').hidden = n >= h.length; };
    more(); on('#more', more); $('#past').onclick = e => { const b = e.target.closest('[data-past]'); if (b) past(+b.dataset.past); };
  }
  const big = n => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${Math.round(n / 1e3)}k` : Math.round(n).toLocaleString();
  function lift(id) {
    const all = G.sessions(data(), id);
    modal(`<div><h2>${GX[id].name}</h2><p class="mute small">Best set: ${setText(id, [G.best(all.flatMap(x => x.sets), id)])}</p></div>${chart(id)}<ul class="list">${all.slice(-12).reverse().map(x => `<li class="row" style="padding:12px 0"><span class="mute" style="flex:none">${fmt(x.date, { month: 'short', day: 'numeric' })}</span><span class="num" style="text-align:right">${setText(id, x.sets)}</span></li>`).join('')}</ul><button class="btn" id="log">Log sets</button><button class="btn alt" data-close>Close</button>`, () => { wireChart(id, app.dlg); on('#log', () => sheet(id, Progress), app.dlg); });
  }
  function past(i) {
    const g = data(), w = g.history[i];
    modal(`<div><h2>${w.name}</h2><p class="mute">${fmt(w.date)}${w.log ? ', logged by hand' : `, ${clock(w.seconds)}`}</p></div><ul class="list">${w.items.map(x => `<li><button class="item" data-fix="${x.id}"><span class="grow"><b>${GX[x.id].name}</b><br><span class="mute num">${setText(x.id, x.sets)}</span></span><span class="mute small">Edit</span></button></li>`).join('')}</ul><button class="btn alt" id="plus">Add an exercise</button><button class="btn alt" data-close>Close</button><button class="link" id="del">Delete this workout</button>`, () => {
      on('[data-fix]', b => sheet(b.dataset.fix, Progress, w.date, w), app.dlg); on('#plus', () => pick(Progress, w.date, w), app.dlg);
      on('#del', () => ask('Delete this workout?', 'Its weights are removed from your log and the suggestions change to match. It can’t be undone.', 'Delete', () => { if (w.log && g.history.at(-1) === w && w.day >= 0) g.next = Math.min(w.from, g.days.length - 1); giveBack(w); g.history = g.history.filter(x => x !== w); save(); Progress(); }, 'Keep it'), app.dlg);
    });
  }

  // ---------- Logging by hand ----------
  const redraw = () => { const f = refresh; refresh = null; if (f && !app.dlg.open) { const y = scrollY; f(); scrollTo(0, y); } };
  app.dlg.addEventListener('close', redraw);
  /** Puts back a home workout that a log from today had replaced. */
  const giveBack = h => { if (h?.moved && h.date === today()) { app.S.nextDue = h.moved; app.redate(); } };
  const dateBox = date => `<label class="field">Date<span class="in"><input type="date" id="date" value="${date}" max="${today()}"></span></label>`;
  const onDate = fn => { const n = app.dlg.querySelector('#date'); if (n) n.onchange = () => fn(n.value && n.value <= today() ? n.value : today()); };
  /** Any exercise in the library, the person's own first. */
  function pick(back, date = today(), entry = null, k = 'chest') {
    refresh = back; const g = data(), mine = new Set(G.picked(g, k)), h = entry || G.entryOn(g, date), list = Object.values(GX).filter(e => e.group === k).sort((a, b) => mine.has(b.id) - mine.has(a.id));
    modal(`<h2>Log an exercise</h2>${entry ? `<p class="mute">${fmt(date)}</p>` : dateBox(date)}<div class="chips in-dlg" role="group" aria-label="Muscle">${Object.entries(GROUPS).map(([c, n]) => `<button data-group="${c}" aria-pressed="${c === k}">${n}</button>`).join('')}</div><ul class="list">${list.map(e => { const x = h?.items.find(i => i.id === e.id); return `<li><button class="item" data-new="${e.id}">${thumb(e.id)}<span class="grow"><b>${e.name}</b>${x ? `<br><span class="hot small">${setText(e.id, x.sets)}</span>` : mine.has(e.id) ? '<br><span class="mute small">One of yours</span>' : ''}</span></button></li>`; }).join('')}</ul><button class="btn alt" data-close>Close</button>`, () => {
      const c = app.dlg.querySelector('.chips'); c.scrollLeft = Math.max(0, c.querySelector('[aria-pressed=true]').offsetLeft - 60);
      on('[data-group]', b => pick(back, date, entry, b.dataset.group), app.dlg); onDate(d => pick(back, d, null, k)); on('[data-new]', b => { app.dlg.scrollTop = 0; sheet(b.dataset.new, back, date, entry); }, app.dlg); on('[data-close]', redraw, app.dlg);
    });
  }
  /** Weight and reps for one exercise on one date. Every set is saved as soon as it's added. */
  function sheet(id, back, date = today(), entry = null, keep = {}) {
    refresh = back; const g = data(), e = GX[id]; if (entry && !g.history.includes(entry)) entry = null;
    const h = entry || G.entryOn(g, date), x = h?.items.find(i => i.id === id), sets = x?.sets || [], base = G.earlier(g, date, h), main = x ? x.main : g.days.some(d => G.dayItems(g, d).some(i => i.id === id && i.main)), p = G.suggest(base, id, main, date);
    const was = sets.length ? { w: sets.at(-1).w, r: sets.at(-1).r } : { w: p.w, r: p.r }; let v = keep.v || was, feel = keep.feel || 'ok'; const again = more => { const y = app.dlg.scrollTop; sheet(id, back, date, entry, { v, feel, ...more }); app.dlg.scrollTop = y; };
    const put = (list, more) => {
      const S = app.S, before = structuredClone(h?.items || []), now = G.writeLog(g, date, id, list, main, h); S.body = { ...S.body, gain: G.grow(base, S.body.gain, now?.items || [], MUSCLES, before) };
      if (date === today()) { if (now?.log && now.day >= 0 && now.moved === undefined) { const due = S.nextDue; now.moved = app.replaceHome() ? due : ''; } else if (!now || now.day < 0) { giveBack(h); if (now) delete now.moved; } }
      save(); again(more);
    };
    modal(`<div><h2>${e.name}</h2><p class="mute small">${p.last ? `Last time: ${setText(id, p.last.sets)}` : 'No earlier sets logged.'}</p><p class="small ${p.how === 'up' ? 'hot' : 'mute'}">Suggested: ${goalText(id, p)}</p></div>
      ${entry ? `<p class="mute">${fmt(date)}</p>` : dateBox(date)}
      ${sets.length ? `<ol class="list sets">${sets.map((s, i) => `<li class="row"><span class="mute">Set ${i + 1}</span><span class="grow"><b class="num">${setText(id, [s])}</b><br><span class="mute small">${FEELS.find(f => f[0] === s.feel)?.[1] || ''}${s.rest ? `, rested ${clock(s.rest)}` : ''}</span></span><button class="icon" data-cut="${i}" aria-label="Remove set ${i + 1}">${icon('x')}</button></li>`).join('')}</ol>` : ''}
      ${keep.hint ? `<p class="hot note" role="status"><b>${keep.hint}</b></p>` : ''}
      ${fields(id, v)}
      <div class="stack"><p class="mute small">How did it feel?</p><div class="seg wide" role="group" aria-label="How did it feel?">${FEELS.map(([f, n]) => `<button data-f="${f}" aria-pressed="${f === feel}">${n}</button>`).join('')}</div></div>
      <button class="btn" id="put">${sets.length ? `Add set ${sets.length + 1}` : 'Add set'}</button>${date === today() ? '<button class="btn alt num" id="rest" data-rest>REST</button>' : ''}
      <div class="two"><button class="btn alt" id="another">Log another</button><button class="btn alt" data-close>Done</button></div>`, () => {
      const read = () => v = limit({ w: q('#in-w').value, r: q('#in-r').value }, v), q = s => app.dlg.querySelector(s); wireFields(app.dlg, id, read, n => { v = n; });
      onDate(d => sheet(id, back, d)); on('[data-f]', b => { feel = b.dataset.f; app.dlg.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); }, app.dlg);
      on('[data-cut]', b => { read(); put(sets.filter((_, i) => i !== +b.dataset.cut), {}); }, app.dlg);
      on('#put', () => {
        read(); if (!v.r) return again({ hint: `Enter your ${G.isHold(id) ? 'seconds' : 'reps'} first.` });
        const s = { ...v, feel }, t = date === today() ? stopRest() || rested : 0; if (t) s.rest = t; rested = 0; const list = [...sets, s], n = G.nextSet(g, { id, plan: p }, s);
        put(list, { hint: G.record(base, id, list) && !G.record(base, id, sets) ? 'New best' : date === today() && n.w !== s.w ? `If you do another set, try ${lb(id, n.w)}.` : '' }); app.dlg.querySelector('#put').focus({ preventScroll: true });
      }, app.dlg);
      on('#rest', () => { if (g.rest) rested = stopRest(); else startRest(); paintRest(); }, app.dlg); on('#another', () => { app.dlg.scrollTop = 0; pick(back, date, entry, e.group); }, app.dlg); on('[data-close]', redraw, app.dlg); paintRest();
    });
  }
  function wireFields(root, id, read, set) {
    const put = (k, n) => { const c = read(); c[k] = Math.max(0, n); set(c); root.querySelector(`#in-${k}`).value = c[k]; };
    on('[data-less]', b => { const k = b.dataset.less; put(k, read()[k] - hop(id, k)); }, root); on('[data-more]', b => { const k = b.dataset.more; put(k, read()[k] + hop(id, k)); }, root);
    for (const k of ['w', 'r']) { const n = root.querySelector(`#in-${k}`); n.onfocus = () => n.select(); n.onblur = () => { n.value = read()[k]; }; n.onkeydown = x => { if (x.key === 'Enter') n.blur(); }; }
  }

  // ---------- REST: counts up from the end of a set ----------
  const pill = document.body.appendChild(Object.assign(document.createElement('button'), { id: 'restpill', className: 'num', hidden: true })), TARGETS = [0, 60, 90, 120, 180]; let rested = 0, rang = 0, resting = 0;
  const target = () => data().restAt ?? 90, passed = () => Math.floor((Date.now() - data().rest) / 1000);
  pill.onclick = () => restBox();
  function startRest() { const g = data(); app.audio(); app.wake(); rested = 0; rang = 0; g.rest = Date.now(); save(); runRest(); }
  function runRest() { clearInterval(resting); resting = setInterval(paintRest, 250); paintRest(); }
  /** Ends the rest and returns how long it was, in seconds. */
  function stopRest() { const g = data(); if (!g.rest) return 0; const n = Math.max(1, passed()); g.rest = null; clearInterval(resting); if (!g.run) app.release(); save(); paintRest(); return n; }
  function paintRest() {
    const g = app.S.gym, on = !!g?.rest, n = on ? passed() : 0; if (on && n > 3600) { stopRest(); return; } // forgotten
    if (on && target() && n >= target() && rang !== g.rest) { rang = g.rest; app.beep(1180, .35); setTimeout(() => app.beep(1180, .35), 450); }
    pill.hidden = !on || document.querySelector('#app').classList.contains('full'); pill.textContent = `Rest ${clock(n)}`; pill.classList.toggle('up', !!$('.stick'));
    document.querySelectorAll('[data-rest]').forEach(b => { b.textContent = on ? `Resting ${clock(n)}${b.closest('dialog') ? ', tap to stop' : ''}` : rested && b.closest('dialog') ? `REST, last ${clock(rested)}` : 'REST'; });
    const c = document.querySelector('#restcount'); if (c && on) c.textContent = clock(n);
  }
  function restBox(end = 0) {
    modal(`<h2>${end ? 'You rested' : 'Resting'}</h2><p class="big num" id="restcount" role="timer">${clock(end || passed())}</p>
      <div class="stack"><p class="mute small">Beep after</p><div class="seg wide" role="group" aria-label="Beep after">${TARGETS.map(t => `<button data-at="${t}" aria-pressed="${t === target()}">${t ? clock(t) : 'Off'}</button>`).join('')}</div></div>
      <button class="btn" id="stop">${end ? 'Rest again' : 'Stop'}</button><button class="btn alt" data-close>${end ? 'Close' : 'Keep it running'}</button>`, () => {
      on('[data-at]', b => { const g = data(); g.restAt = +b.dataset.at; if (g.rest && passed() >= g.restAt) rang = g.rest; save(); app.dlg.querySelectorAll('[data-at]').forEach(x => x.setAttribute('aria-pressed', x === b)); }, app.dlg);
      on('#stop', () => { if (end) { startRest(); restBox(); } else { rested = stopRest(); restBox(rested); } }, app.dlg);
    });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && app.S.gym?.rest) { app.wake(); paintRest(); } });
  if (app.S.gym?.rest) { rang = app.S.gym.rest; runRest(); }

  // ---------- The workout ----------
  let last = 0, lastSave = 0, lastBeep = '', typing = null, holding = null;
  const cur = () => { const r = data().run; return r.items[r.i]; }, setsIn = r => r.items.reduce((t, i) => t + i.sets.length, 0);
  const make = (id, main) => { const plan = G.suggest(data(), id, main, today()); return { id, main, plan, want: G.SETS, next: { w: plan.w, r: plan.r }, sets: [] }; };
  function begin(day, items) { const g = data(); stopRest(); app.audio(); app.wake(); g.run = { day, name: G.dayName(g.days[day]), items: items.map(i => make(i.id, i.main)), i: 0, elapsed: 0, rest: null, note: '', date: today() }; chosen = null; last = Date.now(); save(); player(); cue(); }
  function cue() { const i = cur(), e = GX[i.id], n = i.next; app.say(`${i.sets.length ? `Set ${i.sets.length + 1}` : e.name}. ${n.w ? `${n.w} pounds. ` : ''}${i.plan.how === 'rep' && !i.sets.length ? `${n.r} ${G.isHold(i.id) ? 'seconds' : 'reps'}.` : `${i.plan.lo} to ${i.plan.hi} ${G.isHold(i.id) ? 'seconds' : 'reps'}.`}`); }
  const open = r => r.items.findIndex((x, q) => q > r.i && x.sets.length < x.want) >= 0 ? r.items.findIndex((x, q) => q > r.i && x.sets.length < x.want) : r.items.findIndex(x => x.sets.length < x.want);
  function logSet(feel) {
    const r = data().run, i = cur(), s = { ...read(i), feel }; i.sets.push(s); typing = null; const n = G.nextSet(data(), i, s); i.next = { w: n.w, r: n.r };
    const more = i.sets.length < i.want, full = i.main ? 150 : GX[i.id].rest; r.note = more ? n.note : G.record(data(), i.id, i.sets) ? `New best: ${low(i.id)}` : ''; r.from = r.i;
    if (!more) { const to = open(r); if (to < 0) { r.end = true; r.rest = null; app.say('That was your last set. Well done.'); save(); return player(); } r.i = to; }
    r.rest = { all: full, left: full, end: Date.now() + full * 1000 }; save(); player();
    const x = cur(); app.say(`Rest. ${full} seconds.${more ? '' : ` Next, ${GX[x.id].name}.`}${more && n.note ? ` ${s.w < n.w ? 'Go up' : 'Go down'} to ${n.w} pounds.` : ''}`);
  }
  const read = i => limit(typing || i.next, i.next);
  function undo() { const r = data().run, i = r.items[r.from ?? r.i]; const s = i?.sets.pop(); if (!s) return; r.i = r.from ?? r.i; i.next = { w: s.w, r: s.r }; r.rest = null; r.end = false; r.note = ''; typing = null; save(); player(); }
  const label = i => `${GX[i.id].name}${i.want > 1 ? `, set ${Math.min(i.sets.length + 1, i.want)} of ${i.want}` : ''}`;
  function player() {
    const r = data().run, i = cur(), e = GX[i.id], p = i.plan; holding = null; paintRest();
    const top = `<div class="row"><button class="icon" id="quit" aria-label="Leave workout">${icon('x')}</button><div class="prog" role="progressbar" aria-label="Workout progress" aria-valuemin="0" aria-valuemax="${r.items.length}" aria-valuenow="${r.items.filter(x => x.sets.length >= x.want).length}">${r.items.map(x => `<i style="--w:${Math.min(1, x.sets.length / x.want) * 100}%"></i>`).join('')}</div><button class="icon" id="list" aria-label="All exercises">${icon('list')}</button></div>`, total = `<span>Workout<b class="num" id="total">${clock(r.elapsed)}</b></span>`;
    if (r.end) {
      show(`${top}<div class="stack"><h1>That was your last set</h1><p class="mute">${setsIn(r)} sets in ${clock(r.elapsed)}</p>${r.note ? `<p class="hot note"><b>${r.note}</b></p>` : ''}</div><div class="stage"></div><div class="end stack"><button class="btn" id="finish">Finish workout</button><div class="two"><button class="link" id="undo">Undo last set</button><button class="link" id="more">One more set</button></div></div>`, { full: true });
      fig.play($('.stage'), STAND, app.me(), glowOf(r.items.filter(x => x.sets.length).map(x => x.id)), { spin: true });
    } else if (r.rest) {
      const was = r.items[r.from ?? r.i], done = was.sets.at(-1), fresh = !i.sets.length;
      show(`${top}<div class="stack gap"><h1>Rest</h1><div class="count"><p class="big num" id="count" role="timer">${Math.ceil(r.rest.left)}</p><span class="side">${total}</span></div><div class="bar"><i id="meter"></i></div></div>
        ${r.note ? `<p class="hot note" role="status"><b>${r.note}</b></p>` : ''}<div class="stage"></div><div><p class="mute small">Up next</p><h2>${label(i)}</h2><p class="mute">${lb(i.id, i.next.w)}, ${fresh && p.how === 'rep' ? i.next.r : `${p.lo} to ${p.hi}`} ${unit(i.id)}</p></div>
        <div class="end stack"><div class="two"><button class="btn alt" id="add">Add 30 sec</button><button class="btn" id="skip">Skip rest</button></div><div class="row"><button class="link" id="undo">Undo ${setText(was.id, [done])}</button>${was !== i ? '<button class="link" id="more">One more set</button>' : ''}</div></div>`, { full: true });
      fig.play($('.stage'), e);
    } else {
      const v = typing || i.next, warm = i.sets.length ? [] : G.warmups(i.id, i.next.w);
      show(`${top}<div class="stack" style="gap:2px"><p class="mute small">Set ${i.sets.length + 1} of ${Math.max(i.want, i.sets.length + 1)}${e.side ? ', both sides' : ''}</p><h1 style="font-size:29px">${e.name}</h1></div><div class="stage"></div>
        <div class="stack" style="gap:4px"><p><b>${i.sets.length ? `${lb(i.id, i.next.w)}, ${p.lo} to ${p.hi} ${unit(i.id)}` : goalText(i.id, p)}</b></p>${i.sets.length ? `<p class="mute small">Done: ${setText(i.id, i.sets)}</p>` : `<p class="small ${p.how === 'up' ? 'hot' : 'mute'}">${p.why}</p>${p.last ? `<p class="mute small">Last time: ${setText(i.id, p.last.sets)}</p>` : e.free ? '' : `<p class="mute small">${HOWTO[e.kind]}</p>`}`}${warm.length ? `<p class="mute small">Warm up first: ${warm.map(([w, n]) => `${w} ${UNIT} × ${n}`).join(', ')}</p>` : ''}</div>
        ${fields(i.id, v)}${G.isHold(i.id) ? '<button class="btn alt" id="time">Time my hold</button>' : ''}
        <div class="end stack"><p class="mute small">Set done? Tap how it felt.</p><div class="three" role="group" aria-label="How was that set?">${FEELS.map(([f, n]) => `<button class="btn feel" data-feel="${f}">${n}</button>`).join('')}</div><div class="row"><button class="link" id="how">How to do it</button><button class="link" id="later">${e.free ? "Can’t do it now?" : "Machine busy?"}</button></div></div>`, { full: true });
      fig.play($('.stage'), e);
      const grab = () => typing = limit({ w: $('#in-w').value, r: $('#in-r').value }, read(i)); wireFields(document.querySelector('#app'), i.id, grab, c => { typing = c; });
      on('#time', b => { if (holding) { holding = null; b.textContent = 'Time my hold'; grab(); return; } app.audio(); grab(); holding = { from: Date.now(), goal: i.next.r }; b.textContent = 'Stop'; });
      on('[data-feel]', b => { grab(); logSet(b.dataset.feel); }); on('#how', () => details(i.id, null, true));
      on('#later', () => { grab(); busy(); });
    }
    app.revive(() => { if (data().run === r && $('.stage')) r.end ? fig.play($('.stage'), STAND, app.me(), glowOf(r.items.filter(x => x.sets.length).map(x => x.id)), { spin: true }) : fig.play($('.stage'), GX[cur().id]); });
    on('#finish', finish); on('#undo', undo); on('#more', () => { const x = r.items[r.from ?? r.i]; x.want = x.sets.length + 1; r.i = r.items.indexOf(x); r.end = false; r.rest = null; r.note = ''; save(); player(); });
    on('#skip', () => { r.rest = null; r.note = ''; save(); player(); cue(); }); on('#add', () => { r.rest.left += 30; r.rest.end += 30000; r.rest.all = Math.max(r.rest.all, r.rest.left); paint(); });
    on('#list', all); on('#quit', () => ask('Leave this workout?', 'Your sets are saved. You can continue from the Today screen.', 'Leave', () => { save(); app.release(); app.hush(); Today(); }, 'Keep going'));
    paint(); app.every(tick, 200);
  }
  /** The machine is taken: do it later, or do something that trains the same thing. */
  function busy() {
    const r = data().run, i = cur(), open2 = r.items.some((x, q) => q !== r.i && x.sets.length < x.want), l = i.sets.length ? [] : G.swaps(data(), i.id, r.items.map(x => x.id)), mine = new Set(G.backups(data(), GX[i.id].group)), go = () => { typing = null; holding = null; r.note = ''; save(); app.dlg.close(); player(); cue(); };
    modal(`<h2>Skip ${low(i.id)} for now</h2>${open2 ? '<button class="btn" id="wait">Do it later</button>' : ''}${l.length ? `<div class="stack"><h2>Or do this instead</h2><ul class="list">${l.map(id => `<li><button class="item" data-swap="${id}">${thumb(id)}<span class="grow"><b>${GX[id].name}</b><br><span class="mute small">${mine.has(id) ? 'Your backup' : GX[id].job}</span></span></button></li>`).join('')}</ul><p class="mute small">Just for this workout.</p></div>` : ''}<button class="link" data-close>Back to workout</button>`, () => {
      on('#wait', () => { const x = r.items.splice(r.i, 1)[0]; r.items.push(x); if (r.items[r.i].sets.length >= r.items[r.i].want) r.i = open(r); go(); }, app.dlg);
      on('[data-swap]', b => { r.items[r.i] = make(b.dataset.swap, i.main && !!GX[b.dataset.swap].big); go(); }, app.dlg);
    });
  }
  function all() {
    const r = data().run, n = setsIn(r);
    modal(`<h2>This workout</h2><ul class="list">${r.items.map((x, q) => `<li><button class="item" data-go="${q}">${thumb(x.id)}<span class="grow"><b>${GX[x.id].name}</b><br><span class="small ${x.sets.length >= x.want ? 'hot' : 'mute'}">${x.sets.length ? `${x.sets.length >= x.want ? 'Done: ' : ''}${setText(x.id, x.sets)}` : goalText(x.id, x.plan)}</span></span></button></li>`).join('')}</ul><button class="btn alt" id="plus">Add an exercise</button><button class="btn" id="end">${n ? 'Finish workout now' : 'Discard workout'}</button><button class="link" data-close>Back to workout</button>`, () => {
      on('[data-go]', b => { const x = r.items[r.i = +b.dataset.go]; if (x.sets.length >= x.want) x.want = x.sets.length + 1; r.end = false; r.rest = null; r.note = ''; typing = null; save(); app.dlg.close(); player(); }, app.dlg);
      on('#plus', () => plus(), app.dlg);
      on('#end', () => { app.dlg.close(); if (n) finish(); else { data().run = null; save(); app.release(); Today(); } }, app.dlg);
    });
  }
  function plus(k = GX[cur().id].group) {
    const r = data().run, has = new Set(r.items.map(x => x.id));
    modal(`<div><h2>Add an exercise</h2><p class="mute small">Just for this workout.</p></div><div class="chips in-dlg" role="group" aria-label="Muscle">${Object.entries(GROUPS).map(([c, n]) => `<button data-group="${c}" aria-pressed="${c === k}">${n}</button>`).join('')}</div><ul class="list">${Object.values(GX).filter(e => e.group === k && !has.has(e.id)).map(e => `<li><button class="item" data-new="${e.id}">${thumb(e.id)}<span class="grow"><b>${e.name}</b></span></button></li>`).join('')}</ul><button class="btn alt" data-close>Cancel</button>`, () => {
      const c = app.dlg.querySelector('.chips'); c.scrollLeft = Math.max(0, c.querySelector('[aria-pressed=true]').offsetLeft - 60);
      on('[data-group]', b => plus(b.dataset.group), app.dlg);
      on('[data-new]', b => { r.items.splice(r.end ? r.items.length : r.i + 1, 0, make(b.dataset.new, false)); if (r.from > r.i) r.from++; if (r.end) { r.end = false; r.i = r.items.length - 1; } save(); app.dlg.close(); player(); }, app.dlg);
    });
  }
  function tick() {
    const r = data().run; if (!r) return; const now = Date.now(); r.elapsed += Math.min(600, Math.max(0, (now - last) / 1000)); last = now; // a phone left alone for hours adds 10 minutes at most
    if (r.rest) {
      r.rest.left = (r.rest.end - now) / 1000; const c = Math.ceil(r.rest.left), k = `${setsIn(r)}-${c}`;
      if (c > 0 && c <= 3 && lastBeep !== k) { lastBeep = k; app.beep(); }
      if (r.rest.left <= 0 && !app.dlg.open) { app.beep(1180, .35); r.rest = null; r.note = ''; save(); player(); cue(); return; }
    }
    if (now - lastSave > 3000) { lastSave = now; save(); } paint();
  }
  function paint() { const r = data().run; if (!r) return; if (holding && $('#in-r')) { const n = Math.floor((Date.now() - holding.from) / 1000); $('#in-r').value = n; if (holding.goal && n >= holding.goal) { holding.goal = 0; app.beep(1180, .35); } } if ($('#total')) $('#total').textContent = clock(r.elapsed); if (r.rest && $('#count')) { $('#count').textContent = Math.max(0, Math.ceil(r.rest.left)); $('#meter').style.width = `${Math.max(0, Math.min(1, r.rest.left / r.rest.all)) * 100}%`; } }
  function finish() {
    const S = app.S, g = data(), r = g.run, items = r.items.filter(x => x.sets.length).map(({ id, main, sets }) => ({ id, main, sets })), now = today(), before = { ...S.body.gain };
    const wins = items.filter(x => G.record(g, x.id, x.sets)); app.release(); app.say('Workout done. Well done.');
    S.body = { ...S.body, gain: G.grow(g, before, items, MUSCLES) }; const early = G.entryOn(g, now); if (early?.log) { g.history = g.history.filter(h => h !== early); }
    g.history.push({ date: now, day: r.day, name: r.name, seconds: Math.round(r.elapsed), items: early?.log ? [...early.items.filter(x => !items.some(y => y.id === x.id)), ...items.map(y => { const x = early.items.find(z => z.id === y.id); return x ? { ...y, sets: [...x.sets, ...y.sets] } : y; })] : items }); g.next = G.advance(g, Math.min(r.day, g.days.length - 1)); g.run = null; chosen = null;
    const replaced = app.replaceHome(); save();
    const grew = Object.entries(S.body.gain).map(([k, v]) => [k, v - (before[k] || 0)]).filter(x => x[1] >= .005).sort((a, b) => b[1] - a[1]), skills = app.skills();
    show(`<div class="stack"><h1>Workout saved</h1><p class="mute">Next at the gym: ${G.dayName(g.days[g.next]).toLowerCase()}</p></div><dl class="stats"><div><dt>Time</dt><dd>${clock(r.elapsed)}</dd></div><div><dt>Sets</dt><dd>${items.reduce((t, x) => t + x.sets.length, 0)}</dd></div><div><dt>${UNIT} lifted</dt><dd>${big(G.volume(items))}</dd></div></dl>
      ${body.ok() ? `<div class="stage tall"></div>${grew.length ? `<p><b class="hot">You got stronger.</b> ${grew.slice(0, 4).map(([k, v]) => `${P.MUSCLE_NAMES[k]} +${Math.max(1, Math.round(v * 100))}%`).join(', ')} toward your goal.</p>` : ''}` : ''}
      ${wins.length ? `<section class="stack"><h2>New bests</h2><ul class="list">${wins.map(x => `<li class="row" style="padding:14px 0"><span>${GX[x.id].name}</span><b class="hot num" style="text-align:right">${setText(x.id, [G.best(x.sets, x.id)])}</b></li>`).join('')}</ul></section>` : ''}
      <section class="stack"><h2>Next time</h2><ul class="list">${items.map(x => { const p = G.suggest(g, x.id, x.main, now), w = G.working(x.sets, G.range(x.id, x.main)[0]); return `<li class="row" style="padding:14px 0"><span>${GX[x.id].name}</span><span class="num ${p.w > w ? 'hot' : 'mute'}" style="text-align:right;flex:none">${p.w !== w ? `${w} → ${p.w} ${UNIT}` : GX[x.id].kind === 'body' && !p.w ? `aim for ${p.r} ${unit(x.id)}` : p.how === 'rep' ? `${p.w} ${UNIT}, aim for ${p.r}` : `${p.w} ${UNIT} again`}</span></li>`; }).join('')}</ul></section>
      ${replaced ? '<p class="mute small">This counts as today’s workout. Your next home workout waits for you.</p>' : ''}
      <div class="end stack">${skills ? `<button class="btn alt" id="skills">Add 5 min of ${skills} practice</button>` : ''}<button class="btn" id="home">Done</button></div>`, { full: true });
    document.querySelector('#app').classList.remove('full'); on('#home', () => app.Today()); on('#skills', () => app.practice());
    if (body.ok()) { const draw = () => fig.play($('.stage'), STAND, app.me(), glowOf(items.map(x => x.id)), { spin: true }); app.revive(draw); draw(); }
  }
  return { Today, Plan, Exercises: () => { from = false; Exercises(); }, Progress, running: () => !!data().run };
}
