import * as THREE from 'three';
import { alike } from '../light/finish.js';
import { L } from '../light/chunks.js';
import { shake } from '../light/steady.js';
import { Painter, pass, v } from '../light/pass.js';
import { H, HEIGHT_KIND, kind, lift, lower, span } from '../land.js';

/** SHARE: size of the mirror picture for each level of quality, of the picture's width; 0 draws none. GUARD: how much wider than the picture the mirror sees, for ripples at the edge. DIP: metres under the water where the mirrored world is cut off. */
const SHARE = [0, .34, .5], GUARD = 1.12, DIP = .04;
/** HIGH: metres over the water between which the mirror fades out. SLIVER: water that fills less than this angle from shore to shore is not worth a mirror. CALM: how much larger another water must be before the mirror moves to it. FADE: how fast the mirror comes and goes, in shares a second. LINGER: pictures for which water still counts as seen after its last dot was. */
const HIGH = [26, 40], SLIVER = .005, CALM = 1.4, FADE = 4, LINGER = 20;
/** SPECK: things with a smaller radius than this many dots of the mirror picture stay out of it. AGAIN: seconds between two looks at what there is to mirror; LEAP: metres after which it is looked at at once. */
const SPECK = 7, AGAIN = .4, LEAP = 15, FAR = 4000;
/** The mirror is drawn in every other picture, which halves its cost: the water looks it up by true places, so it holds for the next picture too. STRIDE, SWING: metres, and cosine of the angle, by which the eye may move before it is drawn at once. */
const STRIDE = .8, SWING = .9986;

/** What the shaders of the water read. uMir: true height of the mirrored water, strength from 0 to 1. uMirEye: the eye under the water. uMirPV: from places round that eye to the mirror picture. */
export const MIRROR = { tMir: v(null), uMir: v(new THREE.Vector2(1e6, 0)), uMirEye: v(new THREE.Vector3()), uMirPV: v(new THREE.Matrix4()) };

/**
 * planarShare(y): how far water at true height y takes its reflection from the mirror picture, from 0 to 1.
 * planar(p, n, rough, grain): the light that water at true place p sends to the eye, and in its alpha how sure that is. n is the rippled normal, grain a scatter from 0 to 1.
 * The picture holds one over the distance from the mirrored eye in its alpha (0 for the sky), so a ripple moves the reflection of a far house more than that of a hull beside it.
 * Ripples too small to be seen lean towards the eye and away from it: they draw the reflection out upright, which TAPS looks along that line gather.
 */
const TAPS = 6;
export const PLANAR = `uniform sampler2D tMir; uniform vec2 uMir; uniform highp vec3 uMirEye; uniform highp mat4 uMirPV;
  float planarShare(float y) { return uMir.y * step(abs(y - uMir.x), .12); }
  vec2 mirrorSpot(highp vec3 q) { highp vec4 c = uMirPV * vec4(q, 1.); return c.xy / max(c.w, .001) * .5 + .5; }
  vec3 mirrorRay(vec3 v, vec3 n) { vec3 r = reflect(v, normalize(n)); r.y = max(r.y, .012); return normalize(r); }
  vec4 planar(highp vec3 p, vec3 n, float rough, float grain) {
    highp vec3 o = p - uMirEye; float near = length(o), d = 0.; vec3 v = vec3(o.x, -o.y, o.z) / near, r = mirrorRay(v, n), lean = vec3(normalize(o.xz + 1e-4), 0.).xzy * rough * rough * 1.3; vec2 u = mirrorSpot(o);
    for (int i = 0; i < 3; i++) { d = clamp(1. / max(textureLod(tMir, clamp(u, 0., 1.), 0.).a, ${(1 / FAR).toFixed(6)}) - near, .02, ${FAR.toFixed(1)}); u = mirrorSpot(o + r * d); }
    vec2 a = mirrorSpot(o + mirrorRay(v, n - lean) * d), b = mirrorSpot(o + mirrorRay(v, n + lean) * d), e = min(u, 1. - u); float lod = clamp(log2(length((b - a) * vec2(textureSize(tMir, 0))) / ${TAPS.toFixed(1)}), 0., 5.); vec4 s = vec4(0.);
    for (int i = 0; i < ${TAPS}; i++) { float t = (float(i) + grain) / ${TAPS.toFixed(1)}, q = t * 2. - 1.; s += vec4(textureLod(tMir, mix(a, b, t), lod).rgb, 1.) * exp(-2. * q * q); }
    return vec4(s.rgb / s.a, smoothstep(0., .02, min(e.x, e.y)));
  }`;

