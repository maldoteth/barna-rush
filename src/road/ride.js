import { clamp, lerp } from '../data.js';
import { KERB } from '../ground.js';
import { DROP } from './kerb.js';

export function ramp(tile, x, z) {
  for (const r of tile.ramps || []) {
    const dx = x - r.x, dz = z - r.z, across = Math.abs(dx * r.tx + dz * r.tz), back = dx * r.nx + dz * r.nz;
    if (across > DROP.half + DROP.flare || back < -.4 || back > DROP.to) continue;
    const flare = clamp((across - DROP.half) / DROP.flare, 0, 1), slope = clamp((back - DROP.from) / (DROP.to - DROP.from), 0, 1);
    return back < 0 ? 0 : lerp(DROP.low, KERB, lerp(flare, 1, slope));
  }
  return null;
}

/** Near the step, follow the stone rather than the half-metre cells. The left normal points onto the pavement. */
export function wheelHeight(S, x, z) {
  const h = S.height(x, z), T = S.g.tile, tile = S.g.tiles.get(Math.floor(x / T) + ',' + Math.floor(z / T));
  if (!tile || h !== 0 && h !== KERB) return h;
  const drop = ramp(tile, x, z); if (drop !== null) return drop;
  let nearest = .4, y = h;
  for (const l of tile.kerbs) for (let k = 2; k < l.length; k += 2) {
    const a = l[k - 2], b = l[k - 1], c = l[k], d = l[k + 1];
    if (x < Math.min(a, c) - nearest || x > Math.max(a, c) + nearest || z < Math.min(b, d) - nearest || z > Math.max(b, d) + nearest) continue;
    const dx = c - a, dz = d - b, q = (x - a) * dx + (z - b) * dz, len = dx * dx + dz * dz;
    if (!len || q < 0 || q > len) continue;
    const side = ((z - b) * dx - (x - a) * dz) / Math.sqrt(len);
    if (Math.abs(side) < nearest) { nearest = Math.abs(side); y = side < 0 ? 0 : KERB; }
  }
  return y;
}

/** Sweep the front contact point over the drawn kerbs. t is the fraction of this step, across the sine of the approach angle. */
export function kerbCrossing(S, x, z, X, Z) {
  const dx = X - x, dz = Z - z, T = S.g.tile;
  if (!dx && !dz) return null;
  for (let i = Math.floor(Math.min(x, X) / T); i <= Math.floor(Math.max(x, X) / T); i++) for (let j = Math.floor(Math.min(z, Z) / T); j <= Math.floor(Math.max(z, Z) / T); j++) {
    const tile = S.g.tiles.get(i + ',' + j); if (!tile) continue;
    for (const l of tile.kerbs) for (let k = 2; k < l.length; k += 2) {
      const a = l[k - 2] - x, b = l[k - 1] - z, ex = l[k] - l[k - 2], ez = l[k + 1] - l[k - 1], det = dx * ez - dz * ex;
      if (Math.abs(det) < 1e-9) continue;
      const t = (a * ez - b * ex) / det, u = (a * dz - b * dx) / det;
      if (t <= 0 || t > 1 || u < 0 || u > 1) continue;
      const px = x + dx * t, pz = z + dz * t, scale = Math.sign(det) / Math.hypot(ex, ez), nx = ez * scale, nz = -ex * scale;
      if (ramp(tile, px, pz) !== null) continue;
      const from = S.surface(px - nx * .65, pz - nz * .65), to = S.surface(px + nx * .65, pz + nz * .65);
      if (from < 0 || to < 0 || (from === 0) === (to === 0)) continue;
      return { t, up: from === 0, across: (dx * nx + dz * nz) / Math.hypot(dx, dz), turn: Math.sign(dz * nx - dx * nz) };
    }
  }
  return null;
}
