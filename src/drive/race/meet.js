import { rimAt } from '../../outline.js';
import { palette } from '../../people/cast.js';
import { carTouch, postTouch } from '../touch.js';

const BLACK = 0x191925, WHITE = 0xfaf8f1, DENIM = 0x48648b;
const OUTFITS = [
  ['skater', 0x191516, WHITE, BLACK, 'pocket', null],
  ['biker_woman', 0xeec47e, null, DENIM, 'hip', 'hip'],
  ['teen', 0x271b15, BLACK, BLACK, null, 'phone'],
  ['student_f', 0x3e241e, WHITE, DENIM, 'strap', null],
  ['chore_man', 0x241914, 0x45496a, BLACK, null, 'pocket'],
  ['runner_woman', 0x913425, null, BLACK, 'hip', null],
  ['student_m', 0x14141b, null, 0x696b50, 'camera', 'camera'],
  ['biker_woman', 0x301c19, WHITE, BLACK, 'folded', 'folded'],
  ['skater', 0x171413, BLACK, 0xaca17b, null, 'phone'],
  ['teen', 0x37221c, 0xc32434, BLACK, 'hip', null],
];

function dress(people, p, i, color) {
  const [id, hair, top, bottom, L, R] = OUTFITS[i];
  const cloth = { hair, top: top ?? color, jacket: color, bottom, shoes: id === 'biker_woman' ? BLACK : WHITE, acc: id === 'skater' ? color : BLACK, acc2: WHITE };
  people.crowd.colours(p.row, palette(id, cloth, i));
  Object.assign(p, { L, R, has: R === 'phone' || R === 'camera' ? [R] : [] });
  Object.assign(p.s0, { L, R, wide: i % 2 ? .01 : .055, sway: .9 + .2 * (i % 3) });
}

const offset = (o, along, side) => ({ x: o.x + o.fx * along - o.fz * side, z: o.z + o.fz * along + o.fx * side });

function room(drive, start, o) {
  const { streets, obstacles, body, on } = drive;
  if (streets.surface(o.x, o.z) !== 1 || postTouch(o, start.x, start.z, 4.5) || on && carTouch(o, body)) return false;
  for (const a of [-o.hl, o.hl]) for (const b of [-o.hw, o.hw]) {
    const { x, z } = offset(o, a, b);
    if (streets.surface(x, z) !== 1) return false;
  }
  return streets.clear(start.x, start.z, o.x, o.z) && obstacles.free(o);
}

function* spaces(S, q) {
  for (const step of [1, 5, -3, 3, -1, 7, -5, 9, -7, 11, -9, 13, -11, 15, -13, 17, -15, -17]) {
    const s = q.s + step, sign = Math.sign(step);
    if (s < 0 || s > S.len[q.e]) continue;
    const { x, z, dx, dz } = S.at(q.e, s), yaw = Math.atan2(dx, -dz);
    for (const side of [-1, 1]) for (const angle of [1.02, .44, .08]) {
      const a = yaw + (sign > 0 ? Math.PI + side * angle : -side * angle);
      const depth = 2.5 * Math.sin(angle) + 1.15 * Math.cos(angle);
      for (const gap of [1.25, .25, 2.8]) {
        const w = (S.w[q.e] / 2 + depth + gap) * side;
        yield { x: x - dz * w, z: z + dx * w, fx: Math.sin(a), fz: -Math.cos(a), s, side: sign * side };
      }
    }
  }
}

export class Meet {
  constructor(races) { this.races = races; this.drive = races.drive; this.start = null; this.boxes = []; this.friends = []; }

  clear() {
    const { streets, traffic } = this.drive;
    for (const box of this.boxes) streets.parking.boxes.take(...box);
    for (const p of this.friends) p.gone = 1;
    this.start = null; this.boxes.length = this.friends.length = traffic.meet.length = 0;
  }

  update(start) {
    const { traffic: T, streets: S } = this.drive, P = T.people;
    if (start === this.start && (!this.friends.length || P.p.includes(this.friends[0]))) return;
    this.clear();
    if (!start?.road || !P.crowd || !S.parking || rimAt(start.x, start.z) < 25) return;
    this.start = start;
    const q = start.road, crew = this.races.crew(start.race, Math.min(4, start.race.rivals));
    for (const spot of spaces(S, q)) {
      const who = crew[T.meet.length], ti = T.types.findIndex(t => t.id === who.car), type = T.types[ti];
      const o = { ...spot, hl: type.L / 2 + .24, hw: type.w + .18 };
      if (!room(this.drive, start, o)) continue;
      const { x, z, fx, fz, hl, hw } = o, v = T.fresh(ti, q.e, spot.s, 1, { x, z, dx: fx, dz: fz });
      v.v = 0; v.y = S.height(x, z); v.state.empty = 1; v.color = who.color; v.kit = who.kit; v.dirt = .02;
      T.meet.push(v);
      const box = [[x, z, fx, fz, hl, hw, o.side], x - 3, z - 3, x + 3, z + 3];
      S.parking.boxes.add(...box); this.boxes.push(box);
      if (T.meet.length === crew.length) break;
    }
    T.meet.forEach((v, i) => this.group(v, i));
  }

  group(v, i) {
    const { traffic: T, obstacles } = this.drive, P = T.people, car = obstacles.outline(v);
    const side = this.boxes[i][0][6], team = [], first = [0, 3, 6, 8][i];
    for (const [front, right] of [[0, side], [1, 0], [0, -side], [-1, 0]]) {
      const at = (u, d) => front ? offset(car, front * (car.hl + d), u + side * .4) : offset(car, u + .65, right * (car.hw + d));
      const centre = at(0, .45), pair = [at(-.68, .75), at(.66, .64)], third = at(.09, 1.62);
      const free = p => room(this.drive, this.start, { ...p, fx: car.fx, fz: car.fz, hl: .32, hw: .32 });
      if (!pair.every(free)) continue;
      if (i < 2 && free(third)) pair.push(third);
      for (const [j, { x, z }] of pair.entries()) {
        const n = first + j, [id, , , , , hand] = OUTFITS[n], target = hand === 'camera' || j === 2 ? car : centre;
        if (!P.B[id]) continue;
        const yaw = Math.atan2(target.x - x, z - target.z), gaze = target === car ? .24 : undefined;
        const p = P.make({ id, x, z, yaw, gaze, team, mode: 'stand', how: 'race', home: [x, z, yaw] });
        if (!p) break;
        dress(P, p, n, v.color); team.push(p); this.friends.push(p);
      }
      break;
    }
  }
}
