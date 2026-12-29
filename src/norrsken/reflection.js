import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { H, HEIGHT_KIND, kind } from '../land.js';
import { INDEX } from '../hero/rig.js';
import { MIST, PICTURES } from './mirrors.js';
import { toOwn } from './entrance.js';

/** What the stencil says of a dot: glass, or the body in the glass (this and more, for the body may cover itself). */
const GLASS = 1,
  BODY = 2;
/** After everything solid of the house, before everything clear. */
const ORDER = 20;
/** Metres between the player and the glass: up to FULL the body shows whole, at GONE no more. */
const FULL = 9.6,
  GONE = 10.5;
/** How far the arms reach to a side and up, so that no part of the body is missed. */
const REACH = 0.85,
  TALL = 2.3;
/** How far a head turns and nods, in radians. */
const TURN = 1.2,
  NOD = 0.7;
/** The picture of the room lies at least so far behind the body. */
const CLEAR = 1.5;
const UP = new THREE.Vector3(0, 1, 0);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const FLAT = 'varying vec3 at; void main() { at = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const BLEND = {
  blending: THREE.CustomBlending,
  blendSrc: THREE.SrcAlphaFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
};

function layer(name, order, options) {
  const material = new THREE.ShaderMaterial({ name: `reflection ${name}`, vertexShader: FLAT, fragmentShader: 'void main() { gl_FragColor = vec4(0.); }', stencilWrite: true, ...options });
  material.landKind = HEIGHT_KIND.absolute;
  return { material, order: ORDER + order };
}

/** The passes over the glasses of one wall, in the order they are drawn; the body comes between the second and the third. The picture in the glass gets the depth of a wall at the far end of the room that it shows, not that of the glass: the memory of the pictures and the streaks then move it as a room behind the glass, and the glass lays no corner shade on the body. The mist is the house's own picture laid over the body, all of it when the body is out of reach and only its pale grey when the body is near. */
function layers({ floor, picture }, { feet, seen, deep }) {
  return [
    layer('mark', 0, {
      ...BLEND,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
      stencilRef: GLASS,
      stencilFunc: THREE.AlwaysStencilFunc,
      stencilZPass: THREE.ReplaceStencilOp,
      uniforms: { uEye: picture.uniforms.uEye, feet, seen },
      fragmentShader: `varying vec3 at; uniform vec3 uEye, feet; uniform float seen;
        void main() {
          vec3 way = at - uEye; vec2 off = uEye.xz + way.xz * (${floor.toFixed(3)} - uEye.y) / min(way.y, -1e-4) - feet.xz;
          gl_FragColor = vec4(0., 0., 0., way.y < 0. ? seen * .5 * exp(-9. * dot(off, off)) : 0.);
        }`,
    }),
    layer('room', 1, {
      colorWrite: false,
      depthFunc: THREE.AlwaysDepth,
      stencilRef: GLASS,
      stencilFunc: THREE.EqualStencilFunc,
      vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999; }',
    }),
    layer('depth', 3, {
      colorWrite: false,
      depthFunc: THREE.AlwaysDepth,
      stencilRef: GLASS,
      stencilFunc: THREE.EqualStencilFunc,
      uniforms: { uEye: picture.uniforms.uEye, deep },
      vertexShader: `uniform vec3 uEye; uniform float deep; varying float near, far; flat varying vec2 lens;
        void main() { vec4 q = modelViewMatrix * vec4(position, 1.); near = -q.z; far = abs(position.x - uEye.x); lens = vec2(projectionMatrix[2].z, projectionMatrix[3].z); gl_Position = projectionMatrix * q; }`,
      fragmentShader: `uniform float deep; varying float near, far; flat varying vec2 lens;
        void main() { gl_FragColor = vec4(0.); gl_FragDepth = .5 - .5 * (lens.x - lens.y / (near * (1. + deep / far))); }`,
    }),
    layer('mist', 4, {
      ...BLEND,
      depthTest: false,
      depthWrite: false,
      stencilRef: BODY,
      stencilFunc: THREE.LessEqualStencilFunc,
      uniforms: { ...picture.uniforms, seen },
      fragmentShader: `uniform float seen;\n${picture.fragmentShader.replace(
        /\}\s*$/,
        `float cover = 1. - ${(1 - MIST.share).toFixed(3)} * seen; gl_FragColor = vec4(mix(gl_FragColor.rgb, vec3(${MIST.color.join(', ')}) * ${MIST.share.toFixed(3)}, seen) / cover, cover); }`
      )}`,
    }),
  ];
}

/** The walls with glasses: all glasses of a storey that lie in one plane count as one, for the body behind them is the same. reach: how far before it the player shows; no farther than the next such wall, which closes the room. */
function walls(house) {
  const found = new Map();
  for (const [id, { group, info }] of house.levels)
    group.traverse(mesh => {
      const m = mesh.userData.mirror;
      if (!m) return;
      const key = `${id} ${m.x} ${m.side}`;
      if (!found.has(key)) found.set(key, { id, x: m.x, side: m.side, floor: info.y, picture: mesh.material, shows: m.picture, glasses: [], shapes: [] });
      found.get(key).glasses.push(m);
      found.get(key).shapes.push(mesh.geometry);
    });
  const all = [...found.values()];
  for (const w of all) w.reach = Math.min(GONE, ...all.filter(o => o.id === w.id && o.side === w.side).map(o => w.side * (o.x - w.x)).filter(d => d > 0));
  return all;
}

