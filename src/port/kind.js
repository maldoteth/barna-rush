import { CAT } from '../models/index.js';
import { launch } from './yard.js';

const SEEN = 1500, AHEAD = 160, FETCH = 45, DROP = 260;
/** How far away a boat still shows its near version: a dinghy a street's width, a superyacht the whole basin. */
const nearOf = length => Math.min(230, Math.max(42, length * 3.6));
/** Metres from the hull within which the close version is drawn. */
const closeOf = length => 13 + length * .07;
const MOST = [[16, 4, 8], [30, 3, 6], [Infinity, 2, 4]];

/** Metres from a place on the map to the side of a boat, 0 aboard. */
function gap(boat, x, z) {
  const s = Math.sin(boat.yaw), c = Math.cos(boat.yaw), dx = x - boat.x, dz = z - boat.z;
  return Math.hypot(Math.max(0, Math.abs(dx * s - dz * c) - boat.length / 2), Math.max(0, Math.abs(dx * c + dz * s) - boat.beam / 2));
}

/**
 * All boats of one model. Each is drawn far, near or close, by where the eye is. The far version is made at once, the near one before anybody comes
 * near, the close one when somebody walks up to a boat; that one is let go again. Until a version is ready the next plainer one stands in for it.
 */
export class Kind {
  constructor(scene, id, ready) {
    const { length } = CAT[id].meta.hull;
    [, this.mostClose, this.mostNear] = MOST.find(([limit]) => length < limit);
    Object.assign(this, { scene, id, length, ready, boats: [], close: null, near: null, far: null, nearest: Infinity, fetching: new Set() });
    this.fetch('far', 1, 240);
  }
  /** Metres to the nearest boat for which the near version is still missing; Infinity when none is needed soon. */
  get wants() {
    return this.near || this.fetching.has('near') || !this.far || this.nearest > nearOf(this.length) + AHEAD ? Infinity : this.nearest;
  }
  fetch(version, level, most) {
    if (this[version] || this.fetching.has(version)) return;
    this.fetching.add(version);
    launch(this.scene, this.id, level, most).then(crowd => {
      if (version === 'far') for (const mesh of crowd.meshes) mesh.castShadow &&= this.length > 20;
      this[version] = crowd;
      this.fetching.delete(version);
      this.ready();
    }).catch(error => console.error(`port: the ${version} version of ${this.id} could not be built and is not tried again`, error));
  }
  fetchNear() {
    this.fetch('near', 0, this.mostNear + this.mostClose);
  }
  /** The boats that move visibly. */
  get stirring() {
    return [...(this.close?.items ?? []), ...(this.near?.items ?? [])];
  }
  /** Sorts the boats into the three versions. */
  place(x, z) {
    if (!this.far) return;
    const reach = nearOf(this.length), close = [], near = [], far = [];
    let nearest = Infinity;
    this.nearest = Infinity;
    for (const boat of this.boats) {
      boat.d = Math.hypot(boat.x - x, boat.z - z);
      this.nearest = Math.min(this.nearest, boat.d);
      if (boat.d > SEEN) continue;
      boat.gap = boat.d < reach + this.length ? gap(boat, x, z) : boat.d;
      nearest = Math.min(nearest, boat.gap);
      const near_ = boat.d < reach, close_ = boat.gap < closeOf(this.length) * (boat.held ? 1.25 : 1);
      (close_ ? close : near_ ? near : far).push(boat);
    }
    const by = (a, b) => a.gap - b.gap;
    if (this.close) near.push(...close.sort(by).splice(this.mostClose));
    else near.push(...close.splice(0));
    far.push(...near.sort(by).splice(this.near ? this.mostNear + (this.close ? 0 : this.mostClose) : 0));
    for (const boat of this.boats) boat.held = false;
    for (const boat of close) boat.held = true;
    if (this.close) this.close.items = close;
    if (this.near) this.near.items = near;
    this.far.items = far;
    if (nearest < FETCH && this.near) this.fetch('close', -1, this.mostClose);
    if (nearest > DROP && this.close) this.drop();
  }
  drop() {
    for (const mesh of this.close.meshes) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.dispose();
    }
    this.close = null;
  }
  /** all: also the far ones, which only change when they are sorted. */
  draw(t, all) {
    if (this.close) this.close.pose(t, true);
    this.near?.pose(t, true);
    if (all) this.far?.pose(t, true);
  }
}
