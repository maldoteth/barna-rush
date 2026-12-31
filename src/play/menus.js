// The menus with a controller: stick or d-pad moves, A picks, B goes back. Riding, walking and driving read the controller in keys.js.
import { padMenu, taken } from './padMenu.js';
const seen = e => e.checkVisibility?.({ visibilityProperty: true }) ?? true;
/** What lies over the city and waits for an answer, or null. The interview and the big map read the controller themselves. */
function open() {
  const top = [...document.querySelectorAll('dialog[open]')].at(-1); if (top) return top;
  const cards = [...document.querySelectorAll('#ui [role=dialog]')].filter(e => !e.closest('.off') && e.querySelector('button') && seen(e)); if (cards.length) return cards.at(-1);
  return document.querySelector('.load:not(.off)');
}
let menu = null;
padMenu({
  menu: () => menu = open(),
  first: m => m.querySelector('button.main, nav button[aria-selected=true], .go') || m.querySelector('button'),
  back(m) {
    if (m.tagName === 'DIALOG') { if (m.dispatchEvent(new Event('cancel', { cancelable: true }))) m.close(); return; }
    if (m.closest('.panel, .spawn, .edge, .walkask.bell, .walkask.chat')) document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape', bubbles: true }));
  }
});
/** Whether a button of the controller is for the menu right now, and not for the street. */
export const mine = i => taken.has(i) || !!menu?.isConnected && (i < 2 || i > 11);
/** The left stick moves through a menu while there is one. */
export const steers = () => !!menu?.isConnected;
