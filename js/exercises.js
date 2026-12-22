// Exercise library. Reps exercises use lo-hi repetitions, holds use lo-hi seconds.
// Pose points: s shoulder, h hip, a/a2 hands, f/f2 feet, t toe, hd head offset. Ground is y=120.
// flags: w = loads wrists/shoulders, k = hard on knees/ankles, b = hard on lower back.
export const EX = {};
const add = (id, name, type, lo, hi, cues, p, o = {}) => { EX[id] = { id, name, type, lo, hi, cues, p, weeks: 3, flags: '', ...o }; };
const wall = x => ({ wall: x }), box = (x, y, w) => ({ box: [x, y, w] }), bar = { bar: -12 };

// ---- Push ----
const PU = { s: [143, 84], h: [106, 99], a: [145, 120], f: [56, 118] }, PD = { s: [149, 107], h: [109, 112], a: [145, 120], f: [56, 118] };
add('wallpu', 'Wall push-up', 'reps', 8, 15, ['Stand an arm’s length from the wall, hands at chest height.', 'Bend your elbows and bring your chest to the wall.', 'Push back while keeping your body in one straight line.'],
  [{ s: [124, 32], h: [111, 69], a: [160, 36], f: [95, 118] }, { s: [142, 39], h: [122, 73], a: [160, 36], f: [95, 118] }], { prop: wall(161), weeks: 2 });
add('inclinepu', 'Incline push-up', 'reps', 6, 12, ['Put your hands on a sofa or a chair pushed against a wall.', 'Lower your chest to the edge, elbows angled back.', 'Push up without letting your hips sag.'],
  [{ s: [138, 48], h: [112, 78], a: [140, 84], f: [78, 118] }, { s: [151, 62], h: [119, 86], a: [140, 84], f: [78, 118] }], { prop: box(133, 86, 40), flags: 'w' });
add('kneepu', 'Knee push-up', 'reps', 6, 12, ['Kneel with your hands slightly wider than your shoulders.', 'Keep a straight line from your knees to your head.', 'Lower your chest close to the floor, then push up.'],
  [{ s: [143, 84], h: [108, 105], a: [145, 120], f: [61, 112] }, { s: [150, 108], h: [112, 113], a: [145, 120], f: [61, 112] }], { flags: 'w' });
add('negpu', 'Slow lowering push-up', 'reps', 4, 8, ['Start at the top of a full push-up.', 'Take 3 to 5 seconds to lower to the floor.', 'Drop to your knees to get back up, then repeat.'], [PU, PD], { slow: 1, flags: 'w', weeks: 2 });
add('pushup', 'Push-up', 'reps', 5, 12, ['Hands just wider than your shoulders, legs straight.', 'Squeeze your stomach and glutes.', 'Lower until your chest is just above the floor, then push up.'], [PU, PD], { flags: 'w', weeks: 5 });
add('diamond', 'Close push-up', 'reps', 5, 12, ['Place your hands close together under your chest.', 'Keep your elbows near your ribs.', 'Lower with control and push all the way up.'],
  [{ ...PU, a: [138, 120] }, { ...PD, a: [138, 120] }], { flags: 'w', weeks: 5 });
add('decline', 'Decline push-up', 'reps', 6, 12, ['Put your feet on a stable chair that is against a wall.', 'Keep your hips level with your body.', 'Lower your chest to the floor, then push up.'],
  [{ s: [143, 84], h: [103, 81], a: [143, 120], f: [52, 78] }, { s: [143, 107], h: [102, 94], a: [143, 120], f: [52, 78] }], { prop: box(26, 80, 34), flags: 'w', weeks: 6 });
add('archer', 'Archer push-up', 'reps', 3, 8, ['Set your hands very wide.', 'Shift toward one hand while the other arm stays straight.', 'Push back to the middle, then finish the reps on both sides.'],
  [{ ...PU, a2: [170, 120] }, { ...PD, a2: [176, 118] }], { side: 1, flags: 'w', weeks: 8 });
add('dips', 'Parallel bar dip', 'reps', 3, 10, ['Support yourself with straight arms, shoulders down.', 'Lower until your upper arms are about level with the floor.', 'Push up until your arms are straight.'],
  [{ s: [100, 32], h: [98, 72], a: [102, 69], f: [78, 108] }, { s: [106, 52], h: [97, 91], a: [102, 69], f: [74, 118] }], { prop: { rail: 70 }, equip: 'dip', flags: 'w' });

