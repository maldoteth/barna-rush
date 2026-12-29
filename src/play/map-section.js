import { loadPack } from '../data.js';
import { H } from '../land.js';
import { cellOf } from '../pack.js';
import { project } from '../city.js';
import { meta, shafts } from '../models/xemeneies.js';
import { T, net, track } from '../transit/timetable.js';

export const span = 400;
const half = span / 2;
let scan;

async function roofScan() {
  const response = await fetch('./data/roof-scan.json');
  if (!response.ok) throw new Error(`Roof scan: ${response.status}`);
  const { data, ...grid } = await response.json();
  const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  const heights = new Uint8Array(await new Response(stream).arrayBuffer());
  if (heights.length !== grid.nx * grid.nz) throw new Error('Incomplete roof scan');
  return { ...grid, heights };
}

async function samples(x, z) {
  scan ??= roofScan().catch(() => { scan = null; return null; });
  const grid = await scan;
  if (!grid) return null;
  const { x0, z0, step, nx, nz, heights } = grid, points = [];
  for (let j = Math.max(0, Math.ceil((z - half - z0) / step)); j < nz && z0 + j * step < z + half; j++) {
    for (let i = Math.max(0, Math.ceil((x - half - x0) / step)); i < nx && x0 + i * step < x + half; i++) {
      const h = heights[j * nx + i];
      if (h) points.push([x0 + i * step - x, z0 + j * step - z, h]);
    }
  }
  return points;
}

function plate() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = span * 3;
  const g = canvas.getContext('2d');
  g.setTransform(3, 0, 0, 3, 3 * half, 3 * half);
  return g;
}

function relief(x, z) {
  const g = plate(), elevations = [], step = 4;
  let low = Infinity, high = -Infinity;
  for (let v = -half; v < half; v += step) {
    const row = [];
    for (let u = -half; u < half; u += step) {
      const h = H(x + u, z + v);
      low = Math.min(low, h); high = Math.max(high, h); row.push(h);
    }
    elevations.push(row);
  }
  elevations.forEach((row, j) => row.forEach((h, i) => {
    const f = (h - low) / Math.max(5, high - low), slope = h - (row[i - 1] ?? h) + h - (elevations[j - 1]?.[i] ?? h);
    g.fillStyle = `hsl(${45 - 15 * f} 42% ${88 - 20 * f + Math.max(-12, Math.min(12, slope * 4))}%)`;
    g.fillRect(i * step - half, j * step - half, step, step);
  }));
  const interval = Math.max(1, Math.ceil((high - low) / 10));
  g.beginPath();
  for (let j = 1; j < elevations.length; j++) {
    for (let i = 1; i < elevations[j].length; i++) {
      const corners = [elevations[j - 1][i - 1], elevations[j - 1][i], elevations[j][i], elevations[j][i - 1]];
      const start = Math.ceil(Math.min(...corners) / interval) * interval;
      for (let level = start; level < Math.max(...corners); level += interval) {
        let first = true;
        for (let side = 0; side < 4; side++) {
          const a = corners[side], b = corners[(side + 1) % 4];
          if ((a > level) === (b > level)) continue;
          const t = (level - a) / (b - a);
          const u = (i - 1 + [t, 1, 1 - t, 0][side]) * step - half;
          const v = (j - 1 + [0, t, 1, 1 - t][side]) * step - half;
          if (first) g.moveTo(u, v); else g.lineTo(u, v);
          first = !first;
        }
      }
    }
  }
  g.strokeStyle = '#795227a6'; g.lineWidth = 1.15; g.stroke();
  return { image: g.canvas, low, high, interval };
}

function network(streets, x, z) {
  const g = plate(), nodes = new Set();
  g.beginPath();
  for (const i of new Set(streets.grid.near(x, z, half))) {
    const [edge, ax, az, bx, bz] = streets.segs[i];
    g.moveTo(ax - x, az - z); g.lineTo(bx - x, bz - z);
    nodes.add(streets.a[edge]); nodes.add(streets.b[edge]);
  }
  g.lineWidth = 5; g.strokeStyle = '#cef1ff'; g.stroke();
  g.lineWidth = 2.5; g.strokeStyle = '#166c9c'; g.stroke();
  g.fillStyle = '#0a2945';
  for (const id of nodes) {
    const u = streets.nodes[2 * id] - x, v = streets.nodes[2 * id + 1] - z;
    g.beginPath(); g.arc(u, v, 4, 0, Math.PI * 2); g.fill();
  }
  return g.canvas;
}