/** The player in the mirrors of the house. The body the player has at that moment is drawn a second time, turned over behind the glass, only where the glass can be seen. The passes over the glass (`glass`) stand beside the house and not in it, for whoever draws all of the house, as the shadows of the sun do, must not find them. */
export class Reflection {
  /** foot: the player on foot (src/play/foot.js); house: what load() gives; scene: the one it stands in; y: how high its ground floor lies. */
  constructor({ foot, house, scene, y }) {
    this.foot = foot;
    this.house = house;
    this.y = y;
    this.hero = foot.bike.hero;
    this.twins = new Map();
    this.feet = { value: new THREE.Vector3() };
    this.seen = { value: 0 };
    this.deep = { value: 0 };
    this.body = new THREE.Group();
    this.body.name = 'reflection';
    this.glass = new THREE.Group();
    this.glass.name = 'reflection glass';
    scene.add(this.body, this.glass);
    this.walls = walls(house);
    for (const wall of this.walls) {
      const shape = mergeGeometries(wall.shapes);
      wall.passes = new THREE.Group();
      wall.passes.visible = false;
      for (const { material, order } of layers(wall, this)) {
        const mesh = new THREE.Mesh(shape, material);
        mesh.renderOrder = order;
        mesh.name = material.name;
        wall.passes.add(mesh);
      }
      wall.mist = wall.passes.children.at(-1);
      this.glass.add(wall.passes);
    }
    this.box = new THREE.Box3();
    this.eye = new THREE.Vector3();
    this.at = new THREE.Vector3();
    this.gaze = new THREE.Vector3();
    this.over = new THREE.Matrix4();
    this.true = new THREE.Matrix4();
    this.back = new THREE.Matrix4();
    this.turned = [new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion(), new THREE.Quaternion()];
    this.way = new THREE.Vector3();
  }

  /** Whether some part of the glasses of this wall is before the eye: between these heights and lengths, when they are given. */
  open(wall, view, [y0, y1] = [-1e3, 1e3], [z0, z1] = [-1e3, 1e3]) {
    return wall.glasses.some(({ y, z }) => {
      this.box.min.set(wall.x - 0.01, Math.max(y0, y[0]), Math.max(z0, z[0]));
      this.box.max.set(wall.x + 0.01, Math.min(y1, y[1]), Math.min(z1, z[1]));
      return !this.box.isEmpty() && view.intersectsBox(this.box);
    });
  }

  /** Whether the body shows in the glasses of this wall. at: the player's feet, in the house like the eye. The way from the eye to a point behind the glass goes through it where the two distances from the glass divide it. */
  holds({ x, side, reach }, eye, at) {
    const before = side * (eye.x - x),
      far = side * (at.x - x);
    if (far < 0.05 || far > reach) return null;
    const cross = (from, to) => from + ((to - from) * before) / (before + far);
    return [
      [cross(eye.y, at.y), cross(eye.y, at.y + TALL)],
      [cross(eye.z, at.z - REACH), cross(eye.z, at.z + REACH)],
    ];
  }

  /** Before each picture. id: the storey of the player; view: what the camera sees, in the house. No body shows while the player changes or showers (`private` on the act), whatever the camera sees. */
  follow(id, camera, view) {
    const { foot, hero } = this,
      local = this.house.group,
      eye = local.worldToLocal(this.eye.copy(camera.position).setY(camera.position.y + (camera.userData.hold ?? 0))),
      [x, z] = toOwn(foot.pos.x, foot.pos.z),
      at = this.at.set(x, foot.y - this.y, z),
      alone = foot.act?.private || !hero.ready;
    this.glass.position.copy(local.position);
    this.glass.quaternion.copy(local.quaternion);
    let mine = null;
    for (const w of this.walls) {
      const before = w.side * (eye.x - w.x),
        near = w.id === id && before > 0.05 && Math.min(before, w.side * (x - w.x)) < w.reach && this.open(w, view),
        part = near && !mine && !alone && this.holds(w, eye, at);
      w.passes.visible = near;
      w.mist.visible = !!part && this.open(w, view, ...part);
      if (w.mist.visible) mine = w;
      if (near) this.deep.value = Math.max(PICTURES[w.shows].deep, w.side * (x - w.x) + CLEAR);
    }
    this.body.visible = !!mine;
    this.seen.value = 0;
    if (!mine) return;
    const far = mine.side * (x - mine.x);
    this.seen.value = clamp((GONE - far) / (GONE - FULL), 0, 1);
    this.feet.value.set(2 * mine.x - x, 0, z);
    this.over.makeScale(-1, 1, 1).setPosition(2 * mine.x, 0, 0).premultiply(local.matrixWorld).multiply(this.back.copy(local.matrixWorld).invert());
    if (!hero.on) this.face(camera, mine.side * (eye.x - mine.x) + far);
    hero.root.updateMatrixWorld(true);
    this.dress(camera);
  }

