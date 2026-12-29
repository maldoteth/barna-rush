// Urquinaona, the platforms and halls of the yellow line L4, as they stand in December 2026. The measures are in urquinaona/plan.js, the light in urquinaona/light.js.
import { Bag } from '../kit/tubelight/mesh.js'; import { material, shades, GAIN, K } from '../kit/tubelight/light.js'; import { signs } from './urquinaona/signs.js'; import * as plan from './urquinaona/plan.js'; import { HALL1 } from './urquinaona/plan.js'; import { U } from '../../data.js'; import { COMMON } from '../kit/surface.js';
import { platforms, lines, GLIM, tunnel, deep } from './urquinaona/platforms.js'; import { halls } from './urquinaona/halls.js'; import { screens } from './urquinaona/screens.js'; import { walk } from './urquinaona/walk.js'; import { settle } from './urquinaona/rails.js'; import { gates } from './urquinaona/gates.js';

let under; export const frame = (facts, below) => { under = below; settle(); return { ...plan.FRAME }; };
const breath = () => new Promise(r => setTimeout(r));

/** The long white corridor to L1, from the last panel of the main hall to the paid side of the hall at Trafalgar. Nothing is published of its middle and of the depth of L1: it runs level, goes down by stairs at its far end, and passes over the crown of the tunnel of L1 (hump) before the hall. */
async function joined(Q, { passage, flights, Way }) {
  const D = Q.doors?.['l1-trafalgar']; if (!D) return console.warn('urquinaona: no door towards L1'); const f = plan.FRAME, g = Q.frame, c = Math.cos(f.yaw), s = Math.sin(f.yaw), C = Math.cos(g.yaw || 0), N = Math.sin(g.yaw || 0), here = (x, z) => { const X = f.x + x * c - z * s - g.x, Z = f.z + x * s + z * c - g.z; return [X * C + Z * N, Z * C - X * N]; };
  const { side } = D, end = D.way.out(D.x + side * .02, D.at), before = D.way.out(D.x + side * 4.6, D.at), from = f.y + HALL1 + .85 - g.y, way = Way.round([here(57.95, -77.92), here(126, -78.4), before, end], 3.2), hump = .36, down = flights(D.y + hump - from, 3), run = down.reduce((a, b) => a + b[0], 0), F = Q.finishes;
  const tile = F.add({ kind: 'tile', color: '#e6e1d8', joint: '#b9b3a8', size: [40, 20], gloss: .55, bond: true }), floor = F.add({ kind: 'tile', color: '#a98579', joint: '#4a3d38', size: [40, 40], gloss: .55 }), roof = F.add({ kind: 'paint', color: '#2c2724', gloss: .1 });
  passage(Q, way, { y: from, segs: [[way.s1 - run - 9.5, 0], ...down, [7.9, 0], [.6, -hump], [1.0, 0]], w: 1.5, h: 2.5, zone: 'way1', wall: [[0, 9, tile]], floor, roof, step: '#5d5a58' }); Q.floors.link('way1', D.zone); Q.change = way; Q.floors.in(null);
}
/** Where the way to L1 leaves that from the platforms to the square: the route of that door, up to a point, then these; and the rooms it goes through. */
export const change = { zone: 'hall', via: 'E.42401', until: [25.6, -77.1], then: [[28, HALL1, -78], [42, HALL1, -78], [47, HALL1 + .85, -77.92]], through: ['corridor', 'descent', 'hall'] };
/** L1 lies behind Carrer de Trafalgar with halls and doors of its own: the kit builds it. */
export const beside = facts => ({ skip: ['E.42401', 'E.42411'], facts: { ...facts, parts: facts.parts.filter(p => p.line === 'L1'), halls: facts.halls.filter(h => /^l1/.test(h.id)).map(h => h.id === 'l1-trafalgar' ? { ...h, door: { wall: 'right', at: -2.1, w: 1.5 } } : h), entrances: facts.entrances.filter(e => /^E\.127/.test(e.id)), links: [], own: [] }, after: joined });
export async function add(k, S) {
  await document.fonts?.ready; const { map, at } = signs(), own = S.own = { at, map, bands: null }; map.userData.own = true;
  S.gateSets = []; S.glass = []; const put = async (name, light, B) => { const m = B.mesh(material({ ink: map, ...light }), 'urquinaona ' + name); if (light.day) S.daylit.push({ m, light }); const all = [m]; if (B.dark) all.push(B.dark.mesh(shades(), 'shade of ' + name)); for (const q of all) { q.matrixAutoUpdate = false; S.group.add(q); if (light.zone) { if (!S.zones.has(light.zone)) S.zones.set(light.zone, []); S.zones.get(light.zone).push(q); } } await breath(); return m; };
  const sky = COMMON.uSky.value, was = [-1, -1, -1, -1]; S.daylit = []; S.ticks.push(() => { GAIN.value = .42 + .58 * (under?.depth ?? 1); const n = Math.min(1, Math.max(0, U.uNight.value)), now = [sky.x, sky.y, sky.z, n]; if (now.every((v, i) => Math.abs(v - was[i]) < .002)) return; now.forEach((v, i) => was[i] = v); for (const { m, light } of S.daylit) { const q = m.material.uniforms; light.lines.forEach((l, i) => { if (l.sun) q.uC.value[i].set(...[0, 1, 2].map(k => (now[k] + [.10, .072, .042][k] * n) * l.power), 0); }); q.uSky.value.set(...[0, 1, 2].map(k => now[k] * .30 + [.036, .031, .026][k] * n + .03)); } });
  const part = async (name, light, fn) => { const B = new Bag(); fn(B); return put(name, light, B); };
  const hall = { zone: 'p1', lines, sky: [.105, .092, .072], ground: [.098, .080, .058], hall: true, form: [plan.EDGE, plan.LIP, plan.WALL - .05, 3.95], dim: [-43, -27] };
  await part('platforms', hall, B => { platforms(B, at, S); screens(S, B, { c: 0x141416, gl: .5 }); });
  await part('tunnel to the sea', { zone: 'p1', lines: deep, sky: [.105, .092, .085], ground: [.022, .020, .020] }, tunnel);
  await part('lamps in the tunnels', { lines: [], sky: [0, 0, 0], ground: [0, 0, 0] }, B => { for (const [x, y, z] of GLIM) B.box([x - .03, y - .03, z - .3], [x + .03, y + .03, z + .3], { k: K.GLOW, c: 0xeef4ff, y: 120 }); });
  walk(k, S);
  await halls(part, at, S, put);
  await part('glass', { lines: [], sky: [.42, .43, .42], ground: [.3, .3, .29], glass: true }, G => S.glass.forEach(f => f(G)));
  S.floors.in(null); gates(k, S);
  S.dispose = (old => () => { old(); map.dispose(); })(S.dispose);
}
