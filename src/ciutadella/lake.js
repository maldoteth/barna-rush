import * as THREE from 'three';
import { box, cyl, rod, torus } from '../shapes.js';
import { H } from '../land.js';
import { damp, clamp, hash } from '../data.js';
import { carry } from '../hero/acts.js';
import { sit } from '../play/moves.js';
import { emit } from '../play/bus.js';
import { model, oval, sides, palm, board, stone } from './scenery.js';

const wood = 0xb57840, cream = 0xfff1cf, green = 0x156457, stern = new THREE.Matrix4().makeRotationY(Math.PI);
const launch = [1378.8, -163.4], heading = 1.36;
const moorings = [[1371, -169], [1373, -167], [1382, -158], [1384, -155]];

function hull() {
  const parts = [box(1.05, .1, 2.45, green, 0, -.095, 0), box(.86, .43, .07, green, 0, .1, 1.48)];
  const sections = [[-1.86, .02, .44], [-1.46, .39, .36], [-.85, .62, .32], [0, .68, .31], [.94, .6, .32], [1.48, .43, .34]];
  for (const s of sides) {
    for (let i = 1; i < sections.length; i++) {
      const [a, u, h] = sections[i - 1], [b, v, k] = sections[i], length = Math.hypot(b - a, v - u), yaw = Math.atan2(s * (v - u), b - a);
      parts.push(box(.075, .49, length + .04, green, s * (u + v) / 2, (h + k) / 2 - .25, (a + b) / 2, 0, yaw),
        rod([s * u, h, a], [s * v, k, b], .044, cream), rod([s * u, h - .11, a], [s * v, k - .11, b], .018, cream));
    }
    parts.push(rod([s * .56, .28, -.9], [s * .56, .28, 1], .045, wood));
  }
  for (let i = -3; i <= 3; i++) parts.push(box(.135, .045, 2.55, 0x987045, i * .14, -.025, 0));
  for (const z of [-1, -.2, 1.07]) parts.push(box(z === -.2 ? 1.31 : 1.05, .055, .3, wood, 0, .3, z));
  return model(parts);
}

function duck() {
  const parts = [oval(0x918479, 0, .095, 0, .15, .12, .29), oval(0x6a392b, 0, .14, -.14, .14, .14, .14),
    cyl(.087, .095, .04, cream, 10, 0, .23, -.16), oval(0x154836, 0, .3, -.18, .092, .106, .11), oval(0xffbb27, 0, .28, -.309, .057, .025, .078)];
  for (const s of sides) parts.push(oval(0x191920, s * .075, .33, -.22, .014, .014, .014), oval(0x554f49, s * .11, .13, .065, .06, .08, .21, -.18));
  return model(parts);
}

function banks(tris) {
  const edges = new Map();
  for (let i = 0; i < tris.length; i += 6) for (let k = 0; k < 6; k += 2) {
    const j = i + (k + 2) % 6, x = tris[i + k], z = tris[i + k + 1], a = tris[j], b = tris[j + 1];
    const key = x < a || x === a && z < b ? [x, z, a, b].join() : [a, b, x, z].join();
    if (!edges.delete(key)) edges.set(key, [x, z, a - x, b - z]);
  }
  return [...edges.values()];
}