  /** Seen through the player's own eyes the body does not know where they look: here the head goes with the eye instead of hanging as recorded, and the eyes meet themselves in the glass. far: metres from the eye to the body behind the glass. */
  face(camera, far) {
    const { body, root, face } = this.hero,
      { neck, head, chest } = INDEX,
      [spare, turn, neckTo, headTo] = this.turned,
      way = camera.getWorldDirection(this.gaze),
      look = this.way.copy(way).applyQuaternion(spare.copy(root.quaternion).invert()),
      side = clamp(Math.atan2(-look.x, -look.z), -TURN, TURN),
      up = clamp(Math.asin(clamp(look.y, -1, 1)), -NOD, NOD),
      hangs = this.way.set(0, 0, -1).applyQuaternion(body.q[head]),
      left = side - Math.atan2(-hangs.x, -hangs.z),
      lift = up - Math.asin(clamp(hangs.y, -1, 1));
    const share = k => {
      const upright = turn.setFromAxisAngle(UP, side * k);
      return spare.setFromAxisAngle(this.way.set(1, 0, 0).applyQuaternion(upright), lift * k).multiply(turn.setFromAxisAngle(UP, left * k));
    };
    neckTo.copy(share(0.4)).multiply(body.q[neck]);
    headTo.copy(share(1)).multiply(body.q[head]);
    body.bones[neck].quaternion.copy(spare.copy(body.q[chest]).invert()).multiply(neckTo);
    body.bones[head].quaternion.copy(neckTo.invert()).multiply(headTo);
    root.updateMatrixWorld(true);
    const mood = body.mood;
    if (!mood) return;
    way.multiplyScalar(Math.max(1, far)).add(camera.position);
    body.mood = { ...mood, at: root.worldToLocal(way) };
    face.on = true;
    face.follow(far * Math.tan((camera.fov * Math.PI) / 360));
    face.on = false;
    body.mood = mood;
  }

  /** Every piece the hero wears now, whoever put it there. */
  worn(camera) {
    const { hero } = this,
      { on } = hero,
      pieces = [];
    if (!on) hero.show(true);
    hero.root.traverseVisible(o => {
      if (o.isMesh && o.layers.test(camera.layers)) pieces.push(o);
    });
    if (!on) hero.show(false);
    return pieces;
  }

  dress(camera) {
    const pieces = this.worn(camera);
    for (const [piece, twin] of this.twins)
      if (!pieces.includes(piece)) {
        twin.removeFromParent();
        this.twins.delete(piece);
      }
    for (const piece of pieces) {
      const twin = this.twins.get(piece) ?? this.twin(piece);
      twin.geometry = piece.geometry;
      twin.material = piece.material;
      twin.receiveShadow = piece.receiveShadow;
      this.place(piece, twin);
    }
  }

  /** A second mesh with the shape, stuff and bones of the first. Its place comes from place() alone. What a piece works out from its own place before it is drawn (the eyes do), it works out here from the place behind the glass. */
  twin(piece) {
    const twin = piece.isSkinnedMesh ? new THREE.SkinnedMesh(piece.geometry, piece.material) : new THREE.Mesh(piece.geometry, piece.material);
    if (piece.isSkinnedMesh) twin.bind(piece.skeleton, piece.bindMatrix);
    twin.name = `reflection of ${piece.name}`;
    twin.frustumCulled = false;
    twin.renderOrder = ORDER + 2;
    twin.updateMatrixWorld = () => {};
    twin.onBeforeRender = (...a) => {
      const own = piece.matrixWorld;
      piece.matrixWorld = twin.matrixWorld;
      piece.onBeforeRender(...a);
      piece.matrixWorld = own;
      Object.assign(twin.material, { stencilWrite: true, stencilRef: GLASS, stencilFunc: THREE.LessEqualStencilFunc, stencilZPass: THREE.IncrementStencilOp });
    };
    twin.onAfterRender = (...a) => {
      Object.assign(twin.material, { stencilWrite: false, stencilRef: 0, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.KeepStencilOp });
      piece.onAfterRender(...a);
    };
    this.twins.set(piece, twin);
    this.body.add(twin);
    return twin;
  }

  /** The shaders lift a thing by the ground at its origin, which is another one behind the glass. */
  place(piece, twin) {
    const lifted = kind(piece.material) === HEIGHT_KIND.origin,
      own = this.true.copy(piece.matrixWorld),
      e = own.elements,
      m = twin.matrixWorld.elements;
    if (lifted) e[13] += H(e[12], e[14]);
    twin.matrixWorld.multiplyMatrices(this.over, own);
    if (lifted) m[13] -= H(m[12], m[14]);
    if (twin.isSkinnedMesh) twin.bindMatrixInverse.copy(piece.matrixWorld).invert();
  }

  /** The player has left the house: nothing here may hold on to the body. */
  rest() {
    for (const w of this.walls) w.passes.visible = false;
    for (const twin of this.twins.values()) twin.removeFromParent();
    this.twins.clear();
  }
}
