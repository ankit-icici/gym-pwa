import { createAnatomy, MUSCLES } from './anatomy.js';
import { buildWorkout, planLength, withAbs, openDay, pickFor, dateKey } from './workout.js';
import { searchExercises } from './search.js';
import { swapsHtml, dayHtml, showPick, showStop, firstOpen, nextStop, kitOf } from './board.js';
import { focusOn } from './focus.js';
import { variantOf } from './variants.js';
import { mountHome } from './home.js';

/* ============================================================
   Muscle-group registry.
   To add a group: write js/data/<id>.js in the shape of back.js, drop its
   demonstration photos in img/lift/, and flip `ready` here.
   ============================================================ */
const REGISTRY = [
  { id: 'back',      name: 'Back',      ready: true, load: () => import('./data/back.js') },
  { id: 'chest',     name: 'Chest',     ready: true, load: () => import('./data/chest.js') },
  { id: 'shoulders', name: 'Shoulders', ready: true, load: () => import('./data/shoulders.js') },
  { id: 'arms',      name: 'Arms',      ready: true, load: () => import('./data/arms.js') },
  { id: 'legs',      name: 'Legs',      ready: true, load: () => import('./data/legs.js') },
  { id: 'core',      name: 'Core',      ready: true, load: () => import('./data/core.js') },
];

const EQUIPMENT_FILTERS = ['All', 'Machine', 'Cable', 'Barbell', 'Dumbbell', 'Bodyweight'];
/* Session lengths offered. The default is one exercise per target area —
   fewer means dropping a region, in priority order. */
const LENGTHS = [4, 5, 6];

/* ============================================================
   Storage — small, forgiving, never throws in private mode.
   ============================================================ */
const store = {
  get(k, fallback) {
    try { const v = localStorage.getItem(k); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota or private mode */ } },
};

/* ============================================================
   Theme — dark unless changed; "auto" follows the phone. index.html sets the
   same attribute before first paint, so a light phone never flashes dark.
   ============================================================ */
const THEMES = ['dark', 'light', 'auto'];
const THEME_ICON = { dark: 'moon', light: 'sun', auto: 'auto' };
const prefersLight = matchMedia('(prefers-color-scheme: light)');
let theme = store.get('gym.theme', 'dark');
if (!THEMES.includes(theme)) theme = 'dark';

