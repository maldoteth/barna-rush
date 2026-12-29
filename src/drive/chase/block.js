import * as THREE from 'three';
import { hash } from '../../data.js';
import { LooseBody } from '../body.js';
import { CARS } from '../steal.js';

const NEAREST = 190, FARTHEST = 340, WIDE = 6, CORNER = 13, GAP = 2.7, BEFORE = 9, STRIP = .34, PASSED = 26, BARRIERS = 24;

/** Follows the streets straight on from where a driver is, and gives the places between `from` and `to` metres ahead: { e, s, dir, x, z, dx, dz, w, m }. */
export function ahead(streets, x, z, yaw, from = NEAREST, to = FARTHEST, step = 12) {
  const S = streets, q = S.nearest(x, z, 26, 5); if (!q) return []; let e = q.e, dir = Math.sin(yaw) * q.dx - Math.cos(yaw) * q.dz < 0 ? -1 : 1, s = q.s, m = 0; const L = [], o = {};
  for (let i = 0; i < 40 && m < to; i++) {
    const left = dir > 0 ? S.len[e] - s : s; for (let k = Math.max(0, Math.ceil((from - m) / step) * step); k < left && m + k < to; k += step) { const p = s + dir * k; if (p < CORNER || p > S.len[e] - CORNER) continue; S.at(e, p, o); L.push({ e, s: p, dir, x: o.x, z: o.z, dx: o.dx * dir, dz: o.dz * dir, w: S.w[e], m: m + k }); }
    m += left; const node = dir > 0 ? S.b[e] : S.a[e], h = S.at(e, dir > 0 ? S.len[e] - .5 : .5, {}); let best = -1, bs = .35, bd = 1; for (const f of S.adj[node]) { if (f === e || S.rank[f] > 5) continue; const g = S.a[f] === node ? 1 : -1, u = S.at(f, g > 0 ? .5 : S.len[f] - .5, {}), c = (u.dx * h.dx + u.dz * h.dz) * g * dir - (S.one[f] && g < 0 ? .25 : 0) - S.rank[f] * .02; if (c > bs) { bs = c; best = f; bd = g; } } if (best < 0) break; e = best; dir = bd; s = dir > 0 ? 0 : S.len[e];
  } return L;
}

