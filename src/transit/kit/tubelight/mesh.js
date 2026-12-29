// Gathers faces into one mesh for each part of the station: one material, one draw call.
import * as THREE from 'three';
import { K } from './light.js';

const T = new Map(), rgb = hex => { let c = T.get(hex); if (!c) T.set(hex, c = [hex >> 16 & 255, hex >> 8 & 255, hex & 255]); return c; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export { sub, dot, cross, norm };
const UV = [[0, 0], [1, 0], [1, 1], [0, 1]];

/** Options of a face: c colour as seen (hex), gl how glossy (0 to 1), k what it is (K in light.js), y and z two numbers of that kind, seed. */
export class Bag {
  constructor() { this.p = []; this.n = []; this.t = []; this.u = []; this.k = []; this.i = []; this.count = 0; this.f = null; }
  /** All that fn puts in stands in a frame of its own: moved to [x, y, z] and turned like CORE's frames (z runs along the second axis after a turn by yaw). */
  frame([x, y, z], yaw, fn) { const old = this.f, base = old ? old.yaw : 0, c = Math.cos(yaw + base), s = Math.sin(yaw + base); if (old) [x, y, z] = [old.x + x * old.c - z * old.s, old.y + y, old.z + x * old.s + z * old.c]; this.f = { x, y, z, c, s, yaw: yaw + base }; fn(this); this.f = old; }
  vertex(p, n, u, o) { const F = this.f; if (F) { p = [F.x + p[0] * F.c - p[2] * F.s, F.y + p[1], F.z + p[0] * F.s + p[2] * F.c]; n = [n[0] * F.c - n[2] * F.s, n[1], n[0] * F.s + n[2] * F.c]; } const c = rgb(o.c ?? 0xffffff); this.p.push(p[0], p[1], p[2]); this.n.push(n[0] * 127, n[1] * 127, n[2] * 127); this.u.push(u[0], u[1]); this.t.push(c[0], c[1], c[2], (o.gl ?? .3) * 255); this.k.push(o.k ?? K.PLAIN, o.y ?? 0, o.z ?? 0, (o.seed ?? 0) & 255); return this.count++; }
  tri(a, b, c, away) { const F = this.f; if (F) away = [away[0] * F.c - away[2] * F.s, away[1], away[0] * F.s + away[2] * F.c]; const P = i => [this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]], A = P(a), f = cross(sub(P(b), A), sub(P(c), A)); if (dot(f, away) < 0) this.i.push(a, c, b); else this.i.push(a, b, c); }
  back(q) { const F = this.f, x = this.p[q * 3], y = this.p[q * 3 + 1], z = this.p[q * 3 + 2]; if (!F) return [x, y, z]; const a = x - F.x, b = z - F.z; return [a * F.c + b * F.s, y - F.y, b * F.c - a * F.s]; }
  /** Four corners in turn; `to` the side it faces; uv in metres (or in the sheet of signs), four pairs. */
  quad(q, to, o = {}, uv = null) {
    let n = norm(cross(sub(q[1], q[0]), sub(q[3], q[0]))); if (Math.hypot(...sub(q[1], q[0])) < 1e-6) n = norm(cross(sub(q[2], q[1]), sub(q[3], q[1]))); if (dot(n, to) < 0) n = n.map(v => -v);
    const w = Math.hypot(...sub(q[1], q[0])), h = Math.hypot(...sub(q[3], q[0])), at = uv || UV.map(([a, b]) => [a * w, b * h]), v = q.map((p, i) => this.vertex(p, n, at[i], o)); this.tri(v[0], v[1], v[2], n); this.tri(v[0], v[2], v[3], n);
  }
  /** A box from a to b (corners); skip: the sides to leave out, of 'x-', 'x+', 'y-', 'y+', 'z-', 'z+'. */
  box(a, b, o = {}, skip = '') {
    const [x, y, z] = a, [X, Y, Z] = b; const f = (id, q, to, uv) => { if (!skip.includes(id)) this.quad(q, to, o, uv); };
    f('x-', [[x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z]], [-1, 0, 0], [[y, z], [y, Z], [Y, Z], [Y, z]]); f('x+', [[X, y, z], [X, y, Z], [X, Y, Z], [X, Y, z]], [1, 0, 0], [[y, z], [y, Z], [Y, Z], [Y, z]]);
    f('y-', [[x, y, z], [X, y, z], [X, y, Z], [x, y, Z]], [0, -1, 0], [[x, z], [X, z], [X, Z], [x, Z]]); f('y+', [[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], [0, 1, 0], [[x, z], [X, z], [X, Z], [x, Z]]);
    f('z-', [[x, y, z], [X, y, z], [X, Y, z], [x, Y, z]], [0, 0, -1], [[y, x], [y, X], [Y, X], [Y, x]]); f('z+', [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], [0, 0, 1], [[y, x], [y, X], [Y, X], [Y, x]]);
  }
  /** Soft dark where two things meet, drawn over what is there: q as in quad; k how dark (0 to 1). Without `blob` it is darkest along the first edge and gone at the opposite one, with it darkest in the middle. */
  shade(q, to, k = .5, blob = false) { const D = this.dark ||= new Bag(); D.f = this.f; D.quad(q, to, { y: k * 255, z: blob ? 1 : 0 }, blob ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[0, 0], [1, 0], [1, 1], [0, 1]]); }
  /** Dark under a thing that stands on a floor of height y. */
  under(x0, z0, x1, z1, y = 0, k = .55, more = .2) { this.shade([[x0 - more, y + .007, z0 - more], [x1 + more, y + .007, z0 - more], [x1 + more, y + .007, z1 + more], [x0 - more, y + .007, z1 + more]], [0, 1, 0], k, true); }
  /** Dark along the foot and the head of a wall from a to b ([x, z]) that faces `to`, and on the floor before it. */
  corner(a, b, y0, y1, to, k = .5) { const at = (p, y, d) => [p[0] + to[0] * d, y, p[1] + to[1] * d], N = [to[0], 0, to[1]], h = Math.min(.55, (y1 - y0) / 2); this.shade([at(a, y0 + .008, 0), at(b, y0 + .008, 0), at(b, y0 + .008, .6), at(a, y0 + .008, .6)], [0, 1, 0], k); this.shade([at(a, y0, .014), at(b, y0, .014), at(b, y0 + h, .014), at(a, y0 + h, .014)], N, k * .7); this.shade([at(a, y1, .014), at(b, y1, .014), at(b, y1 - h, .014), at(a, y1 - h, .014)], N, k * .8); }
  /** A box of size [w, h, l] about its middle, turned by yaw. */
  turned(c, [w, h, l], yaw, o = {}) {
    const s = Math.sin(yaw), k = Math.cos(yaw), P = (x, y, z) => [c[0] + x * k + z * s, c[1] + y, c[2] - x * s + z * k], X = w / 2, Y = h / 2, Z = l / 2, d = (x, z) => [x * k + z * s, 0, -x * s + z * k];
    this.quad([P(-X, -Y, Z), P(X, -Y, Z), P(X, Y, Z), P(-X, Y, Z)], d(0, 1), o); this.quad([P(-X, -Y, -Z), P(X, -Y, -Z), P(X, Y, -Z), P(-X, Y, -Z)], d(0, -1), o); this.quad([P(X, -Y, -Z), P(X, -Y, Z), P(X, Y, Z), P(X, Y, -Z)], d(1, 0), o); this.quad([P(-X, -Y, -Z), P(-X, -Y, Z), P(-X, Y, Z), P(-X, Y, -Z)], d(-1, 0), o); this.quad([P(-X, Y, -Z), P(X, Y, -Z), P(X, Y, Z), P(-X, Y, Z)], [0, 1, 0], o); this.quad([P(-X, -Y, -Z), P(X, -Y, -Z), P(X, -Y, Z), P(-X, -Y, Z)], [0, -1, 0], o);
  }
  /**
   * A line [[x, y], ...] drawn along z from z0 to z1. `inside` is a point [x, y] on the side it faces. smooth: rounded, not folded.
   * along: length of each piece; move(x, y, z): bends or roughens it; uv: (point, i, z) for what the shader reads (length round the line and z if left out).
   */
  sweep(line, z0, z1, inside, o = {}, { smooth = true, along = z1 - z0, move = null, uv = null } = {}) {
    const N = Math.max(1, Math.round((z1 - z0) / along)), n = line.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
    const seg = Array.from({ length: n - 1 }, (_, i) => { let v = [line[i + 1][1] - line[i][1], line[i][0] - line[i + 1][0]]; const l = Math.hypot(...v) || 1; v = [v[0] / l, v[1] / l]; const m = [(line[i][0] + line[i + 1][0]) / 2, (line[i][1] + line[i + 1][1]) / 2]; return (inside[0] - m[0]) * v[0] + (inside[1] - m[1]) * v[1] < 0 ? [-v[0], -v[1]] : v; });
    const row = (i, j, m) => { const z = z0 + (z1 - z0) * j / N, p = line[i], q = move ? move(p[0], p[1], z) : [p[0], p[1], z]; return this.vertex(q, [m[0], m[1], 0], uv ? uv(p, i, z) : [len[i], z], o); };
    const strip = (i, a, b) => { const A = [], B = []; for (let j = 0; j <= N; j++) { A.push(row(i, j, a)); B.push(row(i + 1, j, b)); } for (let j = 0; j < N; j++) { const to = [seg[i][0], seg[i][1], 0]; this.tri(A[j], A[j + 1], B[j + 1], to); this.tri(A[j], B[j + 1], B[j], to); } };
    const at = i => { const a = seg[Math.max(0, i - 1)], b = seg[Math.min(n - 2, i)], l = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1; return [(a[0] + b[0]) / l, (a[1] + b[1]) / l]; };
    for (let i = 0; i < n - 1; i++) smooth ? strip(i, at(i), at(i + 1)) : strip(i, seg[i], seg[i]);
  }
  /** A round bar through the points [[x, y, z], ...]. */
  tube(pts, r, o = {}, sides = 8, ends = false) {
    let R = null; const ring = []; let along = 0;
    pts.forEach((p, i) => { const d = norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])); let a = R ? norm(sub(R, d.map(v => v * dot(R, d)))) : norm(cross(d, Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); R = a; const b = cross(d, a); if (i) along += Math.hypot(...sub(p, pts[i - 1]));
      ring.push(Array.from({ length: sides + 1 }, (_, k) => { const t = k / sides * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), n = [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s]; return [this.vertex([p[0] + n[0] * r, p[1] + n[1] * r, p[2] + n[2] * r], n, [along, t * r], o), n]; })); });
    for (let i = 0; i + 1 < ring.length; i++) for (let k = 0; k < sides; k++) { const n = ring[i][k][1]; this.tri(ring[i][k][0], ring[i][k + 1][0], ring[i + 1][k + 1][0], n); this.tri(ring[i][k][0], ring[i + 1][k + 1][0], ring[i + 1][k][0], n); }
    if (ends) for (const [i, j] of [[0, 1], [pts.length - 1, pts.length - 2]]) { const n = norm(sub(pts[i], pts[j])), c = this.vertex(pts[i], n, [0, 0], o), v = ring[i].map(([q]) => this.vertex(this.back(q), n, [0, 0], o)); for (let k = 0; k < sides; k++) this.tri(c, v[k], v[k + 1], n); }
  }
  /** A flat shape [[a, b], ...] with holes, put into the world by at(a, b) and facing `to`. */
  shape(ring, holes, at, to, o = {}) {
    const V = r => r.map(p => new THREE.Vector2(p[0], p[1])), R = V(ring), Hs = holes.map(V), all = [...ring, ...holes.flat()], f = THREE.ShapeUtils.triangulateShape(R, Hs), v = all.map(p => this.vertex(at(p[0], p[1]), to, p, o)); for (const [a, b, c] of f) this.tri(v[a], v[b], v[c], to);
  }
  mesh(material, name) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.n), 3, true)); g.setAttribute('at', new THREE.BufferAttribute(new Float32Array(this.u), 2)); g.setAttribute('tint', new THREE.BufferAttribute(new Uint8Array(this.t), 4, true)); g.setAttribute('kind', new THREE.BufferAttribute(new Uint8Array(this.k), 4)); g.setIndex(this.count > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1));
    const m = new THREE.Mesh(g, material); m.name = name; m.matrixAutoUpdate = false; this.p = this.n = this.t = this.u = this.k = this.i = null; return m;
  }
}

/** A sign of the sheet on a wall: middle [x, y, z], w by h, facing `to`; right is the way its lettering runs. */
export const board = (B, at, id, [x, y, z], w, h, to, right, o = {}) => { const r = at[id], [a, b] = [w / 2, h / 2], up = o.up || [0, 1, 0], P = (i, j) => [x + right[0] * i * a + up[0] * j * b, y + right[1] * i * a + up[1] * j * b, z + right[2] * i * a + up[2] * j * b]; B.quad([P(-1, -1), P(1, -1), P(1, 1), P(-1, 1)], to, { k: K.SIGN, gl: .6, ...o }, [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]]); };