// ---- Legs ----
const ST = { s: [100, 28], h: [100, 68], a: [136, 34], f: [100, 120], t: [109, 120] }, SQ = { s: [102, 63], h: [80, 96], a: [138, 66], f: [100, 120], t: [109, 120] };
add('boxsq', 'Chair squat', 'reps', 8, 15, ['Stand in front of a stable chair, feet shoulder width.', 'Push your hips back and sit down lightly.', 'Stand up by pressing through your whole foot.'],
  [ST, { ...SQ, s: [98, 59], h: [78, 93] }], { prop: box(50, 97, 34), weeks: 2 });
add('squat', 'Squat', 'reps', 10, 20, ['Feet shoulder width, toes turned out a little.', 'Sit down between your hips with your chest up.', 'Keep your heels down and knees in line with your toes.'], [ST, SQ], { flags: 'k' });
add('splitsq', 'Split squat', 'reps', 6, 12, ['Take a long step and keep both feet in place.', 'Lower straight down until your back knee is near the floor.', 'Push through the front foot. Finish one side, then switch.'],
  [{ s: [102, 32], h: [102, 72], a: [112, 66], f: [128, 120], f2: [74, 118], t: [137, 120] }, { s: [102, 53], h: [102, 93], a: [112, 87], f: [128, 120], f2: [70, 118], t: [137, 120] }], { side: 1, flags: 'k' });
add('revlunge', 'Reverse lunge', 'reps', 6, 12, ['Stand tall, then step one foot back.', 'Lower until both knees are bent.', 'Push through the front foot to stand. Finish both sides.'],
  [{ s: [106, 28], h: [106, 68], a: [112, 64], f: [110, 120], f2: [102, 120], t: [119, 120] }, { s: [96, 53], h: [90, 93], a: [104, 88], f: [110, 120], f2: [52, 118], t: [119, 120] }], { side: 1, flags: 'k', weeks: 4 });
add('bulgarian', 'Rear-foot-raised split squat', 'reps', 6, 12, ['Rest the top of one foot on a stable chair behind you.', 'Lower straight down with your chest up.', 'Push through the front foot. Finish both sides.'],
  [{ s: [98, 32], h: [96, 72], a: [108, 66], f: [116, 120], f2: [54, 86], t: [125, 120] }, { s: [100, 54], h: [94, 93], a: [108, 88], f: [116, 120], f2: [54, 86], t: [125, 120] }], { prop: box(26, 88, 34), side: 1, flags: 'k', weeks: 5 });
add('boxpistol', 'One-leg chair squat', 'reps', 3, 8, ['Stand on one leg in front of a chair.', 'Reach forward and sit down slowly.', 'Stand up on the same leg. Finish both sides.'],
  [{ ...ST, f2: [128, 108] }, { ...SQ, s: [98, 59], h: [78, 93], f2: [129, 98] }], { prop: box(46, 97, 34), side: 1, flags: 'k', weeks: 6 });
add('pistol', 'Pistol squat', 'reps', 1, 8, ['Hold one leg straight in front of you.', 'Lower slowly with your heel flat on the floor.', 'Reach forward for balance and stand up. Finish both sides.'],
  [{ ...ST, f2: [128, 108] }, { ...SQ, s: [102, 68], h: [82, 102], f2: [134, 100] }], { side: 1, flags: 'k', weeks: 8 });

// ---- Back of legs ----
const BL = { s: [60, 112], h: [98, 114], a: [94, 119], f: [128, 120], hd: [-14, 0] }, BU = { s: [60, 112], h: [95, 92], a: [94, 119], f: [128, 120], hd: [-14, 2] };
add('bridge', 'Glute bridge', 'reps', 10, 20, ['Lie on your back with your knees bent and feet flat.', 'Squeeze your glutes and lift your hips.', 'Pause for a second at the top, then lower.'], [BL, BU], { weeks: 2 });
add('marchbridge', 'Marching bridge', 'reps', 6, 12, ['Hold the top of a glute bridge.', 'Lift one knee without dropping your hips.', 'Swap legs each rep. Count both sides.'],
  [{ ...BU, f2: [128, 120] }, { ...BU, f2: [112, 72] }], { side: 1 });
add('slbridge', 'Single-leg bridge', 'reps', 6, 12, ['Start on your back with one leg straight.', 'Push through the other foot to lift your hips.', 'Keep your hips level. Finish both sides.'],
  [{ ...BL, f2: [149, 104] }, { ...BU, f2: [140, 66] }], { side: 1, weeks: 4 });
