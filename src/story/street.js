import { footShade } from './shade.js';
import { sign } from './sign.js';
import { places } from './district.js';
import { Vector3 } from 'three';
import { project } from '../city.js';
import { STARTS } from '../places.js';
import { homes, contacts } from './progress.js';

const gap = (p, q) => Math.hypot(p.x - q.x, p.z - q.z);
const modes = { foot: 'On foot · Z', ride: 'By bike · Z', drive: 'By car · N' };
export const locationName = place => STARTS[place][0];

// Stand an adult from the local cast on a clear pavement next to a known starting street.
function position(streets, place, pavement, shop = false) {
  const [, lat, lon] = STARTS[place], [x, z] = project(lat, lon);
  const road = streets.nearest(x, z, 55, 7);
  if (!road) return { x, z };
  const { e, s, dx, dz } = road;
  // Many named locations sit in the middle of an intersection. Look either
  // way along that block for a clear shop entrance before using the road.
  const offsets = shop ? [0,5,-5,9,-9,14,-14,20,-20,26,-26] : [0];
  if (pavement) for (const u of offsets) for (const sd of [1,-1]) for (const width of [1.8,2.8,4]) {
    const off = streets.w[e] / 2 + width;
    const q = { x: road.x + dx*u - dz*sd*off, z: road.z + dz*u + dx*sd*off };
    if (streets.surface(q.x, q.z) < 1 || streets.resolve({ ...q }, .45) || streets.bumpPosts({ ...q }, .35)) continue;
    return { ...q, e, s, sd, dx, dz, dir: 1, off: width, sp: 1.15 };
  }
  return { x: road.x, z: road.z };
}

