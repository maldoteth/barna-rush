import { DEEP, FIRMS, FRAME, LIFTS, TIP, endAt, toWorld } from './plan.js';

const labels = {
  '-1': [['Pools', 49, 5], ['Skylight', 63.4, 11], ['Sauna', 31, 5], ['Changing', 36.5, 21], ['Studio', 48.2, 25.6]],
  0: [['FIKA', 29, 4], ['Exit', 17.6, 26], ['NFC', 23, 14], ['Inner Flow', 53, 12]],
  1: [['Orbit', 53, 10]],
  3: [['Town Hall', 54, 4]],
  4: [['Skapa', 43, 14], ['Speakeasy', 42.5, 23.4], ['Dining', 67.6, 22.4], ['Town Hall', 54.4, 8]],
  5: [['Sofas', 16.6, 6], ['Terrace', 42.4, 12], ['Exit to 4', 32.8, 22]],
};

/** The plan of one storey for the small map. shaft: the great staircase, which belongs to all of them. */
export function floorMap({ id, floors, walls, y }, shaft) {
  const points = [['Lifts', LIFTS[1].x, 11], ...(id >= 0 && id < 5 ? [['Stairs', 30.8, 17.6]] : []), ...(labels[id] || [])];
  for (const f of FIRMS) if (f.level === id) points.push([f.name, f.at.x, f.at.z]);
  const holes = floors.filter(f => f.kind === 'hole').map(f => f.ring);
  const landings = id < 0 ? [] : shaft.floors.filter(f => f.id === id);
  const lines = [...walls, ...(id < 0 ? [] : shaft.walls)].filter(w => w.y0 < y + 1.65 && w.y1 > y + 0.6 && Math.hypot(w.a[0] - w.b[0], w.a[1] - w.b[1]) > 0.7);
  return {
    names: points.map(([text, a, b]) => {
      const [x, z] = toWorld(a, b);
      const across = id === 2 && text !== 'Lifts';
      return { x, z, turn: FRAME.yaw + (across ? Math.PI / 2 : 0), text };
    }),
    draw(g, x, z, k, cx, cy, w, h, night) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = night ? '#192b39' : '#cddedd';
      g.fillRect(0, 0, w, h);
      const c = Math.cos(FRAME.yaw) * k, s = Math.sin(FRAME.yaw) * k;
      g.setTransform(c, s, -s, c, cx + (FRAME.x - x) * k, cy + (FRAME.z - z) * k);
      g.save();
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(TIP, 0);
      g.lineTo(endAt(DEEP), DEEP);
      g.lineTo(0, DEEP);
      g.closePath();
      g.clip();
      g.fillStyle = night ? '#3d424c' : '#fbf5ed';
      for (const f of floors) if (f.kind === 'flat') g.fillRect(f.x0, f.z0, f.x1 - f.x0, f.z1 - f.z0);
      g.fillStyle = night ? '#2c3542' : '#e2dbd0';
      for (const ring of holes) {
        g.beginPath();
        for (const p of ring) g.lineTo(...p);
        g.fill();
      }
      g.fillStyle = night ? '#4a5261' : '#ece4d8';
      for (const f of landings) if (f.kind === 'flat') g.fillRect(f.x0, f.z0, f.x1 - f.x0, f.z1 - f.z0);
      g.strokeStyle = night ? '#6b7484' : '#c5b7a4';
      g.lineWidth = 0.12;
      g.beginPath();
      for (const f of [...floors, ...landings])
        if (f.kind === 'stair') {
          const n = Math.round(Math.abs(f.y1 - f.y0) / 0.17),
            l = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]),
            [u, v] = [(f.b[0] - f.a[0]) / l, (f.b[1] - f.a[1]) / l];
          for (let i = 0; i <= n; i++) {
            const [a, b] = [f.a[0] + (u * l * i) / n, f.a[1] + (v * l * i) / n];
            g.moveTo(a - (v * f.w) / 2, b + (u * f.w) / 2);
            g.lineTo(a + (v * f.w) / 2, b - (u * f.w) / 2);
          }
        }
      g.stroke();
      g.restore();
      g.strokeStyle = night ? '#d2b696' : '#a58569';
      g.lineWidth = 0.46;
      g.beginPath();
      for (const l of lines) {
        g.moveTo(...l.a);
        g.lineTo(...l.b);
      }
      g.stroke();
      g.fillStyle = night ? '#7dd5be' : '#007569';
      for (const [, a, b] of points) {
        g.beginPath();
        g.arc(a, b, 1.18, 0, Math.PI * 2);
        g.fill();
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
    },
  };
}
