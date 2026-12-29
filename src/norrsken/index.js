import { Vector3, Matrix4, Frustum } from 'three';
import { H } from '../land.js';
import { U } from '../data.js';
import { LOOK } from '../light/finish.js';
import { Stage } from '../inside/stage.js';
import { breath } from '../transit/kit/breath.js';
import { atEntrance, FRAME, revolve, toOwn, toWorld, turned } from './entrance.js';
import { movingDoors } from './doors.js';
import { houseFront } from './front.js';
import { HouseFloors } from './walk.js';
import { level } from './plan.js';
import { mood } from './mood.js';
import { visit } from './visit.js';
import { membersOf } from './members.js';
import { floorMap } from './map.js';
import { inSight } from './sight.js';

const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve));
const entrance = toWorld(revolve.x, revolve.z + 2.45);
/** Where one comes out, far enough from the glass that the eye behind her is out of it too: by the revolving door, by FIKA on the beach side. */
const outside = { city: toWorld(revolve.x, revolve.z + 5.6), beach: toWorld(31.2, -4.6) };

export class Norrsken {
  constructor(below) {
    this.b = below;
    this.G = below.G;
    this.foot = below.foot;
    this.ui = this.G.ui;
    this.view = new Frustum();
    this.projection = new Matrix4();
    this.eye = new Vector3();
    this.foot.more.push(this);
    this.front = houseFront(this.G.streets);
    this.G.gps?.add({
      id: 'norrsken',
      x: entrance[0],
      z: entrance[1],
      icon: 'door',
      label: 'Norrsken House Barcelona',
      data: { text: 'Walk up to the revolving door and press E. The company bells are on the right.' },
    });
    this.veil = document.createElement('div');
    this.veil.style.cssText = 'position:fixed;inset:0;background:#12100e;transition:opacity .15s;opacity:0;pointer-events:none';
    this.G.renderer.domElement.after(this.veil);
  }

  get on() {
    return !!this.floors && this.foot.floor === this.floors;
  }
  /** Is the living city seen through the windows? From the first floor up; below that the house has its own beach and people. */
  get open() {
    return this.on && this.id >= 1 && this.id <= 5;
  }
  get id() {
    return this.floors.storey(this.foot);
  }
  get plan2d() {
    const level = this.house.levels.get(this.id);
    return (level.map ??= floorMap(level.info, this.house.levels.get(8).info));
  }
  get place() {
    const l = level(this.id);
    return { street: 'Norrsken House', hood: `${l.id} · ${l.name}`, cross: '', two: true };
  }
  /** Which light of the house fits the sky of the game; the low red sun of a sunrise stands over the sea, that of the evening over the city. */
  get hour() {
    const { key, t } = this.G.sky;
    return key === 'golden' && t.az < 180 ? 'morning' : key;
  }
  own() {
    return toOwn(this.foot.pos.x, this.foot.pos.z);
  }

  frame(dt) {
    const p = this.G.bike.pos,
      distance = Math.hypot(p.x - entrance[0], p.z - entrance[1]);
    if (this.inside && !this.on) this.end();
    if (distance > 165) return;
    if (distance < 7) this.front.rotor.rotation.y += dt * (this.busy ? 1.8 : 0.48);
    if (distance < 52 && !this.loading && !this.failed) this.need().catch(() => {});
  }

  need() {
    return (this.loading ??= this.build().catch(e => {
      this.loading = null;
      this.failed = true;
      console.error('Norrsken House', e);
      throw e;
    }));
  }

  async build() {
    const [{ load }, { Daylight }, { HOUSE }, { Reflection }] = await Promise.all([import('./load.js'), import('./daylight.js'), import('./skin.js'), import('./reflection.js')]);
    const house = await load(breath);
    const stage = new Stage(this.b),
      scene = stage.scene;
    this.y = H(...entrance) + this.G.streets.height(...entrance);
    const floors = new HouseFloors(house.head.levels, this.y);
    const daylight = new Daylight(house);
    const doors = movingDoors(house, floors);
    house.group.add(daylight.sky);
    scene.add(house.group);
    house.group.updateMatrixWorld(true);
    const reflection = new Reflection({ foot: this.foot, house, scene, y: this.y });
    await this.G.firsts.ready(house.group, scene);
    await this.G.firsts.ready(reflection.glass, scene);
    daylight.sun(this.G.renderer, this.hour);
    daylight.set(new Vector3(), this.hour, U.uWet.value);
    house.group.position.set(FRAME.x, this.y, FRAME.z);
    house.group.rotation.y = -FRAME.yaw;
    house.group.updateMatrixWorld(true);
    Object.assign(this, { house, stage, scene, daylight, lights: HOUSE, doors, floors, reflection });
    return house;
  }

  stand(id, x, z, yaw) {
    const F = this.foot,
      [a, b] = toWorld(x, z);
    F.sat = null;
    F.land(this.floors, a, b, this.y + level(id).y, turned(yaw));
    F.last = [a, b, F.y];
    F.blend = null;
    this.G.walk.head = F.yaw;
    this.G.bike.camPitch = 0.11;
    this.G.bike.look = 0;
  }

  async fade(change) {
    this.veil.style.opacity = 1;
    try {
      await new Promise(resolve => setTimeout(resolve, 165));
      change();
      await nextFrame();
      await nextFrame();
    } finally {
      this.veil.style.opacity = 0;
    }
  }