/** Shortest way on the map from x, z to a list of triangles (x, z, x, z, x, z, ...); 0 inside one of them. */
function away(tris, x, z) {
  let best = Infinity;
  for (let i = 0; i < tris.length; i += 6) {
    let left = 0, right = 0;
    for (let k = 0; k < 6; k += 2) {
      const ax = tris[i + k], az = tris[i + k + 1], bx = tris[i + (k + 2) % 6], bz = tris[i + (k + 3) % 6];
      const dx = bx - ax, dz = bz - az, px = x - ax, pz = z - az, side = dx * pz - dz * px;
      if (side < 0) left++; else right++;
      const t = Math.min(1, Math.max(0, (px * dx + pz * dz) / (dx * dx + dz * dz || 1)));
      best = Math.min(best, Math.hypot(px - dx * t, pz - dz * t));
    }
    if (!left || !right) return 0;
  }
  return best;
}

/** One level sheet of water: its true height y and its triangles on the map as a flat list x, z. */
export function sheetOfWater(y, tris) {
  const box = new THREE.Box3();
  for (let i = 0; i < tris.length; i += 2) box.expandByPoint(new THREE.Vector3(tris[i], y, tris[i + 1]));
  return { y, tris, box };
}

/**
 * Real reflections on the sea, the harbour and the ponds: the town drawn once more from the mirrored eye, small, before the picture itself.
 * One picture serves one height of water. It goes to the water that fills most of the view; other water keeps the reflections that shade.js finds in the last picture.
 */
export class WaterMirror {
  /** seen: src/seen.js, which knows what is hidden behind houses. skip: materials and objects that never go into the mirror. bike: the rider's own; it stays out while the eye is hers. */
  constructor({ renderer, scene, camera, finish, waters, seen, skip, bike }) {
    Object.assign(this, { r: renderer, scene, eye: camera, finish, waters, seen, bike, skip: new Set(skip) });
    this.town = []; this.mine = []; this.shown = []; this.wait = 0; this.at = new THREE.Vector3(1e9, 0, 0);
    this.turns = this.shots = 0; this.drawn = { y: NaN, turn: -9, at: new THREE.Vector3(), way: new THREE.Vector3() };
    this.way = new THREE.Vector3(); this.ball = new THREE.Sphere(); this.box = new THREE.Box3();
    this.on = !/[?&]film/.test(location.search);
    this.sheet = null; this.k = 0; this.stats = { calls: 0, triangles: 0 };
    this.cam = new THREE.PerspectiveCamera(); this.cam.matrixAutoUpdate = this.cam.matrixWorldAutoUpdate = false; seen.twin = this.cam;
    this.plane = new THREE.Plane(); this.clip = new THREE.Vector4(); this.jit = new THREE.Vector2(); this.view = new THREE.Frustum(); this.m = new THREE.Matrix4(); this.turn = new THREE.Matrix4();
    this.painter = new Painter(renderer);
    this.copy = pass({ tC: v(null), tD: v(null), back: v(new THREE.Matrix4()) }, `uniform sampler2D tC; uniform highp sampler2D tD; uniform highp mat4 back;
      void main() { vec3 c = texture2D(tC, u).rgb; if (any(equal(floatBitsToUint(c) & uvec3(0x7f800000u), uvec3(0x7f800000u)))) c = vec3(0.); float d = texture2D(tD, u).r; highp vec4 q = back * vec4(vec3(u, d) * 2. - 1., 1.); gl_FragColor = vec4(clamp(c, 0., 7.), d >= 1. ? 0. : 1. / max(length(q.xyz / q.w), .05)); }`);
  }

