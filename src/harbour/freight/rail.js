import { H } from '../../land.js';
import { engines, bogie, locomotive } from './traction.js';
import { wagons, wagon } from './wagons.js';

const services = [
  ['Morrot', [46970060], 333, 'flat', 23, 300, 91],
  ['Contradic', [46970084, 46970085], 311, 'flat', 12, 600, 43],
  ['Morrot siding', [46970066], 311, 'hopper', 20, 0, 0],
  ['APM', [263771407], 333, 'twin', 32, 360, 28],
  ['Sud', [263771409], 311, 'flat', 15, 480, 272, 54],
  ['Can Tunis', [96549119], 253, 'coil', 29, 480, 121],
  ['Zona Franca', [293586823], 333, 'covered', 26, 360, 162],
  ['ICL', [-1560503698, -475263989, -1154152249, 1154152254], 257, 'potash', 20, 900, 282, 54],
  ['Autometro', [-1489133848, -767923527, -1560503697, 966195867, -1021916982], 257, 'auto', 38, 1800, 511],
  ['BEST', [1022688074, 263775017, 965376600], 333, 'twin', 40, 1200, 84, 488],
  ['Energia', [43872304], 311, 'tank', 9, 360, 115, 245, 58],
];

const clamp = (x, max = 1) => Math.min(max, Math.max(0, x));
const same = (a, b) => a[0] === b[0] && a[1] === b[1];

function route(tracks, ids, metric) {
  const points = [];
  for (const id of ids) {
    const t = tracks.get('rail-' + Math.abs(id));
    if (!t) return;
    const line = id < 0 ? t.line.slice().reverse() : t.line;
    if (points.length) {
      const at = points.findIndex(p => same(p, line[0]));
      if (at === -1) return;
      points.length = at;
    }
    const offset = metric && t.metric ? -.334 * Math.sign(id) : 0;
    for (const [x, z] of line) points.push([x, z, offset]);
  }
  const segments = [];
  let length = 0;
  for (let i = 1; i < points.length; i++) {
    const [x, z, shift] = points[i - 1], [ex, ez, next] = points[i];
    const len = Math.hypot(ex - x, ez - z);
    if (len < .01) continue;
    const dx = (ex - x) / len, dz = (ez - z) / len;
    segments.push({ x, z, dx, dz, len, start: length, shift, next });
    length += len;
  }
  function sample(d, out) {
    let i = 0, j = segments.length;
    while (j > i + 1) {
      const m = (i + j) >> 1;
      if (segments[m].start <= d) i = m;
      else j = m;
    }
    const s = segments[i], u = clamp(d - s.start, s.len), offset = s.shift + (s.next - s.shift) * u / s.len;
    out.x = s.x + s.dx * u - s.dz * offset;
    out.z = s.z + s.dz * u + s.dx * offset;
    out.y = .169 + (out.z > 7620 ? 0 : H(out.x, out.z));
  }
  function nearest(x, z) {
    let dist = Infinity, at;
    for (const s of segments) {
      const u = clamp((x - s.x) * s.dx + (z - s.z) * s.dz, s.len);
      const r = (x - s.x - s.dx * u) ** 2 + (z - s.z - s.dz * u) ** 2;
      if (r < dist) { dist = r; at = s.start + u; }
    }
    return { at, distance: Math.sqrt(dist) };
  }
  return { length, sample, nearest };
}

function timetable(length, limit, period, offset, start = 18, end = 18) {
  const travel = Math.min(period * .41, (limit - length) / 4.7 + 16);
  const far = limit - end, near = length + start, turn = period / 2;
  function run(t) {
    const a = clamp(t, travel), b = Math.min(a, travel - a, 16);
    return (a - 8 + Math.sign(travel / 2 - a) * (16 - b) ** 2 / 32) / (travel - 16);
  }
  return seconds => {
    const time = ((seconds + offset) % period + period) % period;
    if (time < travel) return near + (far - near) * run(time);
    if (time < turn) {
      const step = (time - travel) / (turn - travel);
      return far - 24 * Math.sin(Math.PI * clamp((step - .15) * 1.7)) ** 2;
    }
    return far - (far - near) * run(time - turn);
  };
}

