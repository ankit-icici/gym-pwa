# Working on this repo

## Orientation — read this first

**The Forge** is an installable gym PWA. Everything you need is in this repo;
there is nothing on the owner's machine and no external service to configure.

| | |
| --- | --- |
| Live app | https://ankit-icici.github.io/gym-pwa/ |
| Repo | https://github.com/ankit-icici/gym-pwa (public) |
| Owner's GitHub | `ankit-icici` |
| Hosting | GitHub Pages, served from `main` branch root. **No build step, no CI.** |
| Deploy | `git push origin main`. Pages republishes in 1–3 minutes. That is the whole process. |
| Stack | Plain HTML + CSS + ES modules. No dependencies, no package.json, no bundler. |

After any change that ships files: bump `CACHE` in `sw.js` to the next number
(it is a plain `gym-vN` counter — check the file for the current value), or
installed phones keep serving the old version. If you add or
remove any shipped file — data, photos, icons, css — regenerate the `SHELL`
list in `sw.js` too. It precaches everything the app loads, and a missing
entry breaks that file offline without any visible error. `tools/validate.mjs`
cross-checks SHELL against what is actually on disk.

GitHub Pages serves with `max-age=600`, so a just-pushed change can take up to
10 minutes to reach a browser that has visited before. The service worker
precaches with `cache: 'reload'`, so a `CACHE` bump always pulls fresh files —
except photographs, which are copied from the previous version's cache so an
update does not cost a phone 19 MB. That goes for everything in `img/`.
**Replacing a photograph means giving it a new file name.** Installing is all or nothing: if any file fails, the old
version stays in charge and the next visit carries on.
Once installed, a version answers only from its own cache and never mixes in
newer files, so **without a `CACHE` bump a deploy never reaches phones that
already have the app**. Once downloaded, an open app switches to the new version
by itself (`switchVersion` in `js/app.js`), on the home screen only: at once if
home has not been touched, else when the app is put away or home is opened
again. Never reload any other screen. Pages up to v22 lack this, so `sw.js`
reopens those once from its side, and the new page returns to where they were.

Every app on `ankit-icici.github.io` shares one Cache Storage, so another app can
delete this one's copy. Each opening with signal checks it and fetches what is
missing (`restore` in `sw.js`), but only while the server still has the same
version. Never delete a cache here that is not named `gym-v…`.

The app is named **The Forge** (user-chosen). The name lives in index.html
(title + apple-mobile-web-app-title), manifest.webmanifest (name/short_name)
and the home screen's `setBar` call — keep them in sync if it ever changes.

## Navigation

Routing is hash-based but driven by `history.pushState` / `popstate`, never by
assigning `location.hash`. That assignment was a real bug: the in-app back
arrow pushed a *new* entry instead of popping one, so the history stack grew
on every back tap and a phone swipe-back bounced the user forward again.

- Forward moves use `go()` (pushes an entry).
- Back moves use `goBack(parentHash)`, which calls `history.back()` when
  `history.state.depth > 0` and otherwise replaces with the parent — so a
  deep link opened cold goes to its parent screen rather than exiting the app.
- Redirects for unknown routes use `goReplace()`, so back never lands on a
  dead URL.
- `places` in `js/app.js` remembers where each screen was scrolled to: back
  returns there, forward starts at the top. The browser's own restoring is off.
- Only a tapped photograph uses a view transition. The browser ignores taps on
  anything inside one, so putting whole screens in it swallowed quick taps.
- In-page controls must never push history. Filters and the session-length
  selector re-render via `render()` or in place; ticking changes the clip in
  place; picking changes the grids in place, and Reset day redraws in place. It is the one exception that touches
  history at all — it calls `goReplace()`, because the workout it was showing
  no longer exists.

## No group is special-cased

**Superseded for Arms and Core on December 28, 2026**, by the owner's own numbers:
see `group.day` under "Picking a day". The builder still names no group; it reads
the plan from the data. The rest of this section is why the first plan went.

Arms used to carry a fixed `group.plan` — 4 biceps, 3 triceps, 2 forearms,
alternating bi/tri — introduced in commit a2ec42a and described there and in
this file as "per the user's spec".

**It was not.** The user has since said they never asked for alternation; what
they asked for was that an arms day train both biceps and triceps. The plan,
the alternation and the hidden length selector that came with it have all been
removed, and Arms now behaves like every other group: the 4/5/6 selector, the
same ordering, the same bodyweight finisher. Covering every region of a group
before repeating any is what makes "both biceps and triceps" true, and it is
true of every group, so nothing needs special-casing to get it.

The lesson is worth more than the change: **do not write "the user said X" into
this file unless the user actually said X.** Once it is written down it gets
believed, repeated back to them as fact, and defended in code comments. If you
are recording a design decision you made yourself, say so — `validate.mjs`
fails a group that reintroduces `plan`, so this cannot quietly come back.

## The user's standing preferences

