import { Color, Group } from 'three';
import { clamp, damp } from '../data.js';
import { model } from '../world.js';
import { dissolve } from '../together/distant.js';
import { Names } from '../together/names3d.js';
import { CAR_FLAGS } from '../together/wire.js';
import { OWN } from './body.js';
import { DentCrowd } from './dents.js';
import { unpackCar, unpackDents } from './convoy.js';

const SEEN = 300, FADES = 30, FINE = 45, NAMED = 40, NEAR = 8, FAR = 24, ROOF = 1.45, AGAIN = 15000, WHEEL = .32, GHOST = .2;
const FADE_SLOTS = Math.max(NEAR, FAR), WHITE = new Color();

/** A crowd of cars of which each one fades by itself. */
class Cars {
  constructor(home, c, max) {
    this.fades = { value: new Float32Array(FADE_SLOTS) }; this.max = max; const own = new Map(), fading = was => { if (!own.has(was)) { const q = was.clone(); q.onBeforeCompile = was.onBeforeCompile; q.customProgramCacheKey = () => was.customProgramCacheKey(); q.userData = was.userData; dissolve(q, this.fades); own.set(was, q); } return own.get(was); };
    this.crowd = new DentCrowd(home, c, max, OWN.hl, OWN.hw, fading); for (const m of this.crowd.meshes) if (m.tinted) m.setColorAt(0, WHITE);
  }
  set(L) { L.length = Math.min(L.length, this.max); L.forEach((r, i) => this.fades.value[i] = r.alpha); this.crowd.set(L); }
}

