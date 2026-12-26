// Gym mode: the exercise list, the day order and the weight suggestions. No screen code in here, so it can be tested on its own.
export const GX = {};
export const GROUPS = { chest: 'Chest', back: 'Back', shoulders: 'Shoulders', biceps: 'Biceps', triceps: 'Triceps', legs: 'Legs', glutes: 'Glutes', calves: 'Calves', abs: 'Abs' };
// kind: bar = total weight with the bar, db = one dumbbell, stack = machine or cable, plates = plates loaded on a machine, body = no weight needed
// big = a main lift (5 to 8 reps when it comes first), start = a light first weight, up = usual jump in lb, pick = good for beginners
const add = (group, id, name, kind, start, cues, o = {}) => { GX['g_' + id] = { id: 'g_' + id, group, name, kind, start, cues, lo: 8, hi: 12, up: 5, rest: 90, type: 'reps', ...o }; };

add('chest', 'bench', 'Barbell bench press', 'bar', 45, ['Lie with your eyes under the bar and your feet flat.', 'Lower the bar to your mid chest, elbows angled in.', 'Press up. Use safety bars or a spotter.'], { big: 1, pick: 1 });
add('chest', 'chestpress', 'Chest press machine', 'stack', 30, ['Set the seat so the handles are at mid chest.', 'Keep your back on the pad and press forward.', 'Return slowly until you feel a light stretch.'], { big: 1, pick: 1 });
add('chest', 'dbbench', 'Dumbbell bench press', 'db', 15, ['Start with the dumbbells above your chest.', 'Lower them to the sides of your chest.', 'Press up without banging them together.'], { big: 1 });
add('chest', 'incdb', 'Incline dumbbell press', 'db', 15, ['Set the bench to about 30 to 45 degrees.', 'Lower the dumbbells beside your upper chest.', 'Press up over your shoulders.'], { big: 1, pick: 1 });
add('chest', 'incbench', 'Incline barbell bench press', 'bar', 45, ['Set the bench to about 30 degrees.', 'Lower the bar to your upper chest.', 'Press up. Use safety bars or a spotter.'], { big: 1 });
add('chest', 'incpress', 'Incline chest press machine', 'stack', 30, ['Set the seat so the handles are at your upper chest.', 'Press up and forward.', 'Return slowly without letting the weight drop.'], { big: 1 });
add('chest', 'declinebench', 'Decline bench press', 'bar', 45, ['Hook your legs under the pads and lie back.', 'Lower the bar to your lower chest.', 'Press up. Use a spotter.'], { big: 1 });
add('chest', 'dips', 'Chest dips', 'body', 0, ['Support yourself on the bars and lean forward a little.', 'Lower until your upper arms are about level with the floor.', 'Push up. Use the assisted machine if you need it.'], { hi: 12, lo: 5, up: 5 });
add('chest', 'pushup', 'Push-up', 'body', 0, ['Hands just wider than your shoulders.', 'Keep your body in one straight line.', 'Lower your chest to the floor, then push up.'], { lo: 5, hi: 20 });
add('chest', 'pecdeck', 'Chest fly machine', 'stack', 30, ['Set the handles at chest height.', 'Keep a small bend in your elbows.', 'Bring your hands together, then open slowly.'], { lo: 10, hi: 15, rest: 60 });
add('chest', 'cablefly', 'Cable fly', 'stack', 10, ['Set both pulleys high and step forward.', 'Keep a small bend in your elbows.', 'Bring your hands together in front of you.'], { lo: 10, hi: 15, rest: 60 });
add('chest', 'lowfly', 'Low-to-high cable fly', 'stack', 10, ['Set both pulleys low and step forward.', 'Sweep your hands up to chin height.', 'Lower slowly with a small bend in your elbows.'], { lo: 10, hi: 15, rest: 60 });
add('chest', 'dbfly', 'Dumbbell fly', 'db', 10, ['Lie down with the dumbbells above your chest.', 'Open your arms with a small bend in your elbows.', 'Stop at chest height, then squeeze back up.'], { lo: 10, hi: 15, rest: 60 });
add('chest', 'pullover', 'Dumbbell pullover', 'db', 15, ['Hold one dumbbell above your chest with both hands.', 'Lower it back over your head with soft elbows.', 'Pull it back above your chest.'], { one: 1, lo: 10, hi: 15, rest: 60 });

add('back', 'latpull', 'Lat pulldown', 'stack', 40, ['Hold the bar wider than your shoulders, knees under the pad.', 'Pull the bar to your upper chest.', 'Let it up slowly until your arms are straight.'], { big: 1, pick: 1 });
add('back', 'closepull', 'Close-grip pulldown', 'stack', 40, ['Hold the close handle with your palms facing each other.', 'Pull it to your upper chest.', 'Let it up slowly until your arms are straight.'], { big: 1 });
add('back', 'pullup', 'Pull-up', 'body', 0, ['Hold the bar with your palms facing away.', 'Pull until your chin is over the bar.', 'Lower fully. Use the assisted machine if you need it.'], { lo: 3, hi: 10 });
add('back', 'chinup', 'Chin-up', 'body', 0, ['Hold the bar with your palms facing you.', 'Pull your elbows down toward your ribs.', 'Lower fully with control.'], { lo: 3, hi: 10 });
add('back', 'cablerow', 'Seated cable row', 'stack', 40, ['Sit tall with your knees soft.', 'Pull the handle to your stomach.', 'Squeeze your shoulder blades, then reach forward.'], { big: 1, pick: 1 });
add('back', 'machinerow', 'Chest-supported row machine', 'stack', 40, ['Keep your chest on the pad.', 'Pull your elbows back past your ribs.', 'Return slowly without rounding your shoulders.'], { big: 1 });
add('back', 'row', 'Barbell row', 'bar', 45, ['Bend at your hips with a flat back.', 'Pull the bar to your lower ribs.', 'Lower it with control. Don’t swing.'], { big: 1 });
add('back', 'tbar', 'T-bar row', 'plates', 25, ['Stand over the bar with a flat back.', 'Pull the handle to your stomach.', 'Lower with control.'], { big: 1 });
add('back', 'dbrow', 'One-arm dumbbell row', 'db', 20, ['Put one hand on a bench and keep your back flat.', 'Pull the dumbbell toward your hip.', 'Finish one side, then switch.'], { side: 1, pick: 1 });
add('back', 'straightpd', 'Straight-arm pulldown', 'stack', 20, ['Lean forward a little with straight arms.', 'Pull the bar down to your thighs.', 'Let it rise slowly to eye level.'], { lo: 10, hi: 15, rest: 60 });
add('back', 'shrug', 'Dumbbell shrug', 'db', 25, ['Stand tall with a dumbbell in each hand.', 'Lift your shoulders straight up toward your ears.', 'Pause, then lower slowly.'], { lo: 10, hi: 15, rest: 60 });
add('back', 'deadlift', 'Deadlift', 'bar', 95, ['Stand with the bar over the middle of your feet.', 'Keep your back flat and the bar close to your legs.', 'Push the floor away and stand tall. Learn it light first.'], { big: 1, up: 10, rest: 150 });