add('towelcurl', 'Towel leg curl', 'reps', 4, 12, ['On a smooth floor, lie down with your heels on a towel.', 'Lift your hips, then slide your feet away slowly.', 'Pull your heels back in while your hips stay up.'],
  [BU, { ...BU, h: [97, 100], f: [146, 118] }], { flags: 'b', weeks: 5 });

// ---- Back without a bar ----
add('superman', 'Superman lift', 'reps', 8, 15, ['Lie face down with your arms in front.', 'Lift your chest, arms and legs a little.', 'Pause for a second, then lower slowly.'],
  [{ s: [130, 113], h: [92, 115], a: [167, 117], f: [41, 118] }, { s: [129, 102], h: [92, 114], a: [164, 90], f: [43, 102] }], { flags: 'b', weeks: 2 });
add('snowangel', 'Reverse snow angel', 'reps', 6, 12, ['Lie face down with your arms just off the floor.', 'Sweep your arms from overhead to your hips.', 'Keep your neck long and squeeze your shoulder blades.'],
  [{ s: [130, 107], h: [92, 114], a: [166, 100], f: [41, 118] }, { s: [130, 107], h: [92, 114], a: [94, 102], f: [41, 118] }]);
add('doorrow', 'Doorframe row', 'reps', 8, 15, ['Hold both sides of a solid doorframe and lean back.', 'Pull your chest toward the frame, elbows back.', 'Lower slowly until your arms are straight.'],
  [{ s: [100, 35], h: [117, 71], a: [137, 42], f: [140, 118] }, { s: [122, 28], h: [130, 67], a: [138, 42], f: [140, 118] }], { prop: wall(143), weeks: 4 });
add('bandrow', 'Band row', 'reps', 8, 15, ['Fix the band to something solid at chest height.', 'Pull your hands to your ribs.', 'Return slowly and keep your shoulders down.'],
  [{ s: [70, 34], h: [70, 72], a: [107, 42], f: [72, 120], t: [81, 120] }, { s: [68, 34], h: [70, 72], a: [84, 54], f: [72, 120], t: [81, 120] }], { prop: wall(161), band: [160, 46], equip: 'band', weeks: 4 });
add('tablerow', 'Table row', 'reps', 4, 12, ['Only use a heavy table that cannot tip. Test it first.', 'Lie under it, hold the edge and keep your body straight.', 'Pull your chest to the edge, then lower slowly.'],
  [{ s: [125, 98], h: [88, 107], a: [125, 63], f: [38, 118] }, { s: [120, 78], h: [84, 95], a: [125, 63], f: [38, 118] }], { prop: { table: [118, 60, 62] }, equip: 'table', weeks: 5 });

