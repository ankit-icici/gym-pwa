/* The home screen: one muscle group at a time on a full-height stage.
   The group's name stands behind the lifter: the whole photograph, then the
   word, then the same lifter cut out. Both frames of the lift alternate. */
import { FIGURE } from './figure.js';

/* side, box: which view of the figure the icon shows, and the crop of it.
   ems: how wide the name is, in ems of its own size, so CSS can fit it.
   top, tall: where the photograph sits on the stage. */
const STAGE = {
  back:      { side: 'back',  box: '800 200 560 560', ems: 1.9, top: '12%',   tall: '96%' },
  chest:     { side: 'front', box: '76 190 560 560',  ems: 2.24, top: '17%',   tall: '94%' },
  shoulders: { side: 'front', box: '76 190 560 560',  ems: 3.99, top: '122px', tall: '92%' },
  arms:      { side: 'front', box: '56 250 600 600',  ems: 2.1, top: '21%',   tall: '80%' },
  legs:      { side: 'back',  box: '736 650 700 700', ems: 1.85, top: '10%',   tall: '100%' },
  core:      { side: 'front', box: '76 330 560 560',  ems: 1.97, top: '0%',    tall: '106%' },
};
const HOLD = 4600; // ms each group is on stage while it plays by itself

const photo = (id, f, cut = '') => `<img class="f${f}" src="./img/home/${id}-${f}${cut}.webp" alt="" decoding="async" draggable="false">`;
const layer = (id, cut) => `<div class="pic"><div class="zoom">${photo(id, 0, cut)}${photo(id, 1, cut)}</div></div>`;

const icon = (id) => {
  const { side, box } = STAGE[id];
  const parts = Object.entries(FIGURE[side]).filter(([k]) => id !== 'legs' || k === 'legs' || !k);
  return `<svg viewBox="${box}" aria-hidden="true">${parts.map(([k, d]) => `<path class="${k === id ? 'is-it' : ''}" d="${d}"/>`).join('')}</svg>`;
};

const short = ({ done, total }) => (done === total ? 'Finished' : `${done} of ${total}`);

/* A saved day is one tap away, and so is the group's own list of exercises. */
const actions = ({ id, name, count, day }, chevron) => (day ? `
  <button class="btn go" data-go="#/w/${id}"><span>${day.done === day.total ? 'Your' : 'Continue'} ${name} Day<small>${short(day)}${day.done === day.total ? '' : ' done'}</small></span></button>
  <button class="btn btn-ghost" data-go="#/g/${id}" aria-label="All ${name} exercises">Exercises</button>`
  : `<button class="btn go" data-go="#/g/${id}"><span>Train ${name}</span><small>${count} exercises</small>${chevron}</button>`);

/**
 * Draws the stage in `root` and starts it. `groups` are { id, name, count,
 * day: null | { done, total } }. It plays through the groups until it is
 * touched, unless `still`. Returns a function that stops it.
 */
