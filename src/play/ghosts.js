// The faint pictures of the album: how a landmark looks from the place where one should stand, and the ways to get there. tools/ghosts.mjs finds the places and takes the pictures.
import { angleTo } from '../data.js';
import { bird } from '../pigeon/bird.js';
import { on } from './bus.js';
import { metres } from './gps.js';

const FAR = 150, NEAR = 14;
const el = (tag, cls, text, parent) => { const e = document.createElement(tag); e.className = cls; e.textContent = text; parent?.append(e); return e; };

export class Ghosts {
  /** o: { A, ui, bike, foot, walk, streets, gps() } */
  constructor(o) { Object.assign(this, o); this.spots = null; on('arrived', e => { if (e.kind === 'photo') this.arrived(e.id, e.name); }); }
  /** Fetches the places when the album is first opened. Without them the album works as before, and the next opening asks again. */
  load() {
    return this.loading ??= fetch('./data/ghosts.json').then(r => { if (!r.ok) throw new Error(`ghosts.json: ${r.status}`); return r.json(); }).then(spots => this.spots = spots)
      .catch(e => { console.warn('album: no places for pictures', e); this.loading = null; return null; });
  }
  /** Puts the faint picture of a landmark into a box, once it is known. Things that have none leave the box empty. */
  async hang(box, id, alt = '') { const spots = await this.load(); if (!spots?.[id]) return; const i = new Image(); i.className = 'ghost'; i.loading = 'lazy'; i.alt = alt; i.onerror = () => i.remove(); i.src = `./data/ghosts/${id}.webp`; box.append(i); }

  /** The offer to go: the picture to aim for, where the place is, the way there, and the leap. Stays empty for what has no place. got: it is in the album already. */
  offer(m, got) {
    const box = el('div', 'vantage', ''); this.load().then(spots => {
      if (!spots?.[m.id]) return; if (!got) this.hang(el('div', 'ph', '', box), m.id, `${m.name}, seen from the place to stand`);
      const text = el('div', '', '', box), p = el('p', '', '', text), far = this.distance(m.id), G = this.gps(), go = el('div', 'go', '', text);
      if (!got) p.append('Aim for a picture like this one. '); if (far < NEAR) return p.append('You are standing in the right place.');
      p.append('Stand in '); el('b', '', this.street(m.id), p); p.append(`, ${metres(far)} from here.`);
      if (G) el('button', 'main', G.car ? 'Drive there' : G.foot ? 'Walk there' : 'Ride there', go).onclick = () => this.guide(m);
      el('button', '', 'Take me there now', go).onclick = () => this.jump(m);
    });
    return box;
  }
  distance(id) { const [x, z] = this.spots[id], p = this.gps()?.p || this.bike.pos; return Math.hypot(x - p.x, z - p.z); }
  street(id) { const [x, z] = this.spots[id], S = this.streets, w = S.where(x, z, 0, -1); return (w.street || w.hood || 'the street').replace(/ \(.*\)$/, ''); }

  /** Shows the way there on the road and on the maps. */
  guide(m) { const [x, z] = this.spots[m.id], G = this.gps(); this.A.resume(); if (this.distance(m.id) < NEAR) return this.arrived(m.id, m.name); G.set({ x, z, name: m.name, kind: 'photo', id: m.id, r: NEAR }); }
  /** Sets her down on the very spot, looking at the landmark, in whatever way she is about: on foot, by bike or by car. A pigeon comes down on its bike. */
  async jump(m) {
    const [x, z, yaw] = this.spots[m.id], { A, walk, foot } = this, far = this.distance(m.id) > FAR; A.resume(); if (this.gps()?.goal) this.gps().clear(); if (bird.on) walk.pigeon.go('bike');
    const there = A.to(x, z, yaw); if (far) walk.glide(0); await there; if (foot.on) walk.stand(x, z, yaw); window.LDN?.together?.arrive(); this.arrived(m.id, m.name);
  }
  /** Says which way to look, and how to take the picture. A sight that is found on arrival has its say first. */
  arrived(id, name) {
    const spot = this.spots?.[id], ui = this.ui; if (!spot) return;
    const say = () => { const turn = angleTo(this.bike.camYaw, spot[2]), side = Math.abs(turn) < .6 ? 'straight ahead' : Math.abs(turn) > 2.4 ? 'behind you' : turn > 0 ? 'on your right' : 'on your left'; ui.toast(name, `This is the spot. It is ${side}.`, spot[3] > .12 ? 'Press P for the camera, then drag to look up.' : 'Press P for the camera.', 5200); this.said = ui.toastEl.firstChild; };
    say(); const again = n => { if (n && ui.toastEl.firstChild !== this.said) ui.toastEl.classList.contains('off') ? say() : setTimeout(again, 400, n - 1); }; setTimeout(again, 1600, 20);
  }
}