// ---- Bar ----
const HG = { s: [100, 26], h: [100, 66], a: [100, -12], f: [96, 117] };
add('deadhang', 'Dead hang', 'hold', 10, 40, ['Hold the bar with your hands shoulder width.', 'Let your body hang and breathe.', 'Step down before your grip gives out.'], [HG, { ...HG, f: [100, 117] }], { prop: bar, equip: 'bar', flags: 'w' });
add('scappull', 'Shoulder blade pull-up', 'reps', 5, 12, ['Hang with straight arms.', 'Pull your shoulders down without bending your elbows.', 'Pause, then relax back to a hang.'], [HG, { ...HG, s: [97, 19], h: [101, 58], f: [97, 109] }], { prop: bar, equip: 'bar', flags: 'w' });
const PT = { s: [96, 4], h: [100, 44], a: [100, -12], f: [90, 92] };
add('negpull', 'Slow lowering pull-up', 'reps', 2, 6, ['Step up on a chair so your chin is over the bar.', 'Take your feet off and lower for 3 to 5 seconds.', 'Step back up for the next rep.'], [PT, HG], { prop: bar, slow: 1, equip: 'bar', flags: 'w', weeks: 5 });
add('bandpull', 'Band-assisted pull-up', 'reps', 3, 10, ['Loop the band on the bar and put a foot in it.', 'Pull until your chin is over the bar.', 'Lower with control.'], [HG, PT], { prop: bar, equip: 'bar', equip2: 'band', flags: 'w', weeks: 5 });
add('chinup', 'Chin-up', 'reps', 1, 8, ['Hold the bar with your palms facing you.', 'Pull your elbows down toward your ribs.', 'Get your chin over the bar, then lower fully.'], [HG, PT], { prop: bar, equip: 'bar', flags: 'w', weeks: 5 });
add('pullup', 'Pull-up', 'reps', 1, 10, ['Hold the bar with your palms facing away.', 'Pull your chest up without swinging.', 'Get your chin over the bar, then lower fully.'], [HG, PT], { prop: bar, equip: 'bar', flags: 'w', weeks: 10 });
add('explosive', 'Chest-to-bar pull-up', 'reps', 2, 6, ['Start from a still hang.', 'Pull as fast as you can to bring the bar to your chest.', 'Lower with control.'], [HG, { ...PT, s: [93, -4], h: [99, 36], f: [88, 84] }], { prop: bar, equip: 'bar', flags: 'w', weeks: 14 });
add('muscleup', 'Muscle-up', 'reps', 1, 5, ['Pull explosively so the bar reaches your lower chest.', 'Lean your chest over the bar.', 'Push down until your arms are straight.'], [{ ...HG, s: [100, 66], h: [100, 98], a: [100, 28], f: [84, 119] }, { s: [94, 38], h: [98, 78], a: [100, 28], f: [84, 119] }, { s: [98, -8], h: [100, 32], a: [100, 28], f: [94, 82] }], { prop: { bar: 28 }, equip: 'bar', flags: 'w', weeks: 20 });
add('kneeraise', 'Hanging knee raise', 'reps', 5, 12, ['Hang still with your shoulders active.', 'Lift your knees toward your chest.', 'Lower slowly without swinging.'], [HG, { ...HG, h: [103, 65], f: [116, 74] }], { prop: bar, equip: 'bar', flags: 'w', weeks: 5 });
add('tucklever', 'Tuck front lever', 'hold', 5, 20, ['Hang, then pull your knees to your chest.', 'Lean back until your back is level with the floor.', 'Keep your arms straight.'], [{ s: [84, 22], h: [124, 24], a: [100, -12], f: [122, 2], hd: [-14, 0] }], { prop: bar, equip: 'bar', flags: 'wb', weeks: 16 });
add('advlever', 'Advanced tuck lever', 'hold', 5, 15, ['Start in a tuck lever.', 'Move your knees away until your thighs point up.', 'Keep your back flat and arms straight.'], [{ s: [82, 22], h: [122, 23], a: [100, -12], f: [146, 0], hd: [-14, 0] }], { prop: bar, equip: 'bar', flags: 'wb', weeks: 26 });
add('frontlever', 'Front lever', 'hold', 3, 10, ['Hold your whole body level under the bar.', 'Keep your arms and legs straight.', 'Come down as soon as your hips drop.'], [{ s: [78, 24], h: [118, 25], a: [100, -10], f: [170, 24], hd: [-14, 0] }], { prop: bar, equip: 'bar', flags: 'wb', weeks: 30 });

// ---- Core ----
const DB = { s: [60, 115], h: [100, 115], a: [60, 79], a2: [60, 79], f: [126, 89], f2: [126, 89], hd: [-14, 0] };
add('deadbug', 'Dead bug', 'reps', 6, 12, ['Lie down, arms up and knees over your hips.', 'Lower one arm and the opposite leg.', 'Keep your lower back on the floor. Count both sides.'], [DB, { ...DB, a2: [27, 105], f2: [150, 108] }], { side: 1, weeks: 2 });
add('kneeplank', 'Knee plank', 'hold', 15, 40, ['Rest on your forearms and knees.', 'Keep a straight line from knees to shoulders.', 'Tighten your stomach and keep breathing.'], [{ s: [140, 98], h: [106, 109], a: [158, 118], f: [60, 112] }], { weeks: 2 });
add('plank', 'Plank', 'hold', 20, 60, ['Rest on your forearms with elbows under your shoulders.', 'Squeeze your glutes and stomach.', 'Do not let your hips sag. Keep breathing.'], [{ s: [140, 98], h: [103, 107], a: [158, 118], f: [52, 118] }]);
add('hollowtuck', 'Tucked hollow hold', 'hold', 15, 40, ['Lie down and press your lower back into the floor.', 'Lift your shoulders and bring your knees in.', 'Reach your arms forward and hold.'], [{ s: [64, 104], h: [100, 115], a: [100, 98], f: [126, 90] }]);
add('legraise', 'Lying leg raise', 'reps', 6, 12, ['Lie down with your hands by your hips.', 'Lift your legs with your lower back on the floor.', 'Lower slowly and stop before your back lifts.'], [{ s: [60, 115], h: [100, 115], a: [96, 118], f: [152, 112], hd: [-14, 0] }, { s: [60, 115], h: [100, 115], a: [96, 118], f: [104, 63], hd: [-14, 0] }], { flags: 'b', weeks: 4 });
add('hollow', 'Hollow hold', 'hold', 10, 45, ['Press your lower back into the floor.', 'Lift your shoulders and straight legs.', 'Raise your legs higher if your back starts to lift.'], [{ s: [63, 105], h: [100, 115], a: [32, 88], f: [149, 99] }], { flags: 'b', weeks: 6 });
const QD = { s: [130, 85], h: [91, 90], a: [130, 120], a2: [130, 120], f: [68, 118], f2: [68, 118] };
add('birddog', 'Bird dog', 'reps', 6, 12, ['Start on your hands and knees.', 'Reach one arm forward and the opposite leg back.', 'Keep your hips level. Count both sides.'], [QD, { ...QD, a2: [166, 76], f2: [40, 82] }], { side: 1, weeks: 2 });
add('sideknee', 'Knee side plank', 'hold', 10, 30, ['Lie on one side on your forearm, knees bent.', 'Lift your hips into a straight line.', 'Hold, then do the other side when prompted.'], [{ s: [138, 93], h: [106, 107], a: [138, 119], a2: [140, 57], f: [62, 113] }], { side: 1 });
add('sideplank', 'Side plank', 'hold', 15, 45, ['Rest on one forearm with your legs straight.', 'Lift your hips and stack your shoulders.', 'Hold, then do the other side when prompted.'], [{ s: [140, 91], h: [103, 103], a: [140, 119], a2: [142, 55], f: [53, 118] }], { side: 1, weeks: 4 });
add('climbers', 'Mountain climber', 'reps', 10, 20, ['Start in a push-up position.', 'Bring one knee toward your chest, then switch.', 'Keep your hips low. Count both sides.'], [{ ...PU, f2: [110, 116] }, { ...PU, f: [110, 116], f2: [56, 118] }], { side: 1, flags: 'w', weeks: 4 });

