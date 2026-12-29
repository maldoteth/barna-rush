import { box, compile, cyl, lathe, merge, mirror, plate, prism, skin, FINISH, materials } from '../../kit.js';
import { CAT } from '../../models/index.js';
import { pack, slim } from '../../slim.js';
import { DentCrowd } from '../dents.js';
import { vinyl } from './vinyl.js';

const CARBON = 0x171c23, SILVER = 0xe9ebed, HALF = Math.PI / 2;
const KITS = {
  nit:    { chop: .14, rake: .21, flare: .05, spokes: 8, split: true, alloy: 0xe2af55, accent: 0xffc753, wing: .12, pipes: [-.64, .64] },
  corall: { chop: .10, rake: .02, flare: .07, spokes: 9, alloy: 0xfff9ec, accent: 0xfffaf0, wing: .06, pipes: [-.09, .09] },
  brasa:  { chop: 0, rake: 0, flare: .085, spokes: 6, alloy: 0x686b78, accent: 0x19e4d7, wing: .145, pipes: [-.61] },
  pols:   { chop: .04, rake: 0, flare: .075, spokes: 5, split: true, alloy: SILVER, accent: 0xf21e34, wing: .29, pipes: [-.64, -.51, .51, .64] },
  seda:   { chop: .13, rake: -.17, flare: .045, spokes: 5, alloy: 0xffc889, accent: 0xffdfa0, wing: .045, pipes: [.53, .68] },
  ona:    { chop: .10, rake: .14, flare: .055, spokes: 7, sweep: .078, alloy: SILVER, accent: 0x39e8f4, wing: .09, pipes: [] },
  fletxa: { chop: .12, rake: -.13, flare: .09, spokes: 5, alloy: 0x474852, accent: 0xbbf42d, wing: .41, pipes: [.6] },
};

function rims({ r, track, spokes, alloy, split, sweep = 0, accent }) {
  const R = r - .048, face = track + .014;
  const ring = (profile, color) => lathe(profile.reverse(), color, 48, face, 0, 0, 0, 0, -HALF);
  const parts = [
    ring([[R - .038, -.145], [R - .03, -.036], [R - .026, -.031], [R - .018, -.03], [R - .017, -.009], [R - .012, -.002], [R, 0], [R + .003, -.004], [R + .003, -.018]], SILVER),
    ring([[R - .036, -.036], [R - .027, -.032], [R - .026, -.026], [R - .018, -.027]], alloy),
    ring([[R - .015, -.002], [R - .011, -.001]], accent),
    cyl(.065, .072, .034, alloy, 24, face - .049, 0, 0, 0, 0, HALF),
    cyl(.033, .031, .012, CARBON, 20, face - .029, 0, 0, 0, 0, HALF),
    cyl(.021, .021, .003, accent, 20, face - .022, 0, 0, 0, 0, HALF),
  ];
  for (let i = 0; i < spokes; i++) {
    const angle = 2 * Math.PI * i / spokes;
    for (const fork of split ? [-1, 1] : [0]) {
      const w = split ? .015 : .17 / spokes, t = fork * .057 + sweep;
      const blade = plate([[-w, .037], [-w * .72 + t, R - .018], [w * .84 + t, R - .018], [w, .062], [w, .037]], .027, alloy, [], .004);
      blade.rotateY(-HALF).rotateZ(-.13).translate(face - .051, 0, 0).rotateX(angle); parts.push(blade);
    }
    parts.push(cyl(.007, .007, .012, SILVER, 6, face - .027, .048, 0, 0, 0, HALF).rotateX(angle));
  }
  return slim(merge(mirror(parts)));
}

