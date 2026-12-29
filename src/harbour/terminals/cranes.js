import { WATER } from '../../road/sand.js';
import { frame, group, rad, structure, sides, white, glass, steel, graphite } from './structure.js';
import { transfer } from './transfer.js';

const ochre = 0xd4a843, sky = 0x479aca, red = 0xbf3c34, navy = 0x305978, safety = 0xffc047;
const pickups = { 'msc-sixin': [1.2405, 44.014, 8.23], 'container-300': [1.2405, 31.326, -4.63], 'container-feeder': [0, 19.534, -6] };

function stairs(s, x, z, height) {
  const n = Math.round(height / 4.5), rise = height / n;
  for (let i = 0; i < n; i++) {
    const sign = i % 2 ? -1 : 1, y = 2 + i * rise;
    s.box(2.4, .26, 2.1, steel, x, y, z + sign * 2.3);
    s.beam([x, y, z + sign * 2.2], [x, y + rise, z - sign * 2.2], 1.36, .34, steel);
    for (const side of sides) {
      const a = x + side * .76;
      s.beam([a, y + 1.1, z + sign * 2.2], [a, y + rise + 1.1, z - sign * 2.2], .095, .09, safety);
      s.box(.08, 1.12, .08, safety, a, y + .55, z + sign * 2.2);
    }
    for (let j = 0; j < 11; j++) s.box(1.46, .12, .44, white, x, y + (j + .5) * rise / 11, z + sign * (2 - j * .4));
  }
}

function boom(s, hinge, top, length, angle, paint, house) {
  const { box, beam, detail } = s;
  const c = Math.cos(angle), sin = Math.sin(angle);
  const p = (d, y, z) => [hinge + d * c - y * sin, top + d * sin + y * c, z];
  const n = Math.ceil(length / 6);
  for (const side of sides) {
    const z = side * 5.2;
    beam(p(0, 0, z), p(length, 0, z), 1.11, 1.6, paint);
    beam(p(0, 4.1, z), p(length, 4.1, z), .8, .89, paint);
    for (let j = 0; j < n; j++) {
      const a = j * length / n, b = (j + 1) * length / n;
      beam(p(a, 0, z), p((a + b) / 2, 4.1, z), .44, .42, paint);
      beam(p((a + b) / 2, 4.1, z), p(b, 0, z), .44, .42, paint);
      if (j % 2 === 0) beam(p(a, 4, z), p(a, 4, -z), .42, .41, paint);
      detail(() => beam(p(a, 4, z), p(b, 4, -z), .15, .16, house));
    }
    for (const fraction of [.47, .83, 1]) beam([hinge - 3, top + 32, z], p(length * fraction, 4, z), .125, .13, graphite);
    detail(() => {
      for (const y of [1.28, 1.88]) beam(p(0, y, z + side * .73), p(length, y, z + side * .73), .082, .086, white);
      for (let j = 0; j < n * 2; j++) beam(p(j * 3, .46, z + side * .73), p(j * 3, 1.92, z + side * .73), .086, .09, white);
    });
    for (let i = 0; i < 3; i++) box(2, 1.66, 1.18, i === 1 ? white : red, ...p(length - 1 - i * 2, 0, z), 0, 0, angle);
    if (!angle) for (let i = 7; i < length; i += 13) {
      box(2.93, .54, 1.09, graphite, ...p(i, -.98, z));
      s.light(() => box(2.63, .28, 1.05, 0xf1fbff, ...p(i, -1.32, z)));
    }
    s.light(() => box(.84, .74, .84, 0xff3026, ...p(length, 4.78, z)));
  }
  beam(p(length, 0, -6), p(length, 0, 6), 1.12, 1.16, paint);
  beam(p(length, 4.1, -6), p(length, 4.1, 6), .79, .84, paint);
}