add('shoulders', 'dbpress', 'Seated dumbbell press', 'db', 10, ['Sit tall with the dumbbells at ear height.', 'Press up until your arms are straight.', 'Lower slowly. Keep your ribs down.'], { big: 1, pick: 1 });
add('shoulders', 'shoulderpress', 'Shoulder press machine', 'stack', 20, ['Set the seat so the handles are at shoulder height.', 'Press up without arching your back.', 'Lower slowly to your ears.'], { big: 1 });
add('shoulders', 'ohp', 'Standing barbell press', 'bar', 45, ['Hold the bar at your collarbones.', 'Squeeze your stomach and glutes.', 'Press overhead and move your head slightly forward.'], { big: 1 });
add('shoulders', 'arnold', 'Arnold press', 'db', 10, ['Start with your palms facing you at chin height.', 'Turn your palms forward as you press up.', 'Reverse it on the way down.'], { big: 1 });
add('shoulders', 'latraise', 'Dumbbell side raise', 'db', 5, ['Keep a small bend in your elbows.', 'Raise your arms out to shoulder height.', 'Lower slowly. Don’t swing.'], { lo: 10, hi: 15, rest: 60, pick: 1 });
add('shoulders', 'cableraise', 'Cable side raise', 'stack', 5, ['Stand side-on to the low pulley.', 'Raise the far arm out to shoulder height.', 'Lower slowly. Finish both sides.'], { side: 1, lo: 10, hi: 15, rest: 60 });
add('shoulders', 'frontraise', 'Dumbbell front raise', 'db', 5, ['Hold the dumbbells in front of your thighs.', 'Raise them to shoulder height.', 'Lower slowly. Don’t swing.'], { lo: 10, hi: 15, rest: 60 });
add('shoulders', 'reardelt', 'Rear delt fly machine', 'stack', 20, ['Sit facing the pad with your chest on it.', 'Open your arms out to the sides.', 'Return slowly without letting the weight drop.'], { lo: 10, hi: 15, rest: 60 });
add('shoulders', 'facepull', 'Cable face pull', 'stack', 20, ['Set the rope at face height.', 'Pull toward your ears with your elbows high.', 'Pause, then straighten your arms slowly.'], { lo: 10, hi: 15, rest: 60, pick: 1 });

add('biceps', 'dbcurl', 'Dumbbell curl', 'db', 10, ['Stand tall with your palms forward.', 'Curl up without moving your elbows.', 'Lower all the way down.'], { pick: 1, rest: 60 });
add('biceps', 'hammer', 'Hammer curl', 'db', 10, ['Hold the dumbbells with your palms facing in.', 'Curl up with your elbows still.', 'Lower slowly.'], { pick: 1, rest: 60 });
add('biceps', 'inccurl', 'Incline dumbbell curl', 'db', 10, ['Lean back on a bench set to about 45 degrees.', 'Let your arms hang, then curl up.', 'Lower all the way down.'], { rest: 60 });
add('biceps', 'conc', 'Concentration curl', 'db', 10, ['Sit down and rest your elbow on your inner thigh.', 'Curl the dumbbell toward your shoulder.', 'Lower slowly. Finish both sides.'], { side: 1, rest: 60 });
add('biceps', 'curl', 'Barbell curl', 'bar', 20, ['Hold the bar at shoulder width.', 'Curl up without leaning back.', 'Lower until your arms are straight.'], { rest: 60 });
add('biceps', 'cablecurl', 'Cable curl', 'stack', 20, ['Stand close to the low pulley.', 'Curl the bar up with your elbows by your sides.', 'Lower slowly.'], { rest: 60 });
add('biceps', 'ropecurl', 'Rope hammer curl', 'stack', 20, ['Attach the rope to the low pulley.', 'Curl up with your palms facing each other.', 'Lower slowly.'], { rest: 60 });
add('biceps', 'preacher', 'Preacher curl', 'bar', 20, ['Rest the backs of your arms on the pad.', 'Curl up without lifting your elbows.', 'Lower slowly and stop just before your arms lock.'], { rest: 60 });