/** The cars of the other players: finely drawn near by, a light copy far off, a name above each and a point on both maps. One drives through them, for the net tells too late where they are to bump into them; whoever is inside one sees it only half. */
export class OtherCars {
  /** G: window.LDN. The models are fetched here, so make one only when somebody is near. Until they have come, the electric car of the traffic stands in. */
  constructor(G) {
    this.G = G; this.home = new Group(); this.home.name = 'other-cars'; this.names = new Names(G.scene); this.load();
    this.known = new Map(); this.chased = new Map(); this.guests = { cars: [], police: [] }; this.type = Math.max(0, G.traffic.types.findIndex(t => t.id === 'car_electric')); this.map = G.gps.cars = [];
  }
  async load() {
    const { G, home } = this, retry = e => { console.warn('the cars of the others:', e.message); setTimeout(() => this.load(), AGAIN); };
    try {
      const [fine, far] = await Promise.all([model('car_own', 0, false), model('car_own', 1, false)]); if (!fine || fine === 'later' || !far || far === 'later') throw new Error('the model car_own did not load');
      const near = new Cars(home, fine, NEAR), light = new Cars(home, far, FAR); await G.firsts?.ready(home, G.scene); G.scene.add(home); this.near = near; this.far = light;
    } catch (e) { retry(e); }
  }
  /** What somebody drives: their own car, or one they have stolen. n: see convoy.js. */
  dress(r, n) { const c = unpackCar(n), T = this.G.traffic, ti = T.types.findIndex(t => t.id === c.id); r.foreign = ti >= 0; r.t = ti >= 0 ? ti : this.type; r.color = c.color; r.dents = c.dents; const K = T.types[ti]; r.hl = K ? K.L / 2 : OWN.hl; r.hw = K ? K.w : OWN.hw; }
  /** Vehicles of the ordinary traffic that belong to somebody else's game: src/traffic.js draws them. */
  hand() { this.G.traffic.guests = [...this.guests.cars, ...this.guests.police]; }
  /** The police cars after other players: seen and heard here, but they mind only whom they are after. */
  police(L, dt, street) {
    const { G } = this, T = G.traffic, ti = T.types.findIndex(t => t.id === 'guardia_urbana'), K = T.types[ti], now = new Set();
    for (const s of L) { let r = this.chased.get(s.id); if (!r) this.chased.set(s.id, r = { t: ti, state: { roll: 0, siren: 1 }, color: 0xffffff, dirt: .1, hue: .5, hl: K.L / 2, hw: K.w, y: null }); now.add(s.id); const up = G.streets.height(s.x, s.z); Object.assign(r, { x: s.x, z: s.z, yaw: s.yaw, v: s.v, fx: Math.sin(s.yaw), fz: -Math.cos(s.yaw), chasing: !s.wrecked, alpha: s.alpha, wrecked: s.wrecked }); r.state.siren = s.wrecked ? 0 : 1; r.state.brake = 0; r.brake = 0; if (r.told !== s.dents) { r.told = s.dents; r.dents = unpackDents(s.dents); } r.y = r.y === null || dt <= 0 ? up : damp(r.y, up, 14, dt); street.push(r); }
    for (const id of this.chased.keys()) if (!now.has(id)) this.chased.delete(id); this.guests.police = [...this.chased.values()].filter(r => r.alpha > .3); this.hand();
  }
  /** cars: the smoothed samples of src/together/track.js. street: gets the outline of each, so that traffic and walkers mind them. */
  draw(cars, dt, street) {
    const { camera, drive, streets, gps } = this.G, eye = camera.position, p = this.G.bike.pos, me = drive.on ? drive.body : { x: p.x, z: p.z, fx: 0, fz: -1, hl: .4, hw: .4 }, before = this.map.length, all = []; this.map.length = 0;
    for (const s of cars) {
      let r = this.known.get(s.id); if (!r) this.known.set(s.id, r = { t: this.type, state: { roll: 0 }, dirt: .04, shown: 0, y: null, hl: OWN.hl, hw: OWN.hw });
      const up = streets.height(s.x, s.z); Object.assign(r, { x: s.x, z: s.z, yaw: s.yaw, v: s.v, fx: Math.sin(s.yaw), fz: -Math.cos(s.yaw), looks: s.looks, way: 'car', here: s.alpha, wrecked: s.wrecked }); if (r.told !== s.car) { r.told = s.car; this.dress(r, s.car || 0); } r.y = r.y === null || dt <= 0 ? up : damp(r.y, up, 14, dt);
      r.state.speed = s.v; r.state.steer = s.steer; r.state.brake = r.brake = s.flags & CAR_FLAGS.brake ? 1 : 0; const lit = !!(s.flags & CAR_FLAGS.flash); if (lit && !r.lit) this.G.street.honk?.flash(r); r.lit = lit; street.push(r); this.map.push(s); r.heard = true;
    }
    for (const [id, r] of this.known) {
      r.shown = clamp(r.shown + (r.heard ? dt : -dt) * 4, 0, 1); if (!r.heard && !r.shown) { r.gone = true; this.known.delete(id); continue; } r.heard = false;
      r.d = Math.hypot(r.x - eye.x, r.z - eye.z); r.alpha = r.here * r.shown * clamp((SEEN - r.d) / FADES, 0, 1); if (overlap(me, r) > (drive.on ? GHOST : 0)) r.alpha *= .45; if (r.alpha > 0) all.push(r);
    }
    all.sort((a, b) => a.d - b.d); this.guests.cars = all.filter(r => r.alpha > .3 && (r.foreign || !this.near)); this.hand(); if (this.near) { let n = 0; const fine = [], far = []; for (const r of all) { if (r.foreign) continue; r.state.roll += r.v * dt / WHEEL; (r.d < FINE && n++ < NEAR ? fine : far).push(r); } this.near.set(fine); this.far.set(far); }
    const named = all.filter(r => r.d < NAMED); for (const r of named) r.head = ROOF; this.names.update(named, camera, dt); if (gps.big && before !== this.map.length) gps.big.dirty = true;
  }
}
/** Metres by which two cars are inside each other, seen along the axes of the first; below 0 they are apart. */
function overlap(a, b) { const x = b.x - a.x, z = b.z - a.z, u = Math.abs(x * a.fx + z * a.fz), v = Math.abs(z * a.fx - x * a.fz), c = Math.abs(a.fx * b.fx + a.fz * b.fz), s = Math.sqrt(Math.max(0, 1 - c * c)); return Math.min(a.hl + b.hl * c + b.hw * s - u, a.hw + b.hw * c + b.hl * s - v); }
