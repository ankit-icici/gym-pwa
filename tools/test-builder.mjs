/*
 * tools/test-builder.mjs — checks the day builder against the training rules.
 *
 *     node tools/test-builder.mjs
 *
 * `validate.mjs` is the companion to this and checks the *data*. This checks
 * what the builder does with it: that a day covers the whole muscle group, is
 * ordered the way a trainer would coach it, spreads across equipment, and ends
 * on its bodyweight bonus. Those rules were the whole point of the generator
 * and they lived only in prose, which meant a rewrite of `orderDay` could
 * break every one of them while `validate.mjs` still printed OK.
 *
 * It sweeps every group against every length and every equipment filter, many
 * times over, because the builder samples: a rule that holds on one draw can
 * fail on the next. Exits non-zero on failure.
 */

import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  buildWorkout, slotAlternatives, slotOptions, openDay, pickFor, recommended, regionSequence, slotCounts, orderDay, repBucket,
  leadsWithCompound, dateKey, withAbs, planLength,
} from '../js/workout.js';
import { variantOf } from '../js/variants.js';
import { nextStop } from '../js/board.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LENGTHS = [4, 5, 6];
/* Must match EQUIPMENT_FILTERS in js/app.js. */
const FILTERS = ['All', 'Machine', 'Cable', 'Barbell', 'Dumbbell', 'Bodyweight'];
const LOADED = ['Machine', 'Cable', 'Barbell', 'Dumbbell'];
const DRAWS = 60;          // draws per group/length/filter
const MIN_DISTINCT = 40;   // distinct days per 200 rebuilds at length 6

const problems = [];
const seen = new Set();
/* One line per distinct failure: a sampling bug fires on most draws, and a
   thousand copies of it buries everything else. */
const note = (msg) => { if (!seen.has(msg)) { seen.add(msg); problems.push(msg); } };

const groupFiles = (await readdir(path.join(ROOT, 'js/data'))).filter((f) => f.endsWith('.js'));
const mods = [];
const core = await import(path.join(ROOT, 'js/data/core.js'));
for (const file of groupFiles) mods.push(withAbs(await import(path.join(ROOT, 'js/data', file)), core));
const lines = (ids) => new Set(ids.map(variantOf));

