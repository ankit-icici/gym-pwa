/*
 * data/legs.js — the Legs muscle group.
 *
 * Same curation rules as back.js (set by the user — do not quietly relax
 * them): primary muscle only, unique across the whole app, 10+ per region,
 * real-photo demonstrations from the public-domain free-exercise-db.
 * `regions` is PRIORITY ORDER and also the execution order of a built day.
 */

export const group = {
  id: "legs",
  name: "Legs",
  tagline: "Squat strength from hips to heels",
  regions: ["quads", "hamstrings", "glutes", "calves"],
  /*
   * Share of a day's slots. Quads and hamstrings carry a leg day in equal
   * measure — the hamstrings are the half most people skip. Glutes get heavy
   * indirect work from every squat and hinge above them, and calves are one
   * small movement.
   */
  volume: { quads: 3, hamstrings: 3, glutes: 2, calves: 1 },
  /*
   * What is recommended for each muscle, best first. Researched, not derived: see
   * "What gets recommended" in CLAUDE.md before changing an order.
   */
  best: {
    quads: {
      first: [
        "barbell-squat", "leg-press", "hack-squat-machine", "smith-machine-squat", "front-squat",
        "bulgarian-split-squat", "dumbbell-lunge",
      ],
      next: [
        "leg-extension", "bulgarian-split-squat", "dumbbell-lunge", "leg-press",
        "hack-squat-machine", "goblet-squat",
      ],
    },
    hamstrings: {
      first: [
        "romanian-deadlift", "smith-stiff-leg-deadlift", "dumbbell-stiff-leg-deadlift",
        "stiff-leg-deadlift", "glute-ham-raise",
      ],
      next: [
        "seated-leg-curl", "lying-leg-curl", "standing-leg-curl", "nordic-curl",
        "glute-ham-raise", "ball-leg-curl",
      ],
    },
    glutes: {
      first: [
        "hip-thrust", "barbell-walking-lunge", "dumbbell-reverse-lunge", "cable-pull-through",
        "barbell-glute-bridge", "step-up-with-knee-raise", "single-leg-glute-bridge",
      ],
      next: [
        "hip-abduction-machine", "cable-kickback", "hip-thrust", "cable-pull-through",
        "single-leg-glute-bridge", "glute-kickback", "glute-bridge",
      ],
    },
    calves: {
      first: [
        "standing-calf-raise", "leg-press-calf-raise", "smith-calf-raise",
        "single-leg-calf-raise", "donkey-calf-raise", "barbell-calf-raise",
        "dumbbell-calf-raise",
      ],
      next: [
        "seated-calf-raise", "single-leg-calf-raise", "leg-press-calf-raise",
        "barbell-seated-calf-raise", "donkey-calf-raise", "seated-one-leg-calf-raise",
      ],
    },
    finisher: [
      "bodyweight-walking-lunge", "bodyweight-squat", "step-up-with-knee-raise",
      "single-leg-glute-bridge", "glute-bridge", "ball-leg-curl",
    ],
    why: {
      "barbell-squat": "Heavy, trains quads and glutes",
      "leg-press": "Heavy quads with your back propped",
      "hack-squat-machine": "Deep knee bend, back supported",
      "smith-machine-squat": "Squat with less balancing to do",
      "front-squat": "Upright squat, more knee bend",
      "bulgarian-split-squat": "One leg at a time, deep stretch",
      "dumbbell-lunge": "Quads and glutes, no rack needed",
      "leg-extension": "Grows the front thigh squats miss",
      "goblet-squat": "Light, easy to do when tired",
      "romanian-deadlift": "Heavy stretch, easy to progress",
      "smith-stiff-leg-deadlift": "Heavy stretch on a fixed bar path",
      "dumbbell-stiff-leg-deadlift": "Same stretch, no barbell needed",
      "stiff-leg-deadlift": "Loads the hamstrings in a stretch",
      "glute-ham-raise": "Hard knee bend with bodyweight",
      "seated-leg-curl": "Grew more muscle than lying curls",
      "lying-leg-curl": "Bends the knee, common machine",
      "standing-leg-curl": "One leg at a time, evens sides",
      "nordic-curl": "Very hard, no weights needed",
      "ball-leg-curl": "Hamstrings, needs a gym ball",
      "hip-thrust": "Heavy on glutes, spares the legs",
      "barbell-walking-lunge": "Loads the glutes in a deep stretch",
      "dumbbell-reverse-lunge": "Glute stretch, easy on balance",
      "cable-pull-through": "Hip hinge, light on the back",
      "barbell-glute-bridge": "Hip thrust from the floor",
      "step-up-with-knee-raise": "One leg at a time, only a box",
      "single-leg-glute-bridge": "Harder bridge with no weights",
      "hip-abduction-machine": "Works the upper and side glutes",
      "cable-kickback": "Glutes alone, one side at a time",
      "glute-kickback": "Light floor move for extra reps",
      "glute-bridge": "Simple, good for high reps",
      "standing-calf-raise": "Grew calves more than seated",
      "leg-press-calf-raise": "Straight legs, easy deep stretch",
      "smith-calf-raise": "Heavy and steady, use a step",
      "single-leg-calf-raise": "Full stretch with one dumbbell",
      "donkey-calf-raise": "Straight legs, deep stretch",
      "barbell-calf-raise": "Straight legs, just a barbell",
      "dumbbell-calf-raise": "Straight legs, very simple setup",
      "seated-calf-raise": "Bent knee, works the deeper calf",
      "barbell-seated-calf-raise": "Seated raise without the machine",
      "seated-one-leg-calf-raise": "Deeper calf, one side at a time",
      "bodyweight-walking-lunge": "Whole leg, only needs floor space",
      "bodyweight-squat": "Simple, good for high reps",
    },
  },
};

