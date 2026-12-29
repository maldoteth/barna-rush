import { IcosahedronGeometry, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { bird, emit } from './bird.js';
import { clamp } from '../data.js';

const origin = p => new Vector3(p.x, p.y + 1.55, p.z);
const stone = new IcosahedronGeometry(.13, 0);
const paint = new MeshBasicMaterial({ color: 0xff672c });

export class Intercept {
  constructor(courier) {
    this.courier = courier;
    this.guards = [];
  }

  start(from, to, weapons) {
    this.lives = 3;
    this.safe = 0;
    const dx = to.x - from.x, dz = to.z - from.z;
    this.guards = weapons.map((weapon, i) => {
      const k = i === 0 ? 21 / Math.hypot(dx, dz) : i === weapons.length - 1 ? .9 : .5;
      const mesh = new Mesh(stone, paint);
      if (weapon === 'dart') mesh.scale.set(.55, .55, 4);
      mesh.visible = false;
      this.courier.game.scene.add(mesh);
      const cover = i === 0 ? new Vector3(from.x, 2.5, from.z) : null;
      return { x: from.x + k * dx, z: from.z + k * dz, id: 'suit_man', cover, weapon, mesh, wait: .5 + i * .35 };
    });
  }

  clear() {
    for (const g of this.guards) {
      if (g.person) g.person.gone = 1;
      g.mesh.removeFromParent();
    }
    this.guards = [];
    this.lock = null;
    this.courier.flight.strike = null;
  }

  priority(p) {
    if (this.lock?.person === p) return 2;
    return this.guards.some(g => g.person === p && !g.down) ? 1 : 0;
  }

  knock(p) {
    const g = this.guards.find(g => g.person === p && !g.down);
    if (!g) return false;
    const { game } = this.courier;
    g.down = true;
    if (g === this.lock) this.lock = null;
    game.bodies.knock(p, -Math.sin(p.yaw), Math.cos(p.yaw), 6, { lie: 9 });
    game.sound.m?.shot('thump', { gain: .6 });
    game.card.pop('Lookout down', p.x, p.y + 2, p.z, 'eat');
    return true;
  }

  select() {
    if (this.courier.flight.strike) return;
    if (this.lock) {
      this.lock = null;
      return;
    }
    this.lock = this.guards.filter(g => g.visible && !g.down).sort((a, b) => a.distance - b.distance)[0];
    if (!this.lock) this.courier.game.card.shout('No clear target', 'Get within 42 m of a lookout');
  }

  attack() {
    const { flight, game } = this.courier;
    if (flight.strike) return;
    if (!this.lock) this.select();
    if (!this.lock) return;
    if (bird.mode !== 'air') return game.card.shout('Take off first');
    bird.sight = null;
    flight.aim = null;
    flight.strike = this.lock;
    this.diveTime = 0;
    flight.down = false;
    game.noise('whistle', bird.pos.x, bird.pos.z, .35);
  }

  dive(dt) {
    const { flight, view } = this.courier, g = flight.strike;
    if (!g) return false;
    this.diveTime += dt;
    if (this.diveTime > 2.5 || !g.visible || bird.mode !== 'air' || g.down || g.person.gone) {
      flight.strike = null;
      return false;
    }
    const target = origin(g.person);
    target.y += .28;
    const dir = target.clone().sub(bird.pos), distance = dir.length();
    dir.normalize();
    bird.yaw = Math.atan2(dir.x, -dir.z);
    bird.roll = 0;
    bird.pitch = flight.gamma = Math.asin(dir.y);
    bird.speed = flight.v = Math.min(24, 10 + distance);
    flight.fold = .7;
    flight.flap = 0;
    flight.fan = 1;
    bird.vel.copy(dir).multiplyScalar(bird.speed);
    flight.move(Math.min(dt, distance / bird.speed));
    if (bird.mode !== 'air' || bird.pos.distanceTo(target) > .55) return true;
    if (this.knock(g.person)) emit('clawDive');
    flight.strike = null;
    view.shake = .55;
    flight.gamma = bird.pitch = .8;
    bird.speed = flight.v = 9;
    bird.vel.set(Math.sin(bird.yaw) * 6, 6.7, -Math.cos(bird.yaw) * 6);
    emit('feathers', { ...bird.pos, n: 6 });
    return true;
  }

  update(dt) {
    this.safe -= dt;
    for (const g of this.guards) {
      if (g.shot) this.fly(g, dt);
      if (this.lives <= 0) return;
      g.visible = false;
      if (g.down) continue;
      const p = this.courier.actor(g);
      if (!p || p.fallen) continue;
      const hand = origin(p);
      g.distance = hand.distanceTo(bird.pos);
      g.visible = g.distance < 42 && !this.courier.game.place.cut(hand, bird.pos);
      if (!g.visible) {
        g.aim = null;
        continue;
      }
      if (g.shot || (g.wait -= dt) > 0) continue;
      if (!g.aim) {
        this.courier.game.bodies.gest(p, g.weapon === 'dart' ? 'point' : 'up', 1.2);
        this.courier.game.gaze(p, 1.2);
        g.aim = bird.pos.clone();
        g.delay = .95;
      }
      g.delay -= dt;
      const duration = Math.max(.32, g.distance / (g.weapon === 'dart' ? 34 : 21));
      if (g.delay > .33) g.aim.copy(bird.pos).addScaledVector(bird.vel, duration + g.delay);
      if (g.delay > 0) continue;
      const v = g.aim.sub(hand).divideScalar(duration);
      const gravity = g.weapon === 'dart' ? 0 : 9.81;
      v.y += gravity * duration / 2;
      g.shot = { v, gravity, left: duration + .45 };
      g.mesh.position.copy(hand);
      g.mesh.visible = true;
      g.aim = null;
      g.wait = 1.6;
      this.courier.game.noise('whistle', p.x, p.z, .6);
    }
    if (!this.lock?.visible) this.lock = null;
  }

  fly(g, dt) {
    const { game } = this.courier, { v, gravity } = g.shot;
    const a = g.mesh.position, step = v.clone().multiplyScalar(dt);
    step.y -= gravity * dt * dt / 2;
    v.y -= gravity * dt;
    const b = a.clone().add(step);
    const t = clamp(bird.pos.clone().sub(a).dot(step) / (step.lengthSq() || 1), 0, 1);
    const blocked = game.place.cut(a, b);
    const hit = !blocked && this.safe <= 0 && a.clone().addScaledVector(step, t).distanceTo(bird.pos) < .85;
    g.mesh.lookAt(b);
    a.copy(b);
    if (!hit && !blocked && (g.shot.left -= dt) > 0) return;
    g.mesh.visible = false;
    g.shot = null;
    if (!hit) return;
    this.lives--;
    this.safe = 1.8;
    game.hurt('lookout', 0, 0, true);
    if (!this.lives) this.courier.fail();
    else game.card.shout('Hit!', 'Bank as they fire');
  }
}