add('triceps', 'pushdown', 'Triceps pushdown', 'stack', 20, ['Keep your elbows by your sides.', 'Push down until your arms are straight.', 'Let the bar up slowly to chest height.'], { pick: 1, rest: 60 });
add('triceps', 'ropepush', 'Rope pushdown', 'stack', 20, ['Keep your elbows by your sides.', 'Push down and spread the rope at the bottom.', 'Let it up slowly to chest height.'], { rest: 60 });
add('triceps', 'cableoh', 'Overhead cable extension', 'stack', 20, ['Face away from the pulley with the rope behind your head.', 'Straighten your arms forward and up.', 'Bend slowly without moving your elbows.'], { rest: 60 });
add('triceps', 'overhead', 'Overhead triceps extension', 'db', 15, ['Hold one dumbbell overhead with both hands.', 'Lower it behind your head.', 'Straighten your arms with your elbows pointing up.'], { pick: 1, rest: 60 });
add('triceps', 'dbkick', 'Dumbbell kickback', 'db', 5, ['Lean forward with your upper arms by your sides.', 'Straighten your arms behind you.', 'Pause, then bend slowly.'], { lo: 10, hi: 15, rest: 60 });
add('triceps', 'benchdip', 'Bench dip', 'body', 0, ['Put your hands on a bench behind you.', 'Lower until your elbows bend to about 90 degrees.', 'Push back up. Bend your knees to make it easier.'], { lo: 8, hi: 15, rest: 60 });
add('triceps', 'skull', 'Lying triceps extension', 'bar', 20, ['Lie down with the bar above your shoulders.', 'Bend your elbows and lower it past your forehead.', 'Straighten your arms without moving your elbows.'], { rest: 60 });
add('triceps', 'closebench', 'Close-grip bench press', 'bar', 45, ['Hold the bar at shoulder width.', 'Lower it to your lower chest, elbows close.', 'Press up. Use safety bars or a spotter.'], { big: 1 });

const BIG = { big: 1, up: 10, rest: 120 };
add('legs', 'legpress', 'Leg press', 'plates', 50, ['Put your feet shoulder width on the platform.', 'Lower until your knees reach about 90 degrees.', 'Push back up without locking your knees hard.'], { ...BIG, pick: 1 });
add('legs', 'squat', 'Barbell squat', 'bar', 45, ['Rest the bar on your upper back, not your neck.', 'Sit down with your chest up and heels flat.', 'Drive up. Set the safety bars first.'], BIG);
add('legs', 'hack', 'Hack squat machine', 'plates', 50, ['Rest your back and shoulders on the pads.', 'Lower with your heels flat.', 'Push up without locking your knees hard.'], BIG);
add('legs', 'goblet', 'Goblet squat', 'db', 20, ['Hold one dumbbell upright at your chest.', 'Sit down between your hips.', 'Push through your whole foot to stand.'], { ...BIG, up: 5, pick: 1 });
add('legs', 'rdl', 'Romanian deadlift', 'bar', 45, ['Hold the bar at your thighs with soft knees.', 'Push your hips back and keep your back flat.', 'Stand tall when you feel your hamstrings stretch.'], BIG);
add('legs', 'legext', 'Leg extension', 'stack', 30, ['Set the pad just above your feet.', 'Straighten your knees fully.', 'Pause, then lower slowly.'], { lo: 10, hi: 15, up: 10 });
add('legs', 'legcurl', 'Seated leg curl', 'stack', 30, ['Set the pad behind your ankles.', 'Pull your heels under the seat.', 'Return slowly.'], { lo: 10, hi: 15, up: 10, pick: 1 });
add('legs', 'lyingcurl', 'Lying leg curl', 'stack', 30, ['Lie face down with the pad behind your ankles.', 'Pull your heels toward your glutes.', 'Return slowly.'], { lo: 10, hi: 15, up: 10 });
add('legs', 'adductor', 'Hip adduction machine', 'stack', 40, ['Sit with the pads inside your knees.', 'Squeeze your knees together.', 'Open slowly.'], { lo: 10, hi: 15, up: 10, rest: 60 });
add('legs', 'lunge', 'Dumbbell lunge', 'db', 10, ['Hold a dumbbell in each hand and take a long step.', 'Lower until your back knee is near the floor.', 'Push up through the front foot. Finish both sides.'], { side: 1 });
add('legs', 'bulgarian', 'Rear-foot-raised split squat', 'db', 10, ['Rest the top of one foot on a bench behind you.', 'Lower straight down with your chest up.', 'Push through the front foot. Finish both sides.'], { side: 1 });
add('legs', 'stepup', 'Dumbbell step-up', 'db', 10, ['Put one whole foot on a sturdy box.', 'Push through that foot to stand on top.', 'Step down slowly. Finish both sides.'], { side: 1 });

add('glutes', 'hipthrust', 'Barbell hip thrust', 'bar', 45, ['Rest your upper back on a bench, bar over your hips.', 'Use a pad on the bar.', 'Lift until your body is level, then squeeze.'], { ...BIG, pick: 1 });
add('glutes', 'sumo', 'Sumo deadlift', 'bar', 95, ['Take a wide stance with your toes turned out.', 'Hold the bar between your legs, back flat.', 'Push the floor away and stand tall.'], { big: 1, up: 10, rest: 150 });
add('glutes', 'pullthrough', 'Cable pull-through', 'stack', 30, ['Face away from the low pulley, rope between your legs.', 'Push your hips back with a flat back.', 'Drive your hips forward to stand.'], { lo: 10, hi: 15, up: 10, rest: 60 });
add('glutes', 'kickback', 'Cable kickback', 'stack', 10, ['Strap one ankle to the low pulley.', 'Push that leg back without arching.', 'Return slowly. Finish both sides.'], { side: 1, lo: 10, hi: 15, rest: 60, pick: 1 });
add('glutes', 'abductor', 'Hip abduction machine', 'stack', 40, ['Sit with the pads outside your knees.', 'Push your knees apart.', 'Pause, then close slowly.'], { lo: 10, hi: 15, up: 10, rest: 60 });
add('glutes', 'backext', 'Back extension', 'body', 0, ['Set the pad just below your hips.', 'Fold down with a flat back.', 'Squeeze your glutes to come up level. Don’t lean back.'], { lo: 10, hi: 15, rest: 60 });
add('glutes', 'bridge', 'Glute bridge', 'body', 0, ['Lie on your back with your feet flat.', 'Squeeze your glutes and lift your hips.', 'Pause at the top, then lower.'], { lo: 10, hi: 20, rest: 60 });
add('glutes', 'slbridge', 'Single-leg bridge', 'body', 0, ['Start on your back with one leg straight.', 'Push through the other foot to lift your hips.', 'Finish both sides.'], { side: 1, rest: 60 });

