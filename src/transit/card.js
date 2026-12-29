// The card, and the gates it opens. TMB: tap to go in, the way out opens by itself. FGC: tap both ways. It costs nothing and never fails.
import * as THREE from 'three'; import { emit } from '../play/bus.js'; import { gait } from '../play/gait.js'; import { clamp, angleTo } from '../data.js';
const LONG = 1.05, BEEP = .46;

export class Card {
  constructor(below) { this.b = below; this.F = below.foot; this.G = below.G; this.busy = false; this.push = 0; this.make(); this.F.more.push(this); }
  make() {
    const c = document.createElement('canvas'); c.width = 256; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#f4f6f5'; g.fillRect(0, 0, 256, 160); const k = ['#009b8d', '#5bb7a8', '#0b5f74']; k.forEach((q, i) => { g.fillStyle = q; g.beginPath(); g.moveTo(0, 96 + i * 20); g.bezierCurveTo(80, 60 + i * 24, 150, 150 + i * 6, 256, 84 + i * 24); g.lineTo(256, 160); g.lineTo(0, 160); g.fill(); }); g.fillStyle = '#0b5f74'; g.font = '700 27px "Helvetica Neue", Helvetica, Arial, sans-serif'; g.fillText('T-mobilitat', 18, 42); g.strokeStyle = '#0b5f74'; g.lineWidth = 3; for (const r of [8, 14, 20]) { g.beginPath(); g.arc(214, 34, r, -.8, .8); g.stroke(); }
    const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const m = this.mesh = new THREE.Mesh(new THREE.BoxGeometry(.0856, .0012, .054), new THREE.MeshStandardMaterial({ map, roughness: .35 })); m.visible = false; const hand = this.G.bike.hero.body.bones.find(b => b.name === 'handR'); if (hand) { m.position.set(0, -.085, -.035); m.rotation.set(Math.PI / 2, 0, .2); hand.add(m); }
  }
  /** The hand lifts the card to a reader { x, y, z } (y true below, of the flat town in a bus), one beep, green. Resolves at the beep. */
  tap(reader, news = {}) {
    if (this.busy) return Promise.resolve(false); const F = this.F; this.busy = true; this.mesh.visible = true; let beep; const at = () => { const p = F.pos, y = F.yaw, dx = reader.x - p.x, dz = reader.z - p.z; return [clamp(dx * Math.cos(y) + dz * Math.sin(y), .08, .5), clamp((reader.y ?? F.y + 1.03) - F.y + .05, .8, 1.35), clamp(-(dx * Math.sin(y) - dz * Math.cos(y)), -.62, -.24)]; };
    const done = new Promise(ok => beep = ok); let told = false; const face = Math.atan2(reader.x - F.pos.x, F.pos.z - reader.z), y0 = F.yaw, turn = clamp(angleTo(y0, face), -.5, .5) * .4;
    const pose = t => { const k = t < .4 ? t / .4 : t < .66 ? 1 : 1 - (t - .66) / (LONG - .66), e = k * k * (3 - 2 * k), P = gait({ t: F.t }), q = at(); P.handR.p = P.handR.p.clone().lerp(new THREE.Vector3(...q), e); if (t >= BEEP && !told) { told = true; this.G.sound.ping(1568, .13, .055); this.G.sound.ping(2093, .1, .03, 'sine', .05); emit('tap', { station: news.station, line: news.line, op: news.op }); beep(true); } return P; };
    F.start('tap', LONG, { pose, move: (t, dt) => { F.yaw += turn * dt / LONG; }, end: () => { this.busy = false; this.mesh.visible = false; if (!told) beep(true); } }); return done;
  }

  // ---- gates
  /** The gate she stands before, and whether she is on the side of the street. */
  gate() { const F = this.F; if (!F.floor || F.car) return null; let b = null, bd = 1.35; for (const g of F.floor.gates) { if (!g.at) continue; const d = Math.hypot(g.at.x - F.pos.x, g.at.z - F.pos.z); if (d < bd && Math.abs(g.at.y - F.y) < 1) { bd = d; b = g; } } if (!b) return null; const s = Math.sin(b.way), c = -Math.cos(b.way), along = (F.pos.x - b.at.x) * s + (F.pos.z - b.at.z) * c, faces = Math.sin(F.yaw) * s - Math.cos(F.yaw) * c; return { g: b, d: bd, outside: along > 0, faces: (along > 0 ? -1 : 1) * (Math.sin(F.yaw) * s + -Math.cos(F.yaw) * c), along }; }
  async use(q) { const { g } = q; const rd = q.outside || !g.fgc ? g.reader : { ...g.reader, x: 2 * g.at.x - g.reader.x, z: 2 * g.at.z - g.reader.z }; await this.tap(rd, { station: g.station, line: g.line, op: g.fgc ? 'fgc' : 'tmb' }); this.let(g); }
  let(g) { if (!g.want) this.G.sound.one('gear', .1, { rate: .55, send: .4 }); g.want = 7; }
  key(k) { if (k !== 'use') return false; const q = this.gate(); if (!q || q.g.want || !(q.outside || q.g.fgc)) return false; this.use(q); return true; }
  hint() { const q = this.gate(); return q && !q.g.want && !this.busy && (q.outside || q.g.fgc) ? '<kbd class="tap">E</kbd> Tap your card' : ''; }
  update(dt) {
    const F = this.F; if (F.floor) for (const g of F.floor.gates) { if (!g.at) continue; const to = g.want > 0 ? 1 : 0; if (g.open !== to) g.open = clamp(g.open + Math.sign(to - g.open) * dt * 3.4, 0, 1); if (g.want > 0) { g.want -= dt; if (g.want <= 0) { g.want = 0; this.G.sound.one('gear', .08, { rate: .5, send: .4 }); } } }
    const q = this.gate(); if (!q) { this.last = null; this.push = 0; return; } if (this.last?.g === q.g && Math.sign(this.last.along) !== Math.sign(q.along)) q.g.want = Math.min(q.g.want || 0, .8); this.last = q;
    if (!q.outside && !q.g.fgc && q.faces > .2 && !q.g.want) this.let(q.g); // the way out
    // who walks on against the glass has the card out in time all the same
    if (!q.g.want && !this.busy && !F.act && q.faces > .7 && this.G.I.go) { if ((this.push += dt) > .35) { this.push = 0; this.use(q); } } else this.push = 0;
  }
}