function quayCrane(parent, materials, gauge, paint, raised, working) {
  const s = structure(parent, materials), { box, beam, cyl, detail } = s;
  const half = gauge / 2, top = 61.5, apex = top + 32, house = paint === ochre ? navy : white;
  for (const side of sides) {
    const z = side * 9.5;
    for (const dir of sides) {
      const x = dir * half, upper = x - dir * 2;
      box(2.1, 1.75, 12, paint, x, 2.16, z);
      box(2.76, 2.16, 5.2, paint, x, 3.94, z);
      detail(() => {
        const outside = x + dir * 1.4;
        box(.16, 1.86, 4.93, graphite, outside, 3.98, z);
        for (let j = -2; j <= 2; j++) box(.21, 1.91, .44, safety, outside, 3.98, z + j * .89, .44);
        box(2.87, .21, 5.47, steel, x, 5.09, z);
        box(.27, 1.6, .35, graphite, x + dir * 1.27, 5.97, z + side * 2.37);
      });
      s.light(() => box(.38, .43, .39, 0xffae29, x + dir * 1.27, 6.91, z + side * 2.37));
      for (let j = 0; j < 4; j++) {
        const v = z - 4.5 + j * 3;
        cyl(.87, .87, .86, graphite, 10, x, 1, v, 0, 0, Math.PI / 2);
        detail(() => cyl(.48, .48, 1.1, steel, 8, x, 1, v, 0, 0, Math.PI / 2));
      }
      beam([x, 3.5, z], [x, 17.8, z], 2.28, 2.47, paint);
      beam([x, 17.8, z], [upper, top, side * 5.2], 2.1, 2.21, paint);
      beam([x, 17.8, z], [upper, 30, side * 8.4], 1.38, 1.36, paint);
      beam([x, 17.8, z], [x, 17.8, 0], 2.27, 2.96, paint);
      beam([x, 17.8, z], [x, 26.4, side * .22], .76, .77, paint);
      beam([upper, top, side * 5.2], [x, 26.4, side * .22], .54, .58, paint);
      box(2.54, .54, 2.45, white, x, 6.4, z);
      box(2.12, .51, 1.18, graphite, x, 17.12, z + side * 1.7);
      s.light(() => box(1.95, .76, .86, 0xffde9d, x, 16.59, z + side * 1.99, -side * .66));
    }
    const a = side * 5.2;
    beam([-half, 17.8, z], [half, 17.8, z], 1.65, 1.86, paint);
    beam([-half, 17.8, z], [half - 1, 41, side * 7.3], .94, 1, paint);
    beam([half, 17.8, z], [-half + 1, 41, side * 7.3], .94, 1, paint);
    beam([-half + 1, 41, side * 7.3], [half - 1, 41, side * 7.3], 1.09, 1, paint);
    beam([-half + 1, 41, side * 7.3], [half - 2, top, a], .84, .93, paint);
    beam([half - 2, top, a], [half - 3, apex, a], 1.74, 1.91, paint);
    beam([-half + 2, top, a], [half - 3, apex, a], 1.17, 1.18, paint);
    beam([half - 3, apex, a], [-43, top + 4, a], .61, .65, paint);
    beam([half - 3, apex, a], [-43, top + 6, a + side], .16, .15, graphite);
    box(half + 45, 1.63, 1.68, paint, (half - 45) / 2, top, a);
    box(half + 45, .96, .91, paint, (half - 45) / 2, top + 4, a);
    for (let i = -44; i < half - 4; i += 5) beam([i, top, a], [i + 5, top + 4, a], .5, .47, paint);
    box(3.21, 2.2, 2, red, half - 3, apex, a);
    s.light(() => {
      box(.81, .89, .81, 0xff281d, half - 3, apex + 1.32, a);
      for (let x = -42; x < half; x += 13) box(2.41, .58, .98, 0xd7ebff, x, top - 1.07, a + side * .56);
    });
  }
  box(2.18, 1.74, 12, paint, half - 3, apex, 0);
  box(19, 9.4, 10.1, house, -28, top + 5.47, 0);
  box(20, .52, 11.6, white, -28, top + 10.36, 0);
  box(12, 4.3, 7.7, steel, -31, top + 12.38, 0);
  for (const sign of sides) {
    box(16, 1.4, .24, glass, -28, top + 8.4, sign * 5.15);
    s.light(() => {
      for (const x of [-34, -31, -25, -22]) box(2.4, 1.15, .12, 0xffdd94, x, top + 8.4, sign * 5.29);
    });
    detail(() => {
      for (let i = -35; i <= -21; i++) box(.21, 3, .2, 0x97a8af, i, top + 5.9, sign * 5.15);
      box(23, .3, 1.63, steel, -29, top + 3.67, sign * 6.4);
      box(23, .11, .13, safety, -29, top + 4.98, sign * 7.13);
      for (let j = -40; j < -17; j += 2) box(.1, 1.3, .12, safety, j, top + 4.32, sign * 7.13);
    });
  }
  box(1.24, top - 4, 1.37, paint, -half - 2.03, top / 2, 9.5);
  detail(() => stairs(s, -half - 2.1, 9.5, top - 2));
  boom(s, half, top, 68, raised ? 74 * rad : 0, paint, house);
  if (!working) {
    box(5.5, 2.63, 10.3, steel, 1.2, 60.38, 0);
    for (const side of sides) box(.1, 6, .1, graphite, 1.2, 56.5, side * 4);
    box(2.6, .95, 12.3, safety, 1.2, 53.5, 0);
  }
  for (const sign of sides) {
    box(2.93, .49, 1.6, graphite, -6, top - .95, sign * 5.4);
    s.light(() => box(2.65, .25, 1.45, 0xfff5dc, -6, top - 1.28, sign * 5.4));
  }
  s.finish();
}

