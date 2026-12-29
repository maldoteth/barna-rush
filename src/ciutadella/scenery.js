import * as THREE from 'three';
import { H, based, baseDepth } from '../land.js';
import { paint, merge, cyl, box, rod } from '../shapes.js';

const clay = based(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .87 }));
export const sides = [-1, 1];
export const oval = (colour, x, y, z, w, h, d, tilt = 0, turn = 0, lean = 0) =>
  paint(new THREE.SphereGeometry(1, 10, 7).scale(w, h, d), colour, x, y, z, tilt, turn, lean);
export const stone = (colour, x, y, z, w, h, d) => paint(new THREE.DodecahedronGeometry(1).scale(w, h, d), colour, x, y, z, .1, x, .18);

export function model(parts, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(merge(parts), clay);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.customDepthMaterial = baseDepth();
  return mesh;
}

export function sign(title, subtitle, width, x, y, z, angle, colour = '#095548') {
  const canvas = document.createElement('canvas');
  canvas.width = width > 3 ? 1024 : 512;
  canvas.height = Math.round(canvas.width * (subtitle ? .32 : .19));
  const ctx = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  ctx.fillStyle = colour; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffc44c'; ctx.fillRect(0, 0, w * .023, h);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fffae7'; ctx.font = `bold ${w * .118}px Arial`;
  ctx.fillText(title, w * .51, h * (subtitle ? .34 : .53), w * .88);
  if (subtitle) {
    ctx.fillStyle = '#ffe193'; ctx.font = `bold ${w * .061}px Arial`;
    ctx.fillText(subtitle, w * .51, h * .75, w * .86);
  }
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, width * h / w), based(new THREE.MeshStandardMaterial({ map, roughness: .8 })));
  panel.position.set(x, y, z); panel.rotation.y = angle;
  return panel;
}

export function board(group, title, subtitle, x, z, angle, width = 2.2) {
  const y = H(x, z), post = model([cyl(.06, .08, 1.65, 0x594533, 8, 0, .8, 0), box(width, width * .32, .12, 0x463526, 0, 1.36, 0)], x, y, z);
  post.rotation.y = angle;
  post.add(sign(title, subtitle, width, 0, 1.36, .065, 0));
  group.add(post);
}

export function palm(x, y, z, height) {
  const parts = [rod([x, y - .4, z], [x + .55, y + height, z], .27, 0x796148, .18)];
  for (let i = 0; i < 19; i++) {
    const a = i * 2.4, r = 1.7 + .45 * Math.sin(i), lift = 1.6 - i * .15;
    const frond = oval(i % 2 ? 0x657d33 : 0x425c27, 0, lift * .5, r * .8, .39, .095, r, -Math.atan2(lift, r * 1.6));
    frond.rotateY(a).translate(x + .55, y + height, z); parts.push(frond);
  }
  return parts;
}
