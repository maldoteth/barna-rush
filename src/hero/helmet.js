// A town helmet, made by code in the place of the pose her body is modelled in: a shell with slots, a dark rim, and straps that lie on the jaw of whoever wears it.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2, MID = [0, 1.698, .012], HALF = [.113, .117, .139], AROUND = 88, UP = 26, DARK = [.985, .985];
const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** How high the rim stands over MID, for a direction round the head: front and back -1 .. 1, the ears at 0. Over the ears it is cut a little higher. */
const rim = back => -.012 - .030 * back + .010 * Math.exp(-(((back - .12) / .34) ** 2));
/** The slots, as lines on the shell seen from above: x to the side, z to the back, both in parts of its half width; how wide. Each stands on both sides. */
const SLOTS = [[[.17, -.62], [.15, -.12], .062], [[.15, .10], [.16, .56], .062], [[.47, -.50], [.53, .02], .058], [[.53, .22], [.45, .62], .055], [[0, -.87], [.20, -.83], .038]];

/** The colours and the depth of the shell on one sheet, the crown in the middle: white takes the colour of the helmet, dark stays dark. */
function sheet() {
  const n = 1024, draw = (ground, slot, blur) => {
    const cv = document.createElement('canvas'); cv.width = cv.height = n; const g = cv.getContext('2d'); g.fillStyle = ground; g.fillRect(0, 0, n, n); g.lineCap = 'round'; g.filter = blur ? `blur(${blur}px)` : 'none';
    for (const [[x0, z0], [x1, z1], wide] of SLOTS) for (const s of [-1, 1]) { const at = (x, z) => { const r = Math.hypot(x, z), k = Math.asin(Math.min(1, r)) / (Math.PI / 2) / (r || 1); return [n / 2 + s * x * k * n * .4, n / 2 + z * k * n * .4]; }, a = at(x0, z0), b = at(x1, z1), m = at((x0 + x1) / 2 * 1.03, (z0 + z1) / 2 * 1.03); g.strokeStyle = slot; g.lineWidth = wide * n * .4 * .9 * (blur ? 1.25 : 1); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...b); g.stroke(); }
    g.filter = 'none'; return [cv, g];
  };
  const [colour, c] = draw('#ffffff', '#0b0c0e', 0), [depth] = draw('#ffffff', '#000000', 5);
  c.fillStyle = '#101113'; c.fillRect(n * .96, n * .96, n, n); const t = new THREE.CanvasTexture(colour); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const b = new THREE.CanvasTexture(depth); b.anisotropy = 4; t.flipY = b.flipY = false; return { map: t, bumpMap: b };
}
/** Rings from the crown to the rim, round the rim and up again inside. */
function shell() {
  const P = [], T = [], I = [], rows = UP + 6;
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= AROUND; j++) {
    const a = j / AROUND * TAU, side = Math.cos(a), back = Math.sin(a), low = Math.asin(rim(back) / HALF[1]), out = i <= UP, k = out ? i / UP : 1, th = Math.PI / 2 + (low - Math.PI / 2) * k ** .92, square = 1 + .035 * (side * back) ** 2 * 4;
    const [grow, drop] = out ? [1, 0] : [[1.004, -.005], [.995, -.010], [.965, -.0115], [.935, -.009], [.92, .004], [.89, .045]][i - UP - 1], r = Math.cos(th) * grow * square, visor = back < 0 && k > .82 ? (-back) ** 5 * .012 * soft(.82, 1, k) * (grow > .96 ? 1 : 0) : 0;
    P.push(MID[0] + side * r * HALF[0], MID[1] + Math.sin(th) * HALF[1] + drop, MID[2] + back * r * HALF[2] - visor);
    const f = (Math.PI / 2 - th) / (Math.PI / 2) * .4; if (out) T.push(.5 + side * f, .5 + back * f); else T.push(...DARK);
  }
  const w = AROUND + 1; for (let i = 0; i < rows; i++) for (let j = 0; j < AROUND; j++) { const p = i * w + j; I.push(p, p + 1, p + w, p + 1, p + w + 1, p + w); }
  return geometry(P, T, I);
}
function geometry(P, T, I) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
/** The outline round points of a plane, as a tight band would lie on them. */
function hull(L) { L.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = M => { const H = []; for (const p of M) { while (H.length > 1 && (H.at(-1)[0] - H.at(-2)[0]) * (p[1] - H.at(-2)[1]) - (H.at(-1)[1] - H.at(-2)[1]) * (p[0] - H.at(-2)[0]) <= 0) H.pop(); H.push(p); } return H.slice(0, -1); }; return [...half(L), ...half(L.slice().reverse())]; }
/** A flat band along points; out: which way its outside looks. */
function band(points, out, wide = .0075) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal'), n = points.length * 3, P = [], T = [], I = [], t = new THREE.Vector3(), o = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const p = curve.getPoint(i / n); curve.getTangent(i / n, t); out(p, o).addScaledVector(t, -o.dot(t)).normalize(); s.crossVectors(t, o); for (const [a, b] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) { P.push(p.x + s.x * a * wide + o.x * b * .0014, p.y + s.y * a * wide + o.y * b * .0014, p.z + s.z * a * wide + o.z * b * .0014); T.push(...DARK); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const p = i * 4 + j; I.push(p, p + 4, p + 1, p + 1, p + 4, p + 5); } return geometry(P, T, I);
}
/** From under each ear round below the chin, and from there up to the rim before and behind the ear. at: points of the skin in the pose the body is modelled in, x, y, z after one another; mouth: height of the lips; chin: how low the chin is. */
function straps(at, mouth, chin) {
  const O = new THREE.Vector3(0, mouth + .014, MID[2] - .012), to = new THREE.Vector3(0, chin - .006, MID[2] - .070).sub(O), long = to.length(); to.divideScalar(long); const n = new THREE.Vector3(1, 0, 0).cross(to), v = new THREE.Vector3(), L = [];
  for (let i = 0; i < at.length; i += 3) { v.set(at[i], at[i + 1], at[i + 2]).sub(O); if (Math.abs(v.dot(n)) < .008 && Math.abs(v.x) < .078 && v.dot(to) > -.01) L.push([v.x, v.dot(to)]); }
  const ring = hull(L).filter(p => p[1] > .002), side = Math.max(...ring.map(p => Math.abs(p[0]))) + .003, G = []; ring.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
  const place = (x, d) => new THREE.Vector3(x, 0, 0).addScaledVector(to, d).add(O), R = place(side, 0), away = (p, o) => o.copy(p).sub(O).addScaledVector(to, -.02);
  const under = [R, ...ring.filter((p, i) => !i || Math.hypot(p[0] - ring[i - 1][0], p[1] - ring[i - 1][1]) > .006).map(([x, d]) => { const l = Math.hypot(x, d) || 1; return place(x + x / l * .003, d + d / l * .003); }), place(-side, 0)];
  G.push(band(under, away)); for (const s of [-1, 1]) for (const [x, z] of [[.099, -.046], [.097, .052]]) { const foot = place(side * s, 0), top = new THREE.Vector3(x * s, MID[1] - .012, MID[2] + z), half = foot.clone().lerp(top, .5); half.x += .003 * s; G.push(band([foot, half, top], (p, o) => o.set(s, 0, 0), .006)); }
  return G;
}

/** The helmet with nobody in it yet. fit() lays the straps round a face; its colour is material.color. */
export class Helmet {
  constructor() { this.shell = shell(); this.mesh = new THREE.Mesh(this.shell, new THREE.MeshPhysicalMaterial({ ...sheet(), bumpScale: 3.5, roughness: .46, clearcoat: .5, clearcoatRoughness: .3, side: THREE.DoubleSide })); this.mesh.name = 'helmet'; this.mesh.material.name = 'heroHelmet'; this.mesh.castShadow = this.mesh.receiveShadow = true; }
  /** skin, mouth, chin: see straps(). toBone: the matrix from the pose of the body to the bone it hangs on. */
  fit(skin, mouth, chin, toBone) { const old = this.mesh.geometry; this.mesh.geometry = mergeGeometries([this.shell, ...straps(skin, mouth, chin)]).applyMatrix4(toBone); if (old !== this.shell) old.dispose(); }
}