// ---- Handstand line ----
add('pikehold', 'Pike hold', 'hold', 15, 40, ['From your hands and feet, push your hips high.', 'Push the floor away and look at your feet.', 'Bend your knees a little if your legs feel tight.'], [{ s: [130, 98], h: [104, 68], a: [153, 120], f: [80, 115] }], { flags: 'w', weeks: 2 });
add('pikepu', 'Pike push-up', 'reps', 4, 10, ['Hold your hips high in an upside-down V.', 'Lower your head to the floor in front of your hands.', 'Push back up and away.'], [{ s: [130, 98], h: [104, 68], a: [153, 120], f: [80, 115] }, { s: [141, 104], h: [112, 76], a: [153, 120], f: [80, 115] }], { flags: 'w', weeks: 4 });
add('walll', 'Wall L-handstand', 'hold', 10, 30, ['Hands on the floor about one leg’s length from the wall.', 'Walk your feet up until your legs are level.', 'Push tall. Walk your feet down to finish.'], [{ s: [95, 84], h: [95, 44], a: [95, 120], f: [147, 44] }], { prop: wall(150), flags: 'w', weeks: 4 });
add('wallwalk', 'Wall walk', 'reps', 2, 5, ['Start in a push-up position with your feet at the wall.', 'Walk your feet up and your hands closer.', 'Go only as high as you can control, then walk down.'], [{ s: [74, 86], h: [110, 100], a: [72, 120], f: [158, 116] }, { s: [95, 86], h: [118, 54], a: [92, 120], f: [159, 26] }, { s: [130, 84], h: [139, 45], a: [127, 120], f: [157, -4] }], { prop: wall(161), slow: 1, flags: 'w', weeks: 4 });
add('chesths', 'Wall handstand', 'hold', 10, 45, ['Walk up the wall until your chest faces it.', 'Push the floor away, squeeze your stomach and legs.', 'Walk back down before you get tired.'], [{ s: [132, 84], h: [140, 45], a: [129, 120], f: [157, -4] }], { prop: wall(161), flags: 'w', weeks: 8 });
add('freehs', 'Freestanding handstand', 'hold', 2, 20, ['Practise in a clear space, near a wall at first.', 'Kick up gently and balance with your fingers.', 'Turn and step down to the side if you tip over.'], [{ s: [100, 84], h: [100, 44], a: [100, 120], f: [97, -8] }, { s: [100, 84], h: [101, 44], a: [100, 120], f: [104, -8] }], { flags: 'w', weeks: 16 });
add('elevpike', 'Raised pike push-up', 'reps', 4, 10, ['Put your feet on a stable chair, hips over your shoulders.', 'Lower the top of your head toward the floor.', 'Push straight back up.'], [{ s: [120, 82], h: [104, 45], a: [128, 120], f: [62, 78] }, { s: [126, 101], h: [108, 65], a: [128, 120], f: [62, 78] }], { prop: box(34, 80, 34), flags: 'w', weeks: 7 });
const HU = { s: [100, 84], h: [103, 44], a: [98, 120], f: [109, -8] }, HD = { s: [100, 103], h: [103, 63], a: [98, 120], f: [109, 11] };
add('neghspu', 'Slow lowering handstand push-up', 'reps', 1, 5, ['Kick up with your heels on the wall. Use a cushion.', 'Lower your head slowly to the cushion.', 'Step down, reset and repeat.'], [HU, HD], { prop: wall(113), slow: 1, flags: 'w', weeks: 10 });
add('hspu', 'Wall handstand push-up', 'reps', 1, 8, ['Kick up with your heels on the wall. Use a cushion.', 'Lower until your head lightly touches it.', 'Push up until your arms are straight.'], [HU, HD], { prop: wall(113), flags: 'w', weeks: 16 });

