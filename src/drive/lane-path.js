import { clamp } from '../data.js';
import { at, onWay } from '../play/ways.js';

const speed = (streets, e) => Math.min(streets.speed[e] || 30, streets.rank[e] >= 5 ? 30 : 50) / 3.6;

function smooth(points, radius) {
  return points.map((p, i) => {
    const r = Math.min(radius, i, points.length - i - 1);
    let x = 0, z = 0;
    for (let j = i - r; j <= i + r; j++) { x += points[j].x; z += points[j].z; }
    return { x: x / (2 * r + 1), z: z / (2 * r + 1), e: p.e };
  });
}

function roundCorners(points) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const dot = a.dx * b.dx + a.dz * b.dz;
    if (dot > .85) continue;
    const before = Math.max(0, i - 12), after = Math.min(points.length - 1, i + 11);
    const p = points[before], q = points[after], x = q.x - p.x, z = q.z - p.z;
    const turn = p.dx * q.dz - p.dz * q.dx;
    if (Math.abs(turn) < .35) continue;
    const incoming = clamp((x * q.dz - z * q.dx) / turn, 0, 15) * .55;
    const outgoing = clamp((p.dx * z - p.dz * x) / turn, 0, 15) * .55;
    for (let k = before + 1; k < after; k++) {
      const t = (k - before) / (after - before), s = 1 - t;
      const w = t * t * (3 - 2 * t), u = 3 * s * s * t * incoming, v = 3 * t * t * s * outgoing;
      points[k].x = p.x + w * x + u * p.dx - v * q.dx;
      points[k].z = p.z + w * z + u * p.dz - v * q.dz;
    }
  }
}

function clearance(lane, drive) {
  const shift = new Float32Array(lane.length), c = drive.body, S = drive.streets;
  for (let i = 1; i < lane.length - 1; i++) {
    const p = lane[i], a = lane[i - 1], b = lane[i + 1];
    const length = Math.hypot(b.x - a.x, b.z - a.z) || 1, fx = (b.x - a.x) / length, fz = (b.z - a.z) / length;
    p.dx = fx; p.dz = fz;
    const free = offset => drive.obstacles.still({ x: p.x - fz * offset, z: p.z + fx * offset, fx, fz, hl: c.hl + .3, hw: c.hw + .28 }).next().done;
    if (free(0)) continue;
    const max = Math.min(2.2, S.w[p.e] * (S.one[p.e] ? .5 : .25) - c.hw - .1);
    const offset = [-.55, .55, -1.1, 1.1, -1.65, 1.65, -2.2, 2.2].find(x => Math.abs(x) <= max && free(x));
    if (offset === undefined) continue;
    for (let j = Math.max(1, i - 10); j < Math.min(lane.length - 1, i + 11); j++) {
      const move = offset * (.5 + .5 * Math.cos(Math.PI * (i - j) / 11));
      if (Math.abs(move) > Math.abs(shift[j])) shift[j] = move;
    }
  }
  for (let i = 1; i < lane.length - 1; i++) {
    lane[i].x -= lane[i].dz * shift[i];
    lane[i].z += lane[i].dx * shift[i];
  }
}

/** A legal GPS route sampled in the same lanes used by city traffic. Distances here follow the rounded corners, not the street centre lines. */
export class LanePath {
  constructor(way, drive) {
    const { traffic, streets: S } = drive;
    const car = { t: traffic.types.findIndex(t => t.id === 'car_saloon'), lane: .5 };
    const raw = [], signals = [];
    const n = Math.max(1, Math.ceil(way.len)), step = way.len / n;
    for (let i = 0; i < way.cuts.length; i++) {
      const [m, e, reverse] = way.cuts[i], end = way.cuts[i + 1]?.[0] ?? way.len;
      const start = i ? 0 : way.startS, edge = 2 * e + (reverse ? 0 : 1);
      for (const q of S.sig.get(e) || []) {
        const distance = m + (reverse ? S.len[e] - q.s : q.s) - start;
        if (distance >= m && distance <= end) signals.push({ distance, g: q.g });
      }
      while (raw.length <= n && (raw.length * step < end || i === way.cuts.length - 1)) {
        const s = start + raw.length * step - m;
        const point = traffic.lane(car, edge, clamp(s, 0, S.len[e]), {});
        point.e = e;
        raw.push(point);
      }
    }
    roundCorners(raw);
    const lane = smooth(smooth(raw, 4), 2);
    clearance(lane, drive);
    this.pts = new Float32Array(4 * lane.length);
    this.edges = new Int32Array(lane.length);
    this.pace = new Float32Array(lane.length);
    this.len = 0;
    for (let i = 0; i <= n; i++) {
      const { x, z, e } = lane[i];
      if (i) this.len += Math.hypot(x - lane[i - 1].x, z - lane[i - 1].z);
      this.pts.set([x, z, 0, this.len], i * 4);
      this.edges[i] = e;
    }
    this.signals = signals.map(({ distance, g }) => {
      const k = Math.min(n - 1, Math.floor(distance / step)), u = distance / step - k;
      return { m: this.pts[k * 4 + 3] * (1 - u) + this.pts[k * 4 + 7] * u, g };
    }).sort((a, b) => a.m - b.m);
    for (let i = n - 1; i >= 0; i--) {
      const m = this.pts[i * 4 + 3], next = this.pts[i * 4 + 7];
      const a = this.at(m - 2.5), b = this.at(m + 2.5);
      const bend = Math.atan2(Math.abs(a.dx * b.dz - a.dz * b.dx), a.dx * b.dx + a.dz * b.dz);
      const limit = Math.min(speed(S, this.edges[i]), speed(S, this.at(m + 6).e)) - .45;
      const curve = Math.max(2.4, Math.sqrt(11 / Math.max(bend, .001)));
      this.pace[i] = Math.min(limit, curve, Math.sqrt(this.pace[i + 1] ** 2 + 4.4 * (next - m)));
    }
  }
  at(m) {
    const p = at(this, m);
    p.e = this.edges[p.i];
    p.speed = this.pace[p.i];
    return p;
  }
  nearest(car, m) { return onWay(this, car.x, car.z, m, 3, 10); }
}
