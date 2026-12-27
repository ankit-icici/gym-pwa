/*
 * js/picker.js — every exercise that can fill one position of a day, on one
 * screen. Tap one and it takes the position; the numbers along the bottom move
 * between positions without leaving the sheet.
 */
import { MUSCLES } from './anatomy.js';
import { slotOptions } from './workout.js';

/** Keep short hyphenated words whole, so a name never breaks as “Pull- / Up”. */
export const tidy = (name) => name.replace(/\S+-\S+/g, (w) => (w.length < 11 ? `<span class="nb">${w}</span>` : w));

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
      <span class="ph opt-ph"><img src="${demo(e.id, 0)}" alt="" decoding="async"><img class="f1" src="${demo(e.id, 1)}" alt="" decoding="async">
        <span class="opt-tick">${icon('check')}</span></span>
      <span class="opt-name">${tidy(e.name)}</span>
      <span class="opt-kit">${used ? `Already no. ${items[usedAt].finisher ? '+1' : usedAt + 1}` : e.equipment}</span>
    </button>`;
  };

  const draw = () => {
    const it = items[at];
    const cur = byId[it.id];
    const groups = slotOptions(mod, items, at);
    const total = groups.reduce((n, g) => n + g.options.length, 0);
    const what = it.finisher ? 'Bodyweight finisher' : MUSCLES[cur.target].name;
    // Few options are shown larger, so the sheet is always well filled.
    const pairs = total < (window.innerHeight > 740 ? 9 : 7);
    dlg.style.setProperty('--cols', total < 5 ? 1 : pairs ? 2 : 3);
    dlg.dataset.fit = total < 3 ? 'large' : total < 5 ? 'list' : pairs ? 'pairs' : 'grid';
    dlg.innerHTML = `
      <div class="sheet-top">
        <div><h2 id="sheet-title">${what}</h2>
          <p>Position ${it.finisher ? '+1' : at + 1}, ${total} options</p></div>
        <button class="sheet-done" data-shut>Done</button>
      </div>
      <div class="sheet-body">
        ${groups.map((g) => `
          <h3 class="opt-head">${g.label}</h3>
          <div class="opts">${g.options.map(tile).join('')}</div>`).join('')}
      </div>
      <div class="pos" role="group" aria-label="Position in your day">
        ${items.map((x, i) => `<button class="pos-btn" data-pos="${i}" aria-pressed="${i === at}" aria-label="Position ${x.finisher ? 'plus one' : i + 1}">${x.finisher ? '+1' : i + 1}</button>`).join('')}
      </div>`;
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
      dlg.querySelector(`[data-pos="${at}"]`).focus({ preventScroll: true });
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
