/*
 * js/board.js: a day, one screen at a time. Each position is a screen of its own
 * that plays the four best exercises for that place side by side; tap one and
 * the next open position slides in. Once every position is picked, the last
 * screen shows the whole day as large clips, all playing, to train from.
 */
import { MUSCLES } from './anatomy.js';
import { slotOptions } from './workout.js';
import { frameOn } from './frame.js';
import { swapsFor } from './swaps.js';

/** Keep short hyphenated words whole, so a name never breaks as “Pull- / Up”. */
export const tidy = (name) => name.replace(/\S+-\S+/g, (w) => (w.length < 11 ? `<span class="nb">${w}</span>` : w));

/** What to call the equipment. `kit` names it where the filter's word would mislead. */
export const kitOf = (e) => e.kit ?? e.equipment;

const num = (it, i) => (it.finisher ? '+1' : i + 1);

/* The two photographs of a lift, alternating, sized so the lifter is whole. */
const film = (e, demo) => `<span class="clip-ph" ${frameOn(e.id)}><img class="clip-back" src="${demo(e.id, 0)}" alt=""><span class="clip-in"><img src="${demo(e.id, 0)}" alt="" decoding="async"><img class="f1" src="${demo(e.id, 1)}" alt="" decoding="async"></span></span>`;
const long = (e) => (e.name.length > 17 ? 'data-long' : '');

function clip({ e, top }, i, chosen, { demo, icon }) {
  return `<button class="clip ${chosen ? 'is-on' : ''} ${top ? 'is-top' : ''}" data-pick="${e.id}" data-at="${i}" aria-pressed="${chosen}" ${long(e)}>
      ${film(e, demo)}
      <span class="clip-tick">${icon('check')}</span>
      <span class="clip-text">${top ? '<span class="clip-tag">Recommended</span>' : ''}
        <span class="clip-name">${tidy(e.name)}</span><span class="clip-kit">${kitOf(e)}</span></span>
    </button>`;
}

const fourKey = (four) => four.map((o) => o.e.id).join();

function clips(mod, items, i, icon, filter) {
  const four = slotOptions(mod, items, i, filter);
  return `<div class="four" data-n="${four.length}" data-four="${fourKey(four)}" role="group" aria-label="Pick one for position ${items[i].finisher ? 'plus one' : i + 1}">
      ${four.map((o) => clip(o, i, !items[i].open && o.e.id === items[i].id, { demo: mod.demo, icon })).join('')}
      <span class="pick-one" aria-hidden="true">Pick one</span>
    </div>`;
}

const isSet = (items) => items.every((it) => !it.open);

/* The whole day, to train from: every exercise as a large clip, all playing. */
const wholeDay = (mod, items, gid, icon) => `
      <div class="day-top"><h2 tabindex="-1">Your full day</h2><button class="reset" data-regen="${gid}">Reset day</button></div>
      <ol class="wall">
        ${items.map((it, i) => {
          const e = mod.byId[it.id];
          return `<li class="clip done-clip ${it.done ? 'is-done' : ''}" ${long(e)}>
            <button class="clip-how" data-go="#/g/${gid}/e/${e.id}" aria-label="See how to do ${e.name}">${film(e, mod.demo)}</button>
            <span class="clip-num">${num(it, i)}</span>
            <button class="tick" data-tick="${i}" aria-pressed="${it.done}" aria-label="Mark ${e.name} ${it.done ? 'not done' : 'done'}">${icon('check')}</button>
            <div class="clip-text"><span class="clip-name">${tidy(e.name)}</span><span class="clip-kit">${e.setsReps}</span></div>
            <button class="clip-change" data-change="${i}" aria-label="Change ${e.name}">Change</button>
          </li>`;
        }).join('')}
      </ol>`;

/* Up to eight replacements show at once; a longer list opens with six, which
   always hold every kind of equipment there is, and a button for the rest. */
const SOME = 6;

/** The foot of the exercise page: what can stand in for it, all playing. */
export function swapsHtml(mod, id, gid, all = false) {
  const list = swapsFor(id, mod.byId);
  if (!list.length) return '';
  const some = all || list.length <= SOME + 2 ? list : list.slice(0, SOME);
  return `<section class="swaps">
      <div class="wrap"><h3>${list.length > 1 ? 'Perfect replacements' : 'Perfect replacement'}</h3><p>Same movement, same main muscle.</p></div>
      <div class="wall">${some.map((e) => `<button class="clip" data-go="#/g/${gid}/e/${e.id}" data-swap="${e.id}" ${long(e)}>
        ${film(e, mod.demo)}
        <span class="clip-text"><span class="clip-name">${tidy(e.name)}</span><span class="clip-kit">${kitOf(e)}</span></span>
      </button>`).join('')}</div>
      ${some.length < list.length ? `<div class="wrap"><button class="btn btn-ghost" data-all-swaps="${id}">Show all ${list.length}</button></div>` : ''}
    </section>`;
}