for (const mod of mods) {
  const { group, byId, exercises } = mod;
  const gid = group.id;
  /* Arms and Core have a plan of the owner's own: a fixed number of exercises
     per muscle, one muscle at a time, and no finisher. */
  const plan = group.day && Object.entries(group.day).flatMap(([r, n]) => Array(n).fill(r));
  const lengths = plan ? [planLength(group)] : LENGTHS;

  /* Slot allocation: every muscle is represented before any is doubled, and
     the shares add up to the length asked for. */
  for (const len of plan ? [] : LENGTHS) {
    const counts = slotCounts(group.regions, len, group.volume);
    const total = counts.reduce((a, b) => a + b, 0);
    if (total !== len) note(`${gid}/${len}: slots add up to ${total}, not ${len}`);
    if (counts.some((c) => c < 1)) {
      note(`${gid}/${len}: ${group.regions[counts.findIndex((c) => c < 1)]} gets no slot`);
    }
    if (Math.max(...counts) - Math.min(...counts) > 2) {
      note(`${gid}/${len}: lopsided split ${counts.join('/')} — check group.volume`);
    }
    if (regionSequence(group, len).length !== len) note(`${gid}/${len}: regionSequence length`);
  }

  for (const len of lengths) {
    for (const filter of FILTERS) {
      const where = `${gid}/${len}/${filter}`;
      for (let draw = 0; draw < DRAWS; draw++) {
        let items;
        try { items = buildWorkout(mod, filter, len); }
        catch (err) { note(`${where}: threw ${err.message}`); continue; }
        const day = items.map((it) => byId[it.id]);
        if (day.some((e) => !e)) { note(`${where}: produced an id no exercise has`); continue; }

        const bonus = items.filter((it) => it.finisher);
        const main = items.filter((it) => !it.finisher).map((it) => byId[it.id]);

        /* Length: the chosen number, plus the bonus on top of it. */
        if (main.length !== len) note(`${where}: ${main.length} exercises, expected ${len}`);
        if (lines(items.map((it) => it.id)).size !== items.length) {
          note(`${where}: an exercise and its variant in one day`);
        }

        /* The bodyweight finisher. Filtered to Bodyweight the day can legitimately
           use everything the group has, leaving none — see buildWorkout. */
        if (bonus.length > 1) note(`${where}: ${bonus.length} finishers`);
        if (bonus.length && !items[items.length - 1].finisher) note(`${where}: finisher is not last`);
        if (bonus.length && byId[bonus[0].id].equipment !== 'Bodyweight') {
          note(`${where}: finisher "${bonus[0].id}" is not a bodyweight movement`);
        }
        if (plan && bonus.length) note(`${where}: a planned day has a finisher`);
        if (plan && main.map((e) => e.target).join() !== plan.join()) note(`${where}: not in the plan's order: ${main.map((e) => e.target).join()}`);
        if (!plan && !bonus.length && filter !== 'Bodyweight') note(`${where}: no finisher`);

        /* Coverage: every muscle in the group gets trained. */
        const hit = new Set(main.map((e) => e.target));
        for (const region of plan ?? group.regions) {
          if (!hit.has(region)) note(`${where}: trains nothing for ${region}`);
        }

        /* Order: compounds lead, and no accessory is revisited once left. */
        let afterIsolation = false;
        for (const e of main) {
          if (e.pattern === 'isolation') afterIsolation = true;
          else if (afterIsolation && !plan) note(`${where}: compound "${e.id}" placed after isolation work`);
        }
        const blocks = [];
        for (const e of main.filter((x) => x.pattern === 'isolation')) {
          if (blocks[blocks.length - 1] !== e.target) blocks.push(e.target);
        }
        if (new Set(blocks).size !== blocks.length) {
          note(`${where}: accessory work returns to a muscle it already left (${blocks.join(' → ')})`);
        }

        /* A muscle's own slots run compound first, then heavier before lighter. */
        for (const region of hit) {
          const inRegion = main.filter((e) => e.target === region);
          const ranked = [...inRegion].sort((a, b) =>
            (a.pattern === 'compound' ? 0 : 1) - (b.pattern === 'compound' ? 0 : 1)
            || loadOf(a) - loadOf(b));
          if (inRegion.some((e, i) => e.id !== ranked[i].id)) {
            note(`${where}: ${region} slots are out of order`);
          }
        }

        /* Picking a day from scratch, in any order. The owner, December 28, 2026:
           one tag, on the best; never two variants together; nothing picked
           offered again in any variant. Four clips, or fewer only where the
           muscle has no other different exercise left. */
        for (const order of ['forward', 'random']) {
          let day = openDay(items);
          const turns = day.map((_, k) => k);
          if (order === 'random') turns.sort(() => Math.random() - 0.5);
          for (const i of turns) {
            const four = slotOptions(mod, day, i, filter);
            const at = `${where}: picking slot ${i + 1}`;
            const taken = lines(day.filter((it, k) => k !== i && !it.open).map((it) => it.id));
            const muscle = byId[day[i].id].target;
            const left = [...lines(exercises.filter((e) => e.target === muscle).map((e) => e.id))].filter((l) => !taken.has(l)).length;
            if (four.length !== (day[i].finisher ? 4 : Math.min(4, left))) note(`${at} shows ${four.length} clips, ${left} different ones left`);
            if (four.length < 2) note(`${at} leaves no choice (${muscle})`);
            if (lines(four.map((o) => o.e.id)).size !== four.length) note(`${at} shows two variants of one exercise`);
            if (four.some((o) => taken.has(variantOf(o.e.id)))) note(`${at} offers one already picked, or a variant of it`);
            if (four.filter((o) => o.top).length !== 1 || !four[0]?.top) note(`${at} must tag the first clip, and only that`);
            if (filter !== 'All' && !day[i].finisher && four[0]?.e.equipment !== filter
              && exercises.some((e) => e.target === muscle && e.equipment === filter && !taken.has(variantOf(e.id)))) note(`${at} does not lead with ${filter}`);
            if (!four.length) break;
            const { id } = four[Math.floor(Math.random() * four.length)].e;
            day = pickFor(mod, day, i, id, filter);
            if (day[i].id !== id || day[i].open) note(`${at}: the pick did not hold`);
            const again = slotOptions(mod, day, i, filter).map((o) => o.e.id).join();
            if (again !== four.map((o) => o.e.id).join()) note(`${at}: the clips change once one is picked`);
          }
          if (lines(day.map((it) => it.id)).size !== day.length) note(`${where}: a picked day holds two variants of one exercise`);
          if (day.some((it, k) => !it.finisher && byId[it.id].target !== byId[items[k].id].target)) note(`${where}: a pick changed a position's muscle`);
        }

        /* Swapping any slot must offer somewhere to go, and must include the
           current pick so repeated taps cycle rather than jumping. */
        for (let i = 0; i < items.length; i++) {
          const alts = slotAlternatives(mod, items, i);
          if (!alts.length) { note(`${where}: nothing to swap slot ${i + 1} for`); continue; }
          if (!alts.some((e) => e.id === items[i].id)) {
            note(`${where}: slot ${i + 1} swap list omits the current exercise, so it cannot cycle`);
          }
          if (items[i].finisher && alts.some((e) => e.equipment !== 'Bodyweight')) {
            note(`${where}: finisher swaps to non-bodyweight work`);
          }
          /* The chosen one is always among the clips, and none is in the day. */
          const ids = slotOptions(mod, items, i).map((o) => o.e.id);
          if (!ids.includes(items[i].id)) note(`${where}: slot ${i + 1} hides the chosen exercise`);
          if (items.some((it, k) => k !== i && lines(ids).has(variantOf(it.id)))) note(`${where}: slot ${i + 1} offers one already in the day`);
          /* A day built with no filter is made of recommendations, never chance. */
          const best = recommended(mod, items, i).map((e) => e.id);
          if (filter === 'All' && !best.includes(items[i].id)) {
            note(`${where}: built "${items[i].id}" into slot ${i + 1}, where it is not a top choice`);
          }
        }
      }
    }
  }

  /*
   * Properties of many draws rather than of one, because the builder samples
   * among the candidates that score near the top. Asserting these per draw is
   * wrong and was the first thing this file got wrong: the heavy anchor is a
   * scoring preference, so a single day is allowed to miss it.
   */
  const days = new Set();
  let spread = 0;
  let anchored = 0;
  /* A day is built around one heavy compound — but only muscles that lead with
     compounds can supply one, and abs and calves honestly cannot. */
  const wantsAnchor = group.regions.some((r) => leadsWithCompound(r, exercises)
    && exercises.some((e) => e.target === r && e.pattern === 'compound' && repBucket(e) === 'heavy'));
  for (let draw = 0; draw < 200; draw++) {
    const day = buildWorkout(mod, 'All', 6);
    days.add(day.map((it) => it.id).join(','));
    const kinds = new Set(day.map((it) => byId[it.id].equipment).filter((q) => LOADED.includes(q)));
    if (kinds.size >= 3) spread++;
    const main6 = day.filter((it) => !it.finisher).map((it) => byId[it.id]);
    if (main6.some((e) => e.pattern === 'compound' && repBucket(e) === 'heavy')) anchored++;
  }
  /* The ranking has to show in what is offered: where a muscle comes first in
     the day, the tag is on its researched first choice (or `late` choice), so
     long as no variant of it has been picked. */
  for (let draw = 0; draw < 200; draw++) {
    let day = openDay(buildWorkout(mod, 'All', 6));
    const met = new Set();
    for (let i = 0; i < day.length; i++) {
      const { target } = byId[day[i].id];
      const [best] = slotOptions(mod, day, i);
      if (!day[i].finisher && !met.has(target)) {
        const taken = lines(day.slice(0, i).map((it) => it.id));
        const lead = [group.best[target].first, group.best[target].late ?? []].map((ids) => ids.find((id) => !taken.has(variantOf(id))));
        if (!lead.includes(best.e.id)) note(`${gid}: slot ${i + 1} opens ${target} by recommending "${best.e.id}", not ${lead[0]}`);
        met.add(target);
      }
      day = pickFor(mod, day, i, best.e.id);
    }
  }
  /* Lower than it was: a machine press is a sound way to open shoulders. */
  if (!plan && wantsAnchor && anchored < 120) {
    note(`${gid}: only ${anchored / 2}% of days are anchored by a heavy compound`);
  }
  if (days.size < MIN_DISTINCT) {
    note(`${gid}: only ${days.size} distinct days in 200 rebuilds — Rebuild is not rebuilding`);
  }
  /* Low, because half of all good ab work is on a cable or on the floor. */
  if (spread < (plan?.length < 6 ? 25 : 50)) {
    note(`${gid}: only ${spread / 2}% of days use three or more kinds of equipment`);
  }
}