These were established over several rounds of feedback. Treat them as
constraints, not suggestions — each one replaced something they rejected.

1. **Never store project files on their Mac.** Work in a scratch directory,
   commit and push. The repo is the single source of truth so any Claude
   account can pick the project up.
2. **Demonstrations are real photographs, never procedurally drawn figures.**
   They rejected hand-built SVG animation and a hand-posed 3D mannequin,
   because hand-authored joint angles cannot guarantee correct exercise form.
3. **Gym-floor muscle names, never anatomical Latin.**
4. **No "How to do it" step lists.** Short form cues only.
5. Curation rules for exercise data — see the section below.

A static PWA with **no build step, no dependencies, no package.json** — edit the
files and reload. Keep it that way; it is what makes the project portable
across machines and sessions.

## How exercises are demonstrated — and why

Every exercise is shown as a **pair of photographs of a real lifter** — starting
position and peak — cross-faded on a loop. The pairs live at
`img/lift/<exercise-id>-0.jpg` and `-1.jpg` (a naming convention, so there is no
per-exercise wiring) and come from
[free-exercise-db](https://github.com/yuhonas/free-exercise-db), which is
public domain (Unlicense).

This is the third iteration, and the history matters if you are tempted to
change it: hand-authored SVG stick figures and then a hand-posed 3D mannequin
were both built and both rejected by the user, because **hand-authoring joint
angles cannot guarantee correct exercise form**, and form is the entire point
of a demonstration. Photographs of a real person performing the lift correctly
solve that by construction. Do not reintroduce procedurally posed figures for
demonstrations. (The removed 2D/3D rigs are in git history before commit
"Replace hand-built animation with real demonstration photos" if ever needed.)

## Product decisions that came from the user

- **Primary muscle only, no duplicates.** An exercise lives under the muscle it
  primarily trains, and appears exactly once in the whole app (rear delts are
  the exception, shown in both Back and Shoulders since December 28, 2026). Shrugs and
  upright rows were explicitly evicted from Back and live in Shoulders, under
  Traps and (since v30) Side Delts; Farmer's Carry went to Forearms in Arms, since grip is what it
  actually trains. Do not re-add any of them to Back.
- **At least 10 exercises per region**, drawing on machine, cable, barbell,
  dumbbell and bodyweight. The enforced minimum is three distinct equipment
  types per region; some regions honestly cannot offer all five (lower abs is
  mostly bodyweight, calves have only the donkey calf raise).
- **No "How to do it" steps section.** Form cues only (3 short lines each).
- **Gym-floor muscle names, never anatomical Latin.** "Lats", "Upper Back",
  "Lower Back", "Rear Delts" — see `MUSCLES` in `js/anatomy.js`. Applies to all
  user-visible text.
- Session length is selectable (4/5/6), plus the bodyweight finisher on top;
  Arms (9) and Core (4) have a fixed plan instead, see "Picking a day".
- **How much of a day each muscle gets is `group.volume`, not list order.**
  Two things a group declares are easy to conflate and must not be:
  `group.regions` is *execution* order, `group.volume` is *how much work the
  muscle earns*. They genuinely differ — a shoulder day is led by the press but
  owes most of its slots to the side delts, because the front delts are already
  hammered by every chest press.
- **A built day is an ordered program, not a list.** Slots are numbered, and
  the order is the order to train in.
- **An arms day trains both biceps and triceps.** That is the whole of what the
  user asked for here — see "No group is special-cased" above. Every group's
  day covers all of its regions before repeating any, so this holds by
  construction rather than by special-casing Arms.
- **A built day should read like a trainer wrote it** — see "How a day is
  built" below. This replaced a generator that picked at random inside each
  muscle, which could hand you three pulldown variations, four machines in a
  row, or a back day that put the biceps under all six exercises.
- **Every day ends on a bodyweight movement** (not Arms and Core, which have a
  plan of their own), on top of the chosen length —
  the user asked for it as a "+1", so it is not one of the N exercises and the
  length selector does not count it.
- **Ask before a day is lost** (asked for on December 27, 2026). `askFirst()` in
  `js/app.js`. Reset day asks unless every exercise is ticked. Build never has a
  day to lose: it is only offered while nothing is picked.
- **A day is saved under the phone's own date**, via `dateKey()` in
  `js/workout.js`. Never `toISOString()`: it is UTC, so days built in India
  before 5:30 am got yesterday's date. `test-builder.mjs` checks this.
- **Compound or isolation is shown in the UI** — in the line under the name on
  exercise rows and day positions, and a Type row on the exercise screen.

## How a day is built

`buildWorkout` in `js/workout.js`, in three stages: `regionSequence` decides which
muscle each slot trains, scoring decides what fills it, and `orderDay` decides
what order the day is performed in. A bodyweight finisher is added on top.

### Which muscle gets how many slots

`slotCounts`. Every muscle in the group gets one slot before any gets a second,
which is what makes a day cover the whole group — and what makes "an arms day
trains both biceps and triceps" true without special-casing Arms. The rest is
shared out by `group.volume` (D'Hondt), so a 6-exercise shoulder day is 2 front
delts, 2 side delts, 1 rear delts and 1 traps.

Two earlier versions of this were wrong the same way, and the second is the
instructive one. Round-robin gave whatever divided evenly — six slots over
three muscles was two each, so a third of an arm day was wrist curls. The fix
was to weight by position in `group.regions`, which was *worse*: that list is
execution order, so it prescribed three front-delt movements and one side-delt
raise, which is the opposite of what a shoulder day needs.

So volume is authored per muscle in the data, the way `pattern` is, for exactly
the same reason: it is a trainer's judgement, nothing else in the file encodes
it, and deriving it from a field that means something else produces confident
nonsense. `validate.mjs` requires a positive weight for every region.

Each candidate is scored against the day assembled so far, and the pick is
sampled from the ones scoring within a margin of the best rather than always
taking the maximum. That distinction matters: taking the maximum made every
Rebuild return near enough the same day, because the score gaps are wider than
any noise small enough to leave the structure intact.

The terms, each one a question a trainer would ask out loud:

- **Compound or isolation, by position.** Every muscle opens with a compound
  and its second slot is accessory work — squat then leg extension, bench then
  fly. Muscles that are not compound-led skip that: `leadsWithCompound()` calls
  a muscle compound-led when compounds are at least a third of its exercises,
  which is what stops the builder opening side delts with an upright row when
  the lateral raise is the movement, or prescribing a farmer's carry before
  wrist curls. It reads that from the data, so it follows the data.
- **Secondary-muscle spread.** Repeating a tag already loaded by the day costs
  points, capped so it can never outweigh the slot's role. Six back exercises
  that all pull through the biceps is a biceps day with extra steps.
- **Equipment spread.** Machine, cable, barbell and dumbbell each earn a bonus
  the first time they appear and cost on repeats, so a day draws on all four.
  Bodyweight is deliberately left out of that bonus and mildly penalised — it
  has its own slot at the end, and without this it crowded out the loaded work.
- **Movement family** — not three pulldowns. Families are derived from the id
  by `familyOf()`, including the angle, because flat, incline and decline
  pressing are three different exercises and a chest day wants all three.
- **A heavy anchor.** Until the day contains one heavy compound, the movements
  that could be it are worth more. Every session is built around one.
- **Rep-range spread** — not six sets of twelve.
- **Level** — the hardest movements in the book do not stack.

Only `pattern` is explicit data; the families and rep buckets are derived. That
split is deliberate. A family miss costs a little variety and never
correctness, so a heuristic is fine there. `pattern` decides what anchors a
muscle, and no heuristic gets it right — `cable-rear-lateral` lists three
secondary muscles and is still a raise, `hip-thrust` lists two and anchors a
glute day — so it is authored per exercise and `tools/validate.mjs` enforces it.

### Order, and the finisher

`orderDay` decides when each movement is performed, which scoring deliberately
does not. Compounds first, heaviest first, whatever muscle they belong to —
that is why `loadRank` is a number rather than a bucket, since a 3–6 deadlift
has to open a back day ahead of an 8–12 pulldown and both are "heavy".
Accessories follow, grouped by muscle, in the order the compounds established.

**A day therefore looks like it alternates muscles, and that is correct.** A
chest day runs bench, incline, decline, then three flys — not bench, fly,
incline, fly. The sub-regions of a chest are one muscle at three angles, there
is nothing to "finish", and an isolation movement placed before a compound
pre-fatigues the muscle and costs you load on the bigger lift. Finishing one
muscle before starting the next is a real convention, but it belongs to
sessions that train several muscle *groups* (chest then triceps), not to a
single-group day. Where it does apply — the accessory block — the code already
does it: both lower-ab movements sit together, and an arms day puts the
close-grip bench next to its triceps accessory rather than three curls later.

Every day then gets one extra bodyweight movement on top of the chosen length —
push-ups closing a chest day, chin-ups closing a back day. It is outside the
length selector on purpose: a 6-exercise day returns 7 items, the last one
flagged `finisher: true`, rendered as "+1" rather than numbered into the
sequence. It comes from `group.best.finisher`; failing that, `finisherScore` prefers a compound, on one of the group's lead
muscles, prescribed by effort rather than by a rep count.

### Picking a day

The owner's requests, all December 28, 2026, in order: the day page like an
Instagram reel, four clips playing at once with no "others"; then the home
button "should directly take the 4-exercise grid for the first exercise", one
grid leading to the next, because days "one below the other ... a fast scroll
may skip"; "only 1 out of 4 should have recommendation tag"; no variants of the
same exercise in a grid, and once one is picked neither it nor a variant "should
be recommended again"; and at the end "the full day with all selected exercises
with big thumbnails (all videos playing) with the option to change them", since
a "list doesnt look good". So (`js/board.js`, fed by `slotOptions`):

- **Home, in three states** (the owner, later on December 28, 2026: "once all the
  selections are made, then always full day page must come and not the
  selections page until the user clicks reset or change the day"). No pick yet:
  "Build", to the first grid. Part picked: "Continue", to the first open grid.
  All picked: "Your ... Day", to the whole day, however old it is. The group page's
  own button is the same three. The list of exercises, with the length and
  equipment choices, is the button beside it; the length shows only while there
  is no pick, because only a new day uses it.
- **A pick always leads to the next position**, picked before or not
  (`nextStop`), and the last one, or the one that
  fills the only gap, to the whole day. Only a pick that began with
  Change on the whole day (`history.state.one`) leads back there. Before, a pick
  led to the next *open* position, so on a saved day every pick jumped to the
  whole day, which the owner reported.
- **Reset day**, at the top of the whole day, is the only way to start over. It
  asks unless everything is ticked. It replaced "Pick again" and "Clear".
- **Days older versions left** are tidied once (`gym.daysTidied` in `js/app.js`):
  one the app chose, from before the four-clip picking went live, or an Arms or
  Core day of another size, is removed unless it was ticked in the last 12 hours.
- **Arms and Core have a plan of their own** (`group.day`), the owner's words,
  December 28, 2026: "keep only 4 exercises for core", "arms should have 8 exercise -
  4 biceps and 4 triceps. all biceps exercises first followed by triceps", then "foreams should be in
  arms list only please. make it 9 for arms if required", so a forearm exercise
  closes the day. One
  muscle at a time in that order, no finisher and no length choice. That core
  gives two of its four to lower abs is Claude's choice. Overhead cable curl was
  added so the fourth biceps grid still has four different exercises.
- **Every position is a screen of its own**, `#/w/<group>/<n>`, and the whole
  day is `#/w/<group>/all`. Nothing scrolls between them: a pick marks the clip,
  450 ms later the next position slides in. Each is a history entry, so
  back steps through them; a jump by number replaces the one it leaves. `goStop('all')` first jumps back to where the day
  began (`history.state.day`) and puts the whole day there, so back from it
  leaves the day. Taps are ignored while a screen slides, and for
  400 ms after a day is drawn (a double tap on home).
- **One tag**, on the first clip. The order is the ranking below.
- **Variants** are authored in `js/variants.js`: same movement, only the
  equipment, grip, stance or one arm changed. Exactly one line per exercise.
  Both the builder and `slotOptions` go by line. So a grid can have three clips,
  now and then two, where a muscle has no other different exercise left (upper
  chest, traps, lower back, rear, front and side delts). Showing fewer rather
  than a variant is Claude's decision. Five exercises were added for this:
  one-arm landmine press, lateral to front raise, scaption, kettlebell high
  pull, dead bug; they rank below the established ones.
- **Shoulders trains rear delts too**, with Back's own exercises (`shoulders.js`
  imports them; the one exception to an exercise belonging to one group). Once
  every lateral raise was one line, three side-delt positions ran out of
  choices, and a shoulder day without the rear head was a gap anyway. Claude's
  decision, December 28, 2026.
- **The finisher** tops up with Core's bodyweight work (`withAbs`), because a
  chest day owns only push-ups and dips. Claude's decision too.
- The whole day: large clips two across, tick, sets, Change, photo to the
  how-to. A Change comes back to it, where it was scrolled.
- A new day starts with every position `open`: the builder's exercise there is
  a stand-in that sets the muscle and takes nothing away elsewhere. Days saved
  before v25 have no `open` and go straight to the whole day; what they hold is
  left alone, even two variants.
- A day built for one kind of equipment shows each exercise in the variant that
  uses it, those first.
- The page being dark in both themes, and the wording of the buttons, were
  Claude's decisions.
- `js/frame.js` holds where the lifter is in each photo; a new exercise needs an
  entry there and a place in `js/variants.js` (`tools/validate.mjs` checks both).
  The tile sizes the photo so the lifter is whole and clear of the words. A
  wide tile lets the photo stop short of its sides instead of cutting a head.
- `tools/test-builder.mjs` picks whole days, in order and at random, and asserts all of this.

### Replacements on the exercise page

The owner, December 30, 2026: the exercise page "should also show other variants
of the same exercise but maybe different grip or equipment ... same in terms of
movement and muscle targeting. they should be perfect replacements", as a grid at
the bottom with the clips running, or a better way.

- Authored in `js/swaps.js`, apart from `js/variants.js`: that one keeps
  look-alikes from being offered together and is looser (a trap-bar deadlift is a
  deadlift there, but trains quads). Here a line has one movement and one main
  muscle; `tools/validate.mjs` checks the muscle, the group and doubles.
- First comes the closest match for every other kind of equipment (a Smith
  machine counts as its own), then the rest. More than eight open as six plus
  "Show all"; that limit is Claude's decision.
- 39 exercises have no true replacement in the app, so they show no section.
  Never fill one with something merely similar: a strict review took out leg
  press for squats, rack pull for deadlifts and face pull for the rear delt row.
- One movement has one `target`, whatever the equipment. "Fix them" (the owner,
  December 30, 2026): all 239 were checked, photos against name, equipment, cues
  and main muscle (v30). Ids were kept, so `seated-cable-lateral-raise` is named
  Seated Cable Rear Delt Fly, `partial-lateral-raise` Heavy Lateral Raise,
  `floor-back-extension` Bench Back Extension, `bent-over-reverse-fly` Incline
  Bench Reverse Fly and `dumbbell-split-squat` Dumbbell Bulgarian Split Squat:
  what their photos show.
  - Upright rows: side delts, traps second. Walking and reverse lunges and
    step-ups: glutes; lunges in place: quads. Both pullovers: chest.
  - The seated machine row goes with the seated cable row: upper back. The high
    row pulls from overhead, so it is lat work. Sources disagree on both:
    judgement, not proof.
  - Traps, and the second position for lats and upper back, now show three
    clips: that is all the different exercises there are.
  - Days saved before v30 are carried over once (`gym.musclesMoved` in
    `js/app.js`): a position still to be picked keeps its muscle, and a barbell
    pullover still to do in a Back day is picked again. One already ticked goes.
- A new exercise belongs in a line there if it has a true equal.
- No weight or reps logging, streaks or goals: turned down December 28, 2026.

### What gets recommended

The owner's brief: match what a top bodybuilder would do, from research, "should
not be random". So the ranking is authored data, `group.best` in each
`js/data/<group>.js`, not something the scorer derives:

- `first`: for the first exercise of a muscle in the day. `next`: for once the
  muscle is already worked. `late` (lower back only): for the fourth position on,
  when a heavy deadlift no longer makes sense. `finisher`: bodyweight, to end on.
- `recommendFor()` skips what the day already has, in any variant, and moves a repeat of the same
  motion down a few places (`REPEAT_DROP`), so a pushdown follows a press but a
  second pushdown does not.
- **A built day is made of these too.** `chooseRanked` draws from the top four
  for each place by `ODDS` (10, 6, 4, 3), only nudged by equipment and motions
  already in the day, and `buildWorkout` draws again until every position holds
  a top choice for where it ended up. The older scorer now only decides when a
  chosen equipment has no recommendation. A first version added the ranking to
  that scorer and the scorer won: every leg day opened on the same squat.
  `test-builder.mjs` now checks that a muscle's first position is tagged with its first choice.
  Building this way was Claude's decision, not a request.

**How strong the evidence is.** Read honestly before changing an order, and
never write "proven best" in the app. Growth studies support a few choices
firmly; the order inside a top four is mostly what champions and evidence-based
coaches do, plus judgement. Papers were read as abstracts, champions' routines
as press write-ups of single sessions.

| Choice | Rests on |
|---|---|
| Leg extension follows the squat or press | Growth (MRI): front thigh +13% vs +1% for leg press, https://europepmc.org/article/MED/41630124 |
| Seated over lying leg curl | Growth (MRI): +14% vs +9%, https://europepmc.org/article/MED/33009197 |
| Standing over seated calf raise | Growth (MRI), https://www.frontiersin.org/articles/10.3389/fphys.2023.1272106/full |
| Hip thrust for glutes | Growth (MRI): equal to squats, less thigh, https://pmc.ncbi.nlm.nih.gov/articles/PMC10593473/ |
| Overhead extension leads after a press | Growth (MRI): +20% vs +14%, https://europepmc.org/article/MED/35819335 |
| Incline work for the upper chest | Growth, https://europepmc.org/article/MED/32922646 |
| Flys are real work, not decoration | Growth, https://europepmc.org/article/MED/43044059 |
| Cable and dumbbell lateral raises tie | Growth, https://europepmc.org/article/MED/40692697 |
| Preacher and incline curls complement each other | Growth (MRI), https://europepmc.org/article/MED/42829982 |
| Machines count as much as free weights | Meta-analysis, https://europepmc.org/article/MED/37582807 |
| Compounds first | Strength and practicality only: order does not change growth, https://europepmc.org/article/MED/32077380 |
| Lats, upper back | Muscle activity, https://www.acefitness.org/continuing-education/certified/april-2018/6959/ace-sponsored-research-what-is-the-best-back-exercise/ and champions' practice |
| Rear delts | Muscle activity, https://europepmc.org/article/MED/24947920 |
| Pullovers train the chest more than the lats | Muscle activity, https://mdpi.com/2076-3417/12/21/11138 |
| Step-ups and lunges for glutes | Muscle activity, review, https://pmc.ncbi.nlm.nih.gov/articles/PMC7039033 ; walking over static lunges, one small study |
| Upright rows for side delts | Muscle activity rises with a wider grip, in the traps too, https://pubmed.ncbi.nlm.nih.gov/22362088/ |
| Back extension late in the day | Muscle activity, https://europepmc.org/article/MED/33948095 |
| Abs | "Lower" and "upper" moves grew the abs alike, https://repositorio.ufmg.br/handle/1843/80572 |
| Side abs, traps, forearms, front delts, lower chest | No growth study found: practice, coaches, judgement |

Champions' first exercises (Lunsford, Dauda, Choopan, Bumstead, Ramon Dino,
Cutler, Coleman, Heath): most open back with a pulldown or pullover and only
Coleman with a deadlift, which is why the lower back opens a day only about half
the time. For side abs the cable twists sit above the weighted side bend because
Yates avoided weighted side work for the sake of his waist.

Saved workouts are left alone — an in-progress day built by an older version
keeps its shape until the user hits Reset day, rather than being
silently rewritten underneath them.

Both rules degrade on their own rather than needing special cases. A muscle
with no compound at all (biceps, calves, abs) never asks for one; a muscle with
no isolation at all (every rhomboid movement is a row) lets the remaining terms
pick the most *different* row instead.

## The look

Dark green, one light typeface (Jost, self-hosted), hairlines instead of cards,
gold only for what is active. The owner chose this ("Evergreen") from three
candidates in December 2026, after finding the earlier design generic.

- **Photographs are black and white and lit for the lifter.** They come from
  several dark gyms with loud walls. A green tint was tried and the owner
  disliked it; do not tint them again. Plain black and white was too dark to
  read in the thumbnails (his words, December 27, 2026: "not very clear").
  `tools/photos/relight.py` finds the person, exposes the photo for them and
  keeps the gym darker and calmer. The result is baked into `img/lift/`, so the
  CSS has no filter. Every new photo must go through it.
- **Thumbnails zoom in on the lifter** with `js/focus.js`; the big photo never
  does. Upright photographs sit whole on a 3:2 frame with their own blurred gym
  at the sides, because filling the frame cut off heads.
- Photo 0 is labelled Start and 1 Peak. Fourteen pairs came reversed from the
  library and were swapped, so check the order of any new pair.
- An exercise may carry `kit`, shown instead of `equipment` where the filter's
  word would mislead (Plate Pinch is not a barbell exercise).
- Names are sized to fit one line where they can; the owner asked for that. The
  longest ones in the small tiles take two, balanced, never a word alone.
- An empty search lists every muscle, so the screen is never blank.
- **Do not add streaks, weekly goals or anything else that does not complement
  what the app already does** (the owner, December 27, 2026).
- No capitalised labels above headings, no pills, no bordered cards.
- Dark is the default, not the phone's setting, because dark is what was
  chosen. The switch on the home screen offers dark, light and auto.
  `index.html` sets the theme before first paint; `applyTheme()` owns it after.
- **The home screen is a stage** (`js/home.js`), picked by the owner from three
  designs on December 27, 2026: one group at a time, its name standing behind
  the lifter, six muscle icons and one big button. It plays through the groups
  on opening and stops at the first touch, so the button never changes under a
  thumb (a tap that lands just as it moved on goes to the group before); it
  does not play with an unfinished day, on coming back, or with reduced motion.
  It waits for the next photographs, and asks again for any that failed, so weak
  or lost signal leaves the last group standing. The stage is dark in both themes, like the photographs.
  It must fit the phone without scrolling. `img/home/` comes from
  `tools/photos/stage.py`; never crop a head or let the lifter hide the name.
- Every saved day must stay reachable: home opens on the unfinished one touched
  last, every other shows its progress under its icon, and the group screen
  opens it. With a day saved, the group's own list keeps a button of its own.
- Check every screen at 375 × 667 and 412 × 915, in both themes.

## Layout

```
index.html            app shell
css/app.css           design tokens + all styling (light + dark)
js/app.js             router, screens, demo player, theme
js/workout.js         the day builder — pure, no DOM, so it can be tested
js/board.js           a day: four clips per position, then the whole day, playing
js/frame.js           where the lifter is in each photo, for the tall clips
js/home.js            the home screen: the stage, its icons and buttons
js/figure.js          outlines of the muscle figure in the home icons (MIT)
js/variants.js        which exercises are the same exercise
js/swaps.js           perfect replacements, for the foot of the exercise page
js/focus.js           where the lifter is in each photo, for the thumbnails
js/search.js          cross-group exercise search (its own screen) — pure, no DOM
js/anatomy.js         front + back body maps (SVG) + the gym-name registry
js/data/<group>.js    six groups, 239 exercises, 10+ per region:
                        back 46 (lats, upper back, lower back, rear delts)
                        chest 32 (mid, upper, lower)
                        shoulders 36 (front delts, side delts, traps; rear delts come from back)
                        arms 40 (biceps, triceps, forearms)
                        legs 49 (quads, hamstrings, glutes, calves)
                        core 36 (lower abs, upper abs, obliques)
fonts/                Jost (SIL Open Font License), self-hosted for offline use
img/lift/             demonstration photos (public domain, relit), <id>-0/-1.jpg
manifest.webmanifest  PWA manifest (app name, icons, standalone display)
icons/                generated PNG icons (see tools-make-icons.mjs below)
tools/validate.mjs    curation-rule checker — run after any data change
tools/test-builder.mjs day-builder checker — run after any generator change
tools/photos/         relights new photos and finds the lifter (macOS only)
tools-make-icons.mjs  `node tools-make-icons.mjs icons` — regenerates the PNGs
.claude/launch.json   dev-server config (`npx serve -l 4173 .`) for editor tooling
sw.js                 service worker; SHELL precaches every shipped file
```

## Checking your work

```bash
node tools/validate.mjs      # the data
node tools/test-builder.mjs  # the day builder
```

Run both. They are the reason the rules in this file are rules and not just
prose, and they are quick — neither needs a browser, a server or a network.

This mechanically enforces the owner's curation rules — one region per
exercise, app-wide uniqueness of ids and names, 10+ per region, at least three
equipment types per region, `equipment` values inside the filter enum, both
demonstration photos present and named by convention, `pattern` present and
one of compound/isolation, cues-not-howTo, every
region named in `MUSCLES`, `PAINT_ORDER` and `REGIONS` agreeing, every field
`js/app.js` renders actually existing on the data, every shipped file present
in the `sw.js` SHELL, and the app name in sync across index.html, manifest and
app.js.

It is not exhaustive: it cannot judge whether an exercise belongs to *upper*
rather than *lower* chest, and it does not check the hard-coded counts in the
docs or the `REGISTRY`. **Run it after any data change.** It exits non-zero on
failure, so it is safe to wire into anything.

The original generator that built the six groups was session-scoped and is not
in this repo — `tools/validate.mjs` is the durable half. To extend the data,
replicate the same checks: validate each pick's dataset-declared
`primaryMuscles` against the region you are putting it in, confirm the id is
not already used anywhere in `js/data/`, then download the photo pair. Resize
new photos with `sips -s formatOptions normal --resampleWidth 720 <file> --out <file>`,
then run them through `tools/photos/relight.py`.

## What the source cannot give us

The data was audited against all 876 entries in free-exercise-db, by muscle and
by equipment. **It is close to the ceiling of what that source offers.** Of the
~650 unused entries, almost all are near-duplicates of movements already here —
43 triceps "extension" variants, 11 pulldown variants — and the movement-family
rule means adding them would never change a prescription. Do not pad regions
with them.

These gaps are real, are the source's and not an oversight, and cannot be
closed without a second source. Recorded so nobody audits this again:

- **No body-only shoulder press** — no pike push-up. Shoulders owns exactly two
  bodyweight movements. The finisher leads with the scapular pull-up, then ab
  work; the handstand push-up is too advanced for the end of a day.
- **No cable work for quads, hamstrings or calves**, no machine forearm work,
  and only the donkey calf raise as bodyweight calf work.
- **No machine lateral raise**, though several champions open shoulders with one.
- **No Pendlay row, seal row or Meadows row.**
- **An adductors region is not viable** — two usable entries against a floor of
  ten. Neck is the same (eight, mostly not strength), as the old note said.

To re-run the audit, pull `dist/exercises.json` from the repo linked above and
compare `primaryMuscles` and `equipment` against `js/data/`.

One useful thing in that file: every entry carries its own `mechanic`
(compound/isolation). It was used to cross-check the `pattern` values here —
66 agreed, 12 differed, and all twelve were cases where it calls a reverse
crunch or a superman "compound". Ours were kept. **Treat that field as a second
opinion, not as an authority**, and the same goes for its muscle names, which
are coarser than this app's regions.

## Adding a muscle group

Note the naming split before you start: **region KEYS are snake_case
identifiers** (`lats`, `rhomboids`, `erectors`, `rear_delts`, `upper_chest`,
`side_delts`, `quads`, `lower_abs`…) while the **gym-floor names users see**
live in `MUSCLES[key].name` in `js/anatomy.js`. Keys are internal; only the
display names must follow the no-Latin rule.

1. Copy `js/data/back.js` to `js/data/<group>.js`; same exports (`group`,
   `exercises`, `byId`, `demo`). `group` needs `id`, `name`, `tagline`,
   `regions`, `volume` and `best` (see "What gets recommended") — `tagline` is rendered into the group hero, so
   omitting it prints "undefined" there.

   `regions` is the order a day is *performed* in. `volume` is a weight per
   region saying how many of a day's slots that muscle earns. **These are two
   different judgements and the second is not derivable from the first** — see
   "Which muscle gets how many slots". Write `volume` as a trainer would
   apportion a session, and say why in a comment above it, as the existing
   groups do.

   Each exercise needs `id`, `name`, `equipment`, `target`, `pattern`,
   `secondary`, `level`, `setsReps` and `cues`. **`pattern` must be exactly
   `compound` or `isolation`** — multi-joint or single-joint, judged from the
   movement. The day builder is built on it (see "How a day is built"), a wrong
   value silently produces a bad workout, and nothing derives it for you.
   **`equipment` must be exactly one of
   `Machine`, `Cable`, `Barbell`, `Dumbbell`, `Bodyweight`** — these are the
   filter chips in `js/app.js`, and any other value makes the exercise
   unreachable by every filter with nothing in the UI to hint at why. The
   source database uses its own vocabulary (`body only`, `e-z curl bar`,
   `kettlebells`, `other`…), so you are mapping, not copying.
2. Pick exercises from free-exercise-db, filtering by `primaryMuscles` and
   preferring `category === 'strength'` so stretches do not sneak in. Browse
   `dist/exercises.json` in that repo for ids, then download both frames to
   `img/lift/<your-id>-{0,1}.jpg` from
   `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/<Their_Id>/{0,1}.jpg`.

   **The database's muscle vocabulary is coarser than this app's regions.** It
   knows `chest`, `shoulders`, `abdominals`, `middle back`, `lower back` — it
   has no idea about upper vs lower chest, front vs side delts, or upper vs
   lower abs. For those regions "check the primary muscle" only gets you to
   the right group; splitting within it is your judgement from the movement
   itself, and no tool can check it for you.

   **Some muscles simply cannot meet the 10-per-region floor from this
   source** (neck has 8 entries in total, most of them not strength work). If
   you hit that, say so and ask the owner rather than padding the region with
   near-duplicates or quietly dropping the rule.
3. Add each region key to `MUSCLES` in `js/anatomy.js` with its gym-floor
   `name`, `short` and `blurb`, and draw its shapes in `REGIONS`. **Both views
   already exist** — `REGIONS.front` (upper/mid/lower chest, front and side
   delts, biceps, forearms, upper/lower abs, obliques, quads) and
   `REGIONS.back` (lats, traps, rhomboids, erectors, rear delts, triceps,
   glutes, hamstrings, calves). Put the region in whichever view the muscle is
   visible from;
   `createAnatomy()` picks the view from the primary region automatically.
   Add the key to the matching `PAINT_ORDER` list too, or it will not render —
   and never list a key in `PAINT_ORDER` without shapes in `REGIONS`, which
   throws at render time and blanks every screen showing a body map. A key
   added to *both* views silently resolves to the back view. `validate.mjs`
   checks this pairing.
4. Register the group in `REGISTRY` at the top of `js/app.js`. The full shape
   is required — omit `ready` or `load` and the tile is dead:
   ```js
   { id: 'legs', name: 'Legs', ready: true, count: 49,
     load: () => import('./data/legs.js') }
   ```
   `count` renders the home list without loading the data module; keep it
   accurate when you add exercises. The group also needs an entry in `STAGE`
   (`js/home.js`), an outline in `js/figure.js` and four pictures in `img/home/`.
5. Add the data file and every new photo to `SHELL` in `sw.js`, and bump
   `CACHE`. Missing entries break offline use silently.
6. Update the numbers the docs and code hard-code: `count` in the
   `REGISTRY`, the group table in README, and the Layout block above. Nothing
   derives these automatically.
7. Run `node tools/validate.mjs` and fix anything it reports.

There is no per-group override for the make-up of a day, and adding one back
needs the owner to ask for it — see "No group is special-cased" above.

## Testing and deploying

Most changes can be checked without a browser at all — `js/workout.js` is pure
and `tools/test-builder.mjs` drives it directly. Use the browser for the UI.

Use `npx serve -l 4173 .` (what `.claude/launch.json` configures) — it sends
no-cache headers, so edits show up on reload. The service worker is off on
`localhost` for the same reason; open the server as `127.0.0.1:4173` to try
offline use.

**Do not check behaviour over `python3 -m http.server`.** It sends no cache
headers at all, so the browser applies heuristic freshness to the ES modules
and keeps serving the version it first saw. This has burned two sessions: a
generator change looked like it had not taken effect, and the old output was
nearly reported as a bug. Unregistering the service worker and clearing
`caches` is not enough, because the stale copy is in the HTTP cache. If you
must use it, serve on a **port you have not used before** — new origin, empty
cache — or send `Cache-Control: no-store` yourself.

Deploys: push to main; GitHub Pages publishes from branch root. Pages serves
with max-age=600, so a just-deployed change can take up to 10 minutes to reach
an uninstalled browser; the service worker precaches with `cache: 'reload'` so
a CACHE bump always fetches fresh files.

A saved workout is never rewritten underneath the user. An in-progress day
built by an older version keeps its shape until they hit Reset day — so
after changing the builder, clear `localStorage` before judging the output.