add('calves', 'calfraise', 'Standing calf raise', 'stack', 50, ['Stand with the balls of your feet on the block.', 'Let your heels drop for a stretch.', 'Rise as high as you can and pause.'], { lo: 10, hi: 15, up: 10, rest: 60, pick: 1 });
add('calves', 'seatcalf', 'Seated calf raise', 'plates', 25, ['Put the pad just above your knees.', 'Drop your heels slowly.', 'Push up onto your toes and pause.'], { lo: 10, hi: 15, up: 10, rest: 60 });
add('calves', 'presscalf', 'Leg press calf raise', 'plates', 50, ['Put the balls of your feet on the lower edge.', 'Keep your legs almost straight.', 'Push with your toes, then return slowly.'], { lo: 10, hi: 15, up: 10, rest: 60 });
add('calves', 'dbcalf', 'Dumbbell calf raise', 'db', 15, ['Stand on a step with a dumbbell in each hand.', 'Let your heels drop.', 'Rise onto your toes and pause.'], { lo: 10, hi: 15, rest: 60 });

const NOGEAR = { free: 1, rest: 45 };
add('abs', 'russian', 'Russian twist', 'body', 0, ['Sit with your knees bent and lean back a little.', 'Turn your ribs from side to side.', 'Count both sides as one rep.'], { ...NOGEAR, lo: 10, hi: 25, pick: 1 });
add('abs', 'plank', 'Plank', 'body', 0, ['Rest on your forearms, elbows under your shoulders.', 'Squeeze your glutes and stomach.', 'Don’t let your hips sag. Keep breathing.'], { ...NOGEAR, type: 'hold', lo: 20, hi: 90, pick: 1 });
add('abs', 'bicycle', 'Bicycle crunch', 'body', 0, ['Lie down with your hands by your head.', 'Bring one elbow toward the opposite knee.', 'Switch slowly. Count both sides as one rep.'], { ...NOGEAR, lo: 10, hi: 25, pick: 1 });
add('abs', 'legraise', 'Lying leg raise', 'body', 0, ['Lie down with your hands by your hips.', 'Lift your legs with your lower back on the floor.', 'Lower slowly and stop before your back lifts.'], { ...NOGEAR, lo: 8, hi: 20, pick: 1 });
add('abs', 'flutter', 'Flutter kicks', 'body', 0, ['Lie down with your legs straight and just off the floor.', 'Kick up and down in small, quick moves.', 'Keep your lower back pressed down.'], { ...NOGEAR, type: 'hold', lo: 15, hi: 60 });
add('abs', 'crunch', 'Crunch', 'body', 0, ['Lie down with your knees bent.', 'Lift your shoulders off the floor.', 'Lower slowly. Don’t pull on your neck.'], { ...NOGEAR, lo: 10, hi: 25 });
add('abs', 'revcrunch', 'Reverse crunch', 'body', 0, ['Lie down with your knees over your hips.', 'Curl your hips off the floor.', 'Lower slowly without swinging.'], { ...NOGEAR, lo: 8, hi: 20 });
add('abs', 'situp', 'Sit-up', 'body', 0, ['Lie down with your feet flat.', 'Curl up until you’re sitting.', 'Lower with control.'], { ...NOGEAR, lo: 10, hi: 25 });
add('abs', 'climbers', 'Mountain climber', 'body', 0, ['Start in a push-up position.', 'Bring one knee toward your chest, then switch.', 'Count both sides as one rep.'], { ...NOGEAR, lo: 10, hi: 30 });
add('abs', 'sideplank', 'Side plank', 'body', 0, ['Rest on one forearm with your legs straight.', 'Lift your hips and stack your shoulders.', 'Hold, then do the other side.'], { ...NOGEAR, type: 'hold', side: 1, lo: 15, hi: 60 });
add('abs', 'toetouch', 'Toe touches', 'body', 0, ['Lie down with your legs straight up.', 'Reach your hands toward your toes.', 'Lower your shoulders slowly.'], { ...NOGEAR, lo: 10, hi: 25 });
add('abs', 'heeltap', 'Heel taps', 'body', 0, ['Lie down with your knees bent, shoulders lifted.', 'Reach down to tap one heel, then the other.', 'Count both sides as one rep.'], { ...NOGEAR, lo: 10, hi: 30 });
add('abs', 'deadbug', 'Dead bug', 'body', 0, ['Lie down with your arms up and knees over your hips.', 'Lower one arm and the opposite leg.', 'Switch. Count both sides as one rep.'], { ...NOGEAR, lo: 8, hi: 15 });
add('abs', 'hollow', 'Hollow hold', 'body', 0, ['Press your lower back into the floor.', 'Lift your shoulders and straight legs.', 'Raise your legs higher if your back lifts.'], { ...NOGEAR, type: 'hold', lo: 10, hi: 45 });
add('abs', 'cablecrunch', 'Cable crunch', 'stack', 30, ['Kneel and hold the rope beside your head.', 'Curl your ribs toward your hips.', 'Come up slowly without sitting back.'], { lo: 10, hi: 15, rest: 60 });
add('abs', 'kneeraise', 'Captain’s chair knee raise', 'body', 0, ['Rest your forearms on the pads.', 'Lift your knees toward your chest.', 'Lower slowly without swinging.'], { lo: 8, hi: 15, rest: 60 });
add('abs', 'pallof', 'Cable anti-twist press', 'stack', 10, ['Stand side-on to the cable, handle at your chest.', 'Press straight out and don’t let it turn you.', 'Finish one side, then switch.'], { side: 1, lo: 10, hi: 15, rest: 60 });
add('abs', 'twist', 'Russian twist with a dumbbell', 'db', 10, ['Sit with your knees bent and lean back a little.', 'Turn your ribs from side to side.', 'Count both sides as one rep.'], { lo: 10, hi: 15, rest: 60 });

