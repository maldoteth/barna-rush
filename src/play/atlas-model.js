import * as THREE from 'three';
import { H, aloof } from '../land.js';
import { CELL } from '../pack.js';
import { surfaces } from './map-section.js';
import { bytes, treeClass } from './atlas-data.js';

const margin = 128, extent = CELL + margin * 2;

function paper(size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  return canvas.getContext('2d');
}

function texture(g) {
  const t = new THREE.CanvasTexture(g.canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  return t;
}

function surface(cell, x, z) {
  const g = paper(CELL);
  g.fillStyle = '#bcdbe6'; g.fillRect(0, 0, CELL, CELL);
  surfaces(g, cell, x, z);
  for (const name of ['river', 'pond']) {
    const v = cell.get(`${name}.v`), indices = cell.get(`${name}.i`);
    g.beginPath();
    for (let i = 0; i < indices.length; i++) {
      const p = indices[i] * 2;
      if (i % 3) g.lineTo(v[p] - x, v[p + 1] - z); else g.moveTo(v[p] - x, v[p + 1] - z);
    }
    g.fillStyle = '#9bcddb'; g.fill();
  }
  g.fillStyle = 'rgba(255,251,242,.5)'; g.fillRect(0, 0, CELL, CELL);
  const geo = new THREE.PlaneGeometry(CELL, CELL, 64, 64).rotateX(-Math.PI / 2).translate(x + CELL / 2, 0, z + CELL / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, H(p.getX(i), p.getZ(i)));
  const paint = paper(CELL);
  const mesh = new THREE.Mesh(geo, aloof(new THREE.MeshBasicMaterial({ map: texture(paint), side: THREE.DoubleSide })));
  return { mesh, paint, base: g.canvas };
}

function blocks(cell, x, z) {
  const positions = [], shades = [], uv = [], parts = [], faces = [];
  const lines = cell.lines('ring'), rings = cell.get('rings'), ids = cell.get('gid');
  const h = cell.get('h'), mh = cell.get('mh'), name = cell.get('name');
  function corner(p, y, shade) {
    positions.push(p.x, y, p.y);
    shades.push(shade);
    if (shade === 1) uv.push((p.x - x + margin) / extent, 1 - (p.y - z + margin) / extent);
    else uv.push(0, 1);
  }
  for (let i = 0; i < cell.head.own; i++) {
    const loops = [];
    for (let j = rings[i]; j < rings[i + 1]; j++) {
      const p = lines.of(j), ring = [];
      for (let k = 0; k < p.length; k += 2) ring.push(new THREE.Vector2(p[k], p[k + 1]));
      loops.push(ring);
    }
    const triangles = THREE.ShapeUtils.triangulateShape(loops[0], loops.slice(1));
    const points = loops.flat(), centre = new THREE.Vector2();
    for (const p of loops[0]) centre.add(p);
    centre.divideScalar(loops[0].length);
    const base = H(centre.x, centre.y), top = base + h[i];
    const part = { id: ids[i], name: name[i], start: shades.length, x: centre.x, z: centre.y };
    for (const triangle of triangles) for (const k of triangle) corner(points[k], top, 1);
    part.roofEnd = shades.length;
    for (const ring of loops) {
      for (let j = 0; j < ring.length; j++) {
        const a = ring[j], b = ring[(j + 1) % ring.length], length = a.distanceTo(b);
        if (!length) continue;
        const shade = .42 + .37 * Math.abs((a.x - b.x + .44 * (a.y - b.y)) / length);
        const low = p => mh[i] ? base + mh[i] : Math.min(H(p.x, p.y) - .8, top - .3);
        corner(a, top, shade); corner(b, top, shade); corner(b, low(b), shade * .72);
        corner(b, low(b), shade * .72); corner(a, low(a), shade * .72); corner(a, top, shade);
      }
    }
    part.end = shades.length;
    while (faces.length < part.end / 3) faces.push(part);
    parts.push(part);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const colors = new THREE.BufferAttribute(new Float32Array(positions.length), 3);
  geo.setAttribute('color', colors);
  const mesh = new THREE.Mesh(geo, aloof(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
  mesh.userData.faces = faces;
  function paint(layer, chart) {
    const palette = layer.legend.map(([hex]) => new THREE.Color(hex));
    const white = new THREE.Color('#fffdfa'), dull = new THREE.Color('#e3e5e3');
    const drape = ['sun', 'heat', 'walk', 'flood'].includes(layer.key);
    mesh.material.map = drape ? chart : null;
    mesh.material.needsUpdate = true;
    for (const part of parts) {
      const use = layer.key === 'use' ? palette[layer.grid.values[part.id] || 0] : null;
      const tint = layer.key === 'walk' ? palette[layer.category(layer.index(part.x, part.z))] : null;
      for (let i = part.start; i < part.end; i++) {
        const s = shades[i], c = use || (i < part.roofEnd ? white : tint || dull);
        colors.setXYZ(i, c.r * s, c.g * s, c.b * s);
      }
    }
    colors.needsUpdate = true;
  }
  return { mesh, paint };
}

function markers(layer, id, x, z) {
  const dots = [], isTree = layer.key === 'trees';
  if (isTree) {
    const inventory = layer.inventory, raw = inventory.cells[id];
    if (!raw) return;
    const a = new Uint16Array(bytes(raw).buffer);
    for (let i = 0; i < a.length; i += 3) {
      const [latin, local] = inventory.species[a[i + 2]];
      dots.push([x + a[i] / 10, z + a[i + 1] / 10, layer.legend[treeClass(latin)][0], local && local !== '-' ? `${local} · ${latin}` : latin]);
    }
  } else {
    for (const [u, v] of layer.gates || []) if (u >= x && u < x + CELL && v >= z && v < z + CELL) dots.push([u, v, '#ef4136']);
  }
  if (!dots.length) return;
  const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(isTree ? 3.65 : 5, 1), aloof(new THREE.MeshLambertMaterial()), dots.length);
  const transform = new THREE.Matrix4();
  dots.forEach(([u, v, color], i) => {
    transform.makeTranslation(u, H(u, v) + (isTree ? 6 : 5), v);
    mesh.setMatrixAt(i, transform); mesh.setColorAt(i, new THREE.Color(color));
  });
  mesh.userData.dots = dots;
  return mesh;
}

function dispose(mesh) {
  mesh.removeFromParent(); mesh.geometry.dispose(); mesh.material.dispose(); mesh.dispose?.();
}

/** A 512 m cell owns its buildings. The extra margin lets roofs cross cell boundaries. */
export function atlasCell(cell) {
  const [a, b] = cell.head.cell, x = a * CELL, z = b * CELL;
  const group = new THREE.Group(), floor = surface(cell, x, z), houses = blocks(cell, x, z);
  group.add(floor.mesh, houses.mesh);
  let dots, chart;
  function paint(layer) {
    if (dots) dispose(dots);
    dots = markers(layer, `${a}_${b}`, x, z);
    if (dots) group.add(dots);
    const g = floor.paint;
    g.drawImage(floor.base, 0, 0);
    chart?.dispose(); chart = null;
    if (layer.category) {
      const step = layer.grid.step, size = extent / step, colors = paper(size);
      const palette = layer.legend.map(([hex]) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
      const image = colors.createImageData(size, size);
      for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
        const index = layer.index(x - margin + i * step, z - margin + j * step);
        const color = index < 0 ? null : palette[layer.category(index)];
        if (!color) continue;
        const p = 4 * (j * size + i);
        image.data[p] = color[0]; image.data[p + 1] = color[1]; image.data[p + 2] = color[2]; image.data[p + 3] = 255;
      }
      colors.putImageData(image, 0, 0);
      g.imageSmoothingEnabled = false; g.globalAlpha = layer.key === 'walk' ? .64 : .86;
      g.drawImage(colors.canvas, -margin, -margin, extent, extent); g.globalAlpha = 1;
      colors.globalCompositeOperation = 'destination-over'; colors.fillStyle = 'white'; colors.fillRect(0, 0, size, size);
      colors.globalCompositeOperation = 'source-over'; colors.fillRect(0, 0, 2, 2);
      chart = texture(colors);
    }
    floor.mesh.material.map.needsUpdate = true;
    houses.paint(layer, chart);
  }
  return { group, paint, dispose() {
    group.removeFromParent(); floor.mesh.material.map.dispose(); chart?.dispose();
    for (const mesh of [...group.children]) dispose(mesh);
  } };
}