// ---- L-sit and planche ----
add('seatlift', 'Seated leg lift', 'reps', 6, 15, ['Sit tall with your legs straight and hands beside them.', 'Lift both heels off the floor.', 'Pause for a second, then lower.'], [{ s: [86, 74], h: [92, 113], a: [112, 118], f: [144, 118] }, { s: [84, 74], h: [92, 113], a: [112, 118], f: [142, 100] }]);
add('footsupport', 'Foot-assisted L-sit', 'hold', 10, 30, ['Sit with your hands beside your hips.', 'Push down and lift your hips. Keep your heels on the floor.', 'Hold with straight arms and shoulders down.'], [{ s: [90, 74], h: [95, 109], a: [91, 119], f: [145, 118] }], { flags: 'w', weeks: 4 });
add('tuckl', 'Tuck L-sit', 'hold', 5, 20, ['Push down hard to lift your hips.', 'Bring both knees in and lift your feet.', 'Hold with straight arms.'], [{ s: [90, 72], h: [94, 107], a: [91, 119], f: [118, 108] }], { flags: 'w', weeks: 6 });
add('onelegl', 'One-leg L-sit', 'hold', 5, 15, ['Start in a tuck L-sit.', 'Straighten one leg and keep the other tucked.', 'Hold, then do the other side when prompted.'], [{ s: [90, 72], h: [94, 107], a: [91, 119], f: [146, 104], f2: [118, 109] }], { side: 1, flags: 'w', weeks: 8 });
add('lsit', 'L-sit', 'hold', 3, 20, ['Push down and lift your hips.', 'Keep both legs straight in front of you.', 'Hold with straight arms and your chest up.'], [{ s: [90, 72], h: [94, 107], a: [91, 119], f: [146, 104] }], { flags: 'w', weeks: 12 });
add('leanplanche', 'Planche lean', 'hold', 10, 30, ['Start in a push-up position with your fingers turned out.', 'Lean your shoulders past your hands.', 'Keep your arms straight and body tight.'], [{ s: [148, 86], h: [111, 100], a: [134, 120], f: [61, 117] }], { flags: 'w', weeks: 6 });
add('pseudopu', 'Leaning push-up', 'reps', 3, 10, ['Start in a planche lean.', 'Lower while your shoulders stay in front of your hands.', 'Push up without moving back.'], [{ s: [148, 86], h: [111, 100], a: [134, 120], f: [61, 117] }, { s: [153, 106], h: [113, 112], a: [134, 120], f: [61, 117] }], { flags: 'w', weeks: 10 });
add('frog', 'Frog stand', 'hold', 5, 30, ['Squat with your hands on the floor.', 'Rest your knees on your upper arms and lean forward.', 'Lift your feet. Put a cushion in front of you.'], [{ s: [118, 88], h: [84, 70], a: [112, 120], f: [80, 104] }], { flags: 'w', weeks: 8 });
add('tuckplanche', 'Tuck planche', 'hold', 2, 15, ['Lean forward with straight arms.', 'Tuck your knees to your chest and lift both feet.', 'Push the floor away and keep your back level.'], [{ s: [120, 84], h: [81, 84], a: [108, 119], f: [82, 106] }], { flags: 'w', weeks: 24 });