function applyTheme() {
  const light = theme === 'light' || (theme === 'auto' && prefersLight.matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  // The home screen and a day are dark in both themes, up to the very top.
  const top = light && !['home', 'workout'].includes(document.body.dataset.screen) ? '#f0f3f0' : '#0b1612';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', top);
}
applyTheme();
prefersLight.addEventListener('change', applyTheme);

/* ============================================================
   Icons
   ============================================================ */
const ICON = {
  back: '<path d="M15 18l-6-6 6-6"/>',
  chevron: '<path d="M9 18l6-6-6-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>',
  auto: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8.5 21h7M12 17v4"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const svgIcon = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;

/* ============================================================
   The demonstration player.
   Two photographs of a real lifter — starting position and peak — cross-faded
   on a loop. One active player at a time; released on every route change.
   ============================================================ */
let player = null;
let stopHome = () => {};
let shownDay = null;    // the group whose day is on screen
let drawnAt = 0;        // when the screen was last drawn
let building = false;   // a day has just been asked for
let moveOn = 0;         // the timer that leaves a position once it is picked
let filled = false;     // whether that pick filled a position that was open
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function releaseMedia() {
  if (player) { clearInterval(player.timer); player = null; }
  stopHome(); stopHome = () => {};
  shownDay = null;
  stayHere();
}

function mountPlayer(box, e, demo) {
  const imgs = box.querySelectorAll('.demo-img');
  const label = box.querySelector('.pose-label');
  const btn = box.querySelector('[data-play]');
  let frame = 0;
  let playing = !reducedMotion.matches;

  const show = (f) => {
    frame = f;
    imgs[0].classList.toggle('is-active', f === 0);
    imgs[1].classList.toggle('is-active', f === 1);
    if (label) label.textContent = f === 0 ? 'Start' : 'Peak';
  };
  const tick = () => show(frame === 0 ? 1 : 0);

  const start = () => {
    clearInterval(player.timer);
    player.timer = setInterval(tick, 1500);
  };
  player = { timer: 0 };
  if (playing) start(); else show(1);

  btn?.addEventListener('click', () => {
    playing = !playing;
    btn.innerHTML = svgIcon(playing ? 'pause' : 'play');
    btn.setAttribute('aria-label', playing ? 'Pause' : 'Play');
    if (playing) start(); else clearInterval(player.timer);
  });
  // Tapping the photo steps between positions and pauses for study.
  imgs.forEach((im) => im.addEventListener('click', () => {
    playing = false;
    clearInterval(player.timer);
    if (btn) { btn.innerHTML = svgIcon('play'); btn.setAttribute('aria-label', 'Play'); }
    tick();
  }));
}

const demoMarkup = (demo, e, { label = true } = {}) => `
  <img class="demo-img is-active" src="${demo(e.id, 0)}" alt="${e.name}, starting position" decoding="async">
  <img class="demo-img" src="${demo(e.id, 1)}" alt="${e.name}, peak position" decoding="async">
  ${label ? '<div class="pose-label">Start</div>' : ''}`;

const lengthFor = (mod) => planLength(mod.group) || lenOf(mod.group.id);
const lenOf = (gid) => {
  const saved = store.get(`gym.len.${gid}`, 6);
  return Math.min(Math.max(saved, LENGTHS[0]), LENGTHS[LENGTHS.length - 1]);
};

const workoutKey = (gid) => `gym.workout.${gid}`;
/** `at` is when the day was last touched, so home can offer the latest one. */
const saveWorkout = (gid, w) => store.set(workoutKey(gid), { ...w, at: Date.now() });

/* Once, on the first start of this version: days older versions left make way.
   That is a day from before exercises were picked four at a time (the app chose
   it, not the user), or an Arms or Core day from before their plans. One ticked
   in the last 12 hours is being trained, so it stays until it is reset. */
if (store.get('gym.daysTidied', 0) !== 28) {
  const PICKING_SINCE = Date.parse('2026-12-28T21:18:00+05:30');
  const SIZE = { arms: 9, core: 4 };
  for (const { id } of REGISTRY) {
    const w = store.get(workoutKey(id), null);
    if (w === null) continue;
    if (!Array.isArray(w.items)) { try { localStorage.removeItem(workoutKey(id)); } catch { /* ignore */ } continue; } // unreadable
    const at = w.at ?? 0;
    const chosenByApp = w.items.every((it) => !it.open) && (!w.picked || w.date < '2026-12-28' || at < PICKING_SINCE);
    const old = chosenByApp || (SIZE[id] && w.items.length !== SIZE[id]);
    const training = doneCount(w) > 0 && Date.now() - at < 12 * 36e5;
    if (old && !training) { try { localStorage.removeItem(workoutKey(id)); } catch { /* ignore */ } }
  }
  store.set('gym.daysTidied', 28);
}

/* Once more, for v30, which moved a few exercises to another muscle. A position
   still to be picked takes its muscle from its stand-in, so it gets one of the
   muscle it was for. The barbell pullover left Back for Chest: where it was
   picked and is still to do, that position is picked again. */
if (store.get('gym.musclesMoved', 0) !== 30) {
  const LATS = ['straight-arm-pulldown', 'wide-grip-lat-pulldown', 'pull-up', 'machine-high-row'];
  const QUADS = ['leg-extension', 'bulgarian-split-squat', 'barbell-squat', 'leg-press'];
  const TRAPS = ['dumbbell-shrug', 'sumo-high-pull', 'scapular-pull-up'];
  const WAS = {
    back: {
      'barbell-pullover': LATS,
      'iso-lateral-machine-row': LATS,
      'machine-high-row': ['chest-supported-t-bar-row', 'seated-cable-row', 'bent-over-barbell-row', 'inverted-row'],
    },
    legs: { 'bodyweight-walking-lunge': QUADS, 'barbell-step-up': QUADS },
    shoulders: {
      'upright-cable-row': TRAPS,
      'dumbbell-upright-row': TRAPS,
      'seated-cable-lateral-raise': ['dumbbell-lateral-raise', 'upright-barbell-row', 'lateral-to-front-raise', 'dumbbell-scaption'],
    },
  };
  for (const gid of Object.keys(WAS)) {
    const w = store.get(workoutKey(gid), null);
    if (!Array.isArray(w?.items)) continue;
    const size = w.items.length;
    if (gid === 'back') w.items = w.items.filter((it) => it.id !== 'barbell-pullover' || !it.done);
    let moved = w.items.length !== size;
    w.items.forEach((it, i) => {
      const others = WAS[gid][it.id];
      if (!others || it.finisher || it.done || !(it.open || it.id === 'barbell-pullover')) return;
      const has = new Set(w.items.filter((_, k) => k !== i).map((x) => variantOf(x.id)));
      w.items[i] = { id: others.find((id) => !has.has(variantOf(id))) ?? others[0], done: false, open: true };
      moved = true;
    });
    if (moved) store.set(workoutKey(gid), w);
  }
  store.set('gym.musclesMoved', 30);
}

/** Saved workouts can reference exercises that no longer exist after an
    update; silently drop those instead of crashing on them. */
function loadWorkout(gid, byId = null) {
  const w = store.get(workoutKey(gid), null);
  if (!w) return null;
  if (byId) {
    w.items = w.items.filter((it) => byId[it.id]);
    if (!w.items.length) return null;
  }
  return w;
}

/* ============================================================
   Router
   ============================================================ */
const root = document.getElementById('app');
const barEl = document.getElementById('bar');
const cache = new Map();

async function loadGroup(id) {
  if (cache.has(id)) return cache.get(id);
  const entry = REGISTRY.find((g) => g.id === id);
  if (!entry?.ready) return null;
  // Every other day can end on Core's bodyweight work.
  const [own, core] = await Promise.all([entry.load(), import('./data/core.js')]);
  const mod = withAbs(own, core);
  cache.set(id, mod);
  return mod;
}

function parseRoute() {
  const h = location.hash.replace(/^#\/?/, '');
  const p = h.split('/').filter(Boolean);
  if (p[0] === 'g' && p[2] === 'e') return { name: 'detail', group: p[1], exercise: p[3] };
  if (p[0] === 'g') return { name: 'group', group: p[1] };
  if (p[0] === 's') return { name: 'search' };
  if (p[0] === 'w') return { name: 'workout', group: p[1], stop: p[2] }; // 1, 2 … or all
  return { name: 'home' };
}

/*
 * Navigation.
 *
 * Every forward move PUSHES a history entry and every back move POPS one, so
 * the browser's own back — the swipe gesture on a phone, the system back
 * button on Android — always lands on the screen you actually came from.
 *
 * Assigning location.hash for "back" was the bug this replaces: it pushed a
 * new entry, so the stack grew on every back tap and a swipe bounced you
 * forward again.
 *
 * `depth` counts how many screens deep this history entry is, which is how we
 * tell "the user navigated here" from "the user opened a link straight to
 * here" — going back out of the latter would leave the app entirely.
 */
const depth = () => history.state?.depth ?? 0;

/* Where each screen in the stack was scrolled to, by depth. The browser's own
   restoring is switched off: screens are redrawn after it would have run. */
history.scrollRestoration = 'manual';
const places = [];
let shownDepth = 0;

function go(hash) {
  if (hash === location.hash) return;
  history.pushState({ depth: depth() + 1 }, '', hash);
  render();
}

/** Replace the current entry — for redirects that should not be revisitable. */
function goReplace(hash) {
  history.replaceState({ depth: depth() }, '', hash);
  render();
}

/**
 * Step back one screen. Uses real history when we have some, so the user
 * returns to wherever they actually came from (an exercise opened from a
 * workout goes back to that workout, not to the exercise list). Falls back to
 * the parent screen when this is the first page of the session.
 */
function goBack(parentHash) {
  if (depth() > 0) history.back();
  else goReplace(parentHash);
}

function setBar(title, { back = null, home = false, note = '' } = {}) {
  barEl.innerHTML = `
    <div class="bar-in">
      ${back ? `<button class="icon-btn" data-back="${back}" aria-label="Go back">${svgIcon('back')}</button>` : ''}
      ${title ? `<h1 class="bar-title ${back ? '' : 'is-mark'}">${title}</h1>` : ''}
      ${note ? `<p class="bar-note" data-day-line>${note}</p>` : ''}
      ${home ? `<button class="icon-btn" data-theme-toggle aria-label="Theme: ${theme}. Tap to change.">${svgIcon(THEME_ICON[theme])}</button>
        <button class="icon-btn" data-go="#/s" aria-label="Search all exercises">${svgIcon('search')}</button>` : ''}
    </div>`;
}

/* ============================================================
   Screens
   ============================================================ */
/** How far a day is, in the same words everywhere: picked until every position is, then done. */
const progress = (w, finished = 'Finished') => {
  const total = w.items.length;
  const open = w.items.filter((it) => it.open).length;
  if (open) return `${total - open} of ${total} picked`;
  return doneCount(w) === total ? finished : `${doneCount(w)} of ${total} done`;
};

/* Switching to a new version, on the home screen only: a day, a list or an
   open question is never disturbed. Someone using home keeps it until they put
   the app away or come back to home. */
let newVersion = false;
let homeTouched = false;
for (const type of ['pointerdown', 'keydown']) addEventListener(type, () => { homeTouched = true; }, true);
function switchVersion() {
  if (!newVersion || document.body.dataset.screen !== 'home') return false;
  // Just after a deploy GitHub may answer old and new in turn: no flip-flop.
  if (Math.abs(Date.now() - store.get('gym.switchedAt', 0)) < 3e5) return false;
  store.set('gym.switchedAt', Date.now());
  newVersion = false;
  location.reload();
  return true;
}

let onStage = -1; // the group last looked at, so coming back finds it there

function screenHome() {
  setBar('The Forge', { home: true });
  const groups = REGISTRY.filter((g) => g.ready).map((g) => {
    const w = loadWorkout(g.id);
    // Nothing to come back to until a pick is made. After that the day stays,
    // however old, until the user resets it (the owner, December 28, 2026).
    const over = !w || w.items.every((it) => it.open);
    return { ...g, at: w?.at ?? 0, day: over ? null : { set: w.items.every((it) => !it.open), done: doneCount(w), total: w.items.length, line: progress(w) } };
  });
  homeTouched = false;
  if (switchVersion()) return;
  // The unfinished day touched last is on stage first. Every other saved day
  // shows under its own icon, one tap away.
  const live = groups.filter((g) => g.day && g.day.done < g.day.total).sort((x, y) => y.at - x.at || y.day.done - x.day.done)[0];
  stopHome = mountHome(root, groups, {
    first: onStage >= 0 ? onStage : Math.max(0, groups.indexOf(live)),
    // It plays through the groups on opening, but stays put for an unfinished
    // day and for anyone coming back to it.
    still: reducedMotion.matches || onStage >= 0 || !!live,
    onShow: (i) => { onStage = i; },
  });
  renderInstallHint();
}

async function screenSearch() {
  setBar('Search', { back: '#/' });
  root.innerHTML = `
    <div class="wrap">
      <div class="search" role="search">
        ${svgIcon('search')}
        <input type="search" data-search value="${esc(query)}" placeholder="Exercise or muscle" aria-label="Search all exercises"
          autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        <button class="search-clear" data-search-clear aria-label="Clear search" ${query ? '' : 'hidden'}>${svgIcon('close')}</button>
      </div>
      <div id="search-results" aria-live="polite"></div>
    </div>`;
  showResults();
  if (!query.trim()) root.querySelector('[data-search]').focus();
}

/* ============================================================
   Search — across every group.
   Typing re-renders the results in place and never touches history, like
   every other in-page control. The query outlives the screen, so opening a
   result and coming back finds the list where it was left.
   ============================================================ */
let query = '';

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function showResults() {
  const box = document.getElementById('search-results');
  if (!box) return;
  const q = query;
  const mods = await Promise.all(REGISTRY.filter((g) => g.ready).map((g) => loadGroup(g.id)));
  if (q !== query || !document.getElementById('search-results')) return; // typed on, or left
  // Nothing typed yet: every muscle, one tap from its exercises.
  if (!q.trim()) {
    box.innerHTML = mods.map(({ group }) => `
      <div class="find"><h3>${group.name}</h3><div>${group.regions.map((r) => `<button class="chip" data-find="${MUSCLES[r].name}">${MUSCLES[r].name}</button>`).join('')}</div></div>`).join('');
    return;
  }
  const results = searchExercises(mods, q, MUSCLES);
  const demoOf = new Map(mods.map((m) => [m.group.id, m.demo]));

  box.innerHTML = results.length ? `
    <div class="section"><h3>Results</h3><span>${results.length}</span></div>
    <div class="rows">${results.map(({ group, e }) => exerciseCard(group.id, e, demoOf.get(group.id), group.name)).join('')}</div>`
    : `<div class="empty"><div class="e-t">No exercise matches “${esc(q.trim())}”</div><div class="e-s">Try fewer words, or the muscle — “lats”, “quads”.</div></div>`;
}

/* Compound or isolation, in the words a gym floor uses. */
const patternLabel = (e) => (e.pattern === 'compound' ? 'Compound' : 'Isolation');

function exerciseCard(gid, e, demo, groupName = '') {
  return `<button class="row" data-go="#/g/${gid}/e/${e.id}">
    <span class="ph row-ph" ${focusOn(e.id)}><img src="${demo(e.id, 1)}" alt="" loading="lazy" decoding="async"></span>
    <span class="row-body">
      <span class="row-name">${e.name}</span>
      <span class="row-sub">${groupName ? `${MUSCLES[e.target].name}, ` : ''}${groupName ? kitOf(e).toLowerCase() : kitOf(e)}, ${patternLabel(e).toLowerCase()}</span>
      <span class="row-sub">${e.setsReps}</span>
    </span>
  </button>`;
}

async function screenGroup(gid) {
  const mod = await loadGroup(gid);
  if (!mod) return goReplace('#/');
  const { group, exercises, demo } = mod;
  setBar('', { back: '#/' });

  const filter = store.get(`gym.filter.${gid}`, 'All');
  const len = lengthFor(mod);
  const w = loadWorkout(gid, mod.byId);
  const picked = w?.items.some((it) => !it.open);
  const shown = exercises.filter((e) => filter === 'All' || e.equipment === filter);

  root.innerHTML = `
    <div class="wrap">
      <header class="lead"><h1>${group.name}</h1><p>${group.tagline}.</p></header>
      <div class="chips" role="group" aria-label="Filter by equipment">
        ${EQUIPMENT_FILTERS.map((f) => `<button class="chip" data-filter="${f}" aria-pressed="${f === filter}">${f}</button>`).join('')}
      </div>
      ${group.regions.map((region) => {
        const list = shown.filter((e) => e.target === region);
        return !list.length ? '' : `
          <div class="section"><h3>${MUSCLES[region].name}</h3><span>${list.length}</span></div>
          <div class="rows">${list.map((e) => exerciseCard(gid, e, demo)).join('')}</div>`;
      }).join('')}
      ${shown.length ? '' : '<div class="empty"><div class="e-t">Nothing with that equipment</div><div class="e-s">Try another filter.</div></div>'}
    </div>
    <div class="dock">
      ${picked || group.day ? '' : `<div class="seg" role="group" aria-label="Exercises per session">
        <span class="seg-label">Exercises</span>
        ${LENGTHS.map((n) => `<button class="seg-btn" data-len="${n}" aria-pressed="${n === len}">${n}</button>`).join('')}
      </div>`}
      ${picked ? `<button class="btn go" data-go="#/w/${gid}"><span>${w.items.every((it) => !it.open) ? 'Your' : 'Continue'} ${group.name} Day<small>${progress(w)}</small></span></button>`
    : `<button class="btn" data-build="${gid}">Build ${group.name} Day</button>`}
    </div>`;
}

/* Exercises whose long list of replacements was opened, so it still is on return. */
const allSwaps = new Set();

async function screenDetail(gid, eid) {
  const mod = await loadGroup(gid);
  const e = mod?.byId[eid];
  if (!e) return goReplace(`#/g/${gid}`);
  const { demo } = mod;
  setBar('', { back: `#/g/${gid}` });
  const m = MUSCLES[e.target];

  root.innerHTML = `
    <div class="ph stage" id="demo-box">
      ${demoMarkup(demo, e)}
      <button class="play-toggle" data-play aria-label="Pause">${svgIcon(reducedMotion.matches ? 'play' : 'pause')}</button>
    </div>
    <div class="wrap">
      <header class="lead"><h1>${e.name}</h1><p>${e.setsReps.replace(' × ', ' sets of ')}${/\d$/.test(e.setsReps) ? ' reps' : ''}</p></header>
      <dl class="facts">
        <div><dt>Equipment</dt><dd>${kitOf(e)}</dd></div>
        <div><dt>Type</dt><dd>${patternLabel(e)}</dd></div>
        <div><dt>Level</dt><dd>${e.level}</dd></div>
      </dl>
      <div class="muscle">
        <span data-anat-big="${e.target}"></span>
        <div><h3>${m.name}</h3><p>${m.blurb}</p>
          ${e.secondary?.length ? `<p class="also">Also works ${e.secondary.map((sx) => (MUSCLES[sx]?.name ?? sx).toLowerCase()).join(', ')}.</p>` : ''}</div>
      </div>
      <div class="section"><h3>Form cues</h3></div>
      <ul class="cues">${e.cues.map((c) => `<li>${c}</li>`).join('')}</ul>
    </div>
    ${swapsHtml(mod, e.id, gid, allSwaps.has(e.id))}`;

  hydrateAnatomy(mod);
  mountPlayer(document.getElementById('demo-box'), e, demo);
}

async function screenWorkout(gid) {
  const mod = await loadGroup(gid);
  if (!mod) return goReplace('#/');
  const { group, byId } = mod;

  let w = loadWorkout(gid, byId);
  if (!w) {
    const filter = store.get(`gym.filter.${gid}`, 'All');
    w = { date: dateKey(), filter, items: openDay(buildWorkout(mod, filter, lengthFor(mod))) };
    saveWorkout(gid, w);
  }
  setBar(`${group.name} Day`, { back: '#/', note: progress(w, 'Session complete') });
  root.innerHTML = dayHtml(mod, w, gid, svgIcon);

  /* Every position is a screen of its own, so back steps through them. The
     address says which one; without one, a day opens where there is something
     to do. `day` remembers where in the history this day began. */
  const at = stopOf(w.items) ?? firstOpen(w.items);
  history.replaceState({ ...history.state, depth: depth(), day: history.state?.day ?? depth() }, '', dayHash(gid, at));
  shownDay = gid;
  return at;
}

const dayHash = (gid, stop) => `#/w/${gid}/${stop === 'all' ? stop : stop + 1}`;

/** The screen of the day the address asks for, or null when there is no such screen. */
function stopOf(items) {
  const { stop } = parseRoute();
  if (stop === 'all') return items.every((it) => !it.open) ? 'all' : null;
  return items[stop - 1] ? stop - 1 : null;
}

let landing = ''; // the address to put in place of the one a jump back lands on

/** `jump`: chosen by its number, which takes the place of the screen it leaves,
    so tapping about never fills the history. `one`: Change on the full day, for
    that one exercise only, so its pick leads back there. */
function goStop(gid, stop, { jump = false, one = false } = {}) {
  stayHere();
  const hash = dayHash(gid, stop);
  const { day } = history.state;
  if (stop !== 'all') {
    if (hash === location.hash) return;
    // `from` is the address one step back: going there again is a step back, or
    // the same screen would sit in the history twice and a back press do nothing.
    if (jump && history.state.from === hash) { history.back(); return; }
    if (jump && parseRoute().stop !== 'all') history.replaceState({ ...history.state, one }, '', hash);
    else history.pushState({ depth: depth() + 1, day, one, from: location.hash }, '', hash);
    render();
    return;
  }
  // The whole day takes the place of the picking, so back from it leaves the day.
  if (depth() === day) { history.replaceState({ depth: day, day }, '', hash); render(); return; }
  landing = hash;
  history.go(day - depth());
}

/* Attach the anatomy maps the markup asked for. */
function hydrateAnatomy(mod) {
  for (const host of root.querySelectorAll('[data-anat-big]')) {
    const e = mod.byId[parseRoute().exercise];
    host.appendChild(createAnatomy(host.dataset.anatBig, e?.secondary ?? []));
  }
}

/* ============================================================
   Install hint (Chrome fires an event; iOS needs a nudge)
   ============================================================ */
let deferredPrompt = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; renderInstallHint(); });

function renderInstallHint() {
  const slot = document.getElementById('install-slot');
  if (!slot) return;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone || store.get('gym.installDismissed', false)) return;

  const iOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  // Chrome decides late: its place is kept, so the button above never moves.
  slot.classList.toggle('is-kept', 'onbeforeinstallprompt' in window);
  slot.innerHTML = '';
  if (!deferredPrompt && !iOS) return;

  slot.innerHTML = `
    <div class="install">
      <span>${iOS && !deferredPrompt ? 'Tap Share, then “Add to Home Screen”' : 'Works offline once installed'}</span>
      ${deferredPrompt ? '<button data-install>Install</button>' : `<button class="icon-btn" data-dismiss-install aria-label="Dismiss">${svgIcon('close')}</button>`}
    </div>`;
}

