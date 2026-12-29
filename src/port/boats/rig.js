import { mirror, rod, cyl, box } from '../../kit.js';
import { mix, sheet, pipe } from './lines.js';
import { STEEL } from './outfit.js';

const twice = mirror;

/**
 * Mast, boom, stays and furled sails of a sloop. `z` place of the mast, `foot` its height on deck, `top` height of the masthead above the water;
 * `r` half breadth of the mast; `spreaders` pairs; `chain` [x, y, z] where the shrouds meet the deck; `stem` [y, z] of the forestay, `aft` [x, y, z] of the split backstay;
 * `boom` { y, long }; `inner` [y, z] of an inner forestay. From afar the mast is drawn wider, so that it does not vanish.
 */
export function rig(b, { z, foot, top, r = .1, spreaders = 2, chain, stem, aft, boom, inner, hex = 0xdfe1e2, slot = 'gel', cover = 0xffffff, coverSlot = 'canvas', genoa = 0xf1efe8, strip = 0xffffff, stripSlot = 'canvas', rake = .012, fractional = 0, sweep = .35, radar, bare = false, roll = .82 }) {
  const lean = y => (y - foot) * rake, at = y => [0, y, z + lean(y)], wide = b.far ? 2.1 : 1, tall = top - foot;
  const oval = (y, k) => Array.from({ length: (b.far ? 4 : 10) + 1 }, (_, i, { length } = { length: (b.far ? 4 : 10) }) => { const a = i / length * Math.PI * 2; return [Math.cos(a) * r * .72 * k * wide, y, z + lean(y) + Math.sin(a) * r * 1.25 * k * wide]; });
  const levels = b.far ? [[foot, 1], [top, .8]] : [[foot, 1], [foot + tall * .7, 1], [top - .02, .72], [top, .01]];
  b.add(slot, sheet(levels.map(([y, k]) => oval(y, k)), hex, true, true));
  const hang = fractional ? top - tall * fractional : top - .12;
  const spread = Array.from({ length: spreaders }, (_, i) => { const y = foot + tall * (i + 1) / (spreaders + 1) * .98, x = chain[0] * mix(.94, .58, i / Math.max(1, spreaders)); return { y, x, z: z + lean(y) + x * sweep }; });
  for (const s of spread) b.add(slot, twice(b.far ? rod([0, s.y, z + lean(s.y)], [s.x, s.y + .05, s.z], .05, hex, .05, 3) : pipe([[0, s.y, z + lean(s.y)], [s.x, s.y + .06, s.z]], u => .04 - .015 * u, hex, 5)));
  const wire = (p, q, w = .007) => b.add('chrome', rod(p, q, w, 0xaeb3b6, w, 3)), pair = (p, q, w) => { wire(p, q, w); wire([-p[0], p[1], p[2]], [-q[0], q[1], q[2]], w); };
  const forestay = [[0, stem[0], stem[1]], [0, hang, z + lean(hang) - r]];
  const cloth = (path, w, hexA) => { b.add(b.far ? 'gel' : 'cloth', pipe(Array.from({ length: b.far ? 2 : 14 }, (_, i, n = b.far ? 1 : 13) => path[0].map((q, k) => mix(q, path[1][k], .035 + .925 * i / n))), u => w * (b.far ? 1.7 : 1) * (.55 + .75 * Math.sin(Math.min(1, u * 1.25 + .12) * Math.PI * .82)) * (1 - .55 * u), hexA, b.far ? 3 : 8, true)); };
  if (!bare) { cloth(forestay, r * roll, genoa); if (!b.far) b.add(stripSlot, spiral(forestay, r * roll, strip)); }
  if (inner) { const p = [[0, inner[0], inner[1]], [0, foot + tall * .72, z + lean(foot + tall * .72) - r]]; cloth(p, r * .55, genoa); }
  if (!b.far) {
    wire(...forestay, .01); let from = [chain[0], chain[1], chain[2]];
    for (const s of spread) { const tip = [s.x, s.y + .06, s.z]; pair(from, tip, .009); pair(s === spread[0] ? [chain[0] * .92, chain[1], chain[2]] : [spread[spread.indexOf(s) - 1].x, spread[spread.indexOf(s) - 1].y + .06, spread[spread.indexOf(s) - 1].z], [r * .5, s.y - .12, z + lean(s.y)], .007); from = tip; }
    pair(from, [r * .4, hang, z + lean(hang)], .009);
    if (aft) { const m = [0, mix(aft[1], top, .3), mix(aft[2], z + lean(top), .3)]; wire(m, [0, top - .05, z + lean(top) + r], .008); pair([aft[0], aft[1], aft[2]], m, .007); }
    b.add('gel', cyl(.025, .025, .5, hex, 5, 0, top + .25, z + lean(top)), rod([0, top + .02, z + lean(top)], [0, top + .1, z + lean(top) - .55], .008, 0x2b2e31, .008, 3)); b.add('glow', cyl(.035, .035, .07, 0xfff4dc, 6, 0, top + .05, z + lean(top) + .08));
  } else if (aft) b.add('gel', rod([0, aft[1], aft[2]], [0, top - .05, z + lean(top)], .022, 0xa9afb2, .022, 3));
  if (boom) {
    const g = z + lean(boom.y) + r * 1.2, end = g + boom.long, rise = boom.rise ?? .12; b.add(slot, b.far ? rod([0, boom.y, g], [0, boom.y + rise, end], .1, hex, .1, 4) : pipe([[0, boom.y, g], [0, boom.y + rise, end]], .085, hex, 8, true));
    if (!bare) { const n = b.far ? 3 : 16, m = b.far ? 4 : 10, big = boom.pack ?? .3, rows = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, h = big * (1.5 - .75 * u) * (i === 0 || i === n ? .7 : 1), w = big * (.52 - .2 * u) * (i === n ? .6 : 1), sag = Math.sin(u * 27) * .012; return Array.from({ length: m + 1 }, (_, j) => { const a = j / m * Math.PI * 2; return [Math.cos(a) * w * (Math.sin(a) > 0 ? 1 - .45 * Math.sin(a) : 1), boom.y + rise * u + .02 + h * .5 + Math.sin(a) * h * .5 + sag, g + .1 + u * (boom.long - .25)]; }); });
      const face = (row, w) => row.map(() => [0, row[0][1], row[0][2] + w]); b.add(coverSlot, sheet([face(rows[0], 0), ...rows, face(rows[n], 0)], cover, false, true));
      if (!b.far) for (const u of [.25, .55, .85]) pair([big * .3, boom.y + rise * u + big * .9, g + .1 + u * boom.long], [r * .5, foot + tall * .52, z + lean(foot + tall * .52)], .005); }
    b.near(slot, () => pipe([[0, foot + .12, z + r], [0, boom.y - .05 + rise * .3, g + boom.long * .3]], .035, hex, 6)); b.near('cloth', () => [-.12, .12].map(x => rod([x, boom.y + rise * .75 - .05, g + boom.long * .72], [x * 3, foot + .05, g + boom.long * .72], .012, 0xe7e3d6, .012, 4)));
  }
  if (radar) { b.add('gel', cyl(.24, .26, .2, 0xf2f1ec, b.far ? 6 : 14, 0, foot + tall * .36, z + lean(foot + tall * .36) - r - .3), box(.08, .06, .4, hex, 0, foot + tall * .36 - .12, z + lean(foot + tall * .36) - r - .12)); }
  return { at, spread };
}