  /** Makes the pictures in the size of the present quality; true if there is a mirror at this quality. */
  fit() {
    const share = this.on && this.finish.ao ? SHARE[this.finish.level] : 0;
    if (!share) { this.free(); return false; }
    const { width, height } = this.finish.rt, w = Math.max(8, Math.round(width * share)), h = Math.max(8, Math.round(height * share));
    if (this.rt?.width === w && this.rt.height === h) return true;
    this.free();
    this.rt = alike(w, h, 0);
    this.out = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    MIRROR.tMir.value = this.out.texture; this.k = 0; this.drawn.y = NaN;
    return true;
  }

  free() { this.rt?.dispose(); this.rt?.depthTexture.dispose(); this.out?.dispose(); this.rt = this.out = MIRROR.tMir.value = null; }

  /** Behind the loading screen: makes the one shader that is the mirror's own. */
  warm() { if (this.fit()) this.painter.draw(this.copy, this.out, { tC: this.rt.texture, tD: this.rt.depthTexture }); this.r.setRenderTarget(null); }

  /** Metres on the map from the eye to the farthest corner of a box. */
  reach({ min, max }) { const { x, z } = this.eye.position; return Math.hypot(Math.max(max.x - x, x - min.x), Math.max(max.z - z, z - min.z)); }

  /** Can water still be seen in the picture? */
  open({ userData: note }) { const { frame } = this.finish.motion; return note.drawn === frame && frame - note.seen <= LINGER; }