/* ============================================================
   Asking before a day is lost.
   Resolves true only when the user taps the confirm button. Escape, a tap
   outside and the phone's back all mean "keep it".
   ============================================================ */
let asking = null;      // { settle } while a question is open
let answeredAt = -1e9;  // so a double tap on an answer cannot hit the page behind

function askFirst({ title, text, yes }) {
  if (asking) return Promise.resolve(false);
  const dlg = document.createElement('dialog');
  if (!dlg.showModal) return Promise.resolve(confirm(`${title}\n\n${text}`)); // old iPhones
  dlg.className = 'ask';
  dlg.setAttribute('aria-labelledby', 'ask-title');
  dlg.setAttribute('aria-describedby', 'ask-text');
  dlg.innerHTML = `
    <div class="ask-in">
      <h2 id="ask-title">${title}</h2>
      <p id="ask-text">${text}</p>
      <div class="btn-row">
        <button class="btn btn-ghost" data-ask="no">Keep it</button>
        <button class="btn" data-ask="yes">${yes}</button>
      </div>
    </div>`;
  document.body.appendChild(dlg);
  const openedAt = performance.now();
  return new Promise((resolve) => {
    // Settles at once rather than on the dialog's own close event, which can
    // arrive late: until it did, the next tap on Clear or Pick again was ignored.
    const settle = (answer) => {
      if (asking?.settle !== settle) return;
      asking = null;
      answeredAt = performance.now();
      dlg.close();
      dlg.remove();
      resolve(answer);
    };
    asking = { settle };
    dlg.addEventListener('click', (ev) => {
      ev.stopPropagation();
      // The second half of a double tap must not answer the question.
      if (performance.now() - openedAt < 350) return;
      const answer = ev.target.closest('[data-ask]')?.dataset.ask;
      if (answer || ev.target === dlg) settle(answer === 'yes');
    });
    dlg.addEventListener('close', () => settle(false)); // Escape, Android back
    dlg.showModal();
  });
}