function railPlan(rail, placements) {
  const [[x, z], [u, v]] = rail.line;
  const bearing = Math.atan2(u - x, z - v) / rad, local = frame(0, 0, -bearing);
  const stations = [], tallShips = [];
  for (const ship of placements) {
    const pick = pickups[ship.model];
    if (!pick || !(ship.berth === rail.id || ship.berth.startsWith(rail.id + '-'))) continue;
    if (ship.height + WATER > 56) tallShips.push({ centre: -local(ship.x - x, ship.z - z)[1], extent: ship.length / 2 + 7 });
    const [a, b] = frame(ship.x, ship.z, ship.bearing)(pick[0], pick[2]);
    const [across, along] = local(a - x, b - z);
    if (-along < rail.min || -along > rail.max || across > 80) continue;
    stations.push({ at: -along, start: [across, WATER + pick[1]] });
  }
  const count = { sud: 12, prat: 15, alvarez: 3 }[rail.id] ?? 2;
  for (let j = 0; j < count; j++) {
    const at = rail.min + (rail.max - rail.min) * (j + .5) / count;
    if (stations.every(q => Math.abs(q.at - at) > 40)) stations.push({ at, obstructed: tallShips.some(q => Math.abs(q.centre - at) < q.extent) });
  }
  return { bearing, stations: stations.sort((a, b) => a.at - b.at) };
}

export function* buildCranes(root, materials, layout, placements) {
  const moves = [];
  for (const rail of layout.craneRails) {
    const { bearing, stations } = railPlan(rail, placements);
    const parent = group(root, ...rail.line[0], bearing);
    const models = new Map();
    for (const [i, { at, start, obstructed }] of stations.entries()) {
      const paint = rail.id === 'prat' ? red : rail.id === 'sud' && (i < 3 || i > 8) ? ochre : sky;
      const raised = !start && (obstructed || i % 3 !== 1), key = `${paint}-${raised}-${!!start}`;
      const crane = group(parent, 0, -at);
      crane.name = 'quay-crane';
      if (!models.has(key)) {
        const model = group(crane);
        quayCrane(model, materials, rail.gauge, paint, raised, !!start);
        models.set(key, model);
        yield;
      } else crane.add(models.get(key).clone());
      if (start) moves.push(transfer(crane, materials, { start, end: [0, 1.35], lift: 50, height: 60, offset: Math.floor(at) % 120 }));
    }
  }
  return moves;
}