  async enter() {
    const F = this.foot;
    if (this.on || this.busy || !F.on || F.away) return;
    this.busy = true;
    F.glide();
    this.ui.hint('Entering Norrsken House…');
    try {
      await this.need();
      if (F.away || !F.on || !atEntrance(F.pos)) return;
      await this.fade(() => {
        if (F.away || !F.on || !atEntrance(F.pos)) return;
        this.outsideView = F.view;
        F.view = 0;
        this.stand(0, ...this.house.levels.get(0).info.marks.enter, 0.75);
        this.b.mode = 'below';
        this.inside = true;
        this.members = membersOf(this);
        if (this.G.gps) this.G.gps.norrsken = this;
        this.visit = visit(this);
        F.loss.stop();
        this.G.sound.one('gear', 0.12, { rate: 0.6 });
        this.ui.toast(
          'Norrsken House',
          'Walk around the sofas to reception. Tap your card at the glass gates.',
          'FIKA is by the beach windows. Lifts and stairs are past the gates; both go up to the roof.',
          5500
        );
      });
    } catch (e) {
      if (!this.failed) console.error('Entering Norrsken House', e);
      this.ui.toast('Norrsken House', 'The house could not load. Press E to try again.', '', 4000);
    } finally {
      this.busy = false;
      this.ui.hint((F.h = ''));
    }
  }

  async leave(beach) {
    if (this.busy || !this.on) return;
    const F = this.foot;
    this.busy = true;
    try {
      await this.fade(() => {
        if (!this.on) return;
        const [x, z] = beach ? outside.beach : outside.city;
        F.land(null, x, z, undefined, turned(beach ? 0 : Math.PI));
        F.last = null;
        this.G.walk.head = F.yaw;
        this.G.bike.camPitch = this.G.bike.look = 0;
        if (F.left && !F.left.dock && !F.left.away) F.loss.start();
        this.end();
      });
    } finally {
      this.busy = false;
    }
  }

  end() {
    this.inside = false;
    this.foot.view = this.outsideView;
    this.rain(false);
    if (this.G.gps) this.G.gps.norrsken = null;
    this.reflection.rest();
    this.members?.leave();
    this.members = null;
    this.visit?.end();
    this.visit = null;
  }

  action() {
    if (this.busy) return null;
    if (this.on) return this.visit.action();
    if (!this.foot.away && atEntrance(this.foot.pos)) return ['Enter Norrsken House · Revolving door', () => this.enter()];
  }
  hint() {
    const action = this.action();
    return action ? `<kbd class="tap">E</kbd> ${action[0]}` : '';
  }
  key(k) {
    if (k !== 'use') return false;
    if (this.busy) return true;
    const action = this.action();
    if (!action) return false;
    action[1]();
    return true;
  }
  update(dt) {
    if (this.on) this.visit.update(dt);
  }
  /** The rain of the street falls here while she is on the roof. */
  rain(on) {
    const { rain } = this.G.sky,
      home = on ? this.scene : this.b.street;
    if (rain.parent !== home) home.add(rain);
  }

  /** Draws the living city, boats and all, behind the windows and the roof. Both stand in the same metres, so the depth of one hides the other; the painted sky and shore of the house make way. */
  city(renderer, camera) {
    const { street } = this.b,
      own = this.G.world.marks.find(mark => mark.id === 'norrsken_house'),
      solid = [own.near, own.far].filter(o => o?.visible);
    for (const o of solid) o.visible = false;
    for (const [batch, id] of own.ids) batch.setVisibleAt(id, false);
    renderer.render(street, camera);
    for (const o of solid) o.visible = true;
    for (const [batch, id] of own.ids) batch.setVisibleAt(id, own.on);
  }

  render(finish, camera, dt) {
    const b = this.b,
      F = this.foot,
      scene = this.scene;
    b.mode = 'below';
    b.depth = 1;
    b.open(null);
    b.above.tick();
    if (b.hero.parent !== scene) scene.add(b.hero);
    if (camera.parent && camera.parent !== scene) scene.add(camera);
    this.stage.follow(F.pos.x, F.y, F.pos.z);
    const id = this.id,
      [x, z] = this.own();
    camera.updateMatrixWorld();
    this.view.setFromProjectionMatrix(this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(this.house.group.matrixWorld));
    const eye = this.house.group.worldToLocal(this.eye.copy(camera.position)),
      seen = inSight(id, eye, this.view);
    for (const [floor, l] of this.house.levels) l.group.visible = seen.has(floor);
    this.members?.draw(seen, id, camera, dt);
    const night = U.uNight.value,
      wet = U.uWet.value;
    this.daylight.turn(this.G.renderer, eye, this.hour, wet, dt);
    this.rain(id === 5 && wet > 0.1);
    this.lights.uTime.value += dt;
    this.lights.uBody.value[0].set(x, F.y - this.y, z, 1);
    this.doors.rotor.rotation.y += dt * (this.busy ? 1.8 : 0.45);
    this.reflection.follow(id, camera, this.view);
    const saved = {};
    const goal = mood(id, eye.x, eye.z),
      k = 1 - Math.exp(-dt * 2.4);
    this.look ??= goal;
    for (const q in goal) {
      this.look[q] += (goal[q] - this.look[q]) * k;
      saved[q] = LOOK[q];
      LOOK[q] = this.look[q];
    }
    const { open } = this,
      { sky, beach } = this.daylight;
    sky.visible = beach.visible = !open;
    finish.paint = (r, s, c) => {
      const clears = r.autoClear;
      if (open) {
        this.city(r, c);
        r.autoClear = false;
      }
      b.swap();
      try {
        r.render(scene, c);
      } finally {
        r.autoClear = clears;
        b.swap();
      }
      U.uNight.value = U.uWet.value = 0;
    };
    try {
      finish.render(scene, camera, 1.15);
    } finally {
      finish.paint = null;
      Object.assign(LOOK, saved);
      U.uNight.value = night;
      U.uWet.value = wet;
    }
  }
}