/* orderDay must not invent or lose exercises. */
{
  const mod = mods.find((m) => m.group.id === 'back') ?? mods[0];
  const picked = mod.exercises.slice(0, 6);
  const out = orderDay(picked, mod.group);
  if (out.length !== picked.length || new Set(out).size !== picked.length) {
    note('orderDay changed the contents of a day rather than only its order');
  }
}

/* The owner's plans, December 28, 2026. */
for (const [gid, want] of [['arms', 'biceps,biceps,biceps,biceps,triceps,triceps,triceps,triceps,forearms'], ['core', 'lower_abs,lower_abs,upper_abs,obliques']]) {
  const got = regionSequence(mods.find((m) => m.group.id === gid).group).join();
  if (got !== want) note(`${gid}: the plan is ${got}, expected ${want}`);
}

/* Which screen a pick leads to: the next in the sequence, picked before or not. */
{
  const day = (open) => [...open].map((c) => ({ open: c === 'o' }));
  for (const [open, from, want, filled] of [['xooo', 0, 1, true], ['xxxx', 0, 1], ['xxoo', 0, 1], ['xxxx', 3, 'all', true], ['xoxx', 3, 1, true], ['xxxx', 0, 'all', true]]) {
    const got = nextStop(day(open), from, filled);
    if (got !== want) note(`nextStop: from ${from} in ${open} goes to ${got}, expected ${want}`);
  }
}

/* A day is saved under the phone's own date. In India the hours before 5:30 am
   are still yesterday in UTC, which is how early days got the wrong date. */
{
  const tz = process.env.TZ;
  process.env.TZ = 'Asia/Kolkata';
  for (const [at, want] of [
    ['2026-12-28T00:00:00+05:30', '2026-12-28'],
    ['2026-12-28T05:29:00+05:30', '2026-12-28'],
    ['2027-01-01T02:00:00+05:30', '2027-01-01'],
    ['2026-12-28T23:59:00+05:30', '2026-12-28'],
  ]) {
    const got = dateKey(new Date(at));
    if (got !== want) note(`dateKey: ${at} saved as ${got}, expected ${want}`);
  }
  if (tz === undefined) delete process.env.TZ; else process.env.TZ = tz;
}

function loadOf(e) {
  const RANK = { heavy: 0, moderate: 1, high: 2 };
  return RANK[repBucket(e)];
}

if (problems.length) {
  console.error(`FAILED — ${problems.length} problem(s):\n` + problems.map((p) => `  - ${p}`).join('\n'));
  process.exit(1);
}
console.log(`OK — day builder holds for ${mods.length} groups × ${LENGTHS.length} lengths × ${FILTERS.length} filters.`);