/** The coloured strip that shows as a spiral on a rolled headsail. */
function spiral(path, w, hex) { const rows = []; for (let i = 0; i <= 60; i++) { const u = .05 + .9 * i / 60, c = path[0].map((q, k) => mix(q, path[1][k], u)), a = i * .82, s = w * (.55 + .75 * Math.sin(Math.min(1, u * 1.25 + .12) * Math.PI * .82)) * (1 - .55 * u) * 1.06; rows.push([-.55, 0, .55].map(d => [c[0] + Math.cos(a + d) * s, c[1] + d * .16, c[2] + Math.sin(a + d) * s])); } return sheet(rows, hex, true); }

/** A cloth hood over the companionway: from z0 (low, forward) to z1 (open, aft). */
export function hood(b, { z0, z1, y, half, high = .85, slot = 'canvas', hex = 0xffffff, window = true }) {
  const n = b.far ? 3 : 7, m = b.far ? 6 : 14, arch = (u, k = 1) => Array.from({ length: m + 1 }, (_, j) => { const a = j / m * Math.PI, h = high * Math.sin(Math.min(1, u * 1.15) * Math.PI / 2) ** .8, w = half * mix(.86, 1, u); return [-Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .55 * w * k, y + Math.sin(a) ** .55 * h * k, mix(z0, z1, u)]; });
  const rows = Array.from({ length: n + 1 }, (_, i) => arch(i / n)); b.add(slot, sheet(rows, hex, true)); if (b.far) return;
  b.add(slot, sheet(rows.map(r => r.map(([x, yy, z]) => [x * .985, yy - .012, z])), hex)); b.add('chrome', pipe(arch(1, .985), .014, STEEL, 5), pipe(arch(.55, .97), .012, STEEL, 5));
  if (window) { const glass = (a, c) => sheet([.12, .32, .52].map(u => arch(u).slice(a, c).map(([x, yy, z]) => [x * 1.008, yy + .012, z - .006])), 0x0b0d0f, true); b.add('pane', glass(3, 7), glass(8, 12)); }
}
/** A flat awning on bows of steel tube. */
export function bimini(b, { z0, z1, y, foot, half, slot = 'canvas', hex = 0xffffff, camber = .14 }) {
  const n = b.far ? 1 : 6, m = b.far ? 2 : 8, row = (u, d = 0) => Array.from({ length: m + 1 }, (_, j) => { const x = (j / m * 2 - 1); return [x * half, y + camber * (1 - x * x) - .1 * (2 * u - 1) ** 2 - d, mix(z0, z1, u)]; }), R = d => Array.from({ length: n + 1 }, (_, i) => row(i / n, d));
  b.add(slot, sheet(R(0), hex, true), sheet(R(.015), hex)); if (b.far) return;
  const mid = (z0 + z1) / 2; for (const [u, z] of [[0, mid - .1], [.5, mid], [1, mid + .1]]) { const top = row(u, .02); b.add('chrome', pipe([[-half, foot, z], ...top, [half, foot, z]], .014, STEEL, 5)); }
}
