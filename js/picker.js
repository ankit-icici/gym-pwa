/*
 * js/picker.js — every exercise that can fill one position of a day, on one
 * screen. Tap one and it takes the position; the numbers along the bottom move
 * between positions without leaving the sheet.
 */
import { MUSCLES } from './anatomy.js';
import { slotOptions } from './workout.js';
import { focusOn } from './focus.js';

/** Keep short hyphenated words whole, so a name never breaks as “Pull- / Up”. */
export const tidy = (name) => name.replace(/\S+-\S+/g, (w) => (w.length < 11 ? `<span class="nb">${w}</span>` : w));

/** What to call the equipment. `kit` names it where the filter's word would mislead. */
export const kitOf = (e) => e.kit ?? e.equipment;

let open = null; // { close } while the sheet is up

export const closePicker = () => open?.close();

export function openPicker({ mod, items, at, icon, onPick, onClose }) {
  if (open) return;
  const { byId, demo } = mod;
  const dlg = document.createElement('dialog');
  dlg.className = 'sheet';
  dlg.setAttribute('aria-labelledby', 'sheet-title');
  document.body.appendChild(dlg);

  const tile = ({ e, usedAt }) => {
    const chosen = items[at].id === e.id;
    const used = usedAt >= 0;
    return `<button class="opt ${chosen ? 'is-on' : ''}" data-opt="${e.id}" aria-pressed="${chosen}" ${used ? 'disabled' : ''}>
      <span class="ph opt-ph" ${focusOn(e.id)}><img src="${demo(e.id, 0)}" alt="" decoding="async"><img class="f1" src="${demo(e.id, 1)}" alt="" decoding="async">
        <span class="opt-tick">${icon('check')}</span></span>
      <span class="opt-name">${tidy(e.name)}</span>
      <span class="opt-kit">${used ? `Already no. ${items[usedAt].finisher ? '+1' : usedAt + 1}` : kitOf(e)}</span>
    </button>`;
  };

  const num = (i) => (items[i].finisher ? '+1' : i + 1);
  /* Why these are on top: a position's place in the day decides it. */
  const REASON = {
    first: () => 'to start this muscle',
    next: (after) => `to follow no. ${after + 1}`,
    late: () => 'this late in the day',
    finisher: () => 'to finish the day',
  };

  dlg.innerHTML = `
    <div class="sheet-top"><div><h2 id="sheet-title"></h2><p></p></div>
      <button class="sheet-done" data-shut>Done</button></div>
    <div class="sheet-body"></div>
    <div class="pos" role="group" aria-label="Position in your day">
      ${items.map((x, i) => `<button class="pos-btn" data-pos="${i}" aria-label="Position ${x.finisher ? 'plus one' : i + 1}">${num(i)}</button>`).join('')}
    </div>`;
  const body = dlg.querySelector('.sheet-body');

  const draw = () => {
    const groups = slotOptions(mod, items, at);
    const total = groups.reduce((n, g) => n + g.options.length, 0);
    dlg.querySelector('h2').textContent = items[at].finisher ? 'Bodyweight finisher' : MUSCLES[byId[items[at].id].target].name;
    dlg.querySelector('.sheet-top p').textContent = `Position ${num(at)}, ${total} options`;
    dlg.dataset.fit = total < 4 ? 'large' : total < 7 ? 'roomy' : 'grid';
    body.innerHTML = groups.map((g) => `
      <h3 class="opt-head">${g.label}${g.role ? ` <span>${REASON[g.role](g.after)}</span>` : ''}</h3>
      <div class="opts ${g.role ? 'is-top' : ''}">${g.options.map(tile).join('')}</div>`).join('');
    body.scrollTop = 0;
    for (const b of dlg.querySelectorAll('[data-pos]')) b.setAttribute('aria-pressed', +b.dataset.pos === at);
  };

  // The browser reports a closed dialog a moment late, by which time another
  // sheet may be up, so each sheet only ever closes itself.
  const self = { close: () => {
    if (open !== self) return;
    open = null;
    dlg.close?.();
    dlg.remove();
    onClose();
  } };
  const { close } = self;

  dlg.addEventListener('click', (ev) => {
    ev.stopPropagation();
    // The second half of a double tap must not choose an exercise.
    if (performance.now() - openedAt < 350) return;
    if (ev.target === dlg || ev.target.closest('[data-shut]')) { close(); return; }
    const pos = ev.target.closest('[data-pos]');
    if (pos) {
      at = +pos.dataset.pos;
      draw();
      return;
    }
    const opt = ev.target.closest('[data-opt]');
    if (!opt || items[at].id === opt.dataset.opt) return;
    // A different exercise has not been done yet, so its tick starts empty.
    items[at] = { id: opt.dataset.opt, done: false, ...(items[at].finisher && { finisher: true }) };
    onPick(items);
    // Move the mark without redrawing, so nothing jumps under the thumb.
    for (const b of dlg.querySelectorAll('[data-opt]')) {
      const on = b === opt;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on);
    }
  });
  dlg.addEventListener('close', close);
  open = self;
  draw();
  const openedAt = performance.now();
  if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); // iPhones before iOS 15.4
}