export function dayHtml(mod, { items, filter }, gid, icon) {
  const set = isSet(items);
  return `<div class="day">
    ${items.map((it, i) => `
    <section class="pos-screen" data-screen-at="${i}">
      <h2 tabindex="-1"><span>${num(it, i)}</span>${it.finisher ? 'Bodyweight finisher' : MUSCLES[mod.byId[it.id].target].name}</h2>
      ${clips(mod, items, i, icon, filter)}
    </section>`).join('')}
    <section class="day-all" data-screen-at="all">${set ? wholeDay(mod, items, gid, icon) : ''}</section>
    <nav class="nums" aria-label="Positions in your day">
      ${items.map((it, i) => `<button class="num ${it.open ? '' : 'is-set'}" data-num="${i}" aria-label="Position ${it.finisher ? 'plus one' : i + 1}${it.open ? '' : ', picked'}">${num(it, i)}</button>`).join('')}
      <button class="num num-all" data-num="all" ${set ? '' : 'hidden'}>All</button>
    </nav>
  </div>`;
}

/** Where a day opens: the first position still open, or the whole day. */
export function firstOpen(items) {
  const i = items.findIndex((it) => it.open);
  return i < 0 ? 'all' : i;
}

/** Where a pick leads: the next position in the sequence, picked before or not.
    The last one leads to whatever was skipped, or to the whole day; so does a
    pick that `filled` the only position still open, wherever that was. */
export function nextStop(items, from, filled = false) {
  const open = firstOpen(items);
  return from + 1 >= items.length || (filled && open === 'all') ? open : from + 1;
}

const stopAt = (root, stop) => root.querySelector(`[data-screen-at="${stop}"]`);
const place = (el) => (el.dataset.screenAt === 'all' ? 99 : +el.dataset.screenAt);

/**
 * Bring one screen of the day on, in place of the one showing. With `slide` it
 * comes in from the right, or from the left when it is an earlier position.
 */
export function showStop(root, stop, { slide = false, top = 0 } = {}) {
  const next = stopAt(root, stop);
  const now = root.querySelector('.is-now');
  if (now === next) return;
  // One move at a time: a new one finishes the last on the spot.
  for (const el of root.querySelectorAll('.day > section')) el.getAnimations().forEach((a) => a.finish());
  const from = scrollY;
  now?.classList.remove('is-now');
  next.classList.add('is-now');
  scrollTo(0, top);
  for (const b of root.querySelectorAll('.num')) {
    if (b.dataset.num === String(stop)) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  }
  if (now) next.querySelector('h2').focus({ preventScroll: true });
  // The clips after this one are drawn ahead, so they slide in complete.
  for (const im of next.nextElementSibling?.querySelectorAll?.('img') ?? []) im.decode().catch(() => {});
  if (!slide || !now || !next.animate) return;
  const day = root.querySelector('.day');
  const way = place(next) > place(now) ? 100 : -100;
  const move = { duration: 340, easing: 'cubic-bezier(.22, .8, .24, 1)' };
  now.classList.add('is-leaving');
  now.style.top = `${top - from}px`;
  day.classList.add('is-moving'); // a tap meant for the last screen must not land on this one
  now.animate([{ transform: 'none' }, { transform: `translateX(${-way}%)` }], move);
  next.animate([{ transform: `translateX(${way}%)` }, { transform: 'none' }], move).onfinish = () => {
    now.classList.remove('is-leaving');
    now.style.top = '';
    if (!root.querySelector('.is-leaving')) day.classList.remove('is-moving');
  };
}

/** After a pick: mark it in place, so nothing jumps under the thumb, and give
    the other positions new clips where the pick changed what suits them. */
export function showPick(root, mod, { items, filter }, at, gid, icon) {
  items.forEach((it, i) => {
    const four = stopAt(root, i).querySelector('.four');
    if (i === at) {
      for (const b of four.querySelectorAll('[data-pick]')) {
        b.classList.toggle('is-on', b.dataset.pick === it.id);
        b.setAttribute('aria-pressed', b.dataset.pick === it.id);
      }
      const n = root.querySelector(`.nums [data-num="${i}"]`);
      n.classList.add('is-set');
      n.setAttribute('aria-label', `Position ${it.finisher ? 'plus one' : i + 1}, picked`);
    } else if (four.dataset.four !== fourKey(slotOptions(mod, items, i, filter))) {
      four.outerHTML = clips(mod, items, i, icon, filter);
    }
  });
  if (!isSet(items)) return;
  stopAt(root, 'all').innerHTML = wholeDay(mod, items, gid, icon);
  root.querySelector('.num-all').hidden = false;
}