export class Lake {
  constructor(scene, foot, sheet) {
    this.foot = foot; this.edges = banks(sheet.tris); this.y = sheet.y;
    const group = this.group = new THREE.Group(); scene.add(group);
    const boat = this.boat = hull(); group.add(boat);
    this.oars = sides.map(s => {
      const oar = model([rod([-.51 * s, 0, 0], [1.45 * s, 0, 0], .032, wood), box(.52, .035, .14, cream, 1.41 * s, 0, 0), box(.08, .039, .145, green, 1.55 * s, 0, 0)]);
      oar.position.set(.66 * s, .395, .26); boat.add(oar); return oar;
    });
    this.car = { matrix: new THREE.Matrix4(), flat: true, outside: true, doors: [], floor: { height: () => 0 } };
    this.reset();
    const quay = [], top = H(1375, -160) + .145;
    for (let i = -24; i <= 24; i++) quay.push(box(.245, .13, 2.3, i % 2 ? 0x98633f : 0xa4744d, i * .25, -.06, 0));
    for (let i = -6; i <= 6; i += 3) quay.push(cyl(.095, .11, 1.6, 0x594433, 8, i, -.53, -.99), cyl(.102, .102, .08, cream, 8, i, .25, -.99));
    const pier = model(quay, 1375.55, top, -160.6); pier.rotation.y = -.84; group.add(pier);
    board(group, 'Barques', 'LLAC DE LA CIUTADELLA', 1371.5, -161.3, -.85, 2.75);
    for (const [x, z] of moorings) {
      const b = boat.clone(); b.position.set(x, this.y, z); b.rotation.y = -.84;
      b.children.forEach((o, i) => { o.rotation.y = sides[i] * 1.55; }); group.add(b);
    }
    const isle = [];
    for (const [x, z, r] of [[1405.6, -141.2, 3.8], [1432, -173.6, 3.8], [1393, -187, 12]]) {
      for (let i = 0; i < 29; i++) {
        const a = i * 2.4, u = x + Math.sin(a) * r * .93, v = z + Math.cos(a) * r * .93;
        isle.push(stone(0x887661, u, this.y + .28, v, 1.1, .7, .93), stone(i % 2 ? 0x617931 : 0x3c642b, u, H(u, v) + .35, v, 1.45, .55 + hash(i), 1.35));
      }
      isle.push(...palm(x, H(x, z), z, 6), ...palm(x - 1.6, H(x, z), z + 1, 4.5));
    }
    for (const [x, z, dx, dz] of this.edges) {
      if (Math.hypot(x - 1375, z + 160) < 12 || hash(x, z) < .24) continue;
      const n = Math.ceil(Math.hypot(dx, dz) / 1.65);
      for (let i = 0; i < n; i++) {
        const u = x + dx * i / n, v = z + dz * i / n, h = H(u, v), r = .6 + .51 * hash(u, v);
        isle.push(stone(0x88785f, u, this.y + .09, v, r, .57 * r, r), stone(i % 2 ? 0x566a2c : 0x355d2b, u, h + .14, v, 1.26 * r, .73 * r, 1.17 * r));
      }
    }
    group.add(model(isle));
    const bird = duck();
    this.ducks = Array.from({ length: 10 }, () => { const d = bird.clone(); group.add(d); return d; });
    this.wake = sides.map(s => {
      const ripple = model([torus(.48, .012, 0xc3e6ce, 0, 0, 0, Math.PI / 2)]);
      ripple.position.set(s * .53, .028, 1.25); boat.add(ripple); return ripple;
    });
  }
  reset() {
    this.x = launch[0]; this.z = launch[1]; this.yaw = heading;
    this.speed = this.turn = this.stroke = 0;
    this.rowed = false;
  }
  near({ x, z } = this.foot.pos) { return Math.hypot(x - 1374.7, z + 160) < 7; }
  get rowing() { return this.foot.car === this.car; }
  use() {
    const f = this.foot;
    f.glide();
    if (this.rowing) {
      f.shot = null; f.alight(); f.land(null, 1374, -159.4, 0, -.85);
      f.ui.hint(''); this.reset(); return;
    }
    this.reset(); this.place(0); f.board(this.car); f.sat = this.car;
    Object.assign(f.at, { x: 0, y: 0, z: 0, yaw: 0 }); f.carry();
    f.shot = { from: [], at: [], fov: 57 };
    this.camera();
    f.start('row', Infinity, { pose: () => {
      const p = sit(f.t, 1, .32);
      for (const [i, side] of ['L', 'R'].entries()) {
        const oar = this.oars[1 - i];
        p['hand' + side].p.set(sides[i] * .46, 0, 0).applyQuaternion(oar.quaternion).add(oar.position).applyMatrix4(stern);
      }
      p.chest.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.sin(this.stroke) * .22));
      return carry(p, stern);
    } });
    f.h = '';
    f.ui.toast('Llac de la Ciutadella', 'W · Row    S · Back    A / D · Turn', 'Shift · Row faster', 4900);
  }
  clear(x, z) {
    for (const [u, v, dx, dz] of this.edges) {
      const t = clamp(((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz), 0, 1);
      if ((x - u - dx * t) ** 2 + (z - v - dz * t) ** 2 < 4.41) return false;
    }
    return moorings.every(([u, v]) => Math.hypot(x - u, z - v) > 3.3);
  }
  row(dt) {
    const input = this.foot.I, pull = input.brake ? -1 : input.go ? 1 : 0;
    this.turn = damp(this.turn, input.steer, 4, dt);
    this.yaw += this.turn * dt * 1.12;
    if (pull || input.steer) this.stroke += dt * (input.sprint ? 4.7 : 3.6) * (pull || 1);
    else this.stroke = damp(this.stroke, Math.round(this.stroke / (2 * Math.PI)) * 2 * Math.PI, 3, dt);
    this.speed = damp(this.speed, pull * (pull < 0 ? 1.5 : input.sprint ? 4 : 2.85) * (1 + .38 * Math.cos(this.stroke)), pull ? 1.65 : .69, dt);
    const x = this.x + Math.sin(this.yaw) * this.speed * dt, z = this.z - Math.cos(this.yaw) * this.speed * dt;
    if (this.clear(x, z)) {
      this.x = x; this.z = z;
      if (!this.rowed && Math.hypot(x - launch[0], z - launch[1]) >= 1) {
        this.rowed = true; emit('rowed');
      }
    } else this.speed = 0;
    this.place(this.foot.t); this.camera();
  }
  place(t) {
    const { x, z, yaw, boat, stroke } = this, y = this.y + .018 * Math.sin(t * 2);
    boat.position.set(x, y, z); boat.rotation.set(.012 * Math.sin(t * 2.1), -yaw, .018 * Math.sin(t * 1.7), 'YXZ');
    this.car.matrix.makeRotationY(-yaw).setPosition(x, y - H(x, z), z);
    this.oars.forEach((o, i) => o.rotation.set(0, -sides[i] * .53 * Math.sin(stroke) * (1 - sides[i] * this.turn * .75), -sides[i] * (.16 + .17 * Math.cos(stroke)), 'YXZ'));
  }
  camera() {
    const f = this.foot, { x, z, yaw } = this, a = yaw + f.bike.look, u = Math.sin(a), v = -Math.cos(a);
    const cx = x - 5.4 * u, cz = z - 5.4 * v, water = this.y - H(cx, cz);
    f.shot.from = [cx, water + 2.7 - f.bike.camPitch, cz]; f.shot.at = [x + 1.4 * u, water + .57, z + 1.4 * v];
  }
  update(t) {
    if (!this.rowing) { this.reset(); this.place(t); }
    else if (this.foot.mode() === 'ride') this.foot.ui.hint('<kbd class="tap jetty">E</kbd> Return to jetty');
    for (const ripple of this.wake) {
      ripple.visible = Math.abs(this.speed) > .3;
      const k = t * 1.6 % 1; ripple.scale.set(.4 + k, 1, 1 + k); ripple.position.z = 1.3 + k * 1.9;
    }
    this.ducks.forEach((d, i) => {
      const a = t * .14 + i * .44, r = 3 + i % 3;
      d.position.set((i < 5 ? 1393 : 1420) + r * Math.cos(a), this.y + .015 * Math.sin(t * 3 + i), (i < 5 ? -155 : -184) + r * Math.sin(a));
      d.rotation.y = Math.PI - a;
    });
  }
}
