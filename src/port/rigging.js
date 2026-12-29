import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { finished } from '../kit.js';

const STEPS = 7, SIDES = 4, THICK = .017, HANG = .25;
const COLOURS = [0xe6e2d6, 0xe6e2d6, 0x23262b, 0x1d3157, 0xcfc8b4].map(hex => new THREE.Color(hex));

/** A rope from 0 to 1 along x that hangs one HANG deep in the middle; an instance matrix pulls it between two points. */
function hanging() {
  const position = [], normal = [], index = [];
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    for (let j = 0; j < SIDES; j++) {
      const a = (j + .5) / SIDES * Math.PI * 2, y = Math.sin(a), z = Math.cos(a);
      position.push(t, -4 * t * (1 - t) + y * THICK / HANG, z * THICK);
      normal.push(0, y, z);
      if (i < STEPS) {
        const p = i * SIDES + j, q = i * SIDES + (j + 1) % SIDES;
        index.push(p, q, p + SIDES, q, q + SIDES, p + SIDES);
      }
    }
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  shape.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  shape.setIndex(index);
  return shape;
}

/** A gangway one metre long along x, with teak treads, white edges and a rail to one side; an instance matrix stretches it from the stern to the quay. */
function gangway() {
  const parts = [], part = (hex, x, y, z, w, h, d) => {
    const box = new THREE.BoxGeometry(w, h, d).toNonIndexed(), colour = new THREE.Color(hex);
    box.translate(x, y, z);
    box.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: box.attributes.position.count }, () => colour.toArray()).flat(), 3));
    parts.push(box);
  };
  part(0xa9793f, .5, .012, 0, 1, .024, .46);
  for (const z of [-.25, .25]) part(0xe9ebea, .5, 0, z, 1, .07, .04);
  for (let i = 0; i <= 4; i++) part(0xb9c0c4, .04 + i * .23, .46, .25, .008, .92, .022);
  for (const y of [.5, .92]) part(0xc9ced1, .5, y, .25, .93, .02, .02);
  return mergeGeometries(parts);
}

const from = new THREE.Vector3(), along = new THREE.Vector3(), side = new THREE.Vector3(), down = new THREE.Vector3(), pull = new THREE.Matrix4(), posed = new THREE.Matrix4(), turn = new THREE.Euler();

/** A plain deck cleat 34 cm long, lying along x. */
function cleat() {
  const parts = [new THREE.CapsuleGeometry(.022, .3, 3, 8).rotateZ(Math.PI / 2).translate(0, .1, 0)];
  for (const x of [-.06, .06]) parts.push(new THREE.CylinderGeometry(.024, .032, .1, 8).translate(x, .05, 0));
  parts.push(new THREE.BoxGeometry(.2, .012, .08).translate(0, .006, 0));
  return mergeGeometries(parts.map(part => part.toNonIndexed()));
}

/** Mooring ropes, gangways and spare cleats of the boats close by, one draw call each; what is fast to a boat follows it. */
export class Rigging {
  constructor(scene, most = 480) {
    this.most = most;
    this.mesh = new THREE.InstancedMesh(hanging(), new THREE.MeshStandardMaterial({ roughness: .85 }), most);
    this.mesh.name = 'mooring ropes';
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.count = 0;
    this.mesh.setColorAt(0, COLOURS[0]);
    this.planks = new THREE.InstancedMesh(gangway(), new THREE.MeshStandardMaterial({ roughness: .6, vertexColors: true }), 90);
    this.planks.name = 'gangways';
    this.planks.frustumCulled = false;
    this.planks.castShadow = this.planks.receiveShadow = true;
    this.planks.count = 0;
    this.cleats = new THREE.InstancedMesh(cleat(), finished('kept', { color: 0xa9adae, roughness: .38, metalness: .9 }), 160);
    this.cleats.name = 'spare cleats';
    this.cleats.frustumCulled = false;
    this.cleats.count = 0;
    scene.add(this.mesh, this.planks, this.cleats);
  }
  /** boats: placed boats with `ropes`, nearest first. */
  draw(boats) {
    let n = 0, planks = 0, cleats = 0;
    for (const boat of boats) {
      if (n + boat.ropes.length > this.most) break;
      turn.set(boat.pitch, -boat.yaw, boat.roll);
      posed.makeRotationFromEuler(turn).setPosition(boat.x, boat.y, boat.z);
      if (boat.gangway && planks < this.planks.instanceMatrix.count) {
        from.set(...boat.gangway.from).multiplyScalar(boat.scale).applyMatrix4(posed);
        along.set(...boat.gangway.to).sub(from);
        side.set(-along.z, 0, along.x).normalize().multiplyScalar(boat.gangway.wide);
        this.planks.setMatrixAt(planks++, pull.makeBasis(along, down.set(0, 1, 0), side).setPosition(from));
      }
      const colour = COLOURS[boat.rope % COLOURS.length];
      for (const { cleat, to, slack, cleats: foot } of boat.ropes) {
        if (foot !== undefined && cleats < this.cleats.instanceMatrix.count) this.cleats.setMatrixAt(cleats++, pull.makeRotationY(-boat.yaw).setPosition(to[0], foot, to[2]));
        from.set(...cleat).multiplyScalar(boat.scale).applyMatrix4(posed);
        along.set(...to).sub(from);
        side.set(-along.z, 0, along.x).normalize().multiplyScalar(boat.length > 35 ? 1.9 : 1);
        down.set(0, HANG * slack / .25, 0);
        pull.makeBasis(along, down, side).setPosition(from);
        this.mesh.setMatrixAt(n, pull);
        this.mesh.setColorAt(n++, colour);
      }
    }
    this.mesh.count = n;
    this.mesh.visible = n > 0;
    this.mesh.instanceMatrix.needsUpdate = true;
    this.mesh.instanceColor.needsUpdate = true;
    this.cleats.count = cleats;
    this.cleats.visible = cleats > 0;
    this.cleats.instanceMatrix.needsUpdate = true;
    this.planks.count = planks;
    this.planks.visible = planks > 0;
    this.planks.instanceMatrix.needsUpdate = true;
  }
}
