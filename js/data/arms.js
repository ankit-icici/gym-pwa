/*
 * data/arms.js — the Arms muscle group.
 *
 * Same curation rules as back.js (set by the user — do not quietly relax
 * them): primary muscle only, unique across the whole app, 10+ per region,
 * real-photo demonstrations from the public-domain free-exercise-db.
 * `regions` is PRIORITY ORDER and also the execution order of a built day.
 */

export const group = {
  id: "arms",
  name: "Arms",
  tagline: "Biceps, triceps and a grip that lasts",
  regions: ["biceps", "triceps", "forearms"],
  /*
   * Share of a day's slots. Biceps and triceps split the day evenly — the
   * triceps are the larger two-thirds of the arm, and the bodyweight finisher
   * an arms day ends on is a dip, which tips the real total their way.
   * Forearms are grip work: one slot closes the day.
   */
  volume: { biceps: 3, triceps: 3, forearms: 1 },
  /*
   * The owner's own plan, December 28, 2026: "4 biceps and 4 triceps. all
   * biceps exercises first followed by triceps". It replaces the shares above,
   * the session length and the finisher. Later that day: "foreams should be in
   * arms list only please. make it 9 for arms if required", so one closes the day.
   */
  day: { biceps: 4, triceps: 4, forearms: 1 },
  /*
   * What is recommended for each muscle, best first. Researched, not derived: see
   * "What gets recommended" in CLAUDE.md before changing an order.
   */
  best: {
    biceps: {
      first: [
        "preacher-curl", "incline-dumbbell-curl", "ez-bar-curl", "cable-curl", "machine-curl",
        "barbell-curl", "dumbbell-curl",
      ],
      next: [
        "incline-dumbbell-curl", "hammer-curl", "cable-curl", "machine-curl", "rope-hammer-curl",
        "preacher-curl", "one-arm-dumbbell-preacher-curl", "concentration-curl",
        "spider-curl", "overhead-cable-curl",
      ],
    },
    triceps: {
      first: [
        "close-grip-bench-press", "triceps-dips", "machine-dip", "smith-close-grip-press",
        "close-grip-push-up", "bench-dips",
      ],
      next: [
        "overhead-rope-extension", "skullcrusher", "cable-pushdown",
        "overhead-dumbbell-extension", "rope-pushdown", "lying-dumbbell-extension",
        "overhead-barbell-extension", "dumbbell-kickback",
      ],
    },
    forearms: {
      first: [
        "behind-back-wrist-curl", "reverse-curl", "dumbbell-wrist-curl", "cable-wrist-curl",
        "barbell-wrist-curl", "farmer-s-carry", "wrist-roller",
      ],
      next: [
        "reverse-curl", "reverse-wrist-curl", "dumbbell-reverse-wrist-curl", "farmer-s-carry",
        "wrist-roller", "finger-curls", "cable-wrist-curl",
      ],
    },
    finisher: [
      "triceps-dips", "close-grip-push-up", "bench-dips",
    ],
  },
};

