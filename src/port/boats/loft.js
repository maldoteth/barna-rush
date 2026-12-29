import { mirror } from '../../kit.js';
import { curve, ease, mix, sheet } from './lines.js';

/**
 * A hull drawn from measured half breadths, for boats whose shape the formulas of lines() do not meet. It answers like lines(), so shell, deck, bulwark, strake and inlay work on it.
 * t runs from 0 at the stem to 1 at the stern. `z0`, `z1` ends at the waterline; `sheer` [[t, y]]; `bow`, `aft` [[y, dz]] shift the ends at height y;
 * `levels` heights as shares of the sheer, from 0 to 1, each with its half breadths [[t, x]] in `breadths`; `depth` of the body under water; `bilge` 1 for a V, 2 for a round bottom;
 * `stem` least half breadth; `grip` above 1 keeps the shifts of the ends near the ends; `count` stations of the near version, `farCount` of the far one, `breaks` further values of t that must be stations.
 */
export function loft({ z0, z1, sheer, bow = 0, aft = 0, levels, breadths, depth = .8, bilge = 2.2, stem = .1, grip = 1, count = 44, farCount = 14, breaks = [] }, far) {
  const top = curve(sheer), fore = curve(bow), after = curve(aft), rows = breadths.map(curve), stations = [];
  for (let i = 0; i <= (far ? farCount : count); i++) stations.push((i / (far ? farCount : count)) ** 1.25);
  for (const t of breaks) if (!stations.some(s => Math.abs(s - t) < .002)) stations.push(t);
  stations.sort((a, b) => a - b);
  const sections = stations.map(t => curve(levels.map((l, i) => [l * top(t), Math.max(stem, rows[i](t))]))), waters = stations.map((_, i) => sections[i](0));
  const at0 = (i, y) => { if (y >= 0) return sections[i](y); const d = depth * ease(-.02, .22, stations[i]) * ease(1.06, .8, stations[i]); return d < .01 ? stem * .4 : waters[i] * Math.max(0, 1 - Math.min(1, -y / d) ** bilge); };
  const place = t => { let i = 0; while (i < stations.length - 2 && t > stations[i + 1]) i++; return [i, (t - stations[i]) / (stations[i + 1] - stations[i])]; };
  const halfAt = (t, y) => { const [i, u] = place(t); return mix(at0(i, y), at0(i + 1, y), u); }, sheerAt = t => { const [i, u] = place(t); return mix(top(stations[i]), top(stations[i + 1]), u); };
  const zAt = (t, y) => grip === 1 ? mix(z0 + fore(y), z1 + after(y), t) : mix(z0, z1, t) + fore(y) * (1 - t) ** grip + after(y) * t ** grip;
  const tAt = (z, y) => { if (grip === 1) { const a = z0 + fore(y), b = z1 + after(y); return Math.max(0, Math.min(1, (z - a) / (b - a))); } let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (zAt(m, y) < z) a = m; else b = m; } return (a + b) / 2; }, at = (t, y) => [halfAt(t, y), y, zAt(t, y)];
  const out = (t, y) => { const e = .004, a = at(Math.max(0, t - e), y), b = at(Math.min(1, t + e), y), c = at(t, y - .03), d = at(t, y + .03), u = b.map((v, k) => v - a[k]), v = d.map((w, k) => w - c[k]), n = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...n) || 1, s = n[0] < 0 ? -1 : 1; return n.map(q => q * s / l); };
  return { spec: { z0, z1 }, far, sheer: sheerAt, sheerTrue: top, halfAt, zAt, tAt, at, out, stations, depth, half: Math.max(...stations.map(rows.at(-1))) };
}

/**
 * The skin of a lofted hull in bands whose edges may rise and fall along the boat, with the same bands across its stern. `bands` from the keel up: { from, to: heights as functions of t, hex, slot, rows }.
 * `bulge` rounds the stern outward by that many metres.
 */
export function plank(b, h, bands, { bulge = 0 } = {}) {
  for (const { from, to, hex, slot = 'gel', rows = 1 } of bands) {
    const n = b.far ? Math.min(rows, 2) : rows, ys = Array.from({ length: n + 1 }, (_, i) => t => mix(from(t), to(t), i / n)); b.add(slot, mirror(sheet(ys.map(y => h.stations.map(t => h.at(t, Math.min(y(t), h.sheer(t))))), hex, true)));
    const m = b.far ? 2 : 10; b.add(slot, sheet(ys.map(y => { const [x, q, z] = h.at(1, y(1)); return Array.from({ length: m + 1 }, (_, j) => { const u = j / m * 2 - 1; return [x * u, q, z + bulge * (1 - u * u) * Math.min(1, x)]; }); }), hex), sheet(ys.map(y => { const [x, q, z] = h.at(1, y(1)); return Array.from({ length: m + 1 }, (_, j) => { const u = j / m * 2 - 1; return [x * u, q, z + bulge * (1 - u * u) * Math.min(1, x)]; }); }), hex, true));
  }
}

/** Closes the narrow gap between the two halves of a hull at its stem, or at its sternpost with `end` 1. `bands` from below: [from y, to y, slot, hex]. */
export function post(b, h, bands, end = 0) { for (const [low, high, slot, hex] of bands) { const n = b.far ? 1 : 6; b.add(slot, sheet(Array.from({ length: n + 1 }, (_, i) => { const y = mix(low, high, i / n), [x, , z] = h.at(end, y); return [[-x, y, z], [x, y, z]]; }), hex, end === 0)); } }
