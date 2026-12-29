import { H } from '../../land.js';
import { frame, group, structure, sides, white, glass, steel, graphite } from './structure.js';
import { transfer } from './transfer.js';

const blue = 0x3577a7, orange = 0xce522c, yellow = 0xe9b544;

function gantry(model, materials, kind, half) {
  const rail = kind === 'rail', auto = kind === 'asc', top = rail ? 17 : auto ? 22 : 19;
  const paint = auto ? blue : rail ? orange : yellow;
  const s = structure(model, materials), { box, cyl, beam, detail } = s;
  const reach = half * 2 + (rail ? 15 : 2);
  for (const sign of sides) {
    const x = sign * half;
    box(1.37, 1.24, 17.4, paint, x, 1.91, 0);
    box(reach, 1.92, 1.45, paint, 0, top, sign * 5.3);
    box(reach, .28, 1.71, steel, 0, top + 1.09, sign * 5.3);
    box(reach, .1, .12, white, 0, top + 2.24, sign * 6);
    for (const d of sides) {
      box(1.23, top - 2, 1.4, paint, x, top / 2 + 1, d * 5.32);
      beam([x, 2, d * 7.6], [x, top, -d * 5.31], .54, .58, paint);
      box(1.92, 1.41, 4.65, graphite, x, 1.41, d * 6.34);
      detail(() => {
        for (const side of sides) cyl(.84, .84, 1.12, graphite, 9, x, .96, d * 6.34 + side * 1.25, 0, 0, Math.PI / 2);
      });
    }
    box(1.72, 1.41, 13, paint, x, top, 0);
    s.light(() => box(.35, .43, .37, 0xff9f36, x, top + 1.49, 5.29));
    detail(() => {
      for (let i = 0; i < reach; i += 3) box(.1, 1.21, .1, white, i - reach / 2, top + 1.71, sign * 6);
      for (let i = 0; i < top - 1; i += .54) box(.88, .068, .17, steel, x, 1.5 + i, 6.19);
    });
  }
  box(2.31, 3.12, 4.96, white, half, top + 2.52, -1.14);
  if (!auto) {
    box(2.38, 2.9, 2.31, white, half, top - 3.83, -6.68);
    box(2.51, 1.98, 2.46, glass, half, top - 3.86, -6.68);
  }
  s.finish();
}

function railYards(root, materials) {
  for (const [x, z, bearing, half, count] of [[-538.03, 3651.53, 28.57, 15.3, 2], [-2162.8, 8160.65, 36.82, 21.5, 4]]) {
    const place = frame(x, z, bearing);
    for (let i = 0; i < count; i++) {
      const [a, b] = place(0, (i - (count - 1) / 2) * 157);
      const parent = group(root, a, b, bearing, b < 7620 ? H(a, b) : 0);
      gantry(parent, materials, 'rail', half);
      const s = structure(parent, materials);
      const offset = (i - 1) * 5.4;
      s.box(4.5, 1.89, 11.6, white, offset, 17, 0);
      for (const side of sides) s.box(.1, 7.6, .14, graphite, offset, 12.52, side * 4.87);
      s.box(2.5, .76, 12.12, yellow, offset, 8.57, 0);
      s.finish();
    }
  }
}

export function buildGantries(root, materials, layout) {
  const moves = [], models = new Map();
  for (const [i, slot] of layout.slots.entries()) {
    const auto = slot.id.startsWith('prat-');
    const working = slot.id === 'sud-148-165' || slot.id === 'prat-55-280';
    if (!auto && !working && (!slot.id.startsWith('sud-') || i % 9 !== 0)) continue;
    const half = slot.rows * 1.32 + 1.78;
    const place = frame(slot.x, slot.z, slot.bearing);
    const span = (slot.bays - 1) * 12.5;
    const key = `${auto}-${half}`;
    const positions = auto ? [-span * .39, working ? span / 2 : span * .37] : [working ? span / 2 : 0];
    for (const d of positions) {
      const parent = group(root, ...place(0, d), slot.bearing);
      parent.name = 'yard-gantry';
      if (!models.has(key)) {
        const model = group(parent);
        gantry(model, materials, auto ? 'asc' : 'rtg', half);
        models.set(key, model);
      } else parent.add(models.get(key).clone());
      if (working && d > 0) {
        const x = (slot.rows - 1) * 1.32;
        moves.push(transfer(parent, materials, { start: [-x, .12], end: [x, .12], height: auto ? 21 : 18, lift: auto ? 14 : 11, offset: i, yard: true }));
      } else {
        const s = structure(parent, materials);
        const x = slot.rows === 10 ? -3.96 : 2.64;
        s.box(4.8, 1.4, 11.6, white, x, auto ? 22 : 19, 0);
        s.box(2.47, 1, 12.16, yellow, x, auto ? 19 : 16, 0);
        for (const dz of sides) s.box(.12, 2.61, .14, graphite, x, auto ? 20.5 : 17.5, dz * 4.9);
        s.finish();
      }
    }
  }
  railYards(root, materials);
  return moves;
}