async function rail(x, z) {
  await net();
  const g = plate(), lines = new Set();
  for (const line of T.lines) {
    if (line.kind === 'bus' || line.op === 'amb') continue;
    for (const way of new Set(line.patterns.map(p => p.way))) {
      const path = track(way);
      g.beginPath();
      let drawing = false;
      for (let i = 0; i < path.x.length; i++) {
        const u = path.x[i] - x, v = path.z[i] - z;
        if (Math.max(Math.abs(u), Math.abs(v)) > half + 20) { drawing = false; continue; }
        if (drawing) g.lineTo(u, v); else g.moveTo(u, v);
        drawing = true;
        if (Math.max(Math.abs(u), Math.abs(v)) <= half) lines.add(line.id);
      }
      g.lineWidth = 6; g.strokeStyle = line.color; g.stroke();
    }
  }
  return { image: g.canvas, lines: [...lines] };
}

export function surfaces(g, cell, x, z) {
  const coords = cell.get('v'), indices = cell.get('i');
  for (const tile of cell.head.tiles) {
    const dx = tile[0] * cell.head.tile - x - 20, dz = tile[1] * cell.head.tile - z - 20;
    for (const [k, color] of [[6, '#e3e7e9'], [2, '#4b6578'], [10, '#a4cf93'], [14, '#e6cc98'], [22, '#f2d99d']]) {
      const [start, , offset, count] = tile.slice(k, k + 4);
      g.beginPath();
      for (let j = 0; j < count; j++) {
        const i = 2 * (start + indices[offset + j]), u = coords[i] / 100 + dx, v = coords[i + 1] / 100 + dz;
        if (j % 3 === 0) g.moveTo(u, v); else g.lineTo(u, v);
        if (j % 3 === 2) g.closePath();
      }
      g.fillStyle = g.strokeStyle = color; g.lineWidth = .3; g.fill(); g.stroke();
    }
  }
}

function clipToBlock(loop) {
  for (const axis of [0, 1]) for (const side of [-1, 1]) {
    if (loop.every(p => p[axis] * side <= half)) continue;
    const inside = [];
    let a = loop[loop.length - 1];
    for (const b of loop) {
      const start = a[axis] * side <= half, end = b[axis] * side <= half;
      if (start !== end) {
        const t = (side * half - a[axis]) / (b[axis] - a[axis]);
        inside.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
      if (end) inside.push(b);
      a = b;
    }
    loop = inside;
  }
  return loop;
}

function blocks(cell, x, z, seen, list) {
  const ring = cell.lines('ring'), rings = cell.get('rings'), year = cell.get('year'), h = cell.get('h'), ids = cell.get('gid');
  for (let i = 0; i < ids.length; i++) {
    if (seen.has(ids[i])) continue;
    seen.add(ids[i]);
    const p = ring.of(rings[i]);
    let u = 0, v = 0;
    for (let j = 0; j < p.length; j += 2) { u += p[j] - x; v += p[j + 1] - z; }
    u /= p.length / 2; v /= p.length / 2;
    if (Math.max(Math.abs(u), Math.abs(v)) > half) continue;
    const loops = [];
    for (let r = rings[i]; r < rings[i + 1]; r++) {
      const points = ring.of(r), loop = [];
      for (let j = 0; j < points.length; j += 2) loop.push([points[j] - x, points[j + 1] - z]);
      const clipped = clipToBlock(loop);
      if (clipped.length >= 3) loops.push(clipped);
    }
    if (loops.length) list.push({ u, v, h: h[i], year: year[i], loops });
  }
}

/** A fixed square around the map centre. Only the intersecting city cells are fetched. */
export async function section(gps, x, z) {
  const available = gps.sp.head.cells, requests = [];
  for (let i = 0; i < available.length; i += 2) {
    const a = available[i], b = available[i + 1];
    if (a < cellOf(x - half) || a > cellOf(x + half) || b < cellOf(z - half) || b > cellOf(z + half)) continue;
    requests.push(loadPack(`${gps.tiles.base}cells/${a}_${b}.json`));
  }
  if (!requests.length) return null;
  const [cells, roofs, trains] = await Promise.all([Promise.all(requests), samples(x, z), rail(x, z).catch(() => null)]);
  const land = relief(x, z), roads = plate(), trees = [], houses = [], seen = new Set();
  const tree = gps.sp.head.kinds.indexOf('tree');
  for (const cell of cells) {
    surfaces(roads, cell, x, z);
    blocks(cell, x, z, seen, houses);
    const pts = cell.get('pts');
    for (let i = 0; i < pts.length; i += 6) {
      const u = pts[i + 1] - x, v = pts[i + 2] - z;
      if (pts[i] !== tree || Math.max(Math.abs(u), Math.abs(v)) > half) continue;
      trees.push([u, v]);
    }
  }
  const [cx, cz] = project(...meta.at);
  const chimneys = shafts.map(([u, v, h]) => [cx - x + u, cz - z + v, h]).filter(([u, v]) => Math.max(Math.abs(u), Math.abs(v)) < half);
  const height = Math.max(12, ...houses.map(b => b.h), ...chimneys.map(b => b[2]), ...(roofs || []).map(p => p[2]));
  return { land, network: network(gps.streets, x, z), surfaces: roads.canvas, trees, houses, roofs, trains, chimneys, height };
}