function aero({ front, back, r, w, L, track, wing, accent, pipes, chop, rake, flare }, far) {
  const paint = [], trim = [], matte = [], metal = [], side = [], dark = [];
  const a = front + r + .02, b = back - r - .02, edge = track + .02;
  const strake = (loop, width, color, x) => plate(loop, width, color).rotateY(-HALF).translate(x, 0, 0);
  side.push(strake([[a, .13], [a + .045, .30], [a + .21, .22], [b - .31, .22], [b - .06, .34], [b, .14]], .13, 0xffffff, edge - .075));
  dark.push(strake([[a, .09], [a, .14], [b - .29, .14], [b - .03, .22], [b, .10]], .16, CARBON, edge - .051));
  for (const dir of [-1, 1]) {
    const end = L * .5, start = (dir < 0 ? -front : back) + r + .018;
    const arc = (reach, width, y, rise = 0) => {
      const half = [[0, 1], [.28, .98], [.47, .92], [.59, .83], [.69, .72], [.79, .58], [.88, .43], [.95, .26], [.992, .13], [1, 0]];
      const row = half.map(([u, f]) => [u * width, y + rise * (1 - f), dir * (start + (end + reach - start) * f)]);
      return dir < 0 ? row.reverse() : row;
    };
    side.push(skin([arc(-.075, edge - .015, .116), arc(-.048, edge - .015, .146), arc(-.051, edge - .022, .172, .023), arc(-.091, edge - .049, .229, .071), arc(-.164, edge - .16, .251, .094)], 0xffffff));
    const half = arc(.035, edge + .005, 0).map(([x, , z]) => [x, z]);
    trim.push(prism([...half, ...half.slice().reverse().map(([x, z]) => [-x, z])], .085, .119, CARBON));
    if (!far) {
      dark.push(skin([arc(.037, edge + .006, .108), arc(.037, edge + .006, .117)], accent));
      dark.push(strake([[start, .12], [start + .13, .12], [start + .13, .139], [start, .228]].map(([z, y]) => [z * dir, y]), .024, CARBON, edge - .003));
    }
  }
  const short = L < 4.4, z = (short ? L * .5 - .27 + rake : L * .5 - .135), deck = (short ? (L < 4 ? 1.35 : 1.30) - chop : .94), y = deck + wing, span = edge - (wing < .10 ? .16 : .016);
  trim.push(strake([[z - .17, y], [z - .14, y + .02], [z + .14, y + .055], [z + .14, y + .037], [z - .10, y - .012]], span * 2, CARBON, 0));
  dark.push(strake([[z - .19, deck - .065], [z - .09, deck - .063], [z + .05, y + .02], [z - .035, y + .013]], .032, CARBON, span * .61));
  side.push(strake([[z - .153, y - .031], [z - .19, y + .026], [z + .15, y + .106], [z + .12, y - .01]], .02, 0xffffff, span));
  if (!far) {
    trim.push(box(span * 2, .012, .012, accent, 0, y + .057, z + .14));
    dark.push(strake([[z - .13, y + .014], [z + .10, y + .066], [z + .07, y + .04]], .004, CARBON, span + .011));
    for (const za of [front, back]) {
      const hoop = (radius, x) => Array.from({ length: 31 }, (_, i) => {
        const angle = -.39 + (Math.PI + .78) * i / 30;
        return [x, r - .03 + radius * Math.sin(angle), za + radius * Math.cos(angle)];
      });
      const R = r + .034;
      side.push(skin([hoop(R - .003, edge - .018), hoop(R, edge - .011), hoop(R + .017, edge - .01), hoop(R + .027, edge - .016), hoop(R + .052, w - .017), hoop(R + .066, w - .055)], 0xffffff));
      dark.push(skin([hoop(R - .006, edge - .112), hoop(R - .003, edge - .017)], CARBON));
      if (flare >= .07) for (let i = 0; i < 7; i++) {
        const angle = i * Math.PI / 6;
        dark.push(cyl(.006, .006, .006, 0x343338, 6, edge - .011, r - .03 + (R + .012) * Math.sin(angle), za + (R + .012) * Math.cos(angle), 0, 0, HALF));
      }
    }
    const tail = L * .5;
    matte.push(box(.84, .135, .12, 0x080a0b, 0, .185, tail - .057));
    for (let i = 0; i < 4; i++) matte.push(box(.84, .007, .01, 0x32353a, 0, .15 + i * .027, tail + .006));
    for (const x of [-.4, -.26, .26, .4]) matte.push(strake([[tail - .3, .075], [tail + .067, .071], [tail + .067, .191], [tail - .26, .19]], .018, CARBON, x));
    for (const x of pipes) {
      const size = pipes.length === 1 ? .085 : pipes.length > 2 ? .054 : .063, z = tail + .045 - x * x * .26;
      metal.push(lathe([[size, -.22], [size, .022], [size - .005, .029], [size - .009, .029], [size - .009, -.01]], SILVER, 24, x, .214, z, HALF));
      matte.push(cyl(size - .008, size - .008, .015, 0x030304, 24, x, .214, z + .011, HALF));
    }
  }
  paint.push(...mirror(side)); trim.push(...mirror(dark));
  const parts = { tint: paint, paint: trim, matte, metal };
  const list = Object.entries(parts).filter(([, shapes]) => shapes.length).map(([slot, shapes]) => ({ joint: 'root', slot, geo: merge(shapes), mat: materials()[slot] }));
  return pack({ list }).list;
}