// ---- Warm-up, mobility and cool-down (timed) ----
const M = (id, name, cues, p, o) => add(id, name, 'hold', 30, 60, cues, p, { mob: 1, ...o });
M('march', 'March on the spot', ['Stand tall and lift one knee at a time.', 'Swing your arms and breathe easily.'], [{ s: [100, 28], h: [100, 68], a: [118, 56], a2: [84, 60], f: [100, 120], f2: [112, 94] }, { s: [100, 28], h: [100, 68], a: [84, 60], a2: [118, 56], f: [112, 94], f2: [100, 120] }]);
M('jacks', 'Jumping jacks', ['Jump or step your feet out as your arms go up.', 'Land softly and keep a steady pace.'], [{ s: [100, 36], h: [100, 74], a: [86, 70], a2: [114, 70], f: [95, 120], f2: [105, 120] }, { s: [100, 34], h: [100, 72], a: [78, 5], a2: [122, 5], f: [76, 119], f2: [124, 119] }], { front: 1, flags: 'k' });
M('armcircle', 'Arm circles', ['Make big, slow circles with straight arms.', 'Change direction halfway.'], [{ s: [100, 28], h: [100, 68], a: [100, 65], f: [100, 120], t: [109, 120] }, { s: [100, 28], h: [100, 68], a: [137, 28], f: [100, 120], t: [109, 120] }, { s: [100, 28], h: [100, 68], a: [106, -9], f: [100, 120], t: [109, 120] }, { s: [100, 28], h: [100, 68], a: [64, 24], f: [100, 120], t: [109, 120] }], { loop: 1 });
M('goodmorning', 'Standing hip hinge', ['Keep your knees soft and back flat.', 'Push your hips back, then stand tall.'], [{ s: [100, 28], h: [100, 68], a: [106, 60], f: [100, 120], t: [109, 120] }, { s: [122, 54], h: [88, 74], a: [116, 88], f: [100, 120], t: [109, 120] }]);
M('wristrock', 'Wrist rocks', ['On your hands and knees, spread your fingers.', 'Rock gently forward and back. Stop if it hurts.'], [{ s: [124, 85], h: [86, 90], a: [130, 120], f: [66, 118] }, { s: [139, 86], h: [100, 92], a: [130, 120], f: [71, 118] }], { flags: 'w' });
M('deepsquat', 'Deep squat hold', ['Sit low with your heels down. Hold a doorframe if needed.', 'Gently push your knees out with your elbows.'], [{ s: [100, 68], h: [80, 102], a: [122, 88], f: [100, 120], t: [109, 120] }], { flags: 'k' });
M('downdog', 'Downward dog', ['Push your hips up and back.', 'Bend one knee, then the other, to stretch your calves.'], [{ s: [128, 98], h: [102, 68], a: [152, 120], f: [76, 116] }, { s: [129, 97], h: [103, 70], a: [152, 120], f: [80, 118] }], { flags: 'w' });
M('hipflexor', 'Hip flexor stretch', ['Kneel on one knee and tuck your hips under.', 'Move forward gently. Switch sides halfway.'], [{ s: [98, 53], h: [98, 93], a: [118, 84], f: [122, 120], f2: [58, 118], t: [131, 120] }, { s: [104, 54], h: [104, 94], a: [122, 86], f: [122, 120], f2: [60, 118], t: [131, 120] }], { half: 1, flags: 'k' });
M('cobra', 'Cobra stretch', ['Lie face down and press your chest up a little.', 'Keep your hips down and shoulders away from your ears.'], [{ s: [126, 90], h: [94, 113], a: [134, 119], f: [43, 118] }], { flags: 'b' });
M('fold', 'Standing forward fold', ['Bend at your hips with soft knees.', 'Let your head and arms hang. Do not bounce.'], [{ s: [116, 99], h: [94, 67], a: [112, 118], f: [100, 118], t: [109, 120] }]);
M('child', 'Child’s pose', ['Sit your hips back toward your heels.', 'Reach forward and take slow breaths.'], [{ s: [122, 109], h: [84, 103], a: [158, 118], f: [80, 118] }]);
M('cheststretch', 'Doorframe chest stretch', ['Rest your forearm on a doorframe.', 'Turn away gently. Switch sides halfway.'], [{ s: [124, 30], h: [122, 70], a: [150, 8], f: [122, 120], t: [131, 120] }], { prop: wall(152), half: 1 });
M('backtwist', 'Lying twist', ['Lie down and drop both knees to one side.', 'Keep your shoulders on the floor. Switch sides halfway.'], [{ s: [60, 115], h: [100, 115], a: [42, 82], f: [122, 114], hd: [-14, 0] }], { half: 1 });