export class Street {
  constructor(play) {
    this.play = play;
    this.gps = play.walk.gps();
    this.pin = document.createElement('span');
    this.pin.className = 'story-pin';
    this.pin.hidden = true;
    play.ui.root.append(this.pin);
    this.screen = new Vector3();
    this.doors = new Map();
  }
  get pos() {
    return this.play.mode() === 'foot' ? this.play.walk.foot.pos : this.play.bike.pos;
  }
  clear() {
    if (this.gps.target?.kind === 'story') this.gps.clear();
    this.gps.remove('story-contact');
    if (this.person) this.person.gone = 1;
    if (this.step?.delivery) {
      this.pin.style.removeProperty('--hold');
      this.pin.classList.remove('delivery');
    }
    this.person = this.target = this.step = null;
    this.pin.hidden = true;
    this.tail = 0;
    this.previous = null;
  }
  nearShop() {
    if (this.play.mode() !== 'foot') return null;
    for (const [id,p] of this.doors) if (gap(this.pos,p) <= 12) return id;
    return null;
  }
  door(id) {
    if (!this.doors.has(id)) this.doors.set(id, position(this.play.streets,places[id][1],true,true));
    return this.doors.get(id);
  }
  // Distant cells do not have a surface raster yet. Keep the map destination
  // stable and choose a spot within interaction range once its cell arrives.
  frontage() {
    const streets = this.play.streets;
    let nearest, range = 60;
    for (const [id,q] of this.doors) {
      const d = gap(this.pos,q);
      if (d < range) { nearest = id; range = d; }
    }
    if (nearest === this.board?.id) return;
    this.board?.dispose();
    this.board = null;
    if (!nearest) return;
    const q = this.door(nearest);
    if (streets.surface(q.x,q.z) < 0) return;
    const road = streets.nearest(q.x,q.z,90,9);
    const dx = road?.dx ?? 1, dz = road?.dz ?? 0;
    for (const distance of [1.7,2.7,4,5.5,7,9,10.5]) {
      for (let k=0;k<16;k++) {
        const a = k*Math.PI/8, side = Math.cos(a)*distance, along = Math.sin(a)*distance;
        const x = q.x-dz*side+dx*along, z = q.z+dx*side+dz*along;
        if (streets.surface(x,z) < 1 || streets.resolve({ x,z },.55) || streets.bumpPosts({ x,z },.55)) continue;
        this.board = sign(this.play,nearest,this.state,{ x,z,dx,dz });
        this.level = this.state.deeds[nearest];
        return;
      }
    }
    this.nextBoard = 3;
  }
  properties(state, home) {
    this.state = state;
    if (!state) {
      this.doors.clear();
      this.shade?.dispose();
      this.shade = null;
    }
    if (this.board && (!state || this.level !== state.deeds[this.board.id])) {
      this.board.dispose();
      this.board = null;
    }
    for (const [id,[name,,type]] of Object.entries(places)) {
      const key = 'venue-' + id;
      if (!state) { this.gps.remove(key); continue; }
      const { x,z } = this.door(id);
      this.gps.add({ id: key, x,z, label: name + ' · ' + type, icon: state.deeds[id] ? 'deed' : 'venue' });
    }
    const mark = (id, place, label, icon, visible) => {
      if (!visible) return this.gps.remove(id);
      const [, lat, lon] = STARTS[place], [x, z] = project(lat, lon);
      this.gps.add({ id, x, z, label, icon });
    };
    mark('story-home', home, state && homes[state.home][0], 'house', !!state);
    for (const [id, place] of Object.entries({ crema: 16, mesa: 5, vuelta: 15, sal: 10, alba: 3 })) {
      mark('story-' + id, place, contacts[id][0], 'company', state?.tracks[id].done >= 3);
    }
  }
  point(step) {
    this.clear();
    if (!step) return;
    this.step = step;
    if (step.delivery) this.pin.classList.add('delivery');
    this.target = step.shop ? this.door(step.shop) : position(this.play.streets, step.place, !!step.age);
    const q = this.target;
    this.gps.add({ id: 'story-contact', x: q.x, z: q.z, label: step.name, icon: 'goal', edge: true,
      live: step.tail ? () => [this.person?.x ?? q.x, this.person?.z ?? q.z] : undefined });
    if (!this.gps.target) this.track();
  }
  track() {
    if (!this.step || this.gps.fixed || this.play.game.job || this.play.drive.taxi.on) return;
    this.gps.set({ ...this.target, kind: 'story', name: this.step.name, r: 12, id: 'chapter' });
  }
  update(dt) {
    if (this.state && this.play.scene) (this.shade ??= footShade(this.play)).move();
    if (this.state && this.play.scene && (this.nextBoard = (this.nextBoard || 0) - dt) <= 0) {
      this.nextBoard = .24;
      this.frontage();
    }
    const q = this.target, step = this.step, people = this.play.traffic.people;
    if (!q) return;
    if (this.person?.gone) this.person = null;
    if (step.age && !this.person && q.e != null && gap(this.pos, q) < 65) {
      const id = step.model || 'office_man';
      const yaw = Math.atan2(this.pos.x - q.x, q.z - this.pos.z);
      if (people.B?.[id]) this.person = people.make({
        ...q, id, yaw, home: [q.x, q.z, yaw], how: 'work', mode: 'stand',
      });
    }
    const p = this.person || q, d = gap(this.pos, p);
    if (step.tail && this.play.mode() === 'foot' && d < 14 && this.tail < 4) {
      if (this.person) this.person.mode = 'walk';
      const moved = this.previous ? gap(this.pos, this.previous) : 0;
      if (moved > dt * .35 && moved < 2) this.tail += dt;
      this.previous = { x: this.pos.x, z: this.pos.z };
      if (this.tail >= 4 && this.person) {
        this.person.mode = 'stand';
        this.person.home = [p.x, p.z, p.yaw];
      }
    }
    if (step.tail && this.person && d >= 14 && this.person.mode === 'walk') {
      this.person.mode = 'stand';
      this.person.home = [p.x, p.z, p.yaw];
    }
    const v = this.screen.set(p.x, (p.y || 0) + 2.75, p.z).project(this.play.camera);
    const visible = d < 100 && v.z > -1 && v.z < 1 && Math.abs(v.x) < .96 && Math.abs(v.y) < .96;
    this.pin.hidden = !visible;
    if (visible) {
      this.pin.style.left = (v.x + 1) * 50 + '%';
      this.pin.style.top = (1 - v.y) * 50 + '%';
      const label = step.name + ' · ' + Math.ceil(d) + ' m';
      if (this.pin.textContent !== label) this.pin.textContent = label;
    }
  }
  get status() {
    const step = this.step, mode = this.play.mode();
    const d = gap(this.pos, this.person || this.target);
    const direction = step.name + ' · ' + (d < 950 ? Math.ceil(d) + ' m' : (d / 1000).toFixed(1) + ' km');
    if (d > (step.shop ? 12 : step.age ? 7 : 20)) {
      if (step.tail && this.tail < 4 && d < 14 && mode === 'foot') return 'Follow Biel · ' + Math.ceil(4 - this.tail) + ' s';
      return direction;
    }
    if (step.mode && step.mode !== mode) return modes[step.mode] + ' · ' + step.name;
    if (step.tail && this.tail < 4) return 'Follow Biel · ' + Math.ceil(4 - this.tail) + ' s';
    if (mode === 'drive' && Math.abs(this.play.drive.body.speed) > 3) return 'Brake to stop here';
    if (mode === 'ride' && Math.abs(this.play.bike.v) > 3) return 'Slow down here';
    return '';
  }
}