for (const id of ['g_chestpress', 'g_goblet', 'g_bicycle']) GX[id].pick = 0; // the starter set has one exercise per job
for (const id of ['g_pecdeck', 'g_legext']) GX[id].pick = 1;
for (const id of ['g_bridge', 'g_slbridge', 'g_pushup']) GX[id].free = 1;
for (const id of ['g_goblet', 'g_overhead', 'g_twist', 'g_dbrow', 'g_conc']) GX[id].one = 1; // one dumbbell, not one in each hand
export const UNIT = 'lb', SETS = 3, HARD_LO = 5, HARD_HI = 8;
export const ONE = { chest: 'chest', back: 'back', shoulders: 'shoulder', biceps: 'biceps', triceps: 'triceps', legs: 'leg', glutes: 'glute', calves: 'calf', abs: 'ab' }; // as in "leg day"
export const DEFAULT_DAYS = [['chest', 'triceps'], ['shoulders', 'abs'], ['back', 'biceps'], ['legs', 'glutes', 'calves']];
export const fresh = () => ({ days: DEFAULT_DAYS.map(x => [...x]), next: 0, picks: {}, history: [], run: null, step: {} });
const join = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
export const dayName = groups => { const n = join(groups.map(g => GROUPS[g].toLowerCase())); return n ? n[0].toUpperCase() + n.slice(1) : 'Empty day'; };
const min = e => e.kind === 'bar' ? (e.start < 45 ? e.start : 45) : e.kind === 'body' ? 0 : 5;
/** First weights by experience: a rough guess that the first sets correct. */
const EXP = { some: [1.5, 1.25], lots: [2, 1.6] };
export function startOf(g, id) { const e = GX[id], x = EXP[g.exp]?.[e.big ? 0 : 1] || 1; return x === 1 || e.kind === 'body' ? e.start : Math.max(e.start, Math.round(e.start * x / 5) * 5); }
/** Exercises that load an area the person marked as painful. */
const RISKY = {
  w: 'bench incbench declinebench dips pushup dbfly pullover ohp arnold frontraise curl skull closebench benchdip plank sideplank climbers',
  k: 'squat hack goblet legext lunge bulgarian stepup climbers',
  b: 'deadlift row tbar squat goblet rdl sumo pullthrough backext ohp russian twist situp legraise flutter hollow bicycle',
};
export const PAIN = { w: 'wrists or shoulders', k: 'knees or ankles', b: 'lower back' };
export const careful = (g, id) => (g.pain || []).find(k => RISKY[k]?.split(' ').includes(id.slice(2))) || '';
/** The usual jump for an exercise. The person can change it to fit their gym's plates or stack. */
export const stepOf = (g, id) => g.step?.[id] || GX[id].up;
export const picked = (g, group) => (g.picks[group] || []).filter(id => GX[id]);
/** The muscles of a day, the focus muscle first. */
export const groupsOf = (g, groups) => groups.includes(g.focus) ? [g.focus, ...groups.filter(k => k !== g.focus)] : groups;
/** The exercises for a day. The first big lift leads, unless the person chose the order or a focus muscle. */
export function dayItems(g, groups) {
  const order = groupsOf(g, groups), list = order.flatMap(k => picked(g, k)), first = list.find(id => GX[id].big), own = groups.includes(g.focus) || g.sorted?.[order[0]];
  return (own || !first ? list : [first, ...list.filter(id => id !== first)]).map(id => ({ id, main: id === first }));
}

// ---- Comparing exercises ----
/**
 * What each exercise is for. Jobs are listed by how much they matter for the muscle; `at` is their place in the workout.
 * Within a job the best choice for a beginner comes first: stable, easy to load, trains the muscle through a long range.
 */
