import { glazed, paving, PANE } from './_norrsken_skin.js';

const YAW = 1.0823,
  /** The pavement, on which the floors lie too. */
  KERB = 0.12,
  c = Math.cos(YAW),
  s = Math.sin(YAW);
/** From the metres of Norrsken House (x along its beach front, z away from the beach) to metres east and south of its place on the map. Its neighbours are drawn in the same metres. */
export const toMap = ([x, z]) => [x * c - z * s, x * s + z * c];

/** Tools to draw the glass houses at the beach: panes and paving that share one skin, and shapes for the slots of the kit. Call finish() last. */
export function draft(k, far) {
  const { THREE, box, put } = k,
    parts = {},
    G = { position: [], normal: [], aPane: [], aEdge: [] },
    F = { position: [], normal: [], color: [] };
  const add = (slot, ...g) => (parts[slot] ||= []).push(...g.flat(4).filter(Boolean));

  /** Four corners [x, y, z, u, v] in the metres of the house, given to the skin. */
  const face = (P, n, kind, seed, edge) => {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [x, y, z, u, v] = P[i];
      G.position.push(x * c - z * s, y + KERB, x * s + z * c);
      G.normal.push(n[0] * c - n[2] * s, n[1], n[0] * s + n[2] * c);
      G.aPane.push(u, v, kind, seed);
      G.aEdge.push(...edge);
    }
  };
  const tone = new THREE.Color();
  /** A flat piece on the pavement, `above` it by so much; outline in the metres of the house, convex. */
  const lay = (L, above, hex) => {
    tone.set(hex);
    const area = L.reduce((t, p, i) => {
        const q = L[(i + 1) % L.length];
        return t + p[0] * q[1] - q[0] * p[1];
      }, 0),
      R = area > 0 ? [...L].reverse() : L;
    for (let i = 1; i < R.length - 1; i++)
      for (const p of [R[0], R[i], R[i + 1]]) {
        const [x, z] = toMap(p);
        F.position.push(x, KERB + above, z);
        F.normal.push(0, 1, 0);
        F.color.push(tone.r, tone.g, tone.b);
      }
  };

  /** One pane between two points of the plan, seen from the side on which `from` lies to the left. */
  const pane = (a, b, y0, y1, u0, u1, kind, seed) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l],
      P = [
        [a[0], y0, a[1], u0, y0],
        [b[0], y0, b[1], u1, y0],
        [b[0], y1, b[1], u1, y1],
        [a[0], y1, a[1], u0, y1],
      ];
    face(P, n, kind, seed, [u0, u1, y0, y1]);
  };
  /** A sun panel, lower edge first. */
  const tilt = (...P) => {
    const w = Math.abs(P[1][0] - P[0][0]),
      h = Math.hypot(P[3][1] - P[0][1], P[3][2] - P[0][2]),
      uv = [
        [0, 0],
        [w, 0],
        [w, h],
        [0, h],
      ];
    face(
      P.map((p, i) => [...p, ...uv[i]]),
      [0, Math.abs(P[3][2] - P[0][2]) / h, (P[3][1] - P[0][1]) / h],
      PANE.sun,
      1,
      [0, w, 0, h]
    );
  };
  let count = 0;
  const seaward = (a, b) => a[1] === b[1] && a[1] < 2;
  /** A wall from a to b, left to right for who stands before it. cuts: where its panes meet, in metres from a; of(column, row): the pane, or null for an opening. */
  const wall = (a, b, cuts, rows, of, u = 0) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      at = t => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
    for (let i = 0; i < cuts.length - 1; i++)
      for (let r = 0; r < rows.length - 1; r++) {
        const kind = of(i, r);
        if (kind === null) continue;
        count++;
        pane(at(cuts[i]), at(cuts[i + 1]), rows[r], rows[r + 1], u + cuts[i], u + cuts[i + 1], kind, kind === PANE.hall ? (a[1] ? 1 : -1) : (seaward(a, b) ? -1 : 1) * (1 + (count % 997)));
      }
  };
  /** A bar between two points of the plan at height y. */
  const bar = (slot, a, b, y, h, d, hex) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    add(slot, put(box(l, h, d, hex), { at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], rot: [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0] }));
  };
  /** Turns everything into the map and gives what build() returns. signs: decals, drawn in the same metres. */
  const finish = (...signs) => {
    const set = g => put(g, { rot: [0, -YAW, 0], at: [0, KERB, 0] }),
      shape = A => {
        const g = new THREE.BufferGeometry();
        for (const [name, a] of Object.entries(A)) g.setAttribute(name, new THREE.Float32BufferAttribute(a, a.length / (A.position.length / 3)));
        return g;
      };
    for (const L of Object.values(parts)) for (const g of L) set(g);
    for (const { geo } of signs) set(geo);
    return { parts, extra: [{ geo: shape(G), mat: glazed(k) }, { geo: shape(F), mat: paving(k) }, ...signs] };
  };
  return { add, lay, pane, tilt, wall, bar, finish };
}
