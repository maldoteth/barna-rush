// The screens that hang from the vault: the next two trains of the real timetable, and what the glaze of the vault makes of their light.
import * as THREE from 'three';
import { aloof } from '../../../land.js'; import { departures, T } from '../../timetable.js'; import { now } from '../../clock.js';
import { SEA, vault, low, JOIN } from './plan.js';

const SANS = '"Helvetica Neue", Helvetica, Arimo, "Liberation Sans", Arial, sans-serif', two = n => String(Math.floor(n)).padStart(2, '0');
export const AT = [-14.5, 14, 36]; // along the platform
export const X = s => s * 4.0, Y = 2.62, W = 1.15, H = .40;

/** Two pictures, one for each platform; each is shown on three screens, from both sides. */
export function screens(S, B, DARK) {
  for (const s of [1, -1]) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 178; const g = c.getContext('2d'), map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.userData.own = true;
    const mat = aloof(new THREE.MeshBasicMaterial({ map, color: new THREE.Color(1.25, 1.3, 1.35), toneMapped: false })), geo = new THREE.PlaneGeometry(W - .05, H - .05), end = s > 0 ? 'Trinitat Nova' : 'La Pau';
    for (const z of AT) { const x = X(s), top = z < JOIN ? low(x) : vault(x); B.box([x - W / 2, Y - H / 2, z - .045], [x + W / 2, Y + H / 2, z + .045], DARK); B.box([x - .03, Y + H / 2, z - .03], [x + .03, top, z + .03], DARK); for (const e of [1, -1]) { const m = new THREE.Mesh(geo, mat); m.position.set(x, Y, z + e * .047); if (e < 0) m.rotation.y = Math.PI; m.updateMatrix(); m.matrixAutoUpdate = false; S.group.add(m); } }
    let was = '', t = 9; const text = (q, x, y, px, w = 600, c = '#0c1a26') => { g.font = `${w} ${px}px ${SANS}`; g.fillStyle = c; g.fillText(q, x, y); };
    S.ticks.push(dt => { if ((t += dt) < .5) return; t = 0; const c = now(), L = T.ready ? departures('tmb:1.424', c, 2, P => P.line.id === 'L4' && T.tracks[P.way].dir === (s > 0 ? 1 : 0)) : [], said = L.map(d => { const w = Math.max(0, d.s - c.s); return w < 25 ? 'Entra' : w > 3600 ? `${two(d.s / 3600 % 24)}:${two(d.s / 60 % 60)} h` : w < 600 ? `${two(w / 60)}:${two(w % 60)}` : Math.round(w / 60) + ' min'; }), hour = `${two(c.s / 3600 % 24)}:${two(c.s / 60 % 60)}`, key = said.join() + hour; if (key === was) return; was = key;
      g.fillStyle = '#dff1fb'; g.fillRect(0, 0, 512, 178); g.fillStyle = '#c8101f'; g.fillRect(0, 0, 66, 66); g.fillStyle = '#fff'; g.save(); g.translate(33, 33); g.rotate(Math.PI / 4); g.fillRect(-17, -17, 34, 34); g.restore(); text('M', 23, 41, 23, 800, '#c8101f'); g.fillStyle = '#17212b'; g.fillRect(0, 66, 66, 112); text(hour, 6, 164, 20, 600, '#fff');
      text('Direcció', 84, 26, 19, 500, '#33536a'); g.fillStyle = '#f2b600'; g.fillRect(84, 36, 40, 34); text('L4', 90, 62, 25, 700); text(end, 136, 64, 32, 700); if (!L.length) text('Fora de servei', 84, 132, 34, 600); said.forEach((q, i) => { text(String(i + 1), 88 + i * 214, 138, 30, 500, '#33536a'); text(q, 118 + i * 214, 142, i ? 38 : 46, 700); }); map.needsUpdate = true; });
  }
}