const JOBS = {
  chest: [['Middle chest', 1, 'bench chestpress dbbench pushup'], ['Upper chest', 2, 'incdb incpress incbench'], ['Chest squeeze', 4, 'pecdeck cablefly lowfly dbfly'], ['Lower chest', 3, 'dips declinebench'], ['Chest stretch', 5, 'pullover']],
  back: [['Back width', 2, 'latpull closepull pullup chinup'], ['Back thickness', 3, 'cablerow dbrow machinerow row tbar', 2], ['Whole back', 1, 'deadlift'], ['Lats only', 4, 'straightpd'], ['Upper traps', 5, 'shrug']],
  shoulders: [['Front and overall size', 1, 'dbpress shoulderpress ohp arnold'], ['Side, for width', 2, 'latraise cableraise'], ['Rear shoulder', 3, 'facepull reardelt'], ['Front only', 4, 'frontraise']],
  biceps: [['Main curl', 1, 'dbcurl inccurl curl cablecurl preacher conc'], ['Outer arm and forearm', 2, 'hammer ropecurl']],
  triceps: [['Long part of the triceps', 2, 'overhead cableoh skull'], ['Side of the triceps', 3, 'pushdown ropepush dbkick'], ['Heavy triceps press', 1, 'closebench benchdip']],
  legs: [['Quads and overall size', 1, 'legpress squat hack goblet'], ['Hamstrings', 5, 'legcurl lyingcurl'], ['Front of the thigh', 4, 'legext'], ['Hamstring stretch', 2, 'rdl'], ['One leg at a time', 3, 'bulgarian lunge stepup'], ['Inner thigh', 6, 'adductor']],
  glutes: [['Main glute lift', 1, 'hipthrust bridge slbridge'], ['Glute stretch', 2, 'backext pullthrough sumo'], ['Side and upper glutes', 3, 'kickback abductor']],
  calves: [['Main calf muscle', 1, 'calfraise presscalf dbcalf'], ['Lower calf', 2, 'seatcalf']],
  abs: [['Lower abs', 1, 'legraise kneeraise revcrunch flutter climbers'], ['Side abs', 2, 'russian bicycle twist heeltap sideplank pallof'], ['Core hold', 4, 'plank hollow deadbug'], ['Upper abs', 3, 'cablecrunch crunch toetouch situp']],
};
for (const [k, jobs] of Object.entries(JOBS)) jobs.forEach(([job, at, ids, cap = 1], rank) => ids.split(' ').forEach((id, i) => { const e = GX['g_' + id]; if (e?.group !== k) throw Error(id); Object.assign(e, { job, at, rank, cap, place: i }); }));
export const MOST = { chest: 4, back: 4, legs: 4, shoulders: 3, abs: 3, biceps: 2, triceps: 2, glutes: 2, calves: 2 };
const NEED = { chest: 3, back: 2, legs: 3, shoulders: 3, abs: 2, biceps: 2, triceps: 2, glutes: 1, calves: 1 };
/** 1 when the log shows progress, -1 when it has stopped, 0 when it's too early to say. */
export function trend(g, id) {
  const p = sessions(g, id).map(x => power(best(x.sets, id), id)); if (p.length < 3) return 0;
  const top = Math.max(...p.slice(0, -2)); return p.at(-1) > p[0] * 1.03 && Math.max(...p.slice(-2)) >= top ? 1 : p.length >= 6 && Math.max(...p.slice(-3)) <= Math.max(...p.slice(0, -3)) ? -1 : 0;
}
const score = (g, id) => 10 - GX[id].place + trend(g, id) * 3 + (sessions(g, id).length >= 2 ? 1 : 0);
/** Big, tiring lifts first and small ones last. */
export const bestOrder = (g, ids) => { const v = new Map(ids.map(id => [id, score(g, id)])); return [...ids].sort((a, b) => GX[a].at - GX[b].at || v.get(b) - v.get(a) || GX[a].place - GX[b].place); };
/** Compares the exercises added for one muscle: which to do and in what order, which only repeat another one, and what's missing. */
export function review(g, group) {
  const mine = picked(g, group), focus = g.focus === group ? 1 : 0, most = MOST[group] + focus, floor = focus ? MOST[group] : group === 'calves' ? 1 : 2;
  const byRank = mine.filter(id => !careful(g, id)).sort((a, b) => GX[a].rank - GX[b].rank || score(g, b) - score(g, a) || GX[a].place - GX[b].place), keep = [], n = {};
  for (const id of byRank) if (!n[GX[id].job] && keep.length < most) { keep.push(id); n[GX[id].job] = 1; }
  for (const id of byRank) if (!keep.includes(id) && keep.length < most && n[GX[id].job] < GX[id].cap) { keep.push(id); n[GX[id].job]++; }
  for (const id of byRank) if (!keep.includes(id) && keep.length < floor) keep.push(id);
  const drop = mine.filter(id => !keep.includes(id)).map(id => { const twin = keep.find(x => GX[x].job === GX[id].job); return { id, twin, why: careful(g, id) ? `It can load your ${PAIN[careful(g, id)]}, which you marked as painful.` : twin ? `Does the same job as ${GX[twin].name.toLowerCase()}${trend(g, twin) > 0 ? ', and you’re improving on that one' : ''}.` : `You already have ${keep.length} exercises, which is enough for one workout.` }; });
  const free = mine.length && mine.filter(id => GX[id].free).length > mine.length / 2, add = [];
  if (mine.length) for (const [job, , ids] of JOBS[group].slice(0, NEED[group] + focus)) {
    if (keep.length + add.length >= most || keep.some(id => GX[id].job === job)) continue; const all = ids.split(' ').map(x => 'g_' + x).filter(id => !careful(g, id)); if (!all.length) continue;
    add.push({ id: all.find(id => backups(g, group).includes(id)) || (free && all.find(id => GX[id].free)) || all[0], why: `Nothing here trains this yet: ${job.toLowerCase()}.` });
  }
  const order = bestOrder(g, keep), moved = order.some((id, i) => id !== mine.filter(x => keep.includes(x))[i]);
  return { keep: order, drop, add, moved, changed: moved || !!drop.length || !!add.length, sig: [focus, ...mine].join() };
}
/** Exercises set aside: out of the daily workout, kept for swaps. */
export const backups = (g, group) => (g.extra?.[group] || []).filter(id => GX[id] && !picked(g, group).includes(id));
/** Adds an exercise where it belongs in the workout. */
export function addPick(g, id) {
  const k = GX[id].group, l = picked(g, k).filter(x => x !== id), i = l.findIndex(x => GX[x].at > GX[id].at);
  g.picks = { ...g.picks, [k]: i < 0 ? [...l, id] : [...l.slice(0, i), id, ...l.slice(i)] }; g.extra = { ...g.extra, [k]: backups(g, k) };
}
export function setPicks(g, group, ids) { const out = [...picked(g, group), ...backups(g, group)].filter(id => !ids.includes(id)); g.picks = { ...g.picks, [group]: ids }; g.extra = { ...g.extra, [group]: [...new Set(out)] }; g.sorted = { ...g.sorted, [group]: true }; }
/** What to do instead when a machine is busy: backups first, then others that do the same job. */
export function swaps(g, id, used) { const k = GX[id].group, b = backups(g, k), same = x => GX[x].job === GX[id].job; return [...new Set([...b.filter(same), ...b, ...Object.keys(GX).filter(x => GX[x].group === k && same(x)).sort((x, y) => GX[x].place - GX[y].place)])].filter(x => x !== id && !used.includes(x) && !careful(g, x)).slice(0, 5); }