const stayHere = () => { clearTimeout(moveOn); moveOn = 0; };

function doneCount(w) { return w?.items.filter((i) => i.done).length ?? 0; }

/* ============================================================
   Global event wiring
   ============================================================ */
document.addEventListener('click', async (ev) => {
  if (performance.now() - answeredAt < 350) return;
  // The second half of a double tap on home must not pick or tick unseen.
  if (performance.now() - drawnAt < 400 && ev.target.closest('.day')) return;
  const back = ev.target.closest('[data-back]');
  if (back) { goBack(back.dataset.back); return; }

  const nav = ev.target.closest('[data-go]');
  if (nav) {
    tapped = nav.classList.contains('ph') ? nav : nav.querySelector('.ph, .clip-ph');
    go(nav.dataset.go);
    return;
  }

  const toggle = ev.target.closest('[data-theme-toggle]');
  if (toggle) {
    theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
    store.set('gym.theme', theme);
    applyTheme();
    toggle.innerHTML = svgIcon(THEME_ICON[theme]);
    toggle.setAttribute('aria-label', `Theme: ${theme}. Tap to change.`);
    return;
  }

  if (ev.target.closest('[data-search-clear]')) {
    query = '';
    const input = root.querySelector('[data-search]');
    input.value = '';
    root.querySelector('[data-search-clear]').hidden = true;
    showResults();
    input.focus();
    return;
  }

  const find = ev.target.closest('[data-find]');
  if (find) {
    query = find.dataset.find;
    root.querySelector('[data-search]').value = query;
    root.querySelector('[data-search-clear]').hidden = false;
    showResults();
    window.scrollTo(0, 0);
    return;
  }

  const len = ev.target.closest('[data-len]');
  if (len) {
    store.set(`gym.len.${len.dataset.lenFor ?? parseRoute().group}`, +len.dataset.len);
    // Redrawing would lose the scroll place, so only the mark moves.
    for (const b of len.parentElement.querySelectorAll('[data-len]')) b.setAttribute('aria-pressed', b === len);
    return;
  }

  const chip = ev.target.closest('[data-filter]');
  if (chip) {
    const gid = parseRoute().group;
    store.set(`gym.filter.${gid}`, chip.dataset.filter);
    render();
    return;
  }

  const build = ev.target.closest('[data-build]');
  if (build) {
    if (building) return; // the second half of a double tap
    building = true;
    setTimeout(() => { building = false; }, 600);
    const gid = build.dataset.build;
    const mod = await loadGroup(gid);
    const filter = store.get(`gym.filter.${gid}`, 'All');
    saveWorkout(gid, {
      date: dateKey(), filter,
      items: openDay(buildWorkout(mod, filter, lengthFor(mod))),
    });
    go(dayHash(gid, 0));
    return;
  }

  const jump = ev.target.closest('[data-num]');
  if (jump) { goStop(parseRoute().group, jump.dataset.num === 'all' ? 'all' : +jump.dataset.num, { jump: true }); return; }

  const more = ev.target.closest('[data-all-swaps]');
  if (more) {
    const id = more.dataset.allSwaps;
    allSwaps.add(id);
    const { group } = parseRoute();
    const box = more.closest('.swaps');
    const shown = box.querySelectorAll('[data-swap]').length;
    box.outerHTML = swapsHtml(cache.get(group), id, group, true);
    root.querySelectorAll('[data-swap]')[shown]?.focus({ preventScroll: true });
    return;
  }

  const change = ev.target.closest('[data-change]');
  if (change) { goStop(parseRoute().group, +change.dataset.change, { one: true }); return; }

  const pick = ev.target.closest('[data-pick]');
  const tick = ev.target.closest('[data-tick]');
  if (tick || pick) {
    const gid = parseRoute().group;
    const mod = await loadGroup(gid);
    const w = loadWorkout(gid, mod?.byId);
    if (!mod || !w) return;
    if (pick) {
      const i = +pick.dataset.at;
      // Tapping the same clip again does not restart the wait.
      if (moveOn && !w.items[i].open && w.items[i].id === pick.dataset.pick) return;
      // Choosing again before the screen moves is still the same pick.
      filled = !!w.items[i].open || (!!moveOn && filled);
      w.items = pickFor(mod, w.items, i, pick.dataset.pick, w.filter);
      w.picked = true; // a day the user shaped is asked about before it goes
      saveWorkout(gid, w);
      showPick(root, mod, w, i, gid, svgIcon);
      // The mark is seen first, then the next position comes in.
      clearTimeout(moveOn);
      const next = history.state?.one ? firstOpen(w.items) : nextStop(w.items, i, filled);
      moveOn = setTimeout(() => goStop(gid, next), 450);
    } else {
      const i = +tick.dataset.tick;
      const on = w.items[i].done = !w.items[i].done;
      saveWorkout(gid, w);
      // Changed in place: a redraw would replay every other tick's animation.
      tick.setAttribute('aria-pressed', on);
      tick.setAttribute('aria-label', `Mark ${mod.byId[w.items[i].id].name} ${on ? 'not done' : 'done'}`);
      tick.classList.toggle('just', on);
      tick.closest('.clip').classList.toggle('is-done', on);
    }
    barEl.querySelector('[data-day-line]').textContent = progress(w, 'Session complete');
    return;
  }

  const regen = ev.target.closest('[data-regen]');
  if (regen) {
    const gid = regen.dataset.regen;
    const mod = await loadGroup(gid);
    const cur = loadWorkout(gid, mod.byId);
    const filter = store.get(`gym.filter.${gid}`, 'All');
    // A finished day has nothing left to lose.
    const ticked = doneCount(cur);
    if (cur && ticked < cur.items.length && !await askFirst({
      title: `Reset your ${mod.group.name} Day?`,
      text: ticked
        ? `You have ticked ${ticked} of ${cur.items.length}. Your exercises and ticks are cleared, and you pick again from the first exercise.`
        : 'Your exercises are cleared, and you pick again from the first one.',
      yes: 'Reset',
    })) return;
    saveWorkout(gid, {
      date: dateKey(), filter,
      items: openDay(buildWorkout(mod, filter, lengthFor(mod))),
    });
    releaseMedia(); // so it is drawn afresh, not moved to
    goReplace(dayHash(gid, 0));
    return;
  }

  if (ev.target.closest('[data-install]') && deferredPrompt) {
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    renderInstallHint();
    return;
  }
  if (ev.target.closest('[data-dismiss-install]')) {
    store.set('gym.installDismissed', true);
    document.getElementById('install-slot').innerHTML = '';
  }
});

