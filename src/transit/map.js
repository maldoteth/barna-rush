import { T } from './timetable.js';

export class MetroPlan {
  constructor(floor, station, tunnels) {
    this.floor = floor;
    this.zone = floor.now;
    this.names = [];
    this.pins = [];
    const nearby = this.zone && floor.round(this.zone, 2);
    this.pieces = floor.pieces.filter(q => !nearby || nearby.has(q.zone));
    this.pieces.sort((a, b) => Number(a.zone === this.zone) - Number(b.zone === this.zone));
    if (!station) {
      const { from, to } = tunnels.walk;
      for (const [q, end] of [[this.pieces[0], from], [this.pieces.at(-1), to]]) {
        this.pin(q.ax, q.az, T.stations.get(end.station).name);
      }
      return;
    }
    for (const m of station.mouths) if (floor.open(m.zone)) this.pin(m.x, m.z, 'Exit');
    if (tunnels?.below.trains.ready) for (const q of tunnels.exits(station)) {
      if (q.zone === this.zone) this.pin(q.x, q.z, `${q.line} · ${T.stations.get(q.to).name}`);
    }
  }
  pin(x, z, text) {
    if (!this.pins.some(p => Math.hypot(p.x - x, p.z - z) < 14)) this.names.push({ x, z: z - 6, turn: 0, text });
    this.pins.push({ x, z });
  }
  draw(g, x, z, k, cx, cy, w, h, night) {
    g.save();
    g.fillStyle = night ? '#101c27' : '#bcc8ce';
    g.fillRect(0, 0, w, h);
    g.setTransform(k, 0, 0, k, cx - x * k, cy - z * k);
    for (const q of this.pieces) {
      const [x0, z0, x1, z1] = q.box;
      if (x1 < x - cx / k || x0 > x + cx / k || z1 < z - cy / k || z0 > z + cy / k) continue;
      g.save();
      g.transform(q.ux, q.uz, -q.uz, q.ux, q.ax, q.az);
      const stairs = q.steps || q.carry, half = Math.max(q.h, 1.5);
      g.fillStyle = stairs ? '#fcc457' : q.zone !== this.zone ? (night ? '#38485b' : '#dce4e8') : (night ? '#588691' : '#fffdf5');
      g.fillRect(-.15, -half, q.l + .3, 2 * half);
      if (stairs) {
        g.fillStyle = '#945a22';
        for (let s = .4; s < q.l; s += .9) g.fillRect(s, -half, .25, 2 * half);
      }
      g.restore();
    }
    for (const p of this.pins) {
      g.fillStyle = '#d4001a'; g.strokeStyle = '#fff'; g.lineWidth = .8;
      g.beginPath(); g.arc(p.x, p.z, 2.4, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    g.restore();
  }
}