/** Police cars across the road, plastic barriers in the gaps, officers behind them and, when it gets serious, a strip of spikes in front. */
export class Blocks {
  constructor({ scene, streets, traffic, obstacles, prepare }) { Object.assign(this, { scene, streets, traffic, obstacles, prepare }); this.list = []; this.k = 0; this.making = null; }
  ready() { return this.making ??= this.make().catch(e => console.error(e)); }
  async make() {
    const home = this.home = new THREE.Group(); home.name = 'roadblocks'; const plastic = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55 }), steel = new THREE.MeshStandardMaterial({ color: 0x24262a, roughness: .45, metalness: .7 }); plastic.name = 'barrier'; steel.name = 'spikes';
    this.fence = new THREE.InstancedMesh(barrier(), plastic, BARRIERS); this.strip = new THREE.InstancedMesh(spikes(), steel, 4); for (const m of [this.fence, this.strip]) { m.count = 0; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; home.add(m); } await this.prepare?.(home); this.scene.add(home); this.made = true;
  }
  /** Closes the road ahead of target; nail: with spikes. eye: must not see it being put up. Gives the block, or null if there is no good place. */
  raise(target, { nail = false, hidden = () => true } = {}) {
    if (!this.made) { this.ready(); return null; } const L = ahead(this.streets, target.x, target.z, Math.atan2(target.vx, -target.vz)).filter(q => q.w >= WIDE && (q.m > 235 || hidden(q))), q = L[Math.floor(hash(++this.k, 71) * Math.min(6, L.length))]; if (!q) return null;
    const ti = this.traffic.types.findIndex(t => t.id === 'guardia_urbana'), T = this.traffic.types[ti], b = { ...q, cars: [], fences: [], nail: null, officers: [], t: 0, state: 'up', half: q.w / 2 }, n = Math.max(2, Math.round(q.w / 5.6)), room = q.w / n, put = (a, c) => ({ x: q.x + q.dx * a - q.dz * c, z: q.z + q.dz * a + q.dx * c }), along = Math.atan2(q.dx, -q.dz);
    for (let i = this.traffic.v.length - 1; i >= 0; i--) if (Math.hypot(this.traffic.v[i].x - q.x, this.traffic.v[i].z - q.z) < 20) this.traffic.drop(i);
    for (let i = 0; i < n; i++) { const c = -q.w / 2 + room * (i + .5), p = put((i % 2) * 1.8, c), yaw = along + (i % 2 ? 1 : -1) * (Math.PI / 2 - .28), v = { ...this.traffic.fresh(ti, 0, 0, 1, { x: p.x, z: p.z, dx: 0, dz: -1 }), yaw, color: 0xffffff, dirt: .1, keep: 1, rest: 9, v: 0, blocking: true }, body = v.loose = new LooseBody(CARS.guardia_urbana.mass, T.L / 2, T.w); body.place(p.x, p.z, yaw); body.vehicle = v; body.police = true; v.state.siren = 1; v.state.empty = 1; T.n++; this.traffic.loose.push(v); b.cars.push(v); }
    for (let i = 0; i <= n; i++) { const c = Math.max(-q.w / 2 + .6, Math.min(q.w / 2 - .6, -q.w / 2 + room * i)), p = put(-1.6, c); if (room > GAP) b.fences.push({ ...p, yaw: along, y: 0, fly: null }); }
    if (nail) { const side = hash(this.k, 9) < .5 ? -1 : 1, wide = q.w * .62, c = side * (q.w - wide) / 2, p = put(-BEFORE, c); b.nail = { ...p, half: wide / 2, dx: q.dx, dz: q.dz, yaw: along }; }
    for (const c of [-q.w * .22, q.w * .22]) { const p = put(5.5, c), man = this.traffic.people.make({ id: 'guardia', x: p.x, z: p.z, yaw: along + Math.PI, mode: 'stand', how: 'work', home: [p.x, p.z, along + Math.PI], until: 1e9 }); if (man) b.officers.push(man); } this.list.push(b); return b;
  }
  /** target: the hunted car, or null. tell(what, block): 'burst', 'through' or 'past'. */
  step(dt, target, tell) {
    for (const b of this.list) {
      b.t += dt; const x = target ? target.x - b.x : 0, z = target ? target.z - b.z : 0, a = x * b.dx + z * b.dz, c = z * b.dx - x * b.dz, was = b.a ?? a; b.a = a;
      if (b.nail && target && !target.afoot) { const n = b.nail, u = (target.x - n.x) * n.dx + (target.z - n.z) * n.dz, v = (target.z - n.z) * n.dx - (target.x - n.x) * n.dz, before = n.u ?? u; n.u = u; if (Math.abs(v) < n.half + target.hw && (Math.abs(u) < target.hl || before * u < 0 && Math.abs(before - u) < 8)) { b.nail = null; tell('burst', b); } }
      for (const f of b.fences) { if (!f.fly && target && Math.hypot(target.x - f.x, target.z - f.z) < 2.3 && target.speed > 2) f.fly = { vx: target.vx * (.7 + Math.random() * .4) + (Math.random() - .5) * 4, vz: target.vz * (.7 + Math.random() * .4) + (Math.random() - .5) * 4, vy: 2 + target.speed * .14, spin: (Math.random() - .5) * 12, tip: 0 }; if (f.fly) { const g = f.fly; if (f.y > 0 || g.vy > 0) { g.vy -= 9.81 * dt; f.y = Math.max(0, f.y + g.vy * dt); f.x += g.vx * dt; f.z += g.vz * dt; f.yaw += g.spin * dt; g.tip = Math.min(1.5, g.tip + dt * 5); if (f.y === 0 && g.vy < -2) { g.vy *= -.3; g.vx *= .5; g.vz *= .5; g.spin *= .5; } else if (f.y === 0) g.vy = 0; } } }
      if (b.state === 'up' && target && Math.abs(c) < b.half + 5 && was < 2 && a >= 2 && Math.abs(a - was) < 12) { b.state = 'past'; tell('through', b); } if (b.state === 'up' && (b.t > 70 || target && Math.hypot(x, z) > FARTHEST + 90)) { b.state = 'past'; tell('missed', b); }
    }
    for (let i = this.list.length - 1; i >= 0; i--) { const b = this.list[i]; if (b.state !== 'up' && (!target || Math.hypot(target.x - b.x, target.z - b.z) > PASSED)) { this.open(b); this.list.splice(i, 1); } } this.draw();
  }
  /** The road is free again: its cars are towed as soon as nobody looks. */
  open(b) { for (const v of b.cars) v.keep = 0; for (const p of b.officers) { p.mode = 'walk'; p.until = 0; p.lead = { gone: 1 }; } }
  draw() {
    if (!this.made) return; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), P = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1); let n = 0, k = 0;
    for (const b of this.list) { for (const f of b.fences) if (n < BARRIERS) this.fence.setMatrixAt(n++, M.compose(P.set(f.x, f.y, f.z), Q.setFromEuler(E.set(f.fly?.tip || 0, -f.yaw, 0)), one)); if (b.nail && k < 4) this.strip.setMatrixAt(k++, M.compose(P.set(b.nail.x, .01, b.nail.z), Q.setFromEuler(E.set(0, -b.nail.yaw, 0)), new THREE.Vector3(b.nail.half * 2, 1, 1))); }
    for (const [m, c] of [[this.fence, n], [this.strip, k]]) { m.count = c; m.visible = c > 0; m.instanceMatrix.needsUpdate = true; }
  }
  clear() { for (const b of this.list) this.open(b); this.list.length = 0; this.draw(); }
}