document.addEventListener('input', (ev) => {
  if (!ev.target.matches('[data-search]')) return;
  query = ev.target.value;
  root.querySelector('[data-search-clear]').hidden = !query;
  showResults();
});

// Enter closes the phone keyboard so the results can be seen.
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Enter' && ev.target.matches('[data-search]')) ev.target.blur();
});

addEventListener('scroll', () => {
  barEl.classList.toggle('is-stuck', scrollY > 4);
}, { passive: true });

/* ============================================================
   Boot
   ============================================================ */
/* Each screen fades in, and a photograph that was tapped grows into the
   exercise screen. Only the photograph uses a view transition: the browser
   ignores taps on whatever one is moving, so a whole screen must never be in
   it. Browsers without view transitions simply open the screen. */
async function render({ back = false, instant = false } = {}) {
  places[shownDepth] = scrollY; // still the screen being left
  shownDepth = depth();
  const top = back ? places[shownDepth] ?? null : null;
  // From one screen of a day to another: it slides across, nothing is redrawn.
  const r = parseRoute();
  if (r.name === 'workout' && r.group === shownDay) {
    const at = stopOf(loadWorkout(r.group, cache.get(r.group).byId)?.items ?? []);
    if (at !== null) {
      stayHere();
      asking?.settle(false);
      tapped = null;
      showStop(root, at, { slide: !instant && !reducedMotion.matches, top: top ?? 0 });
      return;
    }
  }
  const from = tapped; tapped = null;
  const grow = from?.isConnected && parseRoute().name === 'detail' && document.startViewTransition && !reducedMotion.matches;
  if (!grow) {
    await draw(top);
    if (!instant && !reducedMotion.matches) {
      root.animate?.([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: 'cubic-bezier(.16, 1, .3, 1)' });
    }
    return;
  }
  from.style.viewTransitionName = 'photo';
  const vt = document.startViewTransition(async () => {
    from.style.viewTransitionName = '';
    await draw(top);
    const stage = document.getElementById('demo-box');
    if (stage) stage.style.viewTransitionName = 'photo';
  });
  vt.ready.catch(() => {}); // skipped when another move starts first
  vt.finished.catch(() => {}).then(() => document.getElementById('demo-box')?.style.removeProperty('view-transition-name'));
  await vt.updateCallbackDone;
}
let tapped = null;
let drawing = 0;