export const CHAINS = {
  push: ['wallpu', 'inclinepu', 'kneepu', 'negpu', 'pushup', 'diamond', 'decline', 'archer'],
  dip: ['dips'],
  legs: ['boxsq', 'squat', 'splitsq', 'revlunge', 'bulgarian', 'boxpistol', 'pistol'],
  hinge: ['bridge', 'marchbridge', 'slbridge', 'towelcurl'],
  back: ['superman', 'snowangel', 'doorrow', 'bandrow', 'tablerow'],
  bar: ['deadhang', 'scappull', 'negpull', 'bandpull', 'chinup', 'pullup', 'explosive', 'muscleup'],
  core: ['deadbug', 'kneeplank', 'plank', 'hollowtuck', 'legraise', 'hollow'],
  side: ['birddog', 'sideknee', 'sideplank', 'climbers'],
  handstand: ['pikehold', 'walll', 'wallwalk', 'chesths', 'freehs'],
  hspu: ['pikehold', 'pikepu', 'elevpike', 'chesths', 'neghspu', 'hspu'],
  lsit: ['seatlift', 'footsupport', 'tuckl', 'onelegl', 'lsit'],
  planche: ['leanplanche', 'pseudopu', 'frog', 'tuckplanche'],
  lever: ['deadhang', 'kneeraise', 'tucklever', 'advlever', 'frontlever'],
};
export const GROUPS = { push: 'Push', dip: 'Dips', legs: 'Legs', hinge: 'Glutes and hamstrings', back: 'Back', bar: 'Pull-up bar', core: 'Core', side: 'Side and stability', handstand: 'Handstand', hspu: 'Handstand push-up', lsit: 'L-sit', planche: 'Planche', lever: 'Front lever' };
export const GOALS = {
  strength: { name: 'Build muscle and strength', chain: 'push' },
  pushup: { name: 'Full push-up', chain: 'push', target: 'pushup' },
  pistol: { name: 'Pistol squat', chain: 'legs', target: 'pistol' },
  handstand: { name: 'Handstand', chain: 'handstand', target: 'freehs' },
  hspu: { name: 'Handstand push-up', chain: 'hspu', target: 'hspu' },
  lsit: { name: 'L-sit', chain: 'lsit', target: 'lsit' },
  planche: { name: 'Tuck planche', chain: 'planche', target: 'tuckplanche' },
  pullup: { name: 'Pull-up', chain: 'bar', target: 'pullup', equip: 'bar' },
  muscleup: { name: 'Muscle-up', chain: 'bar', target: 'muscleup', equip: 'bar' },
  lever: { name: 'Front lever', chain: 'lever', target: 'frontlever', equip: 'bar' },
};

// The name inside a sentence.
for (const x of Object.values(EX)) x.low = x.name.toLowerCase().replace(/\bl-/g, 'L-');

// Weeks at three good sessions a week before the next exercise makes sense.
const WEEKS = { wallpu: 1.5, inclinepu: 2, kneepu: 2.5, negpu: 2, pushup: 5, diamond: 5, decline: 6, archer: 8, dips: 5, boxsq: 1.5, squat: 2.5, splitsq: 3, revlunge: 3, bulgarian: 5, boxpistol: 6, pistol: 8, bridge: 1.5, marchbridge: 2.5, slbridge: 5, towelcurl: 6, superman: 1.5, snowangel: 2, doorrow: 3, bandrow: 3, tablerow: 6, deadhang: 1.5, scappull: 2, negpull: 4, bandpull: 3, chinup: 4, pullup: 10, explosive: 14, muscleup: 12, kneeraise: 3, tucklever: 12, advlever: 20, frontlever: 16, deadbug: 1.5, kneeplank: 2, plank: 3, hollowtuck: 3, legraise: 4, hollow: 6, birddog: 1.5, sideknee: 2, sideplank: 4, climbers: 4, pikehold: 2, walll: 4, wallwalk: 4, chesths: 10, freehs: 12, pikepu: 6, elevpike: 8, neghspu: 8, hspu: 12, seatlift: 2, footsupport: 4, tuckl: 5, onelegl: 6, lsit: 8, leanplanche: 6, pseudopu: 10, frog: 8, tuckplanche: 12 };
for (const k in WEEKS) EX[k].weeks = WEEKS[k];
EX.pushup.lo = 3;
// What reaching each goal means.
const WIN = { pushup: 'Your first clean rep', pistol: 'Your first clean rep on each leg', handstand: 'Your first seconds away from the wall', hspu: 'Your first full rep against the wall', lsit: 'Your first 3-second hold', planche: 'Your first 2-second hold', pullup: 'Your first clean rep', muscleup: 'Your first clean rep', lever: 'Your first 3-second hold' };
for (const k in WIN) GOALS[k].win = WIN[k];
