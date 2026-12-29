import * as THREE from 'three';
import { runUp } from './waves.js';

const capacity = 192;

function stamp(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const g = canvas.getContext('2d');
  g.fillStyle = '#422e20';
  g.shadowColor = '#fff5cb';
  g.shadowOffsetX = 2;
  g.shadowOffsetY = 3;
  g.shadowBlur = 3;
  function oval(x, y, w, h, angle = 0) {
    g.beginPath();
    g.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    g.fill();
  }
  if (kind === 'bare') {
    oval(32, 96, 13, 17);
    oval(41, 66, 8, 31, 0.23);
    oval(30, 43, 21, 17, 0.19);
    for (let i = 0; i < 5; i++) oval(14 + i * 9, 14 + i * i * 0.88, 5.6 - i * 0.62, 7 - i * 0.92, 0.16);
  } else if (kind === 'shoe') {
    oval(32, 95, 17, 22);
    oval(31, 40, 21, 34, -0.08);
    for (let i = 15; i < 115; i += 9) g.clearRect(8, i, 48, 2);
  } else {
    g.fillRect(15, 0, 34, 128);
    for (let y = -8; y < 130; y += 16)
      for (const sign of [-1, 1]) {
        g.setTransform(1, 0.4 * sign, 0, 1, 32, y);
        g.clearRect(sign < 0 ? -18 : 1, 0, 17, 5);
      }
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    opacity: 0.46,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  material.side = THREE.DoubleSide;
  material.forceSinglePass = true;
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry().rotateX(-Math.PI / 2), material, capacity);
  mesh.name = 'Sand tracks: ' + kind;
  mesh.frustumCulled = mesh.visible = false;
  return mesh;
}

/** A short trail stays in world space until a breaker reaches it or the sand leaves view. */
export class Prints {
  constructor(beach, foot) {
    this.beach = beach;
    this.foot = foot;
    this.trail = [];
    this.last = new WeakMap();
    this.meshes = { shoe: stamp('shoe'), bare: stamp('bare'), tyre: stamp('tyre') };
    beach.scene.add(...Object.values(this.meshes));
  }
  put(kind, x, z, yaw, side, length, t) {
    if (this.beach.streets.surface(x, z) !== 4) return;
    const { y, dx = 0, dz = 0 } = this.beach.ground({ x, z });
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      w = kind === 'tyre' ? 0.106 : 0.175;
    const matrix = new THREE.Matrix4().set(
      c * w,
      0,
      -s * length,
      x,
      (dx * c + dz * s) * w,
      1,
      (dz * c - dx * s) * length,
      y + 0.009,
      s * w,
      0,
      c * length,
      z,
      0,
      0,
      0,
      1
    );
    if (side < 0) matrix.scale(new THREE.Vector3(-1, -1, 1));
    this.trail.push({ kind, x, z, matrix, d: this.beach.distance(x, z), t });
    if (this.trail.length > capacity) this.trail.shift();
  }
  draw(camera, people, t) {
    const f = this.foot,
      b = f.bike;
    if (f.on && !f.air && !f.away && !f.act && Math.abs(f.v) > 0.12) {
      for (const [side, foot] of [
        [-1, f.feet.f.L],
        [1, f.feet.f.R],
      ]) {
        const last = this.last.get(foot);
        if (!foot.held || (last?.x === foot.x && last.z === foot.z)) continue;
        this.last.set(foot, { x: foot.x, z: foot.z });
        this.put('shoe', foot.x, foot.z, foot.yaw, side, 0.326, t);
      }
    }
    if (!f.on && !b.air && b.hero?.riding !== false && Math.abs(b.v) > 0.3) {
      const x = b.pos.x - Math.sin(b.yaw) * 0.55,
        z = b.pos.z + Math.cos(b.yaw) * 0.55;
      const last = this.last.get(b),
        length = last && Math.hypot(x - last.x, z - last.z);
      if (length > 0.075 && length < 1.6)
        this.put('tyre', (x + last.x) / 2, (z + last.z) / 2, Math.atan2(x - last.x, last.z - z), 1, length + 0.006, t);
      if (!last || length > 0.075) this.last.set(b, { x, z });
    } else this.last.delete(b);
    for (const p of people) {
      if (p.d > 17 || p.water !== 'walk') continue;
      const last = this.last.get(p);
      if (last && Math.hypot(p.x - last.x, p.z - last.z) < 0.64) continue;
      const side = last?.side === 1 ? -1 : 1;
      this.last.set(p, { x: p.x, z: p.z, side });
      this.put('bare', p.x + side * 0.09 * Math.cos(p.yaw), p.z + side * 0.09 * Math.sin(p.yaw), p.yaw, side, 0.29, t);
    }
    for (const mesh of Object.values(this.meshes)) mesh.count = 0;
    this.trail = this.trail.filter((q) => {
      if (t - q.t > 80 || Math.hypot(q.x - camera.x, q.z - camera.z) > 30 || (q.d < 6 && runUp(q.x, q.z, t) > q.d)) return false;
      const mesh = this.meshes[q.kind];
      mesh.setMatrixAt(mesh.count++, q.matrix);
      return true;
    });
    for (const mesh of Object.values(this.meshes)) {
      mesh.visible = mesh.count > 0;
      if (mesh.visible) mesh.instanceMatrix.needsUpdate = true;
    }
  }
}