async function draw(top) {
  const mine = ++drawing;
  releaseMedia();
  asking?.settle(false); // phone back while a question is open: keep the day
  const r = parseRoute();
  if (r.group) await loadGroup(r.group);
  if (mine !== drawing) return; // left again while the group was loading
  document.body.dataset.screen = r.name;
  let start = null;
  applyTheme();
  if (r.name === 'group') await screenGroup(r.group);
  else if (r.name === 'detail') await screenDetail(r.group, r.exercise);
  else if (r.name === 'workout') start = await screenWorkout(r.group);
  else if (r.name === 'search') await screenSearch();
  else screenHome();
  if (mine !== drawing) return;
  if (start !== null) showStop(root, start);
  drawnAt = performance.now();
  scrollTo({ top: top ?? 0 });
}

// pushState does not fire hashchange, so popstate is the single source of
// truth for back/forward. Seed the first entry with a depth so a fresh load
// (or a deep link) knows it has nothing to go back to.
// A swipe back on a phone already animates, so ours stays out of its way.
addEventListener('popstate', (ev) => {
  if (landing) history.replaceState(history.state, '', landing);
  landing = '';
  render({ back: true, instant: ev.hasUAVisualTransition });
});
// Reopened by sw.js to leave v22 or older. Once it has dropped the old page,
// going back loads the screen that page was on in this version. Browsers that
// cannot tell where that was stay on home.
if (location.search === '?switched') {
  if (window.navigation?.currentEntry?.index > 0) navigator.serviceWorker.addEventListener('message', () => history.back(), { once: true });
  else history.replaceState(null, '', location.pathname);
}
if (!history.state) history.replaceState({ depth: 0 }, '', location.pathname + (location.hash || '#/'));
shownDepth = depth();
render();

/* Not on localhost: there every edit has to show on reload. To try offline
   use, open the same server as 127.0.0.1. */
if ('serviceWorker' in navigator && location.hostname === 'localhost') {
  navigator.serviceWorker.getRegistrations().then((all) => all.forEach((r) => r.unregister()));
} else if ('serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));

  // Have the offline copy checked, and restored if something deleted it.
  const checkCopy = () => navigator.serviceWorker.ready.then((r) => r.active?.postMessage('check')).catch(() => {});
  addEventListener('load', checkCopy);
  addEventListener('online', checkCopy);

  // A new version has taken over: show it as soon as nothing can be disturbed.
  // The very first install also takes over, but there is nothing to switch.
  let had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    newVersion = had;
    had = true;
    if (!homeTouched || document.hidden) switchVersion();
  });

  // An installed app can stay open for days, so it asks again on return.
  let asked = Date.now();
  addEventListener('visibilitychange', () => {
    if (document.hidden) { switchVersion(); return; }
    if (Date.now() - asked < 36e5) return;
    asked = Date.now();
    navigator.serviceWorker.getRegistration().then((r) => r?.update()).catch(() => {});
  });
}