// ---- A first plan from the setup answers ----
export const SPLITS = {
  2: [['chest', 'triceps', 'legs'], ['back', 'biceps', 'shoulders', 'abs']],
  3: [['chest', 'shoulders', 'triceps'], ['back', 'biceps', 'abs'], ['legs', 'glutes', 'calves']],
  4: DEFAULT_DAYS,
  5: [['chest'], ['back', 'abs'], ['legs', 'glutes', 'calves'], ['shoulders'], ['biceps', 'triceps']],
  6: [['chest', 'shoulders', 'triceps'], ['back', 'biceps', 'abs'], ['legs', 'glutes', 'calves'], ['chest', 'shoulders', 'triceps'], ['back', 'biceps', 'abs'], ['legs', 'glutes', 'calves']],
};
const FEWER = { 2: { chest: 2, triceps: 1, legs: 3, back: 2, biceps: 1, shoulders: 2, abs: 1 }, 3: { chest: 2, shoulders: 2, triceps: 1, back: 2, biceps: 1, abs: 2 }, 6: { chest: 2, shoulders: 2, triceps: 1, back: 2, biceps: 1, abs: 2, legs: 3 } };
const LOTS = { dbpress: 'ohp', legpress: 'squat', cablerow: 'row', dbcurl: 'curl' };
/** Starter exercises for each muscle, short enough for every day to fit in about an hour. */
export function starter(g, n) {
  for (const k in GROUPS) {
    const ids = [], most = FEWER[n]?.[k] || MOST[k];
    for (const e of Object.values(GX).filter(e => e.group === k && e.pick).sort((a, b) => a.rank - b.rank || a.place - b.place)) {
      const best = g.exp === 'lots' && LOTS[e.id.slice(2)] ? 'g_' + LOTS[e.id.slice(2)] : e.id, id = [best, e.id, ...Object.keys(GX).filter(x => GX[x].group === k && GX[x].job === e.job)].find(x => !careful(g, x) && !ids.includes(x));
      if (id && ids.length < most) ids.push(id);
    }
    g.picks = { ...g.picks, [k]: bestOrder(g, ids) }; g.fine = { ...g.fine, [k]: review(g, k).sig };
  }
}
/** Sets the gym up from the answers. Exercises and history that already exist are never replaced. */
export function setup(g, { days, exp, pain }) {
  g.exp = exp; g.pain = pain;
  if (g.days.length !== days) { g.days = SPLITS[days].map(d => [...d]); g.next = 0; }
  if (!g.history.length && !Object.values(g.picks).some(l => l.length)) starter(g, days);
}
export const range = (id, main) => main ? [HARD_LO, HARD_HI] : [GX[id].lo, GX[id].hi];
/** Every past session of one exercise, oldest first. */
export const sessions = (g, id) => g.history.flatMap(h => { const x = h.items.find(i => i.id === id && i.sets.length); return x ? [{ date: h.date, main: x.main, sets: x.sets }] : []; });
/** The weight a session counts for: the heaviest one done for enough reps. If none was, the one used most. */
export function working(sets, lo = 1) {
  const ok = sets.filter(s => s.r >= lo).map(s => s.w); if (ok.length) return Math.max(...ok);
  const n = {}; for (const s of sets) n[s.w] = (n[s.w] || 0) + 1; return Number(Object.entries(n).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0]);
}
/** Estimated one-rep strength, to compare sets of different weight and reps. */
export const power = (s, id) => GX[id]?.kind === 'body' ? s.r * (1 + s.w / 150) : s.w * (1 + Math.min(s.r, 15) / 30);
/** Timed holds count seconds in place of reps. */
export const isHold = id => GX[id].type === 'hold', bump = id => isHold(id) ? 5 : 1;
const days = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
const clean = (e, w) => Math.max(min(e), Math.round(w * 2) / 2);
const lighter = (e, w, step) => clean(e, Math.min(w - step, Math.round(w * .9 / step) * step));

/**
 * What to do today for one exercise.
 * Every set at the top of the range and not hard: add weight. Mostly under the range: drop about 10%. Otherwise: same weight, one more rep.
 */
