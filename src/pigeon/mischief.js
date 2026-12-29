// The joint between the pigeon's flight and its mischief (pranks.js): index.js imports this file, and the rest follows from there.
import * as THREE from 'three'; import { bird, join, tap, emit } from './bird.js'; import { Mischief } from './pranks.js';
let game = null, o = null; const D = new THREE.Vector3(), HIT = { x: 0, y: 0, z: 0, n: new THREE.Vector3(), what: '' };
/** What the pranks ask of the town: all of it goes to world.js. */
const place = {
  floor: (x, z, y) => o.solid.floor(x, y, z).y,
  cover(x, y, z) { if (o.solid.leaves(D.set(x, y, z)) > .02) return true; for (let k = .5; k < 6; k += 1.5) if (o.solid.leaves(D.set(x, y + k, z)) > .02) return true; return !!o.solid.ray({ x, y, z }, { x: 0, y: 1, z: 0 }, 14); },
  cut(a, b) { D.set(b.x - a.x, b.y - a.y, b.z - a.z); const l = D.length() || 1e-6; D.divideScalar(l); const h = o.solid.ray(a, D, l); if (!h) return null; HIT.x = a.x + D.x * h.t; HIT.y = a.y + D.y * h.t; HIT.z = a.z + D.z * h.t; HIT.n.set(h.x, h.y, h.z).normalize(); HIT.what = h.what; if (h.what === 'ground') { if (o.solid.water(HIT.x, HIT.z)) HIT.what = 'water'; else HIT.y = o.solid.ground(HIT.x, HIT.z); } return HIT; },
  eyes: () => o.model.head,
  glance(point) { o.view.impact = point; },
  /** soft: a scare and a few feathers; otherwise the bird tumbles as after a crash. */
  hurt(why, dx, dz, soft) { const p = bird.pos; o.view.shake = soft ? .5 : 1; if (soft || bird.mode === 'hit') emit('feathers', { x: p.x, y: p.y, z: p.z, n: 6, why }); else o.flight.crash({ x: dx, y: .4, z: dz, what: why, ref: null }, 9); },
};
export const mischief = join({
  get game() { return game; },
  async load(q) { o = q; game = new Mischief({ scene: q.scene, camera: q.camera, street: q.street, streets: q.streets, traffic: q.traffic, life: q.life, props: q.props, sound: q.sound, ui: q.ui, bike: q.bike, bird, place }); for (const k of ['Space', 'KeyE', 'KeyG', 'KeyC', 'KeyB']) tap(k, () => { game.key(k); }); addEventListener('keydown', e => { if (e.code === 'KeyN' && bird.on && !e.repeat && !e.metaKey && !e.ctrlKey && e.target.tagName !== 'INPUT' && q.mode() === 'ride') game.key('KeyN'); }); await game.load(); },
  update(dt) { const t = performance.now(); game.update(dt); game.cost = (game.cost || 0) * .98 + (performance.now() - t) * .02; /* for tests: milliseconds a frame */ bird.heavy = Math.max(0, bird.belly - 60) / 40; }, idle(dt) { game.update(dt); }, draw(dt) { game.draw(dt); }, turn(on) { game.turn(on); },
});