function lower(geo, { front, back, r, chop, rake, flare }) {
  const { position: p, aM, color } = geo.attributes;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (!aM && y < .06) continue;
    const dz = z - (z < 0 ? front : back), d = Math.hypot(y - r, dz);
    if (aM && Math.abs(x) > .53 && d < r + .01) {
      const slot = aM.getW(i);
      if (slot === FINISH.paint[3]) color.setXYZ(i, .75, .018, .009);
      p.setX(i, x + Math.sign(x) * flare); continue;
    }
    const roof = Math.max(0, (y - .98) / .48), fender = Math.max(0, Math.min(1, (r + .21 - d) / .18));
    const drop = (.059 - .029 * fender) * Math.min(1, (1.45 - y) * 2.5);
    p.setXYZ(i, x + Math.sign(x) * flare * .52 * fender * Math.min(1, Math.abs(x) * 1.5), y - drop - chop * roof, z + rake * roof);
  }
  geo.computeBoundingBox(); geo.computeBoundingSphere(); return geo;
}

export async function tuned(T, kit, far = false) {
  const model = await compile(CAT[T.id], +far), near = T.fleet.a.c, [, r, front] = near.joints.front.at, back = near.joints.back.at[2];
  const lamps = model.list.filter(p => p.slot === 'glow');
  const base = pack({ ...model, list: model.list.filter(p => p.slot !== 'glow') });
  for (const p of lamps) base.list.push({ ...p, geo: slim(p.geo) });
  const spec = { ...KITS[kit], front, back, r, w: T.w, L: T.L, track: T.w - .03 + KITS[kit].flare };
  const wheel = !far && rims(spec), list = base.list.map(p => {
    if (p.joint === 'front' || p.joint === 'back') return { ...p, geo: wheel, mat: materials().metal };
    return { ...p, geo: lower(p.geo, spec), mat: p.slot === 'car' ? vinyl(kit) : p.mat };
  });
  list.push(...aero(spec, far));
  return { ...base, list };
}

export class Tuners {
  constructor(scene) { this.scene = scene; this.crowds = new Map(); }
  clear() { for (const crowd of this.crowds.values()) if (crowd) crowd.items.length = 0; }
  add(T, v, distance) {
    if (!T.fleet || distance > T.fleet.o.far) return;
    const far = distance > 75, id = far ? v.kit + ' far' : v.kit;
    if (!this.crowds.has(id)) {
      this.crowds.set(id, null);
      tuned(T, v.kit, far).then(c => this.crowds.set(id, new DentCrowd(this.scene, c, 8, T.L / 2, T.w))).catch(e => console.error('Cannot build ' + id, e));
    }
    const crowd = this.crowds.get(id) || this.crowds.get(far ? v.kit : v.kit + ' far');
    if (!crowd) { T.items.push(v); return; }
    v.dents = v.loose?.damage?.dents; crowd.items.push(v);
  }
  draw(t) {
    for (const c of this.crowds.values()) {
      if (!c || !c.items.length && !c.meshes[0].visible) continue;
      c.pose(t, true);
    }
  }
}
