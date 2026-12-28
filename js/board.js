/*
 * js/board.js: a day, one screen per position. Each screen plays the four best
 * exercises for that place side by side; tap one and the next open position
 * comes up. Once every position is picked, the whole day is listed at the end.
 */
import { MUSCLES } from './anatomy.js';
import { slotOptions } from './workout.js';
import { frameOn } from './frame.js';
import { focusOn } from './focus.js';

/** Keep short hyphenated words whole, so a name never breaks as “Pull- / Up”. */
export const tidy = (name) => name.replace(/\S+-\S+/g, (w) => (w.length < 11 ? `<span class="nb">${w}</span>` : w));

/** What to call the equipment. `kit` names it where the filter's word would mislead. */
export const kitOf = (e) => e.kit ?? e.equipment;

const num = (it, i) => (it.finisher ? '+1' : i + 1);

function clip({ e, top }, i, chosen, { demo, icon }) {
  const [a, b] = [demo(e.id, 0), demo(e.id, 1)];
  return `<button class="clip ${chosen ? 'is-on' : ''}" data-pick="${e.id}" data-at="${i}" aria-pressed="${chosen}" ${e.name.length > 17 ? 'data-long' : ''}>
      <span class="clip-ph" ${frameOn(e.id)}><img class="clip-back" src="${a}" alt=""><span class="clip-in"><img src="${a}" alt="" decoding="async"><img class="f1" src="${b}" alt="" decoding="async"></span></span>
      <span class="clip-tick">${icon('check')}</span>
      <span class="clip-text"><span class="clip-tag">${top ? 'Recommended' : `${e.equipment} pick`}</span>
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

/* The whole day, to train from. */
const list = (mod, items, gid, icon) => `
      <h2>Your day, in order</h2>
      <ol class="slots">
        ${items.map((it, i) => {
          const e = mod.byId[it.id];
          return `<li class="slot ${it.done ? 'is-done' : ''}">
            <span class="slot-num">${num(it, i)}</span>
            <button class="ph slot-ph" ${focusOn(e.id)} data-go="#/g/${gid}/e/${e.id}" aria-label="See how to do ${e.name}"><img src="${mod.demo(e.id, 1)}" alt="" decoding="async"></button>
            <div class="slot-body">
              <button class="slot-name" data-go="#/g/${gid}/e/${e.id}">${tidy(e.name)}</button>
              <span class="slot-sub">${e.setsReps}</span>
              <button class="slot-more" data-num="${i}" aria-label="Change ${e.name}">Change</button>
            </div>
            <button class="tick" data-tick="${i}" aria-pressed="${it.done}" aria-label="Mark ${e.name} ${it.done ? 'not done' : 'done'}">${icon('check')}</button>
          </li>`;
        }).join('')}
      </ol>
      <div class="btn-row">
        <button class="btn btn-ghost" data-regen="${gid}">Pick again</button>
        <button class="btn btn-ghost" data-clear="${gid}">Clear</button>
      </div>`;

export function dayHtml(mod, { items, filter }, gid, icon) {
  const set = isSet(items);
  return `<div class="day">
    ${items.map((it, i) => `
    <section class="pos-screen" data-screen-at="${i}">
      <h2><span>${num(it, i)}</span>${it.finisher ? 'Bodyweight finisher' : MUSCLES[mod.byId[it.id].target].name}</h2>
      ${clips(mod, items, i, icon, filter)}
    </section>`).join('')}
    <section class="day-list" data-screen-at="list" ${set ? '' : 'hidden'}>${set ? list(mod, items, gid, icon) : ''}</section>
    <nav class="nums" aria-label="Positions in your day">
      ${items.map((it, i) => `<button class="num ${it.open ? '' : 'is-set'}" data-num="${i}" aria-label="Position ${it.finisher ? 'plus one' : i + 1}${it.open ? '' : ', picked'}">${num(it, i)}</button>`).join('')}
      <button class="num num-list" data-num="list" ${set ? '' : 'hidden'}>List</button>
    </nav>
  </div>`;
}

/** Where a day opens, and where a pick leads: the next open position, or the list. */
export function nextStop(items, from = -1) {
  const later = items.findIndex((it, i) => i > from && it.open);
  const any = later < 0 ? items.findIndex((it) => it.open) : later;
  return any < 0 ? 'list' : any;
}

export const stopAt = (root, stop) => root.querySelector(`[data-screen-at="${stop}"]`);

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
  const end = stopAt(root, 'list');
  end.innerHTML = list(mod, items, gid, icon);
  end.hidden = root.querySelector('.num-list').hidden = false;
}

/** Marks the number of the position on screen. Returns a function that stops. */
export function followScroll(root) {
  const nums = [...root.querySelectorAll('.num')];
  const secs = [...root.querySelectorAll('[data-screen-at]')];
  const mark = () => {
    const mid = innerHeight * 0.45;
    const now = secs.findIndex((s) => !s.hidden && s.getBoundingClientRect().bottom > mid);
    nums.forEach((b, i) => (i === now ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')));
  };
  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  mark();
  return () => { removeEventListener('scroll', mark); removeEventListener('resize', mark); };
}
