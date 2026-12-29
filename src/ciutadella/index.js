import { H } from '../land.js';
import { emit } from '../play/bus.js';
import { Lake } from './lake.js';
import { Zoo } from './zoo.js';

const use = '<kbd class="tap">E</kbd> ';

function lakeSheet(ground) {
  for (const mesh of ground.waters) for (const sheet of mesh.userData.sheets) {
    const { min, max } = sheet.box;
    if (min.x < 1408 && max.x > 1408 && min.z < -166 && max.z > -166) return sheet;
  }
}

export class Ciutadella {
  constructor(scene, ground, foot) {
    this.scene = scene; this.ground = ground; this.foot = foot;
    foot.more.push(this);
    foot.before.add(dt => {
      if (this.lake?.rowing) this.lake.row(dt);
      if (this.watch && (foot.shot !== this.watch || foot.I.go || foot.I.brake || foot.I.steer || foot.I.hop)) this.leave();
    });
  }
  landing(p) {
    if (this.lake?.near(p)) return 'Row on the lake';
    const place = this.zoo?.near(p);
    return place ? 'Watch · ' + place.english : '';
  }
  hint() {
    const label = !this.foot.away && this.landing(this.foot.pos);
    return label ? use + label : '';
  }
  key(k) {
    if (k !== 'use') return false;
    const f = this.foot;
    if (this.lake?.rowing) { this.lake.use(); return true; }
    if (this.watch) { this.leave(); return true; }
    if (f.away || f.sat || f.air || f.shot) return false;
    if (this.lake?.near()) { this.lake.use(); return true; }
    const place = this.zoo?.near(f.pos);
    if (!place) return false;
    const subject = place.subject();
    f.glide(); f.v = 0;
    this.watch = f.shot = { place, angle: Math.atan2(f.pos.x - subject.x, f.pos.z - subject.z), fov: 36 };
    this.focus();
    emit('watchedanimal');
    f.ui.toast(place.name, place.english, 'E · Back to the path', 4200);
    return true;
  }
  leave() {
    const f = this.foot;
    if (f.shot === this.watch) { f.glide(); f.shot = null; }
    this.watch = null;
  }
  focus() {
    const { place, angle } = this.watch, p = place.subject(), h = place.height, r = Math.max(.55, h * 2.9);
    const x = p.x + Math.sin(angle) * r, z = p.z + Math.cos(angle) * r, y = p.y - H(x, z);
    this.watch.from = [x, Math.max(.27, y + h * .88), z]; this.watch.at = [p.x, y + h * .54, p.z];
  }
  update({ x, z }, t) {
    const nearLake = Math.hypot(x - 1408, z + 166) < 225;
    if (nearLake && !this.lake) {
      const sheet = lakeSheet(this.ground);
      if (sheet) this.lake = new Lake(this.scene, this.foot, sheet);
    }
    if (this.lake) {
      this.lake.group.visible = nearLake;
      if (nearLake) this.lake.update(t);
    }
    const nearZoo = Math.abs(x - 1620) < 367 && Math.abs(z - 68) < 295;
    if (nearZoo && !this.zoo) this.zoo = new Zoo(this.scene, this.foot.s, this.ground);
    if (this.zoo) {
      this.zoo.group.visible = nearZoo;
      if (nearZoo) this.zoo.update(x, z, t);
      if (this.watch) this.focus();
    }
  }
}