export const exercises = [
  /* ─────  BICEPS  (14)  ───── */
  {
    id: "overhead-cable-curl", name: "Overhead Cable Curl",
    equipment: "Cable", target: "biceps", pattern: "isolation",
    secondary: ["forearms"],
    level: "Intermediate", setsReps: "3 × 12–15",
    cues: ["Stand between two high pulleys, arms out wide", "Curl both hands towards your ears", "Upper arms stay level with the shoulders"],
  },
  {
    id: "barbell-curl", name: "Barbell Curl",
    equipment: "Barbell", target: "biceps", pattern: "isolation",
    secondary: ["forearms"],
    level: "Beginner", setsReps: "3–4 × 8–12",
    cues: ["Elbows pinned to the ribs", "No leaning back to finish reps", "Full lockout at the bottom"],
  },
  {
    id: "ez-bar-curl", name: "EZ-Bar Curl",
    equipment: "Barbell", target: "biceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3–4 × 8–12",
    cues: ["The angled grip spares the wrists", "Same rules as a straight bar", "Squeeze hard at the top"],
  },
  {
    id: "preacher-curl", name: "Preacher Curl",
    equipment: "Barbell", target: "biceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Armpits snug on the pad", "Stop just short of straight at the bottom", "No bouncing out of the stretch"],
  },
  {
    id: "spider-curl", name: "Spider Curl",
    equipment: "Barbell", target: "biceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Lean the chest on the pad, arms over the far side", "Start from straight arms — pure curl", "Nowhere to cheat from here"],
  },
  {
    id: "dumbbell-curl", name: "Dumbbell Curl",
    equipment: "Dumbbell", target: "biceps", pattern: "isolation",
    secondary: ["forearms"],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Rotate palms up as you curl", "Both arms or alternating — stay strict", "Control the lowering"],
  },
  {
    id: "hammer-curl", name: "Hammer Curl",
    equipment: "Dumbbell", target: "biceps", pattern: "isolation",
    secondary: ["forearms"],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Palms face each other throughout", "Builds the arm’s thickness", "No swinging from the shoulders"],
  },
  {
    id: "incline-dumbbell-curl", name: "Incline Dumbbell Curl",
    equipment: "Dumbbell", target: "biceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Lie back, arms hang behind the body", "Longest biceps stretch there is", "Curl without drifting forward"],
  },
  {
    id: "concentration-curl", name: "Concentration Curl",
    equipment: "Dumbbell", target: "biceps", pattern: "isolation",
    secondary: ["forearms"],
    level: "Beginner", setsReps: "3 × 10–12 each side",
    cues: ["Elbow braced against the inner thigh", "Curl to the shoulder, squeeze", "The strictest curl in the gym"],
  },
  {
    id: "cable-curl", name: "Cable Curl",
    equipment: "Cable", target: "biceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Tension from bottom to top", "Elbows glued in place", "Great as a finisher"],
  },
  {
    id: "rope-hammer-curl", name: "Rope Hammer Curl",
    equipment: "Cable", target: "biceps", pattern: "isolation",
    secondary: ["forearms"],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Neutral grip on the rope", "Drive the thumbs to the shoulders", "Slow negative"],
  },
  {
    id: "machine-curl", name: "Machine Curl",
    equipment: "Machine", target: "biceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Elbows lined up with the pivot", "Full stretch, full squeeze", "No half reps as you tire"],
  },
  {
    id: "one-arm-dumbbell-preacher-curl", name: "One-Arm Dumbbell Preacher Curl",
    equipment: "Dumbbell", target: "biceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 10–12 each side",
    cues: ["Back of the arm flat on the pad", "Lower slowly, almost to straight", "No shoulder lift to finish the rep"],
  },
  {
    id: "cross-body-hammer-curl", name: "Cross-Body Hammer Curl",
    equipment: "Dumbbell", target: "biceps", pattern: "isolation",
    secondary: ["forearms"],
    level: "Beginner", setsReps: "3 × 10–12 each side",
    cues: ["Thumb up, curl towards the other shoulder", "Elbow stays by the ribs", "Lower under control"],
  },

  /* ─────  TRICEPS  (15)  ───── */
  {
    id: "close-grip-bench-press", name: "Close-Grip Bench Press",
    equipment: "Barbell", target: "triceps", pattern: "compound",
    secondary: ["chest", "shoulders"],
    level: "Beginner", setsReps: "4 × 6–10",
    cues: ["Hands just inside shoulder width", "Elbows tucked to the ribs", "The mass-builder for triceps"],
  },
  {
    id: "skullcrusher", name: "Skullcrusher",
    equipment: "Barbell", target: "triceps", pattern: "isolation",
    secondary: ["forearms"],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Lower to the forehead or just behind", "Elbows stay pointed at the ceiling", "Go light before you go heavy"],
  },
  {
    id: "overhead-barbell-extension", name: "Overhead Barbell Extension",
    equipment: "Barbell", target: "triceps", pattern: "isolation",
    secondary: ["shoulders"],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Elbows close to the head", "Lower behind the neck, press tall", "Long-head stretch is the point"],
  },
  {
    id: "cable-pushdown", name: "Cable Pushdown",
    equipment: "Cable", target: "triceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Elbows pinned to the sides", "Push to full lockout", "Only the forearms move"],
  },
  {
    id: "rope-pushdown", name: "Rope Pushdown",
    equipment: "Cable", target: "triceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Split the rope at the bottom", "Elbows never drift forward", "Squeeze for a second locked out"],
  },
  {
    id: "overhead-rope-extension", name: "Overhead Rope Extension",
    equipment: "Cable", target: "triceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Face away, rope behind the head", "Extend up and slightly forward", "Deep stretch at the bottom"],
  },
  {
    id: "lying-dumbbell-extension", name: "Lying Dumbbell Extension",
    equipment: "Dumbbell", target: "triceps", pattern: "isolation",
    secondary: ["chest", "shoulders"],
    level: "Intermediate", setsReps: "3 × 10–12",
    cues: ["Bells lower past the ears", "Elbows point at the ceiling", "Press back to full lockout"],
  },
  {
    id: "overhead-dumbbell-extension", name: "Overhead Dumbbell Extension",
    equipment: "Dumbbell", target: "triceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Both hands cup one bell overhead", "Lower behind the head", "Elbows in — do not let them flare"],
  },
  {
    id: "dumbbell-kickback", name: "Dumbbell Kickback",
    equipment: "Dumbbell", target: "triceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Upper arm parallel to the floor and frozen", "Extend to a straight arm, pause", "Light weight — momentum ruins it"],
  },
  {
    id: "triceps-dips", name: "Triceps Dips",
    equipment: "Bodyweight", target: "triceps", pattern: "compound",
    secondary: ["chest", "shoulders"],
    level: "Beginner", setsReps: "3 × as many as you can",
    cues: ["Body upright, elbows tucked", "Down to 90°, press to lockout", "Lean forward and it becomes chest"],
  },
  {
    id: "bench-dips", name: "Bench Dips",
    equipment: "Bodyweight", target: "triceps", pattern: "compound",
    secondary: ["chest", "shoulders"],
    level: "Beginner", setsReps: "3 × 10–15",
    cues: ["Hands on a bench behind you", "Hips close to the bench", "Add plates on the lap to progress"],
  },
  {
    id: "machine-dip", name: "Machine Dip",
    equipment: "Machine", target: "triceps", pattern: "compound",
    secondary: ["chest", "shoulders"],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Elbows track straight back", "Full lockout, controlled return", "Heavier than bodyweight dips allow"],
  },
  {
    id: "smith-close-grip-press", name: "Smith Close-Grip Press",
    equipment: "Machine", target: "triceps", pattern: "compound",
    secondary: ["chest", "shoulders"],
    level: "Beginner", setsReps: "3–4 × 8–12",
    cues: ["Hands just inside shoulder width", "Elbows close to the body", "Lower to the bottom of the chest"],
  },
  {
    id: "close-grip-push-up", name: "Close-Grip Push-Up",
    equipment: "Bodyweight", target: "triceps", pattern: "compound",
    secondary: ["chest", "shoulders"],
    level: "Intermediate", setsReps: "3 × as many as you can",
    cues: ["Hands under the chest, close together", "Elbows brush the ribs", "Body in one straight line"],
  },
  {
    id: "machine-triceps-extension", name: "Machine Triceps Extension",
    equipment: "Machine", target: "triceps", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 10–15",
    cues: ["Upper arms stay flat on the pad", "Straighten fully and squeeze", "Slow return into the stretch"],
  },

  /* ─────  FOREARMS  (11)  ───── */
  {
    id: "barbell-wrist-curl", name: "Barbell Wrist Curl",
    equipment: "Barbell", target: "forearms", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Forearms on the thighs, palms up", "Curl with the wrists only", "Let the bar roll to the fingers, then curl"],
  },
  {
    id: "reverse-wrist-curl", name: "Reverse Wrist Curl",
    equipment: "Barbell", target: "forearms", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Palms down, small range", "Balances all the gripping work", "Light bar, high reps"],
  },
  {
    id: "behind-back-wrist-curl", name: "Behind-Back Wrist Curl",
    equipment: "Barbell", target: "forearms", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Bar held behind the thighs", "Curl the wrists, nothing else moves", "Grip width at the hips"],
  },
  {
    id: "dumbbell-wrist-curl", name: "Dumbbell Wrist Curl",
    equipment: "Dumbbell", target: "forearms", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Forearms on the thighs, palms up", "Full roll to the fingertips", "Slow both directions"],
  },
  {
    id: "dumbbell-reverse-wrist-curl", name: "Dumbbell Reverse Wrist Curl",
    equipment: "Dumbbell", target: "forearms", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Forearms on the thighs, palms down", "Small strict range", "The forgotten half of forearm work"],
  },
  {
    id: "cable-wrist-curl", name: "Cable Wrist Curl",
    equipment: "Cable", target: "forearms", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Constant tension through the range", "Wrists only, forearms braced", "Burnout-friendly"],
  },
  {
    id: "finger-curls", name: "Finger Curls",
    equipment: "Barbell", target: "forearms", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Bar rolls to the fingertips", "Close the fist to curl it back", "Pure grip strength"],
  },
  {
    id: "farmer-s-carry", name: "Farmer's Carry",
    equipment: "Dumbbell", target: "forearms", pattern: "compound",
    secondary: ["abs", "glutes", "hamstrings"],
    level: "Intermediate", setsReps: "3 × 30–40 m",
    cues: ["Heaviest bells you can hold flat-backed", "Tall posture, short quick steps", "The grip gives out last — make it fight"],
  },
  {
    id: "plate-pinch", name: "Plate Pinch",
    equipment: "Barbell", kit: "Weight plates", target: "forearms", pattern: "isolation",
    secondary: [],
    level: "Intermediate", setsReps: "3 × 30 s holds",
    cues: ["Pinch two plates smooth-side out", "Thumb strength you cannot fake", "Time the holds, beat them next week"],
  },
  {
    id: "wrist-roller", name: "Wrist Roller",
    equipment: "Barbell", kit: "Wrist roller", target: "forearms", pattern: "isolation",
    secondary: ["shoulders"],
    level: "Beginner", setsReps: "3 rolls up + down",
    cues: ["Arms out, roll the weight up", "Both directions, no resting", "Cruel and effective"],
  },
  {
    id: "reverse-curl", name: "Reverse Curl",
    equipment: "Barbell", target: "forearms", pattern: "isolation",
    secondary: ["biceps"],
    level: "Beginner", setsReps: "3 × 10–15",
    cues: ["Palms down, wrists straight", "Elbows pinned to the sides", "Go lighter than a normal curl"],
  },
];

/** Demonstration frames follow a naming convention, so no per-exercise wiring. */
export const demo = (id, frame) => `./img/lift/${id}-${frame}.jpg`;

/** Every exercise, keyed by id. */
export const byId = Object.fromEntries(exercises.map((e) => [e.id, e]));
