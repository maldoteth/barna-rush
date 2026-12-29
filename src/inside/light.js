// The light of the temple: puts the panes into the walls, follows the sun of Barcelona, and hands the stones what they need. Read docs/INSIDE-LIGHT.md.
import * as THREE from 'three'; import { U, clamp } from '../data.js'; import { L } from '../light/chunks.js'; import { aloof } from '../land.js';
import * as Clock from '../transit/clock.js'; import { daylight, skyFrom } from './sun.js'; import { flood, onWall, openings } from './windows.js'; import { WALLS, RAYS, FIELD } from './rays.js';
import { panesOf, glassMaterial, sunGlass, sheet, Bake, skyBehind } from './glass.js'; import { Field } from './field.js'; import { lightUp } from './lit.js'; import { Lamps, fittings } from './lamps.js'; import { shafts } from './shafts.js'; import { through } from '../firsts.js';

const areaOf = r => Math.abs(r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/** What a pane gives to the stones near it. The eye forgives that blue glass lets through less light than gold: all tones wash with nearly the same strength. */
const wash = tone => { const m = flood(tone), k = .33 / (.14 + m[0] * .3 + m[1] * .59 + m[2] * .11); return m.map(v => v * k); };
const V = (...a) => ({ value: new THREE.Vector3(...a) }), N = v => ({ value: v }), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], FAR = .02, STEP = .0012, DUSK = new THREE.Vector3(.1, .065, .035);
/** Clouds that pass before the sun, the same for everybody at the same moment. */
export function drift(ms) { const t = ms / 2.1e5, n = k => { const x = Math.sin(k * 127.1) * 43758.5453; return x - Math.floor(x); }, i = Math.floor(t), f = t - i, s = f * f * (3 - 2 * f), v = n(i % 9973) * (1 - s) + n((i + 1) % 9973) * s; return .8 * clamp((v - .62) / .2, 0, 1); }
/** What the eye takes for white: by day pale stone is nearly neutral in here, as in photographs of the temple; when the low sun comes in through the gold and red of the Passion side it may keep half of that warmth, at night a little. */
const whiteAt = D => { const t = clamp(Math.max((D.deg - 5) / 13, (.75 - D.dir[2]) / .5), .42, 1) * D.day, day = t * t * (3 - 2 * t), n = D.night; return [1 - .16 * day - .04 * n, 1, 1 + .42 * day + .2 * n]; };
/** How a picture is developed in here (src/light/finish.js). */
export const LOOK_INSIDE = { con: 1.95, sat: 1.2, cool: .1, warm: .1, bloom: .1, key: .4, open: .1 }, EXPOSURE = 1.8, USUAL = 2000;
export const lookAt = D => ({ ...LOOK_INSIDE, con: 1.95 + .1 * (1 - D.day), key: .34 + .09 * D.day, sat: 1.2 + .1 * D.day, open: .5 - .4 * D.day, bloom: .12 + .02 * (1 - D.day), warm: .15 + .1 * (1 - D.day) });