export function suggest(g, id, main, today) {
  const e = GX[id], [lo, hi] = range(id, main), step = stepOf(g, id), all = sessions(g, id), last = all.at(-1);
  const plan = (w, r, how, why) => ({ w, r, lo, hi, sets: SETS, how, why, last });
  if (!last) return plan(startOf(g, id), lo, 'new', e.kind === 'body' ? 'First time. Use your body weight.' : 'First time. Start light, and I’ll adjust after each set.');
  const w = working(last.sets, lo), at = last.sets.filter(s => s.w === w), n = at.length, low = Math.min(...at.map(s => s.r)), hard = at.filter(s => s.feel === 'hard').length, more = bump(id), easy = at.filter(s => s.feel === 'easy').length, away = days(last.date, today);
  if (e.kind === 'body' && !w) return low >= hi && hard <= n / 2 ? plan(0, hi, 'up', isHold(id) ? `You reached ${hi} seconds. Try a harder one.` : `You reached ${hi}. Go slower, or add a small weight.`) : plan(0, Math.max(1, Math.min(hi, low + (hard > n / 2 ? 0 : more))), low + more > lo ? 'rep' : 'same', isHold(id) ? 'Try for 5 more seconds than last time.' : 'Try for one more rep than last time.');
  if (away >= 21) return plan(lighter(e, w, step), lo, 'down', `It’s been ${Math.floor(away / 7)} weeks, so start a little lighter.`);
  const under = at.filter(s => s.r < lo).length;
  if (under >= n / 2) return w <= min(e) ? plan(w, lo, 'same', 'Stay here until you can do every rep.') : plan(lighter(e, w, step), lo, 'down', 'Last time was too heavy. Go lighter and get every rep.');
  const top = low >= hi && hard <= n / 2, light = n > 1 && easy === n && low >= lo;
  if (top || light) return plan(clean(e, w + step), lo, 'up', top ? `You did ${hi} or more every set. Add weight.` : 'Every set felt easy. Add weight.');
  if (hard > n / 2) return plan(w, Math.max(lo, low), 'same', 'It was hard last time, so repeat it.');
  return plan(w, Math.min(hi, Math.max(lo, low + 1)), 'rep', 'Same weight. Try for one more rep.');
}
/** The next set, after hearing how the last one went. */
export function nextSet(g, item, s) {
  const e = GX[item.id], { lo, hi } = item.plan, step = stepOf(g, item.id), was = { w: s.w, r: item.plan.r };
  if (e.kind === 'body' && !s.w) return { ...was, r: Math.max(1, s.feel === 'easy' ? s.r + bump(item.id) : s.feel === 'hard' ? s.r - bump(item.id) : s.r), note: '' };
  if (s.r < lo && (s.feel === 'hard' || s.r <= lo - 3)) { const w = lighter(e, s.w, step); return w < s.w ? { w, r: lo, note: `Next set lighter: ${s.w} → ${w} ${UNIT}` } : { ...was, r: lo, note: '' }; }
  if (s.feel === 'easy' && s.r >= (item.plan.how === 'new' ? lo : hi)) { const w = clean(e, s.w + step * (item.plan.how === 'new' && s.r >= hi ? 2 : 1)); return { w, r: lo, note: `Next set heavier: ${s.w} → ${w} ${UNIT}` }; }
  return { ...was, note: '' };
}
/** Light sets before a heavy one. */
export function warmups(id, w) {
  const e = GX[id], base = min(e); if (!e.big || e.kind === 'body' || w < base * 1.4 || w < 40) return [];
  const r = x => Math.max(base, Math.round(w * x / 5) * 5), a = r(.5), b = r(.75);
  return [[a, 8], ...(b > a && b < w ? [[b, 4]] : [])];
}
export const best = (sets, id) => sets.reduce((a, s) => power(s, id) > power(a, id) ? s : a);
/** Past the best set ever done on this exercise? Only counts from the second session on. */
export function record(g, id, sets) { const old = sessions(g, id).flatMap(x => x.sets); return !!old.length && !!sets.length && power(best(sets, id), id) > power(best(old, id), id) + .01; }
export const volume = items => items.reduce((t, i) => t + i.sets.reduce((a, s) => a + s.w * s.r * (isHold(i.id) ? 0 : GX[i.id].kind === 'db' && !GX[i.id].side && !GX[i.id].one ? 2 : 1), 0), 0);
/** When each muscle was last trained. */
export function lastTrained(g) { const o = {}; for (const h of g.history) for (const i of h.items) if (i.sets.length) o[GX[i.id].group] = h.date; return o; }
/** Muscles in the order that have been trained before but not for more than a week. */
export function overdue(g, today) { const l = lastTrained(g); return [...new Set(g.days.flat())].filter(k => l[k] && days(l[k], today) > 7).map(k => ({ group: k, days: days(l[k], today) })).sort((a, b) => b.days - a.days); }
export const ago = (date, today) => { const n = days(date, today); return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`; };
/** Muscle growth on the figure: only for lifting more than before, at most 4% for one workout. */
export function growth(g, items, muscles) {
  const up = {};
  for (const i of items) { if (!i.sets.length) continue; const old = sessions(g, i.id).flatMap(x => x.sets), more = old.length ? power(best(i.sets, i.id), i.id) / Math.max(1, power(best(old, i.id), i.id)) - 1 : .012; if (more > 0) for (const [k, v] of Object.entries(muscles[i.id])) up[k] = Math.max(up[k] || 0, Math.min(.04, more * .6) * v); }
  return up;
}
export function grow(g, gain, items, muscles, before = []) {
  const up = growth(g, items, muscles), was = growth(g, before, muscles), out = { ...gain };
  for (const k of new Set([...Object.keys(up), ...Object.keys(was)])) out[k] = +Math.max(0, Math.min(1, (out[k] || 0) + (up[k] || 0) - (was[k] || 0))).toFixed(4);
  return out;
}

// ---- Logging by hand, without a guided workout ----
const MINOR = ['abs', 'calves'];
export const entryOn = (g, date) => g.history.findLast(h => h.date === date);
/** What came before an entry, to compare it with. */
export const earlier = (g, date, entry) => ({ ...g, history: g.history.filter(h => h !== entry && h.date <= date) });
/** Which day of the order a hand-written log was: at least 3 sets of its main muscles. */
export function dayOf(g, items, from) {
  const n = {}; for (const i of items) n[GX[i.id].group] = (n[GX[i.id].group] || 0) + i.sets.length;
  const score = g.days.map(d => { const main = d.filter(k => !MINOR.includes(k)); return (main.length ? main : d).reduce((t, k) => t + (n[k] || 0), 0); }), top = Math.max(...score);
  return top < 3 ? -1 : score[from] === top ? from : score.indexOf(top);
}
/** Saves the sets of one exercise on a date. An empty list removes the exercise. Returns the entry, or null when nothing is left. */
export function writeLog(g, date, id, sets, main = false, entry = null) {
  let h = entry || entryOn(g, date); if (!h) { if (!sets.length) return null; h = { date, day: -1, name: '', seconds: 0, items: [], log: true, from: g.next }; g.history = [...g.history, h].sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0); }
  const x = h.items.find(i => i.id === id); if (x) x.sets = sets; else if (sets.length) h.items.push({ id, main, sets }); h.items = h.items.filter(i => i.sets.length);
  if (h.log) {
    const newest = g.history.at(-1) === h, was = h.day; h.day = dayOf(g, h.items, h.from);
    h.name = dayName(Object.keys(GROUPS).filter(k => h.items.some(i => GX[i.id].group === k)));
    if (newest && h.day !== was) g.next = h.items.length && h.day >= 0 ? advance(g, h.day) : Math.min(h.from, g.days.length - 1);
  }
  if (!h.items.length) { g.history = g.history.filter(y => y !== h); return null; }
  return h;
}
/** After a workout the order moves on from the day that was done. */
export const advance = (g, day) => (day + 1) % Math.max(1, g.days.length);
export const minutes = (g, items) => Math.round((items.reduce((t, i) => t + SETS * ((i.main ? 150 : GX[i.id].rest) + (GX[i.id].side ? 75 : 40)) + 60, 0) + 300) / 60 / 5) * 5;