export const exercises = [
  /* ─────  QUADS  (15)  ───── */
  {
    id: "barbell-squat", name: "Barbell Squat",
    equipment: "Barbell", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Beginner", setsReps: "4 × 5–8",
    cues: ["Brace before every rep", "Hips below parallel if mobility allows", "Knees track over the toes"],
  },
  {
    id: "front-squat", name: "Front Squat",
    equipment: "Barbell", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Advanced", setsReps: "3–4 × 5–8",
    cues: ["Elbows high, bar on the shoulders", "Torso stays tall — that is the point", "Harder on quads, easier on the back"],
  },
  {
    id: "leg-press", name: "Leg Press",
    equipment: "Machine", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Beginner", setsReps: "3–4 × 10–12",
    cues: ["Feet mid-platform, hip width", "Lower until the hips want to curl — stop there", "Never lock the knees hard"],
  },
  {
    id: "hack-squat-machine", name: "Hack Squat Machine",
    equipment: "Machine", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Back flat on the pad", "Deep as your hips allow", "Drive through the whole foot"],
  },
  {
    id: "smith-machine-squat", name: "Smith Machine Squat",
    equipment: "Machine", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Beginner", setsReps: "3 × 8–12",
    cues: ["Feet slightly forward of the bar", "Fixed path — sit straight down", "Safeties set to depth"],
  },
  {
    id: "leg-extension", name: "Leg Extension",
    equipment: "Machine", target: "quads", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Pad on the shins, knees at the pivot", "Pause a second at the top", "Lower slow — no slamming"],
  },
  {
    id: "barbell-lunge", name: "Barbell Lunge",
    equipment: "Barbell", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Intermediate", setsReps: "3 × 8–10 each leg",
    cues: ["Long step, torso tall", "Back knee kisses the floor", "Push through the front heel"],
  },
  {
    id: "dumbbell-lunge", name: "Dumbbell Lunge",
    equipment: "Dumbbell", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Beginner", setsReps: "3 × 10–12 each leg",
    cues: ["Bells at the sides, chest up", "Step, sink, drive back", "Alternate or walk them"],
  },
  {
    id: "dumbbell-split-squat", name: "Dumbbell Split Squat",
    equipment: "Dumbbell", target: "quads", pattern: "compound",
    secondary: ["glutes", "hamstrings"],
    level: "Beginner", setsReps: "3 × 8–10 each leg",
    cues: ["Feet stay planted — no stepping", "Straight down, straight up", "Front leg does the work"],
  },
  {
    id: "bulgarian-split-squat", name: "Bulgarian Split Squat",
    equipment: "Barbell", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Advanced", setsReps: "3 × 8–10 each leg",
    cues: ["Rear foot on the bench behind you", "Torso slightly forward, sink deep", "Brutal and worth it"],
  },
  {
    id: "barbell-step-up", name: "Barbell Step-Up",
    equipment: "Barbell", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Intermediate", setsReps: "3 × 8–10 each leg",
    cues: ["Whole foot on the box", "Drive up without pushing off the floor leg", "Control the step down"],
  },
  {
    id: "goblet-squat", name: "Goblet Squat",
    equipment: "Dumbbell", target: "quads", pattern: "compound",
    secondary: ["calves", "glutes", "hamstrings"],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Weight hugged at the chest", "Elbows slide inside the knees", "The best squat teacher there is"],
  },
  {
    id: "bodyweight-squat", name: "Bodyweight Squat",
    equipment: "Bodyweight", target: "quads", pattern: "compound",
    secondary: ["glutes", "hamstrings"],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Arms forward for balance", "Full depth, heels down", "Warm-up staple or high-rep burner"],
  },
  {
    id: "trap-bar-deadlift", name: "Trap-Bar Deadlift",
    equipment: "Barbell", target: "quads", pattern: "compound",
    secondary: ["glutes", "hamstrings", "erectors"],
    level: "Intermediate", setsReps: "3–4 × 5–8",
    cues: ["Stand in the middle, handles at your sides", "Hips down, chest up, push the floor away", "Stand tall, no leaning back"],
  },
  {
    id: "bodyweight-walking-lunge", name: "Walking Lunge",
    equipment: "Bodyweight", target: "quads", pattern: "compound",
    secondary: ["glutes", "hamstrings"],
    level: "Beginner", setsReps: "3 × as many as you can",
    cues: ["Long step, back knee almost to the floor", "Push through the front heel", "Chest up all the way across"],
  },

  /* ─────  HAMSTRINGS  (11)  ───── */
  {
    id: "romanian-deadlift", name: "Romanian Deadlift",
    equipment: "Barbell", target: "hamstrings", pattern: "compound",
    secondary: ["calves", "glutes", "erectors"],
    level: "Intermediate", setsReps: "3–4 × 8–10",
    cues: ["Soft knees, hips push back", "Bar slides down the thighs", "Stop where the hamstrings scream — stand tall"],
  },
  {
    id: "stiff-leg-deadlift", name: "Stiff-Leg Deadlift",
    equipment: "Barbell", target: "hamstrings", pattern: "compound",
    secondary: ["glutes", "erectors"],
    level: "Intermediate", setsReps: "3 × 8–10",
    cues: ["Straighter knees than an RDL", "Flat back the whole way", "Deeper stretch — lighter bar"],
  },
  {
    id: "sumo-deadlift", name: "Sumo Deadlift",
    equipment: "Barbell", target: "hamstrings", pattern: "compound",
    secondary: ["forearms", "glutes", "erectors"],
    level: "Intermediate", setsReps: "3–4 × 3–6",
    cues: ["Wide stance, toes out", "Knees track over the toes", "Chest up, push the floor apart"],
  },
  {
    id: "dumbbell-stiff-leg-deadlift", name: "Dumbbell Stiff-Leg Deadlift",
    equipment: "Dumbbell", target: "hamstrings", pattern: "compound",
    secondary: ["glutes", "erectors"],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Bells brush the legs on the way down", "Hips back, back flat", "Feel the stretch, do not chase depth"],
  },
  {
    id: "smith-stiff-leg-deadlift", name: "Smith Stiff-Leg Deadlift",
    equipment: "Machine", target: "hamstrings", pattern: "compound",
    secondary: ["glutes", "erectors"],
    level: "Beginner", setsReps: "3 × 8–10",
    cues: ["Fixed path keeps the bar close", "Hinge, do not squat it", "Slow eccentric"],
  },
  {
    id: "lying-leg-curl", name: "Lying Leg Curl",
    equipment: "Machine", target: "hamstrings", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3–4 × 10–12",
    cues: ["Hips pressed into the pad", "Curl to the glutes, pause", "Lower in three slow seconds"],
  },
  {
    id: "seated-leg-curl", name: "Seated Leg Curl",
    equipment: "Machine", target: "hamstrings", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 10–12",
    cues: ["Thighs locked under the pad", "Full squeeze at the bottom", "Do not let the stack yank you open"],
  },
  {
    id: "standing-leg-curl", name: "Standing Leg Curl",
    equipment: "Machine", target: "hamstrings", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 10–12 each leg",
    cues: ["One leg at a time, hips square", "Curl, hold, lower slow", "Balance the strong and weak side"],
  },
  {
    id: "glute-ham-raise", name: "Glute-Ham Raise",
    equipment: "Machine", target: "hamstrings", pattern: "compound",
    secondary: ["calves", "glutes"],
    level: "Intermediate", setsReps: "3 × 6–10",
    cues: ["Knees on the pad, feet locked", "Lower as slow as you can", "Push off only as much as you must"],
  },
  {
    id: "nordic-curl", name: "Nordic Curl",
    equipment: "Bodyweight", target: "hamstrings", pattern: "isolation",
    secondary: ["calves", "glutes", "erectors"],
    level: "Intermediate", setsReps: "3 × 4–8",
    cues: ["Ankles anchored, body straight", "Fight the fall with the hamstrings", "Push back up — that still counts"],
  },
  {
    id: "ball-leg-curl", name: "Ball Leg Curl",
    equipment: "Bodyweight", target: "hamstrings", pattern: "isolation",
    secondary: ["calves", "glutes"],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Hips stay bridged the whole set", "Drag the ball in with the heels", "Roll out slow"],
  },

  /* ─────  GLUTES  (13)  ───── */
  {
    id: "hip-abduction-machine", name: "Hip Abduction Machine",
    equipment: "Machine", target: "glutes", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Sit tall, no leaning back to cheat", "Drive the knees apart, pause at the top", "Let them close slowly — no clanging"],
  },
  {
    id: "hip-thrust", name: "Hip Thrust",
    equipment: "Barbell", target: "glutes", pattern: "compound",
    secondary: ["calves", "hamstrings"],
    level: "Intermediate", setsReps: "3–4 × 8–12",
    cues: ["Shoulder blades on the bench, bar on the hips", "Drive until the body is a tabletop", "Chin tucked, hard glute squeeze"],
  },
  {
    id: "barbell-glute-bridge", name: "Barbell Glute Bridge",
    equipment: "Barbell", target: "glutes", pattern: "compound",
    secondary: ["calves", "hamstrings"],
    level: "Intermediate", setsReps: "3 × 10–12",
    cues: ["Floor version of the hip thrust", "Push through the heels", "One-second squeeze at the top"],
  },
  {
    id: "glute-bridge", name: "Glute Bridge",
    equipment: "Bodyweight", target: "glutes", pattern: "compound",
    secondary: ["hamstrings"],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Heels close to the hips", "Squeeze at the top — no arching the back", "Slow lowering"],
  },
  {
    id: "single-leg-glute-bridge", name: "Single-Leg Glute Bridge",
    equipment: "Bodyweight", target: "glutes", pattern: "compound",
    secondary: ["hamstrings"],
    level: "Beginner", setsReps: "3 × 10–12 each leg",
    cues: ["One foot planted, one leg up", "Hips stay level — no tilting", "Twice as honest as the two-leg version"],
  },
  {
    id: "glute-kickback", name: "Glute Kickback",
    equipment: "Bodyweight", target: "glutes", pattern: "isolation",
    secondary: ["hamstrings"],
    level: "Beginner", setsReps: "3 × 12–15 each leg",
    cues: ["On all fours, kick up and back", "Squeeze at the top, do not arch", "Slow and strict"],
  },
  {
    id: "cable-kickback", name: "Cable Kickback",
    equipment: "Cable", target: "glutes", pattern: "isolation",
    secondary: ["hamstrings"],
    level: "Intermediate", setsReps: "3 × 12–15 each leg",
    cues: ["Ankle cuff, slight forward lean", "Kick back with a straight leg", "Do not swing — tension does the work"],
  },
  {
    id: "cable-pull-through", name: "Cable Pull-Through",
    equipment: "Cable", target: "glutes", pattern: "compound",
    secondary: ["hamstrings", "erectors"],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Face away, rope between the legs", "Hinge, then snap the hips forward", "Glutes finish the rep, not the arms"],
  },
  {
    id: "kneeling-squat", name: "Kneeling Squat",
    equipment: "Barbell", target: "glutes", pattern: "compound",
    secondary: ["abs", "hamstrings", "erectors"],
    level: "Intermediate", setsReps: "3 × 12–15",
    cues: ["Kneel tall under the bar", "Sit back to the heels, drive up", "Pure hip extension"],
  },
  {
    id: "step-up-with-knee-raise", name: "Step-Up with Knee Raise",
    equipment: "Bodyweight", target: "glutes", pattern: "compound",
    secondary: ["hamstrings", "quads"],
    level: "Beginner", setsReps: "3 × 10–12 each leg",
    cues: ["Step up, drive the other knee high", "Control the way down", "Glutes and balance together"],
  },
  {
    id: "flutter-kicks", name: "Flutter Kicks",
    equipment: "Bodyweight", target: "glutes", pattern: "isolation",
    secondary: ["hamstrings"],
    level: "Beginner", setsReps: "3 × 20–30 s",
    cues: ["Face down, legs long", "Small fast kicks from the hips", "Squeeze the glutes, not the lower back"],
  },
  {
    id: "barbell-walking-lunge", name: "Barbell Walking Lunge",
    equipment: "Barbell", target: "glutes", pattern: "compound",
    secondary: ["quads", "hamstrings", "calves"],
    level: "Intermediate", setsReps: "3 × 10–12 each leg",
    cues: ["Long step, slight lean from the hips", "Back knee almost to the floor", "Drive up through the front heel"],
  },
  {
    id: "dumbbell-reverse-lunge", name: "Dumbbell Reverse Lunge",
    equipment: "Dumbbell", target: "glutes", pattern: "compound",
    secondary: ["quads", "hamstrings"],
    level: "Beginner", setsReps: "3 × 10–12 each leg",
    cues: ["Step back, weight stays on the front foot", "Lower until the front hip is stretched", "Pull yourself up with the front leg"],
  },

  /* ─────  CALVES  (10)  ───── */
  {
    id: "standing-calf-raise", name: "Standing Calf Raise",
    equipment: "Machine", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "4 × 12–15",
    cues: ["Full stretch at the bottom", "Pause one second at the top", "No bouncing — calves love to cheat"],
  },
  {
    id: "seated-calf-raise", name: "Seated Calf Raise",
    equipment: "Machine", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3–4 × 15–20",
    cues: ["Bent knees hit the deeper calf muscle", "Slow, full range", "Pause at both ends"],
  },
  {
    id: "leg-press-calf-raise", name: "Leg Press Calf Raise",
    equipment: "Machine", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Balls of the feet on the platform edge", "Press through the toes", "Knees soft, never locked"],
  },
  {
    id: "donkey-calf-raise", name: "Donkey Calf Raise",
    equipment: "Machine", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Intermediate", setsReps: "3 × 12–15",
    cues: ["Hinged at the hips, calves loaded deep", "Old-school and unmatched", "Full stretch every rep"],
  },
  {
    id: "smith-calf-raise", name: "Smith Calf Raise",
    equipment: "Machine", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Toes on a block under the bar", "Fixed path, strict reps", "Stretch, drive, pause"],
  },
  {
    id: "barbell-calf-raise", name: "Barbell Calf Raise",
    equipment: "Barbell", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15",
    cues: ["Bar on the back, toes on a plate", "Balance is half the work", "Tall pause at the top"],
  },
  {
    id: "barbell-seated-calf-raise", name: "Barbell Seated Calf Raise",
    equipment: "Barbell", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 15–20",
    cues: ["Bar padded across the knees", "Small range, big stretch", "High reps burn best"],
  },
  {
    id: "dumbbell-calf-raise", name: "Dumbbell Calf Raise",
    equipment: "Dumbbell", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Intermediate", setsReps: "3 × 15–20",
    cues: ["Bells at the sides, toes on a step", "Full drop at the bottom", "Go until the calves quit"],
  },
  {
    id: "seated-one-leg-calf-raise", name: "Seated One-Leg Calf Raise",
    equipment: "Dumbbell", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Beginner", setsReps: "3 × 12–15 each leg",
    cues: ["Dumbbell on one knee", "One calf at a time — no hiding", "Slow tempo"],
  },
  {
    id: "single-leg-calf-raise", name: "Single-Leg Calf Raise",
    equipment: "Dumbbell", target: "calves", pattern: "isolation",
    secondary: [],
    level: "Intermediate", setsReps: "3 × 12–15 each leg",
    cues: ["Ball of the foot on the handle", "Hold something for balance", "Deep stretch is the payoff"],
  },
];

/** Demonstration frames follow a naming convention, so no per-exercise wiring. */
export const demo = (id, frame) => `./img/lift/${id}-${frame}.jpg`;

/** Every exercise, keyed by id. */
export const byId = Object.fromEntries(exercises.map((e) => [e.id, e]));