export class TempleLight {
  /** room: what src/inside/room.js gives, when it is ready and room.group stands where it shall be. Nothing is drawn yet: that is what steps() does. */
  constructor(renderer, room, { sheetSize = 2048 } = {}) {
    room.group.updateWorldMatrix(true, false); const place = room.group.matrixWorld.clone(), raw = room.raw || room.plan, plan = this.plan = { ...openings(raw), ...fittings(raw) }, { walls, panes } = plan; if (walls.length > WALLS) throw new Error('inside: more walls than the shaders know: ' + walls.length);
    this.r = renderer; this.room = room; this.high = place.elements[13]; for (const p of panes) walls[p.wall].glazed = true; this.sheetSize = sheetSize; this.perMetre = sheet(walls, sheetSize); this.group = new THREE.Group(); this.group.name = 'temple light'; this.group.matrixAutoUpdate = false; this.eyeAt = 1; this.casts = Object.values(room.meshes).filter(m => m.castShadow);
    const each = (f, none) => N(Array.from({ length: WALLS }, (_, i) => new THREE.Vector4(...(walls[i] ? f(walls[i]) : none))));
    this.u = { wA: each(w => [...w.n, w.d, 0], [0, 0, 1, 0]), wB: each(w => [w.u0, w.u1, w.v0, w.v1], [0, 0, 0, 0]), wC: each(w => w.map, [-9, -9, 0, 0]), tPanes: N(null), perM: N(this.perMetre), sunDir: V(0, 1, 0), sunCol: V(), skyCol: V(), glowCol: V(), townCol: V(), allCol: V(), openCol: V(), night: N(0), lampsOn: N(0), time: N(0), tField: N(null), tPlan: N(null), tShade: N(null), tSun: N(null), white: V(1, 1, 1), sunView: { value: new THREE.Vector2(.01, 100) }, mShade: N(new THREE.Matrix4()), shadeOn: N(0), bodies: N(Array.from({ length: 12 }, () => new THREE.Vector4())), place: N(place), temple: N(place.clone().invert()), gain: N(1), frost: N(.024), air: N(.05) };
    this.field = new Field(renderer, this.u); this.u.tField.value = this.field.rt.texture; this.shadeMap(); lightUp(room.material, this.u);
  }
  /** Lets the graphics card build the shaders of a scene aside, for the target they will draw to. */
  warm(scene, target) { const r = this.r, old = r.getRenderTarget(); r.setRenderTarget(target); const p = r.compileAsync(scene, this.none ||= new THREE.Camera()); r.setRenderTarget(old); return p; }
  /** Everything that takes time, in steps of a few milliseconds each; a step may give a promise to wait for. */
  *steps(ms) {
    const u = this.u, geo = panesOf(this.plan); this.gather(); yield; u.tPlan.value = this.ground(this.plan.columns); yield; const bake = new Bake(geo, this.sheetSize, this.perMetre); yield this.warm(bake.scene, bake.rt); bake.run(this.r); this.sheet = bake.rt; u.tPanes.value = this.sheet.texture; yield;
    this.glass = new THREE.Mesh(geo, glassMaterial(u)); this.glass.frustumCulled = false; this.glass.name = 'panes'; this.behind.children[0].geometry = geo; this.beams = shafts(u, this.plan); this.lamps = new Lamps(u, this.plan); this.sky = skyBehind(u); this.group.add(this.glass, this.beams, this.lamps.group, this.sky); this.town(); yield;
    this.set(ms); yield this.warm(this.field.scene, this.field.rt); for (let i = 0; i < 93; i += 8) { this.field.run(Math.min(8, 93 - i)); yield; } yield this.warm(this.behind, this.tint); yield this.warm(this.flat, this.map); yield this.warm(this.shapes(), this.shade); this.cast(); yield; this.people(true);
  }
  /** How far it is to the next column, for the mirror in the floor. */
  ground(columns) { const W = 400, H = 256, d = new Uint8Array(W * H).fill(255); for (const c of columns) { const i0 = (c.x + 46) * 4, j0 = (c.z + 32) * 4, R = Math.ceil((8 + c.radius) * 4); for (let j = Math.max(0, Math.floor(j0 - R)); j < Math.min(H, j0 + R); j++) for (let i = Math.max(0, Math.floor(i0 - R)); i < Math.min(W, i0 + R); i++) { const m = (Math.hypot(i + .5 - i0, j + .5 - j0) / 4 - c.radius) / 8 * 255, k = j * W + i; if (m < d[k]) d[k] = Math.max(0, m); } } const t = new THREE.DataTexture(d, W, H, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; }
  /** Small panes that stand together in one wall count as one source. */
  gather() {
    const { walls, panes } = this.plan, by = []; for (const p of panes) { const a = areaOf(p.ring), v = p.v + p.h * .47, c = wash(p.tone).map(k => k * p.glow), q = a < 14 && by.find(b => b.wall === walls[p.wall] && b.a < 16 && Math.hypot(b.u / b.a - p.u, (b.v / b.a - v) * .7) < 4.4); if (q) { q.a += a; q.u += p.u * a; q.v += v * a; q.sum = q.sum.map((k, i) => k + c[i] * a); } else by.push({ wall: walls[p.wall], a, u: p.u * a, v: v * a, sum: c.map(k => k * a) }); }
    this.windows = by.map(q => ({ ...q, tone: q.sum.map(k => k / q.a), at: onWall(q.wall, q.u / q.a, q.v / q.a, .1), out: [q.wall.n[0], 0, q.wall.n[1]] }));
  }
  /** Where a beam that comes in at a window ends: on the floor or on a wall. */
  lands(at, d) { let t = d[1] < -1e-4 ? -at[1] / d[1] : 1e4, n = [0, 1, 0]; for (const w of this.plan.walls) { const k = d[0] * w.n[0] + d[2] * w.n[1]; if (k < 1e-4) continue; const s = (w.d - at[0] * w.n[0] - at[2] * w.n[1]) / k; if (s < .3 || s > t) continue; const x = at[0] + d[0] * s, y = at[1] + d[1] * s, z = at[2] + d[2] * s, u = z * w.n[0] - x * w.n[1]; if (u < w.u0 || u > w.u1 || y < w.v0 || y > w.v1) continue; t = s; n = [-w.n[0], 0, -w.n[1]]; } return t > 200 ? null : { at: at.map((v, i) => v + d[i] * t + n[i] * .4), n }; }
  sources() {
    const D = this.now, out = this.lamps.sources(this.u.lampsOn.value ** 2, this.u.openCol.value.toArray()), back = D.dir.map(v => -v); let all = [0, 0, 0]; const add = s => { out.push(s); all = all.map((v, i) => v + s.light[i] * s.size * (s.n ? 1 : 4)); };
    for (const w of this.windows) { const k = Math.max(0, dot(w.out, D.dir)), sky = skyFrom(D, [w.out[0] * .9, .42, w.out[2] * .9]), grey = w.tone[0] * .3 + w.tone[1] * .59 + w.tone[2] * .11, lit = w.tone.map((t, i) => (t * .68 + grey * .32) * sky[i] * .9 + t * D.sun[i] * k * .62); add({ at: w.at, size: w.a, n: w.out.map(v => -v), light: lit }); if (k > .03 && D.sun[0] > .02) { const e = this.lands(w.at, back); if (e) add({ at: e.at, size: w.a * 1.2, n: e.n, light: w.tone.map((t, i) => t * D.sun[i] * k * .36) }); } }
    const l = all[0] * .3 + all[1] * .59 + all[2] * .11; this.bright = l; this.u.allCol.value.set(...all.map(v => (v * .4 + l * .6) * .00008 * (6 - 5 * D.day))); return out;
  }

  // ---- the shade of the room itself, drawn anew only when the sun has moved
  shadeMap() { const S = this.shade = new THREE.WebGLRenderTarget(2048, 2048, { format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), d = S.depthTexture = new THREE.DepthTexture(2048, 2048, THREE.UnsignedIntType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; this.u.tShade.value = d; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.tint = new THREE.WebGLRenderTarget(2048, 2048, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter }); this.u.tSun.value = this.tint.texture; this.mSun = sunGlass(this.u); this.behind = new THREE.Scene(); const m = new THREE.Mesh(new THREE.BufferGeometry(), this.mSun); m.frustumCulled = false; this.behind.add(m); this.dark = new THREE.Scene(); this.dark.overrideMaterial = aloof(new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide })); }
  /** One plain and one manifold body in the dark dress of the shade, so that its shaders can be built before they are needed. */
  shapes() { const S = new THREE.Scene(), g = this.casts[0].geometry, m = this.dark.overrideMaterial; S.add(new THREE.Mesh(g, m), new THREE.InstancedMesh(g, m, 1)); return S; }
  cast() {
    if (this.now.sun[0] < .02) { this.u.shadeOn.value = 0; return; } const c = this.cam, P = this.u.place.value, d = new THREE.Vector3(...this.now.dir), m = new THREE.Vector3(3, 28, 0), at = m.clone().addScaledVector(d, 90); c.position.copy(at.applyMatrix4(P)); c.up.set(0, 1, 0); c.lookAt(m.applyMatrix4(P)); c.updateMatrixWorld(); const b = new THREE.Box3(), q = new THREE.Vector3(); for (let i = 0; i < 8; i++) b.expandByPoint(q.set(i & 1 ? 53 : -46, i & 2 ? 58 : -.5, i & 4 ? 32 : -32).applyMatrix4(P).applyMatrix4(c.matrixWorldInverse));
    c.left = b.min.x; c.right = b.max.x; c.bottom = b.min.y; c.top = b.max.y; c.near = -b.max.z - 2; c.far = -b.min.z + 2; c.updateProjectionMatrix(); const r = this.r, old = r.getRenderTarget(), black = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha(); this.dark.children = this.casts; r.setRenderTarget(this.shade); r.clear(); r.render(this.dark, c); this.dark.children = [];
    this.u.mShade.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse).multiply(P); this.u.shadeOn.value = 1; this.u.sunView.value.set(1 / (c.right - c.left), c.far - c.near); r.setClearColor(0, 1); r.setRenderTarget(this.tint); r.clear(); r.render(this.behind, c); r.setClearColor(black, alpha); r.setRenderTarget(old);
  }

  // ---- people and everything else that is dressed in the game's common materials: they read this light from the map the town uses
  town() {
    const T = this.map = new THREE.WebGLArrayRenderTarget(192, 192, 5, { depthBuffer: false, type: THREE.HalfFloatType }), at = new THREE.Vector3(4, 0, 0).applyMatrix4(this.u.place.value), y = Math.max(this.high + 1.2 - 4, 0) / 4.5, M = this.mTown = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { ...this.u, layer: N(0), town: V(at.x - 64, at.z - 64, this.high + 1.2), lift: N(1 + y * y) }, vertexShader: 'varying vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `${RAYS} ${FIELD} varying vec2 v; uniform float layer; uniform vec3 town; uniform float lift; uniform sampler2D tSun; uniform highp sampler2DShadow tShade; uniform mat4 mShade; uniform float shadeOn; uniform vec3 white; void main() { vec3 p = (temple * vec4(town.x + v.x * 128., town.z, town.y + v.y * 128., 1.)).xyz; if (layer < 1.5) { gl_FragColor = vec4(.1, .1, .5, .5); return; } if (layer > 3.5) { gl_FragColor = vec4(.3, .28, .25, .6); return; }
      if (layer < 2.5) { gl_FragColor = vec4(0.); return; } vec3 s = vec3(0.); if (shadeOn > .5) { vec4 c = mShade * vec4(p, 1.); s = textureLod(tSun, c.xy, 6.).rgb * sunCol; float k = 0.; for (int i = 0; i < 16; i++) k += texture(tShade, vec3(c.xy + (vec2(i & 3, i >> 2) - 1.5) * .016, c.z - .001)); s *= k / 16.; } gl_FragColor = vec4(sqrt((fall(litAt(p), vec3(0., .4, 0.)) * white * .62 + s * .24) / 1.1 * lift), 1.); }` });
    this.flat = new THREE.Scene(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), M); m.frustumCulled = false; this.flat.add(m);
    // what the shared light rules read while this room is drawn; pairs [uniform, value] to be exchanged before and after, as src/transit/below.js does
    this.air = [[L.lTown, T.texture], [L.lMap, new THREE.Vector4(at.x - 64, at.z - 64, 1 / 128, 1 / 128)], [L.lSun, new THREE.Vector4(0, 1, 0, 0)], [L.lSunC, new THREE.Vector3(6, 6, 6)], [L.lSky, new THREE.Vector3(.05, .05, .05)], [L.lGlow, new THREE.Vector4()], [L.lFar, new THREE.Vector4()], [L.lAir, new THREE.Vector4(1000, .29, 0, 0)], [L.lSh, new THREE.Vector4(.1, .05, 0, 0)], [L.lQ, new THREE.Vector4(1, 0, 0, 1)], [U.uNight, 0], [U.uDay, 1], [U.uWet, 0]];
  }
  people(all) { const r = this.r, old = r.getRenderTarget(), k = this.mTown.uniforms.layer; for (const i of all ? [0, 1, 2, 3, 4] : [3]) { k.value = i; r.setRenderTarget(this.map, i); r.render(this.flat, this.none); } r.setRenderTarget(old); }
  swap() { for (const q of this.air) { const v = q[0].value; q[0].value = q[1]; q[1] = v; } }

  // ---- from picture to picture
  /** Sun, sky and lamps of a moment; feeds the field, but does not draw anything. */
  set(ms, cloud = 0) {
    const u = this.u, D = this.now = daylight(ms, cloud), l = (D.sky[0] + D.sky[1] + D.sky[2]) / 3; for (const [k, v] of [['sunCol', D.sun], ['skyCol', D.sky], ['glowCol', D.glow], ['townCol', D.town]]) u[k].value.fromArray(v); u.night.value = D.night; u.white.value.fromArray(whiteAt(D)); u.lampsOn.value = .22 + .78 * (1 - clamp(D.day * 1.25, 0, 1)); const w = this.room.material.userData.uniforms; if (w.uLamp) w.uLamp.value = .3 + .2 * u.lampsOn.value; u.openCol.value.set(...D.sky.map(v => (v * .6 + l * .4) * 1.5)).addScaledVector(DUSK, 1 - D.day);
    const was = this.fed, turned = was ? Math.acos(clamp(dot(D.dir, was.dir), -1, 1)) : 9, dimmed = was ? Math.abs(cloud - was.cloud) : 9; if (turned > STEP || dimmed > .04) { this.fed = { dir: D.dir, cloud }; u.sunDir.value.fromArray(D.dir); this.field.feed(this.sources()); } return { turned, dimmed };
  }
  /** Before each picture. ms: the moment in the city (Clock.moment()). cloud 0..1. bodies: [{ x, y, z, h }] in the temple's frame, the first twelve throw a shade. */
  update(ms, { cloud = 0, dt = .016, bodies = [] } = {}) {
    const u = this.u; this.eyeAt += (1 - this.eyeAt) * (1 - Math.exp(-dt / 1.7)); u.time.value = (u.time.value + dt) % 1000; for (let i = 0; i < 12; i++) { const b = bodies[i]; u.bodies.value[i].set(b?.x || 0, b?.y || 0, b?.z || 0, b?.h || 0); }
    const { turned, dimmed } = this.set(ms, cloud); if (this.behindTime) { this.behindTime = false; this.cast(); this.people(); } if (turned > FAR || dimmed > .5) { this.field.at = 0; this.field.run(); this.todo = 0; this.cast(); this.people(); } else if (turned > STEP || dimmed > .04) { this.todo ||= 93; if (turned > STEP) this.cast(); } else if (this.todo > 0) { this.field.run(6); this.todo -= 6; if (this.todo <= 0) this.people(); }
  }
  /** While she is still in the street before the door: the light in here keeps up with the sun in small steps, so that nothing is left to do when she comes in. */
  keep(ms, cloud = 0) { const { turned, dimmed } = this.set(ms, cloud); if (turned > STEP || dimmed > .04) { this.todo = 93; this.behindTime = true; } if (this.todo > 0) { this.field.run(3); this.todo -= 3; } }
  /** Call when somebody comes in from the street: the eye needs some seconds to open. */
  enter() { this.eyeAt = this.now.night > .5 ? 1.5 : .3; }
  /** The eye opens wider when less light comes in, but never makes day of night. */
  get exposure() { return EXPOSURE * this.eyeAt * (1 + (clamp((USUAL / this.bright) ** .7, .85, 2) - 1) * this.now.day); }
  dispose() { this.sheet?.dispose(); this.field.dispose(); this.shade.dispose(); this.tint.dispose(); this.mSun.dispose(); this.shade.depthTexture.dispose(); this.map.dispose(); this.mTown.dispose(); this.lamps.dispose(); for (const m of [this.glass, this.beams, this.sky]) { m.geometry.dispose(); m.material.dispose(); } this.u.tPlan.value.dispose(); }
}

/** Called once by src/inside/furnish.js, when the group of the room stands at its place. I: the Inside, r: the room, breath: lets a picture pass. Gives a part of the room like the others; see docs/INSIDE-LIGHT.md. */
export async function light(I, r, breath = () => new Promise(q => setTimeout(q))) {
  const T = new TempleLight(I.G.renderer, r), S = I.stage; for (const q of T.steps(Clock.moment())) { await q; await (I.G.firsts.hasty ? breath() : through(I.G.renderer.getContext())); } S.taken = true; I.scene.fog.density = .0002;
  return {
    light: T, group: T.group, swap: () => T.swap(), enter() { T.enter(); }, street() { const ms = Clock.moment(); T.keep(ms, Math.max(U.uWet.value, drift(ms))); }, drop() { T.dispose(); },
    frame(dt) {
      const ms = Clock.moment(), D = T.now, p = I.own(), here = { x: p[0], y: 0, z: p[1], h: 1.72 }; T.update(ms, { dt, cloud: Math.max(U.uWet.value, drift(ms)), bodies: [here, ...I.bodies?.() || []] }); I.exposure = T.exposure; I.develop = lookAt(D); 
      // for people: a soft light from above that gives them a side and a shade; the colour of the place comes from the map
      const x = I.foot.pos.x, z = I.foot.pos.z; S.sun.target.position.set(x, I.y, z); S.sun.position.set(x + 1.6, I.y + 14, z + 1.1); S.sun.intensity = .1 + .4 * D.day; S.sun.color.setRGB(1, .84 + .13 * D.day, .62 + .34 * D.day); S.sky.intensity = .02 + .06 * D.day; I.scene.environmentIntensity = .025 + .125 * D.day;
    },
  };
}
