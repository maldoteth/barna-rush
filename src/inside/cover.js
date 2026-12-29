// The picture that stands before everything while the way in from far away, or the street on the way out, is made ready: what one will see a moment later, at the hour of the city, drawn by tools/inside/runs/cover.mjs. It moves by the browser alone, so it never stops, however busy the page is.
import { hour } from '../transit/clock.js';
const CSS = `.way-in { position: fixed; inset: 0; z-index: 60; overflow: hidden; background: #17120d; opacity: 0; transition: opacity .28s; pointer-events: auto; color: #fff } .way-in.on { opacity: 1 } .way-in.away { opacity: 0; transition-duration: .7s }
.way-in img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity .3s; animation: way-in 9s cubic-bezier(.2, .6, .3, 1) both } .way-in img.there { opacity: 1 } @keyframes way-in { from { transform: scale(1.14) } to { transform: scale(1.01) } }
.way-in::after { content: ''; position: absolute; inset: 45% 0 0; background: linear-gradient(#0000, #000b) } .way-in div { position: absolute; z-index: 1; left: clamp(20px, 5vw, 72px); bottom: clamp(24px, 7vh, 64px) } .way-in b { display: block; font: 700 clamp(32px, 5vw, 56px)/1 var(--font-sans); letter-spacing: -.04em } .way-in span { display: block; margin-top: 10px; font: 500 17px/1.35 var(--font-sans); opacity: .86 }
.way-in i { position: relative; display: block; width: 168px; height: 3px; margin-top: 18px; background: #fff3; overflow: hidden } .way-in i::before { content: ''; position: absolute; inset: 0; width: 40%; background: #ffd23a; animation: way-in-line 1.5s ease-in-out infinite } @keyframes way-in-line { from { transform: translateX(-110%) } to { transform: translateX(270%) } }
@media (prefers-reduced-motion: reduce) { .way-in img { animation: none } .way-in i::before { animation-duration: 4s } }`;
/** Which of the four pictures belongs to an hour of the clock. */
export const pictureAt = h => './data/inside/in-' + (h < 7.7 || h > 18 ? 'night' : h < 11 ? 'morning' : h < 15.4 ? 'noon' : 'evening') + '.webp';

/** The street as one steps out of a door, by day or by night. */
export const streetAt = door => { const h = hour(); return `./data/inside/out-${door}-${h < 7.7 || h > 18 ? 'night' : 'day'}.webp`; };

export class Cover {
  /** Up at once, with the picture as soon as it is there. */
  show(title, text, picture = pictureAt(hour())) {
    if (this.el) return; if (!Cover.style) { Cover.style = document.createElement('style'); Cover.style.textContent = CSS; document.head.append(Cover.style); }
    const e = this.el = document.createElement('div'); e.className = 'way-in'; e.setAttribute('role', 'status'); e.innerHTML = '<img alt=""><div><b></b><span></span><i></i></div>'; const [img, d] = e.children; d.children[0].textContent = title; d.children[1].textContent = text; img.src = picture; img.decode().then(() => img.classList.add('there'), () => {}); document.body.append(e); void e.offsetWidth; e.classList.add('on');
  }
  /** Melts into what is drawn behind it. */
  async lift() { const e = this.el; if (!e) return; this.el = null; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); e.classList.add('away'); e.style.pointerEvents = 'none'; setTimeout(() => e.remove(), 800); }
}
