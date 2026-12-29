// The open-top sightseeing bus: the lower deck is bus() from tmb_bus.js, the deck in the sun is built here.
import { bus } from './tmb_bus.js';
export const meta = {
  id: 'bus_turistic', name: 'Sightseeing bus',
  about: 'The front seats upstairs are the best in town, until the bus passes under the plane trees.',
  kind: 'vehicle', demo: { speed: 1, brake: 0 },
};
const TEAL = 0x17828a, RED = 0xb5161f, WHITE = 0xe8e8e3, RAIL = 3.36, DECK = 2.5;
const art = (c, k) => {
  c.clearRect(0, 0, 2048, 512); const T = (t, x, y, px, f, w) => { c.font = `700 ${px}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, x, y, w); }; T('BUS TURÍSTIC', 700, 130, 190, '#f5f5ee', 1240);
  const dot = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }; const tile = ['#f0b52e', '#d6402f', '#f5f5ee', '#2f5f9e', '#7fb75a', '#e98a2c']; for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 11 * Math.sqrt(i); dot(1640 + Math.cos(a) * r * 2.3, 128 + Math.sin(a) * r * 1.05, 11 + k.hash(i, 3) * 8, tile[i % 6]); } // broken tiles, as on the benches of the park on the hill
  T('LA CIUTAT DES DE DALT', 700, 384, 120, '#b5161f', 1150); for (let i = 0; i < 60; i++) { const a = i * 2.4, r = 11 * Math.sqrt(i); dot(1640 + Math.cos(a) * r * 2.6, 384 + Math.sin(a) * r, 10 + k.hash(i, 4) * 7, tile[(i + 2) % 6]); }
};
export const build = (k, detail) => bus(k, detail, {
  key: 'bus-turistic', L: 12, axles: [-3.28, 2.62], doors: [[-5.42, -4.12], [.7, 1.9]], open: true, top: DECK, rake: .028, led: '#f7f3e4', lines: [['R', 'Ruta vermella'], ['B', 'Ruta blava'], ['V', 'Ruta verda']], art,
  sides: [['right', -4.2, 4.6, 2.62, 3.22, [0, 0, 2048, 256]], ['left', -4.2, 4.6, 2.62, 3.22, [0, 0, 2048, 256]], ['left', -2.4, 1.8, .47, .95, [0, 256, 2048, 256]]],
  skin: (z, y, part, face) => part === 'post' ? (face === 'back' ? TEAL : 0x0c0d0f) : face === 'front' || z < -4.9 ? RED : face === 'back' ? TEAL : WHITE,
  more({ add, far, S, surf, cols, patch, uR, uL, H, HALF, LEN, HEAD }) {
    const all = cols(0, LEN); add('paint', surf(all, far ? [HEAD, RAIL] : [HEAD, 2.6, 3.0, RAIL], TEAL)); // parapet, its inside and the capping
    const ring = o => all.slice(0, -1).map(u => { const p = S(u, RAIL - .4, o); return [p[0], p[2]]; }), inner = ring(-.06); add('matte', k.prism(ring(-.05), DECK - .06, DECK, 0x3d4144));
    { const n = inner.length, rows = [0, 1].map(j => [...inner, inner[0]].map(([x, z]) => [x, j ? DECK - .02 : RAIL, z])); add('matte', k.skin(rows, 0xb9c6c6, { smooth: false }), k.skin([rows[1], rows[0]], 0xb9c6c6, { smooth: false })); }
    add('matte', surf(all, [RAIL - .05, RAIL + .02], 0x24282a, { off: .012 }), k.skin([all.map(u => S(u, RAIL + .02, .012)), all.map(u => S(u, RAIL + .02, -.07))], 0x24282a, { smooth: false }), k.skin([all.map(u => S(u, RAIL + .02, -.07)), all.map(u => S(u, RAIL + .02, .012))], 0x24282a, { smooth: false }));
    // windscreen of the upper deck, on posts; rail behind it
    const w = far ? 4 : 10, us = Array.from({ length: w + 1 }, (_, i) => -1.72 + 3.44 * i / w), at = (u, t) => { const p = S(u, RAIL, -.02); return [p[0], RAIL + t * .72, p[2] + t * .16]; }, glass = [0, 1].map(t => us.map(u => at(u, t))); const tint = g => { const c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, .0104, .3 / 20, .0104); return g; }; add('clear', tint(k.skin(glass, 0xffffff)), tint(k.skin([glass[1], glass[0]], 0xffffff)));
    if (!far) { add('matte', k.tube(us.map(u => at(u, 1)), .018, 0x1a1c1e, 20, 5)); for (const u of [-1.72, -.6, .6, 1.72]) add('matte', k.rod(at(u, 0), at(u, 1), .018, 0x1a1c1e, .018, 6)); for (const s of [-1, 1]) add('metal', k.tube([[s * 1.2, RAIL + .02, -4.6], [s * 1.2, RAIL + .16, -4.4], [s * 1.2, RAIL + .16, 0], [s * 1.2, RAIL + .16, 5.2], [s * 1.2, RAIL + .02, 5.5]], .016, 0xb9bec1, 20, 6)); add('metal', k.rod([-1.05, RAIL + .1, -5.2], [1.05, RAIL + .1, -5.2], .016, 0xb9bec1)); }
    // seats in pairs, a stair opening on the left at the back, and the passengers
    const X = [-.96, -.5, .5, .96], N = 11, seat = (x, z) => far ? k.box(.42, .75, .12, 0x20566f, x, DECK + .62, z + .2) : [k.box(.42, .08, .42, 0x2a6f8e, x, DECK + .42, z), k.box(.42, .56, .06, 0x2a6f8e, x, DECK + .73, z + .235, .14), k.box(.36, .07, .05, 0x235e79, x, DECK + 1.04, z + .285, .14), k.box(.3, .03, .035, 0xd9b42a, x, DECK + 1.09, z + .3, .14)], stairs = (x, r) => x < 0 && r > 7 && r < 10;
    for (let r = 0; r < N; r++) for (const x of far ? [-.73, .73] : X) { if (stairs(x, r)) continue; const z = -4.55 + r * .88, g = seat(x, z); add('cloth', far ? k.put(g, { scale: [1, 1, 1] }) : g); if (!far && Math.abs(x) > .9) add('matte', k.box(.7, .36, .05, 0x2b2e30, Math.sign(x) * .73, DECK + .2, z + .05)); }
    if (!far) { add('paint', k.box(1.0, .9, .05, 0xd7dbd8, -.7, DECK + .45, 2.35), k.box(.05, .9, 1.9, 0xd7dbd8, -.2, DECK + .45, 3.3)); add('matte', k.box(.92, .02, 1.8, 0x0c0d0e, -.7, DECK + .012, 3.3)); }
    const SK = [0xc99472, 0xb0785a, 0x7c5039, 0xd6a384], CO = [0xd8d6cc, 0x2f5f8a, 0xb0342c, 0x3e6b4c, 0xe0b23c, 0x34383e, 0xb87f9a], HA = [0x2a1c14, 0x5b4330, 0xb08a52, 0x17130f, 0x8a8682];
    let i = 0; for (let r = 0; r < N; r++) for (const x of X) { i++; if (stairs(x, r) || k.hash(i, 77) > .22) continue; const z = -4.55 + r * .88, h = q => Math.floor(k.hash(i, q) * 97); if (far) { add('matte', k.box(.36, .5, .22, CO[h(3) % 7], x, DECK + .78, z + .06), k.box(.17, .23, .19, SK[h(4) % 4], x, DECK + 1.17, z + .04)); continue; } const him = k.crew(k, { head: [x, DECK + 1.18, z + .08], low: DECK + .46, skin: SK[h(4) % 4], coat: CO[h(3) % 7], hair: HA[h(5) % 5], hat: h(6) % 4 === 0 ? 'cap' : null, hatHex: CO[h(7) % 7], shirt: null, turn: (k.hash(i, 8) - .5) * 1.4, lite: true, face: true }); for (const n in him) add(n, him[n]); add('cloth', k.box(.34, .13, .42, 0x39465a, x, DECK + .52, z - .16)); }
  },
});
