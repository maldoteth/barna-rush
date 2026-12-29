import * as THREE from 'three';
import { SANS } from '../type.js';
import { H } from '../land.js';
import { ink, writingOf } from '../light/writing.js';

const W = 384, HROW = 48, ROWS = 32;
const at = new THREE.Vector3(), facing = new THREE.Vector3(), view = new THREE.Vector3(), offset = new THREE.Vector3(), vertical = new THREE.Vector3();

/** One name sheet, drawn as signs facing the camera over the finished picture, hidden by what stands before them. */
export class Names {
  constructor(scene) {
    const sheet = document.createElement('canvas');
    sheet.width = W; sheet.height = HROW * ROWS;
    this.ctx = sheet.getContext('2d');
    this.rows = []; this.occupied = [];
    const map = new THREE.CanvasTexture(sheet);
    const g = new THREE.BufferGeometry(), ix = [];
    for (let i = 0; i < ROWS * 4; i += 4) ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
    g.setIndex(ix);
    for (const [k, n] of [['position', 3], ['uv', 2], ['color', 4]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(ROWS * 4 * n), n));
    const mesh = this.mesh = new THREE.Mesh(g, ink(map));
    mesh.frustumCulled = false; mesh.visible = false;
    writingOf(scene).add(mesh);
  }
  write(name, live) {
    const found = this.rows.find(q => q.name === name);
    if (found) return found;
    let i = this.rows.findIndex(q => !live.some(r => r.looks.name === q.name));
    if (i < 0) i = this.rows.length;
    const ctx = this.ctx, y = HROW * i;
    ctx.clearRect(0, y, W, HROW); ctx.font = `bold 27px ${SANS}`;
    const width = Math.min(W, Math.ceil(ctx.measureText(name).width) + 32);
    ctx.fillStyle = 'rgba(17,24,29,.8)'; ctx.beginPath(); ctx.roundRect(1, y + 2, width - 2, HROW - 4, 18); ctx.fill();
    ctx.fillStyle = 'white'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(name, width / 2, y + HROW / 2, width - 20);
    this.mesh.material.uniforms.map.value.needsUpdate = true;
    return this.rows[i] = { i, name, width };
  }
  update(list, camera, dt) {
    const g = this.mesh.geometry, { position, uv, color } = g.attributes;
    const heightPx = Math.max(360, innerHeight);
    const k = 2 * Math.tan(camera.fov * Math.PI / 360) / camera.zoom / heightPx;
    const eye = camera.position, ground = H(eye.x, eye.z);
    const forward = view.set(0, 0, -1).applyQuaternion(camera.quaternion);
    this.occupied.length = 0;
    const up = vertical.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const right = facing.set(1, 0, 0).applyQuaternion(camera.quaternion);
    let count = 0;
    for (const r of list) {
      if (r.d >= 40) continue;
      const label = this.write(r.looks.name, list);
      const height = r.way === 'wing' ? .38 : (r.head ?? 1.7) + .25;
      at.set(r.x, r.y + H(r.x, r.z) + height, r.z);
      offset.subVectors(at, eye); offset.y -= ground;
      const depth = offset.dot(forward);
      if (depth < .35) continue;
      const scale = k * depth, x = offset.dot(right) / scale, y = offset.dot(up) / scale;
      const w = label.width * .25;
      const crowded = this.occupied.some(b => Math.abs(x - b.x) < w + b.w + 3 && Math.abs(y - b.y) < 24);
      if (!crowded) this.occupied.push({ x, y, w });
      r.label = Math.max(0, Math.min(1, (r.label ?? 0) + (crowded ? -dt : dt) * 7));
      if (!r.label) continue;
      const alpha = r.label * r.alpha * Math.min(1, (40 - r.d) / 4);
      for (let j = 0; j < 4; j++) {
        const col = j === 1 || j === 2, row = j > 1, x = (col ? .25 : -.25) * label.width * scale;
        const lift = row ? HROW * .5 * scale : 0;
        position.setXYZ(count, at.x + x * right.x + lift * up.x, at.y + x * right.y + lift * up.y, at.z + x * right.z + lift * up.z);
        uv.setXY(count, col ? label.width / W : 0, 1 - (label.i + (row ? 0 : 1)) / ROWS);
        color.setXYZW(count++, 1, 1, 1, alpha);
      }
    }
    this.mesh.visible = count > 0;
    if (count) { g.setDrawRange(0, count / 4 * 6); position.needsUpdate = uv.needsUpdate = color.needsUpdate = true; }
  }
}
