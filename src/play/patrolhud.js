import { clamp } from '../data.js';

const CHEQUER = 'repeating-conic-gradient(#f4f5f4 0 25%, #16296e 0 50%) 0 0 / 12px 12px';
const CSS = `
.bluelight { position: absolute; inset: 0; overflow: hidden; pointer-events: none; transition: opacity .35s } .bluelight::before, .bluelight::after { content: ''; position: absolute; top: 12%; bottom: -12%; width: 46%; animation: sweep 1s infinite alternate ease-in-out }
.bluelight::before { left: -6%; background: radial-gradient(ellipse at 0% 78%, #2f62ffbf, #2f62ff47 38%, transparent 70%) } .bluelight::after { right: -6%; background: radial-gradient(ellipse at 100% 78%, #2f62ffbf, #2f62ff47 38%, transparent 70%); animation-direction: alternate-reverse }
@keyframes sweep { from { opacity: .1 } to { opacity: 1 } }
.patrol { position: absolute; left: 50%; top: 20px; transform: translateX(-50%); width: 292px; padding: 0 0 10px; background: #10162be8; color: #fff; border-radius: 9px; overflow: hidden; text-align: center; box-shadow: 0 4px 18px #0008; font-variant-numeric: tabular-nums } .patrol::before { content: ''; display: block; height: 12px; background: ${CHEQUER} }
.patrol b { display: block; margin-top: 7px; font: 700 14px/1 var(--font-sans); text-transform: uppercase; letter-spacing: .06em; color: #a9c4ff } .patrol span { display: block; margin: 4px 0 8px; font: 700 22px/1.05 var(--font-sans) } .patrol .bar { height: 9px; margin: 0 14px; border-radius: 5px; background: #ffffff26; overflow: hidden } .patrol .bar i { display: block; height: 100%; width: 0; border-radius: 5px; transition: width .12s linear }
.patrol.caught { background: #a80f22f0 } .patrol.caught b { color: #fff } .patrol.caught .bar i { background: #fff } .patrol.lost .bar i { background: #8fe0a6 } .patrol.lost span { color: #a5efba }
@media (max-width: 1000px), (max-height: 560px) { .patrol { width: 218px } .patrol span { font-size: 17px } }
@media (prefers-reduced-motion: reduce) { .bluelight::before, .bluelight::after { animation: none; opacity: .55 } }`;

/** What a pursuit looks like on the screen: blue light from behind that grows as they come closer, and a card with their distance and how close she is to being caught or to getting away. */
export class PatrolHud {
  constructor(root) {
    const style = document.createElement('style'); style.textContent = CSS; document.head.append(style); this.now = '';
    this.glow = document.createElement('div'); this.glow.className = 'bluelight off'; root.prepend(this.glow);
    this.card = document.createElement('div'); this.card.className = 'patrol off'; this.card.innerHTML = '<b>Guàrdia Urbana</b><span></span><div class="bar"><i></i></div>'; root.append(this.card); this.text = this.card.querySelector('span'); this.fill = this.card.querySelector('i');
  }
  /** p: the Patrol. seen: is the street on the screen? */
  show(p, seen) {
    const on = seen && p.on; this.glow.classList.toggle('off', !on); if (!on) { this.card.classList.add('off'); return; }
    const caught = p.caught > .06, lost = !caught && !p.seen, d = Math.round(p.near), text = caught ? 'Almost caught! Sprint!' : lost ? 'Out of sight. Keep going' : p.units.some(u => u.lunge && u.d < 4) ? 'Right beside you!' : `${d} m behind you`, k = caught ? p.caught : lost ? p.lost : 0;
    this.glow.style.opacity = (clamp(1.05 - p.near / 48, .12, 1) * (lost ? .35 : 1)).toFixed(2); this.card.className = 'patrol' + (caught ? ' caught' : lost ? ' lost' : ''); if (text !== this.now) this.text.textContent = this.now = text; this.fill.style.width = (k * 100).toFixed(0) + '%';
  }
}