function consist(series, kind, count) {
  const f = engines[series], spec = wagons[kind];
  const units = [{ at: f.length / 2, span: f.pivots, spec: f, id: series === 257 ? '257-' + kind : String(series), first: true }];
  const trucks = { axle: 1.8, axles: 2, radius: .46, ...spec };
  for (let n = 0; n < count; n++) {
    const modules = !spec.articulated ? 1 : kind === 'auto' ? 6 : 2;
    const first = n % modules === 0, last = (n + 1) % modules === 0 || n === count - 1;
    const inset = (spec.length - spec.pivots) / 2;
    const a = f.length + n * spec.length + (first ? inset : 0);
    const b = f.length + (n + 1) * spec.length - (last ? inset : 0);
    const variant = kind === 'auto' ? (n % 4) : 0;
    units.push({ at: (a + b) / 2, span: b - a, offset: ((last ? inset : 0) - (first ? inset : 0)) / 2,
      spec: trucks, id: `${kind}-${variant}-${+first}${+last}`, n, first, last });
  }
  return { length: f.length + spec.length * count, units };
}

function train(tracks, [name, ids, series, kind, count, period, phase, start, end]) {
  const metric = series === 257, gauge = metric ? 1 : 1.668;
  const path = route(tracks, ids, metric);
  if (!path) return;
  const { units, length } = consist(series, kind, count);
  if (length + 60 > path.length) return;
  const head = period ? timetable(length, path.length, period, phase, start, end) : () => (path.length + length) / 2;
  const A = {}, B = {}, C = {}, D = {};
  const state = { name, series, kind, path, head, length, engine: {}, wheels: {} };
  function draw(batch, x, z, seconds) {
    const front = head(seconds);
    state.speed = head(seconds + .5) - head(seconds - .5);
    state.front = front;
    state.distance = Infinity;
    for (const u of units) {
      const d = front - u.at;
      path.sample(d + u.span / 2, A);
      path.sample(d - u.span / 2, B);
      const yaw = Math.atan2(B.x - A.x, B.z - A.z), pitch = Math.atan2(A.y - B.y, u.span);
      const cx = (A.x + B.x) / 2 + Math.sin(yaw) * (u.offset || 0), cy = (A.y + B.y) / 2, cz = (A.z + B.z) / 2 + Math.cos(yaw) * (u.offset || 0);
      const r = (x - cx) ** 2 + (z - cz) ** 2;
      if (u.n === undefined) Object.assign(state.engine, { x: cx, z: cz });
      if (r < state.distance) { state.distance = r; Object.assign(state.wheels, { x: cx, z: cz, d }); }
      if (r > 1100 ** 2) continue;
      const far = r > 165 ** 2;
      batch.place(u.id, 128, k => u.n === undefined ? locomotive(k, series, kind) : wagon(k, kind, u.n, u.first, u.last), cx, cy, cz, yaw, far, 0, pitch);
      if (u.n === undefined) {
        const shunter = series === 311, end = -u.spec.length / 2 + (shunter ? 1.16 : .431);
        for (const side of [-1, 1]) batch.lamp(side * (shunter ? .26 : 1.04), shunter ? 2.76 : 1.7, end, state.speed < -.01);
      }
      if (u.n !== undefined && (kind === 'flat' || kind === 'twin')) {
        const seed = u.n * 7 + phase;
        if (kind === 'flat') batch.load('20', seed, 1.18, 6.15);
        const center = kind === 'flat' ? -3.08 : 0;
        if (seed % 5 === 1) {
          batch.load('20', seed + 1, 1.18, center - 3.06);
          batch.load('20', seed + 2, 1.18, center + 3.06);
        } else batch.load(seed % 9 === 2 ? 'reefer' : seed % 3 ? '40' : 'hc', seed + 1, 1.18, center);
      }
      const { axle, axles, radius } = u.spec, half = axle * (axles - 1) / 2;
      for (let i = u.first ? 0 : 1; i < 2; i++) {
        const center = d + (i ? -1 : 1) * u.span / 2;
        path.sample(center + half, C);
        path.sample(center - half, D);
        batch.place(`bogie-${gauge}-${axle}-${axles}-${radius}`, 512, k => bogie(k, u.spec, gauge),
          (C.x + D.x) / 2, (C.y + D.y) / 2, (C.z + D.z) / 2, Math.atan2(D.x - C.x, D.z - C.z), far, 0, Math.atan2(C.y - D.y, half * 2));
      }
    }
  }
  return Object.assign(state, { draw });
}

export function trains(layout) {
  const tracks = new Map(layout.tracks.map(t => [t.id, t]));
  return services.map(s => train(tracks, s)).filter(Boolean);
}