export function mountHome(root, groups, { first = 0, still = false, chevron = '', onShow = () => {} }) {
  root.innerHTML = `
    <div class="home">
      <div class="scene">${groups.map((g) => `<div class="act is-${g.id}" style="--ems:${STAGE[g.id].ems};--top:${STAGE[g.id].top};--tall:${STAGE[g.id].tall}"></div>`).join('')}</div>
      <div class="foot">
        <nav class="rail" aria-label="Muscle groups">${groups.map((g, i) => `
          <button data-act="${i}">${icon(g.id)}<span>${g.name}</span>${g.day ? `<small>${short(g.day)}</small>` : ''}</button>`).join('')}</nav>
        <div class="go-row"></div>
        <div id="install-slot"></div>
      </div>
    </div>`;
  const scene = root.querySelector('.scene');
  const acts = [...root.querySelectorAll('.act')];
  const tabs = [...root.querySelectorAll('[data-act]')];
  const row = root.querySelector('.go-row');
  let at = first;
  let timer = 0;
  let was = -1;        // the group the stage moved on from by itself
  let movedAt = -1e9;  // and when
  let pickedAt = -1e9; // when an icon was last tapped

  /* Photographs are fetched when a group is about to be shown, not all at once.
     None is drawn until all four are in: the name stands alone until then. */
  const ready = [];
  const fill = (i) => ready[i] ??= (async () => {
    const { id, name } = groups[i];
    if (!acts[i].firstChild) acts[i].innerHTML = `${layer(id, '')}<div class="word" aria-hidden="true"><b>${[...name].map((c, n) => `<i style="--n:${n}">${c}</i>`).join('')}</b></div>${layer(id, 'm')}<div class="veil"></div>`;
    const got = await Promise.all([...acts[i].querySelectorAll('img')].map((im) => {
      if (im.complete && !im.naturalWidth) im.src = im.src; // failed before: ask again
      return im.decode().then(() => true, () => im.naturalWidth > 0);
    }));
    if (got.every(Boolean)) { acts[i].classList.add('is-ready'); return true; }
    ready[i] = undefined;
    return false;
  })();
  /* The group on show, then the next one. With no signal it keeps asking. */
  let retry = 0;
  const load = async () => {
    clearTimeout(retry);
    if (await fill(at)) fill((at + 1) % groups.length);
    else if (scene.isConnected) { clearTimeout(retry); retry = setTimeout(load, 3000); }
  };
  const show = (i, way = 1) => {
    at = i;
    load();
    acts[i].style.setProperty('--way', way);
    acts[i].offsetWidth; // start from that side
    acts.forEach((a, k) => { if (k !== i) a.style.setProperty('--way', -way); a.classList.toggle('on', k === i); });
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    row.innerHTML = actions(groups[i], chevron);
    onShow(i);
  };
  const step = (n) => show((at + n + groups.length) % groups.length, n);

  /* It moves on only once the next photographs are in, however weak the signal. */
  let playing = !still;
  const play = () => {
    timer = setTimeout(async () => {
      const next = await fill((at + 1) % groups.length);
      if (!playing) return;
      if (next && !document.hidden) { was = at; movedAt = performance.now(); step(1); }
      play();
    }, HOLD);
  };
  const stop = () => { playing = false; clearTimeout(timer); };

  /* Any touch hands the stage over. One that lands just as the stage moved on
     was aimed at the group before, so that group comes back and takes it. */
  const home = root.firstElementChild;
  let late = false;
  home.addEventListener('pointerdown', () => { late = playing && performance.now() - movedAt < 600; stop(); });
  home.addEventListener('focusin', stop);
  home.addEventListener('click', (e) => {
    if (!late) return;
    late = false;
    if (!e.detail) return; // the keyboard: it means what is on screen
    if (e.target.closest('.rail')) { pickedAt = performance.now(); return; }
    if (swiped || !e.target.closest('.go-row, .scene')) return;
    e.stopPropagation();
    show(was, -1);
    (document.elementFromPoint(e.clientX, e.clientY)?.closest('.go-row .btn') ?? row.firstElementChild).click();
  }, true);
  tabs.forEach((b, i) => b.addEventListener('click', () => {
    const again = performance.now() - pickedAt < 400; // a double tap only selects
    pickedAt = performance.now();
    if (i !== at) show(i, i > at ? 1 : -1); else if (!again) row.firstElementChild.click();
  }));

  /* The lifter follows the finger; a real swipe changes group, a tap opens it. */
  let from = null;
  const drag = (x) => scene.style.setProperty('--drag', `${x}px`);
  scene.addEventListener('pointerdown', (e) => { if (e.isPrimary && !e.button) { from = e.clientX; scene.classList.add('is-held'); } });
  scene.addEventListener('pointermove', (e) => { if (from !== null) drag((e.clientX - from) * 0.4); });
  const letGo = () => { from = null; scene.classList.remove('is-held'); drag(0); };
  scene.addEventListener('pointercancel', letGo);
  scene.addEventListener('pointerleave', letGo);
  scene.addEventListener('click', (e) => { if (!swiped) row.firstElementChild.click(); swiped = false; e.stopPropagation(); });
  let swiped = false;
  scene.addEventListener('pointerup', (e) => {
    if (from === null) return;
    const dx = e.clientX - from;
    letGo();
    swiped = Math.abs(dx) > 10;
    late = late && !swiped;
    if (Math.abs(dx) > 36) step(dx < 0 ? 1 : -1);
  });

  show(first);
  if (playing) play();
  return stop;
}
