/*
 * js/swaps.js: what can stand in for an exercise when its equipment is taken.
 *
 * The owner, December 30, 2026: the exercise page should show "other variants
 * of the same exercise but maybe different grip or equipment ... same in terms
 * of movement and muscle targeting. they should be perfect replacements."
 *
 * So this is stricter than js/variants.js, which only keeps look-alikes from
 * being offered together: a line here holds one movement with one main muscle
 * (tools/validate.mjs checks the muscle). It can also be wider: a pull-up is
 * the bodyweight way to do a pulldown. " / " parts a line into the closest
 * matches: the same grip or body position, with only the equipment changed.
 * An exercise in no line has no true replacement in the app.
 */
const SWAPS = [
  // back
  'wide-grip-lat-pulldown pull-up weighted-pull-up / underhand-pulldown chin-up / close-grip-pulldown v-bar-pulldown v-bar-pull-up / one-arm-pulldown',
  'bent-over-barbell-row bent-over-dumbbell-row smith-machine-row t-bar-row reverse-grip-barbell-row / seated-cable-row iso-lateral-machine-row one-arm-cable-row / chest-supported-t-bar-row chest-supported-dumbbell-row chest-supported-barbell-row / one-arm-dumbbell-row one-arm-landmine-row / inverted-row',
  'deadlift deficit-deadlift',
  'good-morning stiff-leg-good-morning seated-good-morning',
  'back-extension ball-back-extension floor-back-extension superman',
  'reverse-machine-fly cable-rear-delt-fly seated-cable-lateral-raise bent-over-reverse-fly seated-rear-delt-raise head-supported-rear-delt-raise lying-rear-delt-raise reverse-fly-with-rotation cable-rear-lateral',
  // chest
  'barbell-bench-press dumbbell-bench-press smith-machine-bench-press machine-chest-press / push-up wide-push-up',
  'pec-deck-fly flat-cable-fly dumbbell-fly cable-crossover',
  'dumbbell-pullover barbell-pullover',
  'incline-barbell-press incline-dumbbell-press smith-incline-press incline-machine-press incline-cable-press neutral-grip-incline-press / feet-elevated-push-up',
  'incline-dumbbell-fly incline-cable-fly low-to-high-cable-fly',
  'decline-barbell-press decline-dumbbell-press smith-decline-press decline-machine-press wide-grip-decline-press / incline-push-up',
  'high-to-low-cable-fly decline-dumbbell-fly one-arm-cable-crossover',
  // shoulders
  'seated-dumbbell-press seated-barbell-press machine-shoulder-press smith-shoulder-press cable-shoulder-press arnold-press / overhead-barbell-press standing-dumbbell-press / handstand-push-up',
  'front-raise cable-front-raise',
  'dumbbell-lateral-raise cable-lateral-raise seated-lateral-raise one-arm-lateral-raise incline-lateral-raise lying-lateral-raise partial-lateral-raise',
  'upright-barbell-row upright-cable-row dumbbell-upright-row smith-one-arm-upright-row',
  'barbell-shrug dumbbell-shrug machine-shrug cable-shrug calf-machine-shrug / behind-the-back-shrug smith-behind-back-shrug',
  // arms
  'barbell-curl ez-bar-curl dumbbell-curl cable-curl',
  'preacher-curl one-arm-dumbbell-preacher-curl machine-curl',
  'spider-curl concentration-curl',
  'hammer-curl rope-hammer-curl cross-body-hammer-curl',
  'close-grip-bench-press smith-close-grip-press / close-grip-push-up',
  'triceps-dips machine-dip bench-dips',
  'cable-pushdown rope-pushdown',
  'overhead-rope-extension overhead-dumbbell-extension overhead-barbell-extension',
  'skullcrusher lying-dumbbell-extension machine-triceps-extension',
  'barbell-wrist-curl dumbbell-wrist-curl cable-wrist-curl behind-back-wrist-curl',
  'reverse-wrist-curl dumbbell-reverse-wrist-curl',
  // legs
  'barbell-squat smith-machine-squat front-squat goblet-squat bodyweight-squat / hack-squat-machine',
  'barbell-lunge dumbbell-lunge / bulgarian-split-squat dumbbell-split-squat',
  'barbell-walking-lunge bodyweight-walking-lunge / dumbbell-reverse-lunge',
  'barbell-step-up step-up-with-knee-raise',
  'romanian-deadlift dumbbell-stiff-leg-deadlift smith-stiff-leg-deadlift stiff-leg-deadlift',
  'lying-leg-curl seated-leg-curl standing-leg-curl ball-leg-curl',
  'glute-ham-raise nordic-curl',
  'hip-thrust barbell-glute-bridge glute-bridge single-leg-glute-bridge',
  'cable-kickback glute-kickback',
  'standing-calf-raise smith-calf-raise barbell-calf-raise dumbbell-calf-raise single-leg-calf-raise / leg-press-calf-raise donkey-calf-raise',
  'seated-calf-raise barbell-seated-calf-raise seated-one-leg-calf-raise',
  // core
  'hanging-leg-raise captains-chair-knee-raise hanging-pike / lying-leg-raise',
  'reverse-crunch decline-reverse-crunch cable-reverse-crunch / hip-raise smith-machine-hip-raise',
  'crunch cable-crunch machine-crunch decline-crunch ball-crunch legs-up-crunch tuck-crunch',
  'sit-up 3-4-sit-up',
  'russian-twist cable-russian-twist',
  'oblique-crunch twisting-cable-crunch cross-body-crunch bicycle-crunch',
  'dumbbell-side-bend barbell-side-bend',
].map((line) => line.split(' / ').map((part) => part.split(' ')));

export const swapLines = SWAPS.map((parts) => parts.flat());

/* A Smith machine is filed under Machine, but at the gym it is another thing. */
const kindOf = (e) => (e.id.startsWith('smith-') ? 'Smith' : e.kit ?? e.equipment);

/** The true replacements for one exercise. First the closest one for every
    other kind of equipment, then the rest, closest first. */
export function swapsFor(id, byId) {
  const parts = SWAPS.find((line) => line.some((part) => part.includes(id)));
  if (!parts || !byId[id]) return [];
  const near = parts.find((part) => part.includes(id));
  const all = [...near, ...parts.filter((part) => part !== near).flat()].filter((x) => x !== id && byId[x]).map((x) => byId[x]);
  const seen = new Set([kindOf(byId[id])]);
  const first = all.filter((e) => !seen.has(kindOf(e)) && seen.add(kindOf(e)));
  return [...first, ...all.filter((e) => !first.includes(e))];
}
