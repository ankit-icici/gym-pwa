/*
 * js/looks.js — three candidate looks for the home and day screens.
 * TEMPORARY: once the owner picks one, keep that one in app.js and delete this.
 */
import { MUSCLES } from './anatomy.js';

export const HERO = {
  back: 'bent-over-barbell-row', chest: 'cable-crossover', shoulders: 'seated-lateral-raise',
  arms: 'concentration-curl', legs: 'barbell-squat', core: 'decline-crunch',
};
const pic = (id, f, cls = '') => `<img class="${cls}" src="./img/demo/${id}-${f}.jpg" alt="" decoding="async">`;
const doneOf = (w) => w.items.filter((i) => i.done).length;

const resume = (saved, icon) => {
  const live = saved.filter(({ w }) => doneOf(w) < w.items.length);
  if (!live.length) return '';
  const { g, w } = live[0];
  return `<button class="resume" data-go="#/w/${g.id}"><span>Continue ${g.name} Day</span><span>${doneOf(w)} of ${w.items.length} done</span>${icon('chevron')}</button>`;
};

export const HOME = {
  /* One large photograph that moves through the six groups; the list is the menu. */
  green: ({ groups, saved, icon }) => `
    <div class="home-green">
      <div class="ph reel">${groups.map((g, i) => pic(HERO[g.id], 0, i ? '' : 'on') + pic(HERO[g.id], 1)).join('')}</div>
      ${resume(saved, icon) || '<h2 class="ask-day">What are you training today?</h2>'}
      <nav class="menu">${groups.map((g, i) => `
        <button data-go="#/g/${g.id}" class="${i ? '' : 'on'}"><span>${g.name}</span><small>${g.count} exercises</small></button>`).join('')}</nav>
    </div>`,
  /* A chart of six figures, each quietly moving through its rep. */
  gallery: ({ groups, saved, icon }) => `
    <div class="home-gallery">
      <h2 class="ask-day">What are you training today?</h2>
      ${resume(saved, icon)}
      <div class="plates">${groups.map((g, i) => `
        <button class="plate" data-go="#/g/${g.id}" style="--i:${i}">
          <span class="fig"><img src="./img/figure/${g.id}-0.webp" alt=""><img class="f1" src="./img/figure/${g.id}-1.webp" alt=""></span>
          <span class="plate-name">${g.name}</span><small>${g.count} exercises</small>
        </button>`).join('')}</div>
    </div>`,
  /* One poster per group; swipe between them and build from the poster. */
  claret: ({ groups, saved, icon, lenOf, lengths }) => `
    <div class="home-claret">
      ${resume(saved, icon)}
      <div class="posters">${groups.map((g) => `
        <section class="poster" data-poster="${g.id}">
          <h2>${g.name}</h2>
          <button class="ph" data-go="#/g/${g.id}" aria-label="See all ${g.count} ${g.name} exercises">${pic(HERO[g.id], 0)}${pic(HERO[g.id], 1, 'f1')}</button>
          <ul>${g.parts.map((r) => `<li>${MUSCLES[r].name}</li>`).join('')}</ul>
          <div class="seg" role="group" aria-label="Exercises per session"><span class="seg-label">Exercises</span>
            ${lengths.map((n) => `<button class="seg-btn" data-len="${n}" data-len-for="${g.id}" aria-pressed="${n === lenOf(g.id)}">${n}</button>`).join('')}</div>
          <button class="btn" data-build="${g.id}">Build ${g.name} Day</button>
          <button class="link" data-go="#/g/${g.id}">See all ${g.count} exercises</button>
        </section>`).join('')}</div>
      <nav class="index">${groups.map((g, i) => `<button data-jump="${g.id}" aria-current="${!i}">${g.name}</button>`).join('')}</nav>
    </div>`,
};

/** The home screen's one moving part. Returns a function that stops it. */
export function animateHome(look, root, still) {
  if (look === 'green' && !still) {
    const imgs = [...root.querySelectorAll('.reel img')];
    const rows = [...root.querySelectorAll('.menu button')];
    let k = 0;
    const t = setInterval(() => {
      k = (k + 1) % imgs.length;
      imgs.forEach((im, i) => im.classList.toggle('on', i === k));
      rows.forEach((r, i) => r.classList.toggle('on', i === k >> 1));
    }, 1700);
    return () => clearInterval(t);
  }
  if (look === 'claret') {
    const box = root.querySelector('.posters');
    const tabs = [...root.querySelectorAll('[data-jump]')];
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      tabs.forEach((t) => {
        const on = t.dataset.jump === e.target.dataset.poster;
        t.setAttribute('aria-current', on);
        if (on) t.parentElement.scrollTo({ left: t.offsetLeft - t.parentElement.clientWidth / 2 + t.offsetWidth / 2, behavior: 'smooth' });
      });
    }), { root: box, threshold: 0.6 });
    box.querySelectorAll('.poster').forEach((p) => io.observe(p));
    tabs.forEach((t) => t.addEventListener('click', () => {
      const p = box.querySelector(`[data-poster="${t.dataset.jump}"]`);
      box.scrollTo({ left: p.offsetLeft - box.offsetLeft, behavior: still ? 'auto' : 'smooth' });
    }));
    return () => io.disconnect();
  }
  return () => {};
}