  /** The angle that a sheet of water fills between its near and its far shore, less if it is narrow; 0 if it is out of the picture. */
  size({ y, tris, box }) {
    const { x, y: top, z } = this.eye.position, h = top - y;
    if (h < .05 || !this.view.intersectsBox(box)) return 0;
    const near = away(tris, x, z), far = this.reach(box), wide = Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z);
    return (Math.atan2(h, near) - Math.atan2(h, far)) * Math.min(1, wide / Math.max(near, 1));
  }

  /** Notes on the mesh in which picture of the town it was drawn last, and asks the graphics card whether any dot of it could be seen there. The answer comes some pictures later; nobody waits for it. */
  watch(mesh) {
    const gl = this.r.getContext(), KIND = gl.ANY_SAMPLES_PASSED_CONSERVATIVE, note = mesh.userData;
    let query = null, asking = false, open = false;
    note.drawn = note.seen = -LINGER;
    mesh.onBeforeRender = (r, scene, camera) => {
      if (camera !== this.eye) return;
      note.drawn = this.finish.motion.frame;
      if (asking && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) { if (gl.getQueryParameter(query, gl.QUERY_RESULT)) note.seen = note.drawn; asking = false; }
      if (!asking) { gl.beginQuery(KIND, query ??= gl.createQuery()); open = true; }
    };
    mesh.onAfterRender = () => { if (open) { gl.endQuery(KIND); open = false; asking = true; } };
    mesh.geometry.addEventListener('dispose', () => { gl.deleteQuery(query); query = null; asking = false; });
  }

  /** The largest sheet among those that could be seen in the last picture. */
  largest() {
    let best = null, most = SLIVER, held = 0;
    this.view.setFromProjectionMatrix(this.m.multiplyMatrices(this.eye.projectionMatrix, this.eye.matrixWorldInverse));
    for (const mesh of this.waters) {
      if (mesh.userData.drawn === undefined) this.watch(mesh);
      if (!this.open(mesh)) continue;
      for (const sheet of mesh.userData.sheets) {
        const size = this.size(sheet);
        if (sheet.y === this.sheet?.y) held = Math.max(held, size);
        if (size > most) { most = size; best = sheet; }
      }
    }
    return held > SLIVER && most < held * CALM ? this.sheet : best;
  }

  /** Once a picture, before the town is drawn, with the camera where it will be drawn from. */
  step(dt) {
    this.wait -= dt;
    const mir = MIRROR.uMir.value, { eye } = this;
    this.turns++;
    mir.y = 0; this.stats.calls = this.stats.triangles = 0;
    if (!this.fit()) { this.k = 0; return; }
    const h = lift(eye);
    try {
      const best = this.largest(), same = best && best.y === this.sheet?.y;
      if (!same && this.k <= 0) this.sheet = best;
      this.k = THREE.MathUtils.clamp(this.k + (best && best.y === this.sheet?.y ? dt : -dt) * FADE, 0, 1);
      if (!this.sheet || this.k <= 0) return;
      const share = this.k * (1 - THREE.MathUtils.smoothstep(eye.position.y - this.sheet.y, ...HIGH));
      if (share <= 0 || eye.position.y - this.sheet.y < .05) return;
      if (!this.holds(this.sheet.y)) this.draw(this.sheet.y);
      mir.x = this.sheet.y; mir.y = share;
    } finally { lower(eye, h); }
  }

  /** For pictures that are not of the town from the street: no water uses the mirror. */
  rest() { MIRROR.uMir.value.y = this.k = 0; }

  /** Is the mirror of the last picture still good for this one? */
  holds(y) {
    const { drawn, eye, turns } = this;
    return drawn.y === y && turns - drawn.turn === 1 && drawn.at.distanceTo(eye.position) < STRIDE && drawn.way.dot(eye.getWorldDirection(this.way)) > SWING;
  }

  /** Puts the eye under the water: height and pitch turned over. What it sees at the left stands at the left, only upside down. Everything under the water is cut off by the near plane. */
  place(y) {
    const { cam, eye, plane, clip, jit, rt } = this, e = eye.matrixWorld.elements, m = cam.matrixWorld.elements;
    for (let i = 0; i < 16; i++) m[i] = e[i];
    m[1] = -e[1]; m[9] = -e[9]; m[4] = -e[4]; m[6] = -e[6]; m[13] = 2 * y - e[13];
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); cam.near = eye.near; cam.far = eye.far; cam.fov = eye.fov; cam.aspect = eye.aspect; cam.layers.mask = eye.layers.mask;
    const P = cam.projectionMatrix.copy(eye.projectionMatrix).elements;
    P[0] /= GUARD; P[5] /= GUARD;
    if (this.finish.remembers) { shake(this.shots, jit); P[8] -= 2 * jit.x / rt.width; P[9] -= 2 * jit.y / rt.height; }
    plane.normal.set(0, 1, 0); plane.constant = DIP - y; plane.applyMatrix4(cam.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const corner = (Math.sign(clip.x) + P[8]) / P[0] * clip.x + (Math.sign(clip.y) + P[9]) / P[5] * clip.y - clip.z + (1 + P[10]) / P[14] * clip.w;
    clip.multiplyScalar(2 / corner); P[2] = clip.x; P[6] = clip.y; P[10] = clip.z + 1; P[14] = clip.w;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    MIRROR.uMirEye.value.setFromMatrixPosition(cam.matrixWorld);
    MIRROR.uMirPV.value.multiplyMatrices(cam.projectionMatrix, this.turn.extractRotation(cam.matrixWorld).transpose());
    this.copy.uniforms.back.value.copy(MIRROR.uMirPV.value).invert();
  }

  /** Is this thing, or every copy of it, only a few dots wide in the mirror? Batches and skinned bodies always count as large. */
  speck(o) {
    const sphere = o.geometry.boundingSphere;
    if (!sphere || !o.isMesh || o.isBatchedMesh || o.isSkinnedMesh || o.geometry.isInstancedBufferGeometry || !o.isInstancedMesh && !o.frustumCulled) return false;
    const dots = this.rt.height * this.eye.projectionMatrix.elements[5] / 2, small = matrix => { const { center, radius } = this.ball.copy(sphere).applyMatrix4(matrix); return radius * dots < SPECK * (center.distanceTo(this.at) - radius); };
    if (!o.isInstancedMesh) return small(o.matrixWorld);
    for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, this.m); if (!small(this.m.premultiply(o.matrixWorld))) return false; }
    return true;
  }

  /** Does this thing, seen from under the water, stay below the far shore? Then no water shows it. slope: how steeply one looks up from there to the far shore. */
  sunk(o, slope) {
    const box = o.geometry.boundingBox;
    if (!box || !o.isMesh || o.isInstancedMesh || o.isBatchedMesh || o.isSkinnedMesh || o.geometry.isInstancedBufferGeometry) return false;
    const { min, max } = this.box.copy(box).applyMatrix4(o.matrixWorld), { x, y, z } = this.at, k = kind(o.material);
    const ground = k === HEIGHT_KIND.absolute ? 0 : k === HEIGHT_KIND.origin ? H(o.matrixWorld.elements[12], o.matrixWorld.elements[14]) : span((min.x + max.x) / 2, (min.z + max.z) / 2, Math.hypot(max.x - min.x, max.z - min.z) / 2)[1];
    return max.y + ground - 2 * this.sheet.y + y < slope * Math.hypot(Math.max(min.x - x, 0, x - max.x), Math.max(min.z - z, 0, z - max.z));
  }

  /** Notes what is worth mirroring from here. Whatever lies flat on the ground is never seen from below. */
  look() {
    this.wait = AGAIN; this.at.copy(this.eye.position); this.town.length = this.mine.length = 0;
    let shore = 1; for (const mesh of this.waters) if (this.open(mesh)) for (const { y, box } of mesh.userData.sheets) if (y === this.sheet.y) shore = Math.max(shore, this.reach(box));
    const slope = (this.at.y - this.sheet.y) / shore;
    const note = (o, list) => {
      if (!o.visible) return;
      if (o === this.bike.root) list = this.mine;
      if (o.isLight) this.town.push(o);
      if (!o.material) { for (const child of o.children) note(child, list); return; }
      const [m] = [].concat(o.material);
      if (this.skip.has(o) || this.skip.has(m) || m.colorWrite === false || m.transparent && m.polygonOffset || this.speck(o) || this.sunk(o, slope)) return;
      list.push(o);
    };
    for (const o of this.scene.children) note(o, this.town);
  }

  /** What of it is there in this picture. */
  present() {
    const { scene, shown } = this, there = o => { for (; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; } return false; };
    shown.length = 0;
    for (const o of this.town) if (there(o)) shown.push(o);
    if (!this.bike.hero?.own) for (const o of this.mine) if (there(o)) shown.push(o);
    return shown;
  }

  draw(y) {
    const { r, scene, finish, stats } = this, target = r.getRenderTarget(), shade = r.shadowMap, { autoUpdate, needsUpdate } = shade, { children, matrixWorldAutoUpdate } = scene, { calls, triangles } = r.info.render;
    if (this.wait <= 0 || this.drawn.y !== y || this.at.distanceTo(this.eye.position) > LEAP) this.look();
    this.shots++; this.place(y);
    Object.assign(this.drawn, { y, turn: this.turns }); this.drawn.at.copy(this.eye.position); this.eye.getWorldDirection(this.drawn.way);
    const shown = this.present();
    shade.autoUpdate = shade.needsUpdate = scene.matrixWorldAutoUpdate = false; scene.children = shown;
    if (finish.remembers) L.lTick.value = 5.588238 * (1 + this.shots % 32);
    try {
      r.setRenderTarget(this.rt); r.clear(); r.render(scene, this.cam);
      this.painter.draw(this.copy, this.out, { tC: this.rt.texture, tD: this.rt.depthTexture });
    } finally {
      L.lTick.value = 0; scene.children = children; scene.matrixWorldAutoUpdate = matrixWorldAutoUpdate; shade.autoUpdate = autoUpdate; shade.needsUpdate = needsUpdate;
      r.setRenderTarget(target); stats.calls = r.info.render.calls - calls; stats.triangles = r.info.render.triangles - triangles;
    }
  }
}
