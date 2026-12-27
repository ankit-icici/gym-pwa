import { createAnatomy, MUSCLES } from './anatomy.js';
import { buildWorkout, slotAlternatives, dateKey } from './workout.js';
import { searchExercises } from './search.js';

/* ============================================================
   Muscle-group registry.
   To add a group: write js/data/<id>.js in the shape of back.js, drop its
   demonstration photos in img/demo/, and flip `ready` here.
   ============================================================ */
/* count/areas/art power the home tiles without loading the data modules. */
const REGISTRY = [
  { id: 'back',      name: 'Back',      ready: true, count: 45, areas: 4, art: 'lats',        load: () => import('./data/back.js') },
  { id: 'chest',     name: 'Chest',     ready: true, count: 30, areas: 3, art: 'mid_chest',   load: () => import('./data/chest.js') },
  { id: 'shoulders', name: 'Shoulders', ready: true, count: 33, areas: 3, art: 'side_delts',  load: () => import('./data/shoulders.js') },
  { id: 'arms',      name: 'Arms',      ready: true, count: 33, areas: 3, art: 'biceps',      load: () => import('./data/arms.js') },
  { id: 'legs',      name: 'Legs',      ready: true, count: 45, areas: 4, art: 'quads',       load: () => import('./data/legs.js') },
  { id: 'core',      name: 'Core',      ready: true, count: 34, areas: 3, art: 'upper_abs',   load: () => import('./data/core.js') },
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
   Theme — auto / light / dark, remembered between visits.
   ============================================================ */
const THEMES = ['auto', 'light', 'dark'];
let theme = store.get('gym.theme', 'auto');

function applyTheme() {
  const root = document.documentElement;
  if (theme === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
  const dark = theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0A0B0D' : '#F7F7F5');
}
function cycleTheme() {
  theme = THEMES[(THEMES.indexOf(theme) + 1) % THEMES.length];
  store.set('gym.theme', theme);
  applyTheme();
  render();
}
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

/* ============================================================
   Icons
   ============================================================ */
const ICON = {
  back: '<path d="M15 18l-6-6 6-6"/>',
  chevron: '<path d="M9 18l6-6-6-6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/>',
  auto: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8.5 21h7M12 17v4"/>',
  bolt: '<path d="M13 2L4.5 13.5H11l-1 8.5 8.5-11.5H12l1-8.5z"/>',
  shuffle: '<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>',
  swap: '<path d="M17 2l4 4-4 4"/><path d="M3 6h18"/><path d="M7 22l-4-4 4-4"/><path d="M21 18H3"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/>',
  add: '<path d="M12 5v14M5 12h14"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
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
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function releaseMedia() {
  if (player) { clearInterval(player.timer); player = null; }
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

const lengthFor = (mod) => {
  const saved = store.get(`gym.len.${mod.group.id}`, 6);
  return Math.min(Math.max(saved, LENGTHS[0]), LENGTHS[LENGTHS.length - 1]);
};

const workoutKey = (gid) => `gym.workout.${gid}`;
const saveWorkout = (gid, w) => store.set(workoutKey(gid), w);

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
  const mod = await entry.load();
  cache.set(id, mod);
  return mod;
}

function parseRoute() {
  const h = location.hash.replace(/^#\/?/, '');
  const p = h.split('/').filter(Boolean);
  if (p[0] === 'g' && p[2] === 'e') return { name: 'detail', group: p[1], exercise: p[3] };
  if (p[0] === 'g') return { name: 'group', group: p[1] };
  if (p[0] === 'w') return { name: 'workout', group: p[1] };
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

function setBar(title, { back = null } = {}) {
  barEl.innerHTML = `
    <div class="bar-in">
      ${back
        ? `<button class="icon-btn" data-back="${back}" aria-label="Go back">${svgIcon('back')}</button>`
        : `<span style="width:6px"></span>`}
      <h1 class="bar-title">${title}</h1>
      <button class="icon-btn" data-theme-toggle aria-label="Theme: ${theme}. Tap to change.">
        ${svgIcon(theme === 'auto' ? 'auto' : theme === 'dark' ? 'moon' : 'sun')}
      </button>
    </div>`;
}

/* ============================================================
   Screens
   ============================================================ */
function ringSvg(frac, size = 46) {
  const r = size / 2 - 3.5;
  const c = 2 * Math.PI * r;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
    <circle class="trk" cx="${size / 2}" cy="${size / 2}" r="${r}"/>
    <circle class="val" cx="${size / 2}" cy="${size / 2}" r="${r}"
      stroke-linecap="${frac > 0 ? 'round' : 'butt'}"
      stroke-dasharray="${(c * frac).toFixed(1)} ${c.toFixed(1)}"/>
  </svg>`;
}

function screenHome() {
  setBar('The Forge');
  const saved = REGISTRY.filter((g) => g.ready)
    .map((g) => ({ g, w: loadWorkout(g.id) }))
    .filter((x) => x.w);

  root.innerHTML = `
    <div class="screen wrap">
      <header class="hero">
        <div class="eyebrow">Train with intent</div>
        <h1>Pick a muscle group.<br>Get your day's exercises.</h1>
        <p>Real demonstrations for every movement, in the order you should do them, with the muscle each one hits.</p>
      </header>

      <div class="search" role="search">
        ${svgIcon('search')}
        <input type="search" data-search value="${esc(query)}" placeholder="Search all exercises" aria-label="Search all exercises"
          autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
        <button class="search-clear" data-search-clear aria-label="Clear search" ${query ? '' : 'hidden'}>${svgIcon('close')}</button>
      </div>
      <div id="search-results" aria-live="polite"></div>

      <div id="home-main" ${query.trim() ? 'hidden' : ''}>
      ${saved.length ? `
        <div class="section-head"><h2>In progress</h2></div>
        <div class="stack">
          ${saved.map(({ g, w }) => {
            const done = w.items.filter((i) => i.done).length;
            return `<button class="card" data-go="#/w/${g.id}">
              <div class="thumb" style="display:grid;place-items:center">${ringSvg(done / w.items.length, 52)}</div>
              <div class="card-body">
                <div class="card-name">${g.name} Day</div>
                <div class="card-sub">${done} of ${w.items.length} done · saved ${w.date === dateKey() ? 'today' : w.date}</div>
              </div>
              <span class="card-go">${svgIcon('chevron')}</span>
            </button>`;
          }).join('')}
        </div>` : ''}

      <div class="section-head"><h2>Muscle groups</h2><span class="count">${REGISTRY.filter(g => g.ready).length} ready</span></div>
      <div class="tiles">
        ${REGISTRY.map((g) => `
          <button class="tile ${g.ready ? 'is-live' : 'is-soon'}" ${g.ready ? `data-go="#/g/${g.id}"` : 'disabled'}>
            <div>
              <div class="tile-name">${g.name}</div>
              <div class="tile-sub">${g.ready ? `${g.count} exercises` : 'Coming soon'}</div>
            </div>
            ${g.ready ? `<span class="tag tag-muscle" style="align-self:flex-start">${g.areas} target areas</span>` : ''}
          </button>`).join('')}
      </div>

      <div id="install-slot"></div>
      </div>
    </div>`;

  root.querySelectorAll('.tile.is-live').forEach((tile, i) => {
    const g = REGISTRY.filter((x) => x.ready)[i];
    if (!g?.art) return;
    const art = document.createElement('div');
    art.className = 'tile-art';
    art.appendChild(createAnatomy(g.art));
    tile.appendChild(art);
  });
  renderInstallHint();
  if (query.trim()) showResults();
}

/* ============================================================
   Search — across every group, from the home screen.
   Typing re-renders the results in place and never touches history, like
   every other in-page control. The query outlives the screen, so opening a
   result and coming back finds the list where it was left.
   ============================================================ */
let query = '';

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

async function showResults() {
  const box = document.getElementById('search-results');
  const main = document.getElementById('home-main');
  if (!box || !main) return;
  const q = query;
  if (!q.trim()) { box.innerHTML = ''; main.hidden = false; return; }

  const mods = await Promise.all(REGISTRY.filter((g) => g.ready).map((g) => loadGroup(g.id)));
  if (q !== query || !document.getElementById('search-results')) return; // typed on, or left
  const results = searchExercises(mods, q, MUSCLES);
  const demoOf = new Map(mods.map((m) => [m.group.id, m.demo]));

  main.hidden = true;
  box.innerHTML = results.length ? `
    <div class="section-head"><h2>Results</h2><span class="count">${results.length}</span></div>
    <div class="grid">${results.map(({ group, e }) => exerciseCard(group.id, e, demoOf.get(group.id), group.name)).join('')}</div>`
    : `<div class="empty"><div class="e-t">No exercise matches “${esc(q.trim())}”</div><div class="e-s">Try fewer words, or the muscle — “lats”, “quads”.</div></div>`;
}

/* Compound or isolation, in the words a gym floor uses. */
const patternLabel = (e) => (e.pattern === 'compound' ? 'Compound' : 'Isolation');

const cardTag = (e) => `
  <span class="tag tag-muscle"><i class="tag-dot"></i>${MUSCLES[e.target]?.short ?? e.target}</span>
  <span class="tag tag-pattern">${patternLabel(e)}</span>
  <span class="tag">${e.equipment}</span>`;

function exerciseCard(gid, e, demo, groupName = '') {
  return `<button class="card" data-go="#/g/${gid}/e/${e.id}">
    <span class="thumb"><img class="thumb-img" src="${demo(e.id, 1)}" alt="" loading="lazy" decoding="async"></span>
    <span class="card-body">
      <span class="card-name">${e.name}</span>
      <span class="card-meta">${cardTag(e)}</span>
      <span class="card-sub">${groupName ? `${groupName} · ` : ''}${e.setsReps}</span>
    </span>
    <span class="card-go">${svgIcon('chevron')}</span>
  </button>`;
}

async function screenGroup(gid) {
  const mod = await loadGroup(gid);
  if (!mod) return goReplace('#/');
  const { group, exercises, demo } = mod;
  setBar(group.name, { back: '#/' });

  const filter = store.get(`gym.filter.${gid}`, 'All');
  const len = lengthFor(mod);
  const shown = exercises.filter((e) => filter === 'All' || e.equipment === filter);

  root.innerHTML = `
    <div class="screen wrap">
      <header class="hero">
        <div class="eyebrow">${group.regions.length} target areas</div>
        <h1>${group.name}</h1>
        <p>${group.tagline}. ${exercises.length} exercises, grouped by the muscle each one actually trains.</p>
      </header>

      <div class="chips" role="group" aria-label="Filter by equipment">
        ${EQUIPMENT_FILTERS.map((f) => `
          <button class="chip" data-filter="${f}" aria-pressed="${f === filter}">${f === 'All' ? 'All equipment' : f}</button>`).join('')}
      </div>

      <div id="sections">
        ${group.regions.map((region) => {
          const list = shown.filter((e) => e.target === region);
          if (!list.length) return '';
          const m = MUSCLES[region];
          return `
            <div class="section-head">
              <h2 style="display:flex;align-items:center;gap:9px">
                <span class="anat-mini" data-anat="${region}"></span>${m.name}
              </h2>
              <span class="count">${list.length}</span>
            </div>
            <div class="grid">${list.map((e) => exerciseCard(gid, e, demo)).join('')}</div>`;
        }).join('')}
      </div>

      ${shown.length ? '' : `<div class="empty"><div class="e-t">Nothing with that equipment</div><div class="e-s">Try another filter.</div></div>`}
    </div>
    <div class="dock">
      <div class="dock-in">
        <div class="seg" role="group" aria-label="Exercises per session">
          <span class="seg-label">Exercises</span>
          ${LENGTHS.map((n) => `
            <button class="seg-btn" data-len="${n}" aria-pressed="${n === len}">${n}</button>`).join('')}
        </div>
        <button class="btn" data-build="${gid}">${svgIcon('bolt')} Build ${group.name} Day</button>
      </div>
    </div>`;

  hydrateAnatomy(mod);
}

async function screenDetail(gid, eid) {
  const mod = await loadGroup(gid);
  const e = mod?.byId[eid];
  if (!e) return goReplace(`#/g/${gid}`);
  const { demo } = mod;
  setBar(e.name, { back: `#/g/${gid}` });
  const m = MUSCLES[e.target];

  root.innerHTML = `
    <div class="screen wrap">
      <div class="stage">
        <div class="stage-fig photo" id="demo-box">
          ${demoMarkup(demo, e)}
          <button class="play-toggle" data-play aria-label="Pause">${svgIcon(reducedMotion.matches ? 'play' : 'pause')}</button>
        </div>
        <div class="stage-anat">
          <span data-anat-big="${e.target}"></span>
          <div class="anat-label">
            <div class="n">${m.name}</div>
            <div class="b">${m.blurb}</div>
          </div>
        </div>
      </div>

      <dl class="facts">
        <div class="fact"><dt>Type</dt><dd>${patternLabel(e)}</dd></div>
        <div class="fact"><dt>Equipment</dt><dd>${e.equipment}</dd></div>
        <div class="fact"><dt>Sets &amp; reps</dt><dd>${e.setsReps}</dd></div>
        <div class="fact"><dt>Level</dt><dd>${e.level}</dd></div>
      </dl>

      ${e.secondary?.length ? `
        <div class="section-head"><h2>Also works</h2></div>
        <div class="card-meta">${e.secondary.map((sx) => `<span class="tag">${MUSCLES[sx]?.name ?? sx}</span>`).join('')}</div>` : ''}

      <div class="section-head"><h2>Form cues</h2></div>
      <div class="cues">${e.cues.map((c) => `<div class="cue">${svgIcon('spark')}<span>${c}</span></div>`).join('')}</div>
    </div>`;

  hydrateAnatomy(mod);
  mountPlayer(document.getElementById('demo-box'), e, demo);
}

async function screenWorkout(gid) {
  const mod = await loadGroup(gid);
  if (!mod) return goReplace('#/');
  const { group, byId, demo } = mod;
  setBar(`${group.name} Day`, { back: `#/g/${gid}` });

  let w = loadWorkout(gid, byId);
  if (!w) {
    const filter = store.get(`gym.filter.${gid}`, 'All');
    w = {
      date: dateKey(), filter,
      items: buildWorkout(mod, filter, lengthFor(mod)),
    };
    saveWorkout(gid, w);
  }

  const done = w.items.filter((i) => i.done).length;
  const total = w.items.length;
  const bonus = w.items.some((i) => i.finisher);

  root.innerHTML = `
    <div class="screen wrap">
      <div class="progress">
        ${ringSvg(total ? done / total : 0)}
        <div class="progress-txt">
          <div class="t">${done === total ? 'Session complete. Well done.' : `${done} of ${total} finished`}</div>
          <div class="s">Do them in this order, top to bottom${bonus ? ' · ends on a bodyweight finisher' : ''}${w.filter !== 'All' ? ` · ${w.filter}` : ''}</div>
        </div>
      </div>

      <div class="stack">
        ${w.items.map((it, i) => {
          const e = byId[it.id];
          // The finisher is the bonus movement on top of the chosen length, so
          // it is numbered "+1" rather than taking the next slot number.
          const swapLabel = it.finisher
            ? `Swap ${e.name} for another bodyweight exercise`
            : `Swap ${e.name} for another ${MUSCLES[e.target].short} exercise`;
          return `<div class="slot ${it.done ? 'is-done' : ''} ${it.finisher ? 'is-bonus' : ''}">
            <button class="slot-open" data-go="#/g/${gid}/e/${e.id}">
              <span class="thumb"><span class="slot-num">${it.finisher ? '+1' : i + 1}</span><img class="thumb-img" src="${demo(e.id, 1)}" alt="" loading="lazy" decoding="async"></span>
              <span class="slot-body">
                <span class="slot-name">${e.name}</span>
                <span class="slot-meta">
                  <span class="tag tag-muscle"><i class="tag-dot"></i>${MUSCLES[e.target].short}</span>
                  <span class="tag tag-pattern">${patternLabel(e)}</span>
                  <span class="slot-reps">${e.setsReps}</span>
                </span>
              </span>
            </button>
            <button class="slot-swap" data-swap="${i}" aria-label="${swapLabel}">${svgIcon('swap')}</button>
            <button class="tick" data-tick="${i}" aria-pressed="${it.done}" aria-label="Mark ${e.name} ${it.done ? 'not done' : 'done'}">${svgIcon('check')}</button>
          </div>`;
        }).join('')}
      </div>

      <div class="btn-row" style="margin-top:16px">
        <button class="btn btn-ghost" data-regen="${gid}">${svgIcon('shuffle')} Rebuild</button>
        <button class="btn btn-ghost" data-clear="${gid}">${svgIcon('trash')} Clear</button>
      </div>
    </div>`;
}

/* Attach the anatomy maps the markup asked for. */
function hydrateAnatomy(mod) {
  for (const host of root.querySelectorAll('[data-anat]')) {
    host.appendChild(createAnatomy(host.dataset.anat));
  }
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
  if (!deferredPrompt && !iOS) return;

  slot.innerHTML = `
    <div class="section-head"><h2>Add to your phone</h2></div>
    <div class="card" style="cursor:default">
      <span class="thumb" style="display:grid;place-items:center">${svgIcon('add', 'anat-mini')}</span>
      <span class="card-body">
        <span class="card-name">Install the app</span>
        <span class="card-sub">${iOS && !deferredPrompt
          ? 'Tap Share, then “Add to Home Screen”. It then opens full screen and works offline.'
          : 'Runs full screen and works offline once installed.'}</span>
      </span>
      ${deferredPrompt ? `<button class="btn btn-sm" data-install>Install</button>` : `<button class="icon-btn" data-dismiss-install aria-label="Dismiss">×</button>`}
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
    // arrive late: until it did, the next tap on Clear or Rebuild was ignored.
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

const doneCount = (w) => w?.items.filter((i) => i.done).length ?? 0;

/* ============================================================
   Global event wiring
   ============================================================ */
document.addEventListener('click', async (ev) => {
  if (performance.now() - answeredAt < 350) return;
  const back = ev.target.closest('[data-back]');
  if (back) { goBack(back.dataset.back); return; }

  const nav = ev.target.closest('[data-go]');
  if (nav) { go(nav.dataset.go); return; }

  if (ev.target.closest('[data-theme-toggle]')) { cycleTheme(); return; }

  if (ev.target.closest('[data-search-clear]')) {
    query = '';
    const input = root.querySelector('[data-search]');
    input.value = '';
    root.querySelector('[data-search-clear]').hidden = true;
    showResults();
    input.focus();
    return;
  }

  const len = ev.target.closest('[data-len]');
  if (len) {
    store.set(`gym.len.${parseRoute().group}`, +len.dataset.len);
    render();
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
    const gid = build.dataset.build;
    const mod = await loadGroup(gid);
    const filter = store.get(`gym.filter.${gid}`, 'All');
    // A half-finished day is about to be replaced. A finished one is not worth
    // asking about: building the next day is what comes after it.
    const cur = loadWorkout(gid, mod.byId);
    const ticked = doneCount(cur);
    if (ticked && ticked < cur.items.length && !await askFirst({
      title: `Start a new ${mod.group.name} Day?`,
      text: `You have ticked ${ticked} of ${cur.items.length} in your current day. A new day replaces it, and your ticks are lost.`,
      yes: 'Start new',
    })) return;
    saveWorkout(gid, {
      date: dateKey(), filter,
      items: buildWorkout(mod, filter, lengthFor(mod)),
    });
    go(`#/w/${gid}`);
    return;
  }

  const tick = ev.target.closest('[data-tick]');
  const swap = ev.target.closest('[data-swap]');
  if (tick || swap) {
    const gid = parseRoute().group;
    const mod = await loadGroup(gid);
    const w = loadWorkout(gid, mod?.byId);
    if (!mod || !w) return;
    if (tick) {
      const i = +tick.dataset.tick;
      w.items[i].done = !w.items[i].done;
    } else {
      const i = +swap.dataset.swap;
      // Cycle through the same muscle's exercises ranked best-first for this
      // slot, so a swap keeps the day balanced rather than walking the file
      // in order. Repeated taps still step through every option.
      const ranked = slotAlternatives(mod, w.items, i);
      const next = ranked[(ranked.findIndex((x) => x.id === w.items[i].id) + 1) % ranked.length];
      // Keep the slot's kind: swapping the finisher leaves it the finisher.
      w.items[i] = { id: next.id, done: false, ...(w.items[i].finisher && { finisher: true }) };
    }
    saveWorkout(gid, w);
    releaseMedia();
    await screenWorkout(gid);
    return;
  }

  const regen = ev.target.closest('[data-regen]');
  if (regen) {
    const gid = regen.dataset.regen;
    const mod = await loadGroup(gid);
    const cur = loadWorkout(gid, mod.byId);
    const filter = cur?.filter ?? 'All';
    // With nothing ticked no progress is lost, so Rebuild stays one tap.
    const ticked = doneCount(cur);
    if (ticked && !await askFirst({
      title: `Rebuild your ${mod.group.name} Day?`,
      text: `You have ticked ${ticked} of ${cur.items.length}. New exercises replace this day, and your ticks are lost.`,
      yes: 'Rebuild',
    })) return;
    saveWorkout(gid, {
      date: dateKey(), filter,
      items: buildWorkout(mod, filter, lengthFor(mod)),
    });
    releaseMedia();
    await screenWorkout(gid);
    return;
  }

  const clear = ev.target.closest('[data-clear]');
  if (clear) {
    const gid = clear.dataset.clear;
    const mod = await loadGroup(gid);
    const cur = loadWorkout(gid, mod.byId);
    const ticked = doneCount(cur);
    if (cur && !await askFirst({
      title: `Clear your ${mod.group.name} Day?`,
      text: ticked
        ? `You have ticked ${ticked} of ${cur.items.length}. This removes the day and your ticks for good.`
        : `This removes the day and its ${cur.items.length} exercises.`,
      yes: 'Clear',
    })) return;
    try { localStorage.removeItem(workoutKey(gid)); } catch { /* ignore */ }
    // The workout no longer exists, so leaving its entry in history would let
    // back land on a dead screen. Replace it rather than pushing.
    goReplace(`#/g/${gid}`);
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
async function render() {
  releaseMedia();
  asking?.settle(false); // phone back while a question is open: keep the day
  const r = parseRoute();
  if (r.name === 'group') await screenGroup(r.group);
  else if (r.name === 'detail') await screenDetail(r.group, r.exercise);
  else if (r.name === 'workout') await screenWorkout(r.group);
  else screenHome();
  if (r.name !== 'workout') scrollTo({ top: 0 });
}

// pushState does not fire hashchange, so popstate is the single source of
// truth for back/forward. Seed the first entry with a depth so a fresh load
// (or a deep link) knows it has nothing to go back to.
addEventListener('popstate', render);
if (!history.state) history.replaceState({ depth: 0 }, '', location.hash || '#/');
render();

if ('serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
