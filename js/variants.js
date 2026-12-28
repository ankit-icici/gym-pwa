/*
 * js/variants.js: which exercises are the same exercise.
 *
 * The owner, December 28, 2026: close-grip bench press and close-grip Smith
 * press "are basically variant of same exercise", so they must never be offered
 * together, and once one is picked no variant of it is offered again that day.
 *
 * The rule used here: the same movement, where only the equipment, the grip, the
 * stance or one arm against two changes. A bench angle that moves the work to
 * another part of the muscle (flat, incline, decline) makes a different one.
 * Every exercise is in exactly one line; tools/validate.mjs checks.
 */
const SAME = [
  // back
  'wide-grip-lat-pulldown close-grip-pulldown v-bar-pulldown underhand-pulldown one-arm-pulldown',
  'pull-up chin-up v-bar-pull-up weighted-pull-up',
  'straight-arm-pulldown',
  'barbell-pullover dumbbell-pullover',
  'iso-lateral-machine-row machine-high-row',
  'bent-over-barbell-row reverse-grip-barbell-row bent-over-dumbbell-row smith-machine-row',
  't-bar-row one-arm-landmine-row',
  'chest-supported-t-bar-row chest-supported-barbell-row chest-supported-dumbbell-row',
  'seated-cable-row one-arm-cable-row',
  'one-arm-dumbbell-row',
  'inverted-row',
  'deadlift deficit-deadlift rack-pull sumo-deadlift trap-bar-deadlift',
  'good-morning seated-good-morning stiff-leg-good-morning',
  'back-extension ball-back-extension floor-back-extension',
  'superman',
  'reverse-machine-fly cable-rear-delt-fly',
  'bent-over-reverse-fly seated-rear-delt-raise head-supported-rear-delt-raise lying-rear-delt-raise reverse-fly-with-rotation cable-rear-lateral',
  'cable-face-pull',
  'barbell-rear-delt-row',
  // chest
  'barbell-bench-press dumbbell-bench-press smith-machine-bench-press machine-chest-press',
  'push-up wide-push-up feet-elevated-push-up incline-push-up close-grip-push-up',
  'pec-deck-fly flat-cable-fly dumbbell-fly',
  'cable-crossover one-arm-cable-crossover',
  'incline-barbell-press incline-dumbbell-press neutral-grip-incline-press incline-cable-press incline-machine-press smith-incline-press',
  'incline-dumbbell-fly incline-cable-fly',
  'low-to-high-cable-fly',
  'decline-barbell-press wide-grip-decline-press decline-dumbbell-press decline-machine-press smith-decline-press',
  'decline-dumbbell-fly',
  'high-to-low-cable-fly',
  'chest-dips triceps-dips machine-dip bench-dips',
  // shoulders
  'seated-dumbbell-press standing-dumbbell-press seated-barbell-press overhead-barbell-press machine-shoulder-press smith-shoulder-press cable-shoulder-press arnold-press push-press',
  'one-arm-landmine-press',
  'handstand-push-up',
  'front-raise cable-front-raise',
  'dumbbell-lateral-raise seated-lateral-raise partial-lateral-raise cable-lateral-raise seated-cable-lateral-raise one-arm-lateral-raise',
  'incline-lateral-raise lying-lateral-raise',
  'lateral-to-front-raise',
  'dumbbell-scaption',
  'upright-barbell-row upright-cable-row dumbbell-upright-row smith-one-arm-upright-row',
  'dumbbell-shrug barbell-shrug behind-the-back-shrug cable-shrug machine-shrug smith-behind-back-shrug calf-machine-shrug clean-shrug',
  'sumo-high-pull',
  'scapular-pull-up',
  // arms
  'barbell-curl ez-bar-curl dumbbell-curl cable-curl',
  'preacher-curl one-arm-dumbbell-preacher-curl machine-curl',
  'incline-dumbbell-curl',
  'spider-curl',
  'concentration-curl',
  'hammer-curl rope-hammer-curl cross-body-hammer-curl',
  'close-grip-bench-press smith-close-grip-press',
  'cable-pushdown rope-pushdown',
  'overhead-rope-extension overhead-barbell-extension overhead-dumbbell-extension',
  'skullcrusher lying-dumbbell-extension',
  'machine-triceps-extension',
  'dumbbell-kickback',
  'barbell-wrist-curl behind-back-wrist-curl dumbbell-wrist-curl cable-wrist-curl',
  'reverse-wrist-curl dumbbell-reverse-wrist-curl',
  'reverse-curl',
  'finger-curls',
  'farmer-s-carry',
  'wrist-roller',
  'plate-pinch',
  // legs
  'barbell-squat front-squat smith-machine-squat goblet-squat bodyweight-squat kneeling-squat',
  'hack-squat-machine',
  'leg-press',
  'leg-extension',
  'bulgarian-split-squat dumbbell-split-squat',
  'barbell-lunge dumbbell-lunge barbell-walking-lunge bodyweight-walking-lunge dumbbell-reverse-lunge',
  'barbell-step-up step-up-with-knee-raise',
  'romanian-deadlift stiff-leg-deadlift dumbbell-stiff-leg-deadlift smith-stiff-leg-deadlift',
  'seated-leg-curl lying-leg-curl standing-leg-curl ball-leg-curl',
  'glute-ham-raise',
  'nordic-curl',
  'hip-thrust barbell-glute-bridge glute-bridge single-leg-glute-bridge',
  'cable-pull-through',
  'hip-abduction-machine',
  'cable-kickback glute-kickback',
  'flutter-kicks',
  'standing-calf-raise smith-calf-raise barbell-calf-raise dumbbell-calf-raise single-leg-calf-raise',
  'seated-calf-raise barbell-seated-calf-raise seated-one-leg-calf-raise',
  'leg-press-calf-raise',
  'donkey-calf-raise',
  // core
  'hanging-leg-raise hanging-pike captains-chair-knee-raise',
  'reverse-crunch decline-reverse-crunch cable-reverse-crunch hip-raise smith-machine-hip-raise',
  'lying-leg-raise',
  'leg-pull-in',
  'ball-pull-in',
  'jackknife-sit-up',
  'crunch ball-crunch decline-crunch legs-up-crunch tuck-crunch machine-crunch cable-crunch',
  'sit-up 3-4-sit-up',
  'ab-rollout',
  'plank',
  'dead-bug',
  'cable-woodchop',
  'russian-twist cable-russian-twist',
  'oblique-crunch cross-body-crunch bicycle-crunch twisting-cable-crunch',
  'side-plank',
  'side-jackknife',
  'dumbbell-side-bend barbell-side-bend',
  'pallof-press',
].map((line) => line.split(' '));

const LINE = new Map(SAME.flatMap((ids, n) => ids.map((id) => [id, n])));

/** The same value for every variant of one exercise. */
export const variantOf = (id) => LINE.get(id) ?? id;
export const variantLines = SAME;
