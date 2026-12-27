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
  legs:      { side: 'back',  box: '796 640 580 580', ems: 1.85, top: '10%',   tall: '100%' },
  core:      { side: 'front', box: '76 330 560 560',  ems: 1.97, top: '0%',    tall: '106%' },
};
const HOLD = 4600; // ms each group is on stage while it plays by itself

const photo = (id, f, cut = '') => `<img class="f${f}" src="./img/home/${id}-${f}${cut}.webp" alt="" decoding="async" draggable="false">`;
const layer = (id, cut) => `<div class="pic"><div class="zoom">${photo(id, 0, cut)}${photo(id, 1, cut)}</div></div>`;

const icon = (id) => {
  const { side, box } = STAGE[id];
  return `<svg viewBox="${box}" aria-hidden="true">${Object.entries(FIGURE[side]).map(([k, d]) => `<path class="${k === id ? 'is-it' : ''}" d="${d}"/>`).join('')}</svg>`;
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
      <div class="scene">${groups.map((g) => `<div class="act" style="--ems:${STAGE[g.id].ems};--top:${STAGE[g.id].top};--tall:${STAGE[g.id].tall}"></div>`).join('')}</div>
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

  /* Photographs are fetched when a group is about to be shown, not all at once. */
  const fill = (i) => {
    const { id, name } = groups[i];
    acts[i].innerHTML ||= `${layer(id, '')}<div class="word" aria-hidden="true"><b>${[...name].map((c, n) => `<i style="--n:${n}">${c}</i>`).join('')}</b></div>${layer(id, 'm')}<div class="veil"></div>`;
    return Promise.all([...acts[i].querySelectorAll('img')].map((im) => im.decode().catch(() => {})));
  };
  const show = (i, way = 1) => {
    at = i;
    fill(i);
    acts[i].style.setProperty('--way', way);
    acts[i].offsetWidth; // start from that side
    acts.forEach((a, k) => { if (k !== i) a.style.setProperty('--way', -way); a.classList.toggle('on', k === i); });
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    row.innerHTML = actions(groups[i], chevron);
    onShow(i);
    fill((i + 1) % groups.length);
  };
  const step = (n) => show((at + n + groups.length) % groups.length, n);
  const stop = () => clearInterval(timer);

  /* Any touch hands the stage over: the button must never change under a thumb. */
  root.firstElementChild.addEventListener('pointerdown', stop);
  root.firstElementChild.addEventListener('focusin', stop);
  tabs.forEach((b, i) => b.addEventListener('click', () => { if (i !== at) show(i, i > at ? 1 : -1); else row.firstElementChild.click(); }));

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
    if (Math.abs(dx) > 36) step(dx < 0 ? 1 : -1);
  });

  let gone = false;
  row.innerHTML = actions(groups[first], chevron);
  tabs.forEach((b, k) => b.setAttribute('aria-pressed', k === first));
  /* The first photographs are waited for, briefly, so the lifter and the name arrive together. */
  Promise.race([fill(first), new Promise((r) => setTimeout(r, 1500))]).then(() => {
    if (gone || at !== first || acts.some((a) => a.classList.contains('on'))) return;
    show(first);
  });
  if (!still) timer = setInterval(() => { if (!document.hidden) step(1); }, HOLD);
  return () => { gone = true; stop(); };
}