/** Joins boxes [w, h, d, x, y, z, colour] into one shape. */
export function boxes(L) {
  const P = [], N = [], C = [], I = [], k = new THREE.Color(); for (const [w, h, d, x, y, z, hex, turn = 0] of L) { const g = new THREE.BoxGeometry(w, h, d); if (turn) g.rotateX(turn); g.translate(x, y, z); const o = P.length / 3; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); k.set(hex); for (let i = 0; i < g.attributes.position.count; i++) C.push(k.r, k.g, k.b); I.push(...[...g.index.array].map(i => i + o)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
/** A barrier of the kind every street in the city has seen: two metres of plastic, red and white, on two feet. */
const barrier = () => boxes([...[-.8, -.4, 0, .4, .8].map((x, i) => [.4, .2, .05, x, .86, 0, i % 2 ? 0xf2f2ee : 0xd0201c]), ...[-.8, -.4, 0, .4, .8].map((x, i) => [.4, .2, .05, x, .5, 0, i % 2 ? 0xd0201c : 0xf2f2ee]), [.06, 1, .06, -.95, .5, 0, 0xe9e9e4], [.06, 1, .06, .95, .5, 0, 0xe9e9e4], [.1, .06, .6, -.95, .03, 0, 0x2a2b2d], [.1, .06, .6, .95, .03, 0, 0x2a2b2d], [.14, .14, .08, 0, 1.03, 0, 0xffa21a]]);
/** One metre of the strip, as wide as it is stretched. */
function spikes() { const g = new THREE.BoxGeometry(1, .03, STRIP), P = [...g.attributes.position.array], N = [...g.attributes.normal.array], I = [...g.index.array]; for (let i = 0; i < 26; i++) for (const z of [-.1, 0, .1]) { const x = -.5 + (i + .5) / 26, o = P.length / 3; P.push(x - .004, .015, z - .02, x + .004, .015, z - .02, x, .015, z + .025, x, .1, z); for (let k = 0; k < 4; k++) N.push(0, k === 3 ? 1 : .3, k === 2 ? .9 : -.9); I.push(o, o + 3, o + 1, o + 1, o + 3, o + 2, o + 2, o + 3, o); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); q.setIndex(I); return q; }
