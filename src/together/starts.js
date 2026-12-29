import { patchOf } from './wire.js';

const RANGE = 60, GAP = 3.15;
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const ground = r => (r.way === 'bike' || r.way === 'foot') && r.y > -.6 && r.y < 1.8;

/** Keep the whole bike clear, including the front and rear wheels and the next half second of local traffic. */
function clear(G, p, foot) {
  const S = G.streets, dx = Math.sin(p.yaw), dz = -Math.cos(p.yaw);
  for (const t of foot ? [0] : [0, -.62, .62]) {
    const q = { x: p.x + t * dx, z: p.z + t * dz };
    if (foot ? S.surface(q.x, q.z) < 1 : S.surface(q.x, q.z) !== 0) return false;
    if (S.resolve(q, .46) || S.bumpPosts(q, .46) || S.parking?.bump(q, .46)) return false;
    for (const car of G.traffic.v) {
      if (car.gone || car.hidden) continue;
      const x = q.x - car.x, z = q.z - car.z;
      if (Math.abs(x) > 24 || Math.abs(z) > 24) continue;
      const [, , fx, fz, hl, hw] = G.traffic.box(car);
      const along = x * fx + z * fz;
      if (Math.abs(z * fx - x * fz) < hw + .6 && along > -hl - .6 && along < hl + .6 + car.v * .5) return false;
    }
  }
  return true;
}

/** An open pavement spot close to the same door, with no wall between. */
function pavement(G, at, others, ahead) {
  const S = G.streets;
  if (others.every(r => distance(r, at) >= GAP)) return;
  for (let d = 3.4; d <= 17; d += 3.4) for (let i = 0; i < 16; i++) {
    const a = at.yaw + Math.PI / 2 + i * Math.PI / 8;
    const p = { x: at.x + Math.sin(a) * d, z: at.z - Math.cos(a) * d, yaw: at.yaw };
    if (others.some(r => distance(r, p) < GAP) || !S.clear(at.x, at.z, p.x, p.z) || !clear(G, p, true)) continue;
    if (!ahead) return p;
    ahead--;
    others.push(p);
  }
}

/** Search the nearest street and up to two neighbours, following the legal direction beside the right kerb. */
export function opening(G, at, others, ahead = 0) {
  if (ahead) others = others.slice();
  if (!others.length) {
    if (!ahead) return;
    others.push(at);
    ahead--;
  }
  if (at.way === 'foot') return pavement(G, at, others, ahead);
  const S = G.streets, roads = new Map(), candidates = [];
  for (const e of new Set(S.grid.near(at.x, at.z, RANGE).map(i => S.segs[i][0]))) {
    if (S.nobike?.[e] || S.rank[e] < 2 || S.rank[e] > 6 || S.len[e] < 5) continue;
    const d = distance(at, S.at(e, S.along(e, at.x, at.z)));
    if (d > RANGE) continue;
    const name = S.name[e] || -e - 1;
    if (!roads.has(name)) roads.set(name, { d, edges: [] });
    const road = roads.get(name);
    road.d = Math.min(d, road.d);
    road.edges.push(e);
  }
  const nearby = [...roads.values()].sort((a, b) => a.d - b.d).slice(0, 3);
  for (const road of nearby) for (const e of road.edges) {
    const end = S.len[e] - 2;
    const near = S.along(e, at.x, at.z);
    const start = 2 + Math.max(0, Math.floor((near - RANGE - 2) / 3.4)) * 3.4;
    for (let s = start; s <= Math.min(end, near + RANGE); s += 3.4) {
      const q = S.at(e, s), room = S.parking?.room(e, s) || [S.w[e] / 2, S.w[e] / 2];
      for (const dir of S.one[e] ? [1] : [1, -1]) {
        const right = room[dir > 0 ? 1 : 0] - .95;
        if (right < .35) continue;
        const yaw = Math.atan2(dir * q.dx, -dir * q.dz);
        for (let lane = right; lane > .3; lane -= 3.4) {
          const p = { x: q.x - dir * q.dz * lane, z: q.z + dir * q.dx * lane, yaw };
          const d = distance(p, at);
          if (d > RANGE) continue;
          p.score = d + (1 - Math.cos(yaw - at.yaw)) * 7 + (road === nearby[0] ? 0 : 4) + (lane === right ? 0 : 60);
          candidates.push(p);
        }
      }
    }
  }
  candidates.sort((a, b) => a.score - b.score);
  let first;
  for (const p of candidates) {
    if (others.some(r => distance(r, p) < GAP) || !clear(G, p, false)) continue;
    if (!ahead) return p;
    ahead--;
    first ??= p;
    others.push(p);
  }
  return first;
}

export class Starts {
  constructor(G, rooms) { this.G = G; this.rooms = rooms; }
  enter() {
    const { bike, foot } = this.G;
    const { x, z } = bike.pos, key = patchOf(x, z).join('_');
    const known = this.rooms.lines.get(key)?.ready ? [...this.rooms.people.keys()] : null;
    this.pending = { x, z, key, known, until: this.rooms.now() + 1600, way: foot?.active ? 'foot' : 'bike', yaw: bike.yaw };
    this.last = this.turn = null;
  }
  /** Earlier arrivals choose first. Hold only the outgoing position while their first packets arrive. */
  waiting() {
    const at = this.pending;
    if (!at) return false;
    const { bike, foot, streets } = this.G, line = this.rooms.lines.get(at.key);
    const wait = this.rooms.now() < at.until;
    if (distance(at, bike.pos) > .3 || Math.abs(bike.v) > .2 || foot?.away || !!foot?.active !== (at.way === 'foot') || this.G.pigeon?.on) {
      this.pending = null;
      return false;
    }
    if (wait && (!line?.ready || streets.surface(at.x, at.z) < 0)) return true;
    let ahead = 0;
    const others = [], prior = at.known || line?.prior || [];
    for (const [id, person] of this.rooms.people) {
      if (!person.via.size) continue;
      const { L, out } = person.track, p = L.at(-1);
      if (!p && prior.includes(id)) {
        if (wait) return true;
        ahead++;
      }
      if (p && ground(p) && distance(p, at) <= RANGE + GAP) others.push(p);
      if (out.alpha && ground(out) && distance(out, at) <= RANGE + GAP) others.push(out);
    }
    this.pending = null;
    const spot = opening(this.G, at, others, ahead);
    if (spot) {
      this.turn = this.last;
      if (at.way === 'foot') this.G.walk.stand(spot.x, spot.z, spot.yaw);
      else bike.place(spot.x, spot.z, spot.yaw);
    }
    this.last = null;
    return false;
  }
  /** Ease a changed destination into the existing descent without restarting the flight. */
  aim(fly, to) {
    if (this.pending) this.last = { fly, to, start: fly.t };
    const q = this.turn;
    if (!q) return;
    const t = (fly.t - q.start) / Math.min(.7 / fly.d, 1 - q.start);
    if (fly !== q.fly || t >= 1) { this.turn = null; return; }
    const weight = 1 - t * t * (3 - 2 * t);
    to.p.lerp(q.to.p, weight);
    to.q.slerp(q.to.q, weight);
  }
}
