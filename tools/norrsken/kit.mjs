import * as THREE from 'three';
import { FINISH, numberOf, rgb } from '../../src/norrsken/finishes.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len = a => Math.hypot(...a),
  unit = a => {
    const l = len(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const hash = (i, j = 0) => {
  let h = (i * 374761393 + j * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

export class Bag {
  /** charts: the list all bags of one level share, or null for things that stand about and take their light from the room. */
  constructor(charts = null) {
    this.p = [];
    this.n = [];
    this.u = [];
    this.f = [];
    this.c = [];
    this.l = [];
    this.i = [];
    this.charts = charts;
    this.m = null;
    this.lamps = [];
  }
  get count() {
    return this.f.length;
  }
  /** Everything put in while fn runs is moved to x, y, z and turned by yaw, which counts like a compass. scale: one number or three. */
  at(x, y, z, yaw, fn, scale = 1) {
    const was = this.m,
      s = Array.isArray(scale) ? scale : [scale, scale, scale],
      m = new THREE.Matrix4()
        .makeRotationY(-yaw)
        .scale(new THREE.Vector3(...s))
        .setPosition(x, y, z);
    this.m = was ? was.clone().multiply(m) : m;
    fn(this);
    this.m = was;
    return this;
  }
  /** The same with any matrix. */
  by(m, fn) {
    const was = this.m;
    this.m = was ? was.clone().multiply(m) : m;
    fn(this);
    this.m = was;
    return this;
  }
  place(p) {
    return this.m ? new THREE.Vector3(...p).applyMatrix4(this.m).toArray() : p;
  }
  aim(n) {
    return this.m ? new THREE.Vector3(...n).applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(this.m)).normalize().toArray() : n;
  }
  point(p, n, u, v, f, color, light) {
    this.p.push(...this.place(p));
    this.n.push(...this.aim(n));
    this.u.push(u, v);
    this.f.push(f);
    this.c.push(...color);
    this.l.push(...(light || [-1, 0, 0]));
    return this.f.length - 1;
  }
  /** A patch of the light map w by h metres. spot(s, t) with s and t from 0 to 1 gives [place, normal], fine: dots a metre, inside(s, t): whether the face is there. */
  chart(w, h, spot, o = {}) {
    if (!this.charts) return null;
    const m = this.m,
      to = m
        ? (s, t) => {
            const [p, n] = spot(s, t),
              was = this.m;
            this.m = m;
            const r = [this.place(p), this.aim(n)];
            this.m = was;
            return r;
          }
        : spot;
    this.charts.push({ w, h, spot: to, fine: o.fine || 0, inside: o.inside, color: o.color });
    return this.charts.length - 1;
  }

  /** Four corners, counter-clockwise as seen from where the face is seen. o: color, uv [[u, v] x 4], lit: false keeps it out of the light map. */
  quad(a, b, c, d, finish, o = {}) {
    const f = numberOf(finish),
      color = rgb(o.color ?? FINISH[finish].color),
      n = unit(cross(sub(b, a), sub(d, a))),
      w = len(sub(b, a)),
      h = len(sub(d, a));
    if (w < 1e-5 || h < 1e-5) return this;
    const big = this.charts && o.lit !== false && (o.lit || (w * h > 0.5 && Math.min(w, h) > 0.18)),
      id = big ? this.chart(w, h, (s, t) => [mix(mix(a, b, s), mix(d, c, s), t), n], { fine: o.fine, color }) : null;
    const flat = Math.abs(n[1]) > 0.8,
      uv =
        o.uv ||
        (flat
          ? [a, b, c, d].map(q => (o.turn ? [q[2], q[0]] : [q[0], q[2]]))
          : (() => {
              const t = unit(cross([0, 1, 0], n));
              return [a, b, c, d].map(q => {
                const u = q[0] * t[0] + q[2] * t[2];
                return o.turn ? [q[1], u] : [u, q[1]];
              });
            })());
    const q = [
      [a, 0, 0],
      [b, 1, 0],
      [c, 1, 1],
      [d, 0, 1],
    ].map(([p, s, t], i) => this.point(p, n, uv[i][0], uv[i][1], f, color, id === null ? null : [id, s, t]));
    this.i.push(q[0], q[1], q[2], q[0], q[2], q[3]);
    return this;
  }
  /** A box between two corners. skip: letters of the sides nobody sees (x X y Y z Z, small for the low side). */
  box(x0, y0, z0, x1, y1, z1, finish, o = {}) {
    const S = o.skip || '',
      s = k => !S.includes(k),
      q = (...a) => this.quad(...a, finish, o);
    if (s('X')) q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]);
    if (s('x')) q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]);
    if (s('Y')) q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
    if (s('y')) q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]);
    if (s('Z')) q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
    if (s('z')) q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]);
    return this;
  }
  /** The same by its middle on the ground and its size. */
  block(x, y, z, w, h, d, finish, o) {
    return this.box(x - w / 2, y, z - d / 2, x + w / 2, y + h, z + d / 2, finish, o);
  }
  /** An upright face from a to b ([x, z]); it is seen from the right hand of whoever walks from a to b. */
  wall(a, b, y0, y1, finish, o) {
    return this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], finish, o);
  }
  /** A level face with any outline and holes ([x, z] lists). up: a floor, otherwise a ceiling. */
  slab(ring, y, finish, o = {}) {
    const up = o.up !== false,
      holes = o.holes || [],
      V = r => r.map(q => new THREE.Vector2(q[0], q[1])),
      out = V(ring),
      H = holes.map(V);
    if (THREE.ShapeUtils.isClockWise(out)) out.reverse();
    for (const h of H) if (!THREE.ShapeUtils.isClockWise(h)) h.reverse();
    const T = THREE.ShapeUtils.triangulateShape(out, H),
      P = [...out, ...H.flat()],
      xs = ring.map(q => q[0]),
      zs = ring.map(q => q[1]),
      x0 = Math.min(...xs),
      z0 = Math.min(...zs),
      w = Math.max(...xs) - x0,
      h = Math.max(...zs) - z0,
      f = numberOf(finish),
      color = rgb(o.color ?? FINISH[finish].color),
      n = [0, up ? 1 : -1, 0];
    const id =
      this.charts && o.lit !== false
        ? this.chart(w, h, (s, t) => [[x0 + s * w, y, z0 + t * h], n], {
            fine: o.fine,
            color,
            inside: (s, t) => {
              const x = x0 + s * w,
                z = z0 + t * h;
              return within(ring, x, z) && !holes.some(q => within(q, x, z));
            },
          })
        : null;
    const base = P.map(q => this.point([q.x, y, q.y], n, o.turn ? q.y : q.x, o.turn ? q.x : q.y, f, color, id === null ? null : [id, (q.x - x0) / w, (q.y - z0) / h]));
    for (const [a, b, c] of T) up ? this.i.push(base[a], base[c], base[b]) : this.i.push(base[a], base[b], base[c]);
    return this;
  }
  /** An upright face that follows a line of [x, z] points; seen from the right hand of whoever walks along it. */
  band(line, y0, y1, finish, o = {}) {
    const L = [0];
    for (let i = 1; i < line.length; i++) L.push(L[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const long = L.at(-1),
      f = numberOf(finish),
      color = rgb(o.color ?? FINISH[finish].color),
      side = i => {
        const a = line[Math.max(0, i - 1)],
          b = line[Math.min(line.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l];
      },
      N = line.map((_, i) => side(i));
    const spot = (s, t) => {
      const d = s * long;
      let i = 1;
      while (i < line.length - 1 && L[i] < d) i++;
      const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1);
      return [[line[i - 1][0] + (line[i][0] - line[i - 1][0]) * k, y0 + (y1 - y0) * t, line[i - 1][1] + (line[i][1] - line[i - 1][1]) * k], unit(mix(N[i - 1], N[i], k))];
    };
    const id = this.charts && o.lit !== false && long * (y1 - y0) > 0.5 ? this.chart(long, y1 - y0, spot, { fine: o.fine, color }) : null;
    let was = null;
    line.forEach((q, i) => {
      const s = L[i] / long,
        a = this.point([q[0], y0, q[1]], N[i], L[i], y0, f, color, id === null ? null : [id, s, 0]),
        b = this.point([q[0], y1, q[1]], N[i], L[i], y1, f, color, id === null ? null : [id, s, 1]);
      if (was) this.i.push(was[0], a, b, was[0], b, was[1]);
      was = [a, b];
    });
    return this;
  }

  /** A shape turned round the upright line through 0,0: pts are [radius, height] from the bottom up. */
  lathe(pts, finish, o = {}) {
    const m = o.sides || 16,
      f = numberOf(finish),
      color = rgb(o.color ?? FINISH[finish].color),
      R = o.wave || (() => 1),
      N = pts.map((_, i) => {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(pts.length - 1, i + 1)];
        return unit([b[1] - a[1], -(b[0] - a[0]), 0]);
      });
    let run = 0;
    const V = pts.map((q, i) => (run += i ? Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0)),
      rows = pts.map((q, i) =>
        Array.from({ length: m + 1 }, (_, j) => {
          const a = (j / m) * Math.PI * 2,
            r = q[0] * R(a, i / (pts.length - 1));
          return this.point(
            [Math.cos(a) * r, q[1], Math.sin(a) * r],
            [Math.cos(a) * N[i][0], N[i][1], Math.sin(a) * N[i][0]],
            (j / m) * Math.PI * 2 * Math.max(q[0], 0.02),
            V[i],
            f,
            color
          );
        })
      );
    for (let i = 1; i < pts.length; i++)
      for (let j = 0; j < m; j++) {
        const a = rows[i - 1][j],
          b = rows[i - 1][j + 1],
          c = rows[i][j + 1],
          d = rows[i][j];
        if (pts[i][0] > 1e-5) this.i.push(a, c, b, a, d, c);
        else this.i.push(a, d, b);
      }
    return this;
  }
  /** A round bar from a to b, r2 thick at b. */
  rod(a, b, r, finish, o = {}) {
    const n = o.sides || 6,
      r2 = o.r2 ?? r,
      f = numberOf(finish),
      color = rgb(o.color ?? FINISH[finish].color),
      d = unit(sub(b, a)),
      t = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
      X = unit(cross(t, d)),
      Y = cross(d, X),
      L = len(sub(b, a)),
      A = [],
      B = [];
    for (let i = 0; i <= n; i++) {
      const g = (i / n) * Math.PI * 2,
        m = add(
          X.map(v => v * Math.cos(g)),
          Y,
          Math.sin(g)
        );
      A.push(this.point(add(a, m, r), m, 0, g * r, f, color));
      B.push(this.point(add(b, m, r2), m, L, g * r, f, color));
    }
    for (let i = 0; i < n; i++) this.i.push(A[i], A[i + 1], B[i + 1], A[i], B[i + 1], B[i]);
    if (o.caps)
      for (const [q, s, rr] of [
        [a, -1, r],
        [b, 1, r2],
      ]) {
        const k = d.map(v => v * s),
          c = this.point(q, k, 0, 0, f, color),
          R = Array.from({ length: n }, (_, i) => {
            const g = (i / n) * Math.PI * 2;
            return this.point(add(add(q, X, Math.cos(g) * rr), Y, Math.sin(g) * rr), k, Math.cos(g) * rr, Math.sin(g) * rr, f, color);
          });
        for (let i = 0; i < n; i++) s > 0 ? this.i.push(c, R[i], R[(i + 1) % n]) : this.i.push(c, R[(i + 1) % n], R[i]);
      }
    return this;
  }
  /** Round bars along a line of points. */
  pipe(pts, r, finish, o) {
    for (let i = 1; i < pts.length; i++) this.rod(pts[i - 1], pts[i], r, finish, o);
    return this;
  }
  ball(x, y, z, r, finish, o = {}) {
    const n = o.rings || 8,
      s = Array.isArray(r) ? r : [r, r, r];
    return this.at(
      x,
      y,
      z,
      0,
      b =>
        b.lathe(
          Array.from({ length: n + 1 }, (_, i) => {
            const a = -Math.PI / 2 + (i / n) * Math.PI;
            return [Math.max(Math.cos(a), i && i < n ? 0 : 1e-6), Math.sin(a)];
          }),
          finish,
          { sides: o.sides || 12, ...o }
        ),
      s
    );
  }
  /** A round plate, h thick, its upper side at y. */
  disc(x, y, z, r, h, finish, o = {}) {
    return this.at(x, y - h, z, 0, b =>
      b.lathe(
        [
          [1e-6, 0],
          [r * 0.985, 0],
          [r, h * 0.3],
          [r, h * 0.7],
          [r * 0.985, h],
          [1e-6, h],
        ],
        finish,
        { sides: 28, ...o }
      )
    );
  }
  /** A box with rounded edges, like a cushion: puff 0..1 how full it is. */
  cushion(x, y, z, w, h, d, finish, o = {}) {
    const n = o.fine || 5,
      puff = o.puff ?? 0.6,
      r = Math.min(o.r ?? 0.06, w / 2, h / 2, d / 2),
      f = numberOf(finish),
      color = rgb(o.color ?? FINISH[finish].color),
      at = v => {
        const q = v.map((a, i) => (a * [w, h, d][i]) / 2),
          c = q.map((a, i) => Math.max(-[w, h, d][i] / 2 + r, Math.min([w, h, d][i] / 2 - r, a))),
          e = unit(sub(q, c)),
          base = add(c, e, len(sub(q, c)) > 1e-6 ? r : 0),
          k = puff * 0.12 * Math.min(w, h, d) * (1 - v[0] ** 2) * (1 - v[2] ** 2) * (1 - v[1] ** 2 * 0.0);
        return [base[0], base[1] + (v[1] > 0.5 ? k : 0), base[2] + (Math.abs(v[2]) > 0.99 ? k * 0.6 * Math.sign(v[2]) * (1 - v[1] ** 2) : 0)];
      };
    const line = Array.from({ length: n + 1 }, (_, i) => {
      const t = (i / n) * 2 - 1;
      return Math.sign(t) * Math.abs(t) ** 0.7;
    });
    for (const [a, s] of [
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [2, 1],
      [2, -1],
    ]) {
      const b = (a + 1) % 3,
        c = (a + 2) % 3,
        G = line.map(p =>
          line.map(q => {
            const v = [0, 0, 0];
            v[a] = s;
            v[b] = p;
            v[c] = q;
            return at(v);
          })
        ),
        I = G.map((R, i) =>
          R.map((q, j) => {
            const e = G[Math.min(n, i + 1)][j],
              w0 = G[Math.max(0, i - 1)][j],
              u = G[i][Math.min(n, j + 1)],
              d0 = G[i][Math.max(0, j - 1)];
            let m = unit(cross(sub(e, w0), sub(u, d0)));
            if (s < 0) m = m.map(v => -v);
            const soft = unit(add(m, unit(q.map((v, k) => v / [w, h, d][k])), 0.35));
            return this.point([q[0] + x, q[1] + y + h / 2, q[2] + z], soft, q[b], q[c], f, color);
          })
        );
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const [A, B, C, D] = [I[i][j], I[i + 1][j], I[i + 1][j + 1], I[i][j + 1]];
          s > 0 ? this.i.push(A, B, C, A, C, D) : this.i.push(A, C, B, A, D, C);
        }
    }
    return this;
  }
  /** A leaf from the stalk outwards: l long, w wide, bent down by droop. */
  leaf(o, dir, l, w, droop, color, finish = 'leaf') {
    const f = numberOf(finish),
      c = rgb(color),
      d = unit(dir),
      side = unit(cross([0, 1, 0], d)),
      S = [0, 0.3, 0.65, 1],
      W = [0.12, 0.85, 1, 0.05];
    let at = o,
      go = d,
      was = null;
    S.forEach((s, i) => {
      if (i) {
        const k = (s - S[i - 1]) * l;
        go = unit(add(go, [0, -1, 0], droop * (s - S[i - 1]) * 1.6));
        at = add(at, go, k);
      }
      const n = unit(cross(go, side)),
        a = add(at, side, (-w / 2) * W[i]),
        b = add(at, side, (w / 2) * W[i]),
        q = [
          this.point(add(a, n, 0.12 * w), unit(add(n, side, 0.35)), 0, s, f, c),
          this.point(at, n, 0.5, s, f, c),
          this.point(add(b, n, 0.12 * w), unit(add(n, side, -0.35)), 1, s, f, c),
        ];
      if (was) for (const k of [0, 1]) this.i.push(was[k], was[k + 1], q[k + 1], was[k], q[k + 1], q[k]);
      was = q;
    });
    return this;
  }

  /** A lamp for the sums of light: colour is linear, power in watts of light as this house counts them. Sizes: a ball with radius r, or an area w by d that shines down. */
  lamp(x, y, z, o = {}) {
    const [X, Y, Z] = this.place([x, y, z]);
    this.lamps.push({ x: X, y: Y, z: Z, power: 1, color: [1, 0.82, 0.6], r: 0.06, ...o });
    return this;
  }
}

/** Whether x, z lies in a ring of [x, z]. */
export function within(R, x, z) {
  let c = false;
  for (let i = 0, j = R.length - 1; i < R.length; j = i++) {
    const [ax, az] = R[i],
      [bx, bz] = R[j];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) c = !c;
  }
  return c;
}
export const oblong = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
export const circle = (x, z, r, n = 32, a0 = 0, a1 = Math.PI * 2, rz = r) =>
  Array.from({ length: n + (a1 - a0 < 6.28 ? 1 : 0) }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [x + Math.cos(a) * r, z + Math.sin(a) * rz];
  });
