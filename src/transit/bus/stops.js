// The bus stops: every stop of the timetable stands in the street, under the shelter the map knows there or else at a post, and the nearest ones show their real name, lines, times and next buses.
import * as THREE from 'three';
import * as K from '../../kit.js';
import { KERB } from '../../ground.js';
import { Grid } from '../../grid.js';
import { AW, AH, draw, sheets, panel } from '../../models/parada_bus.js';
import { T as NET, departures } from '../timetable.js';
import { now, text } from '../clock.js';
const POOL = 6, SEEN = 48, LW = 384, LH = 136, tidy = s => s.replace(/<M>/g, 'M').trim(), code = id => { const q = id.slice(id.indexOf(':') + 1).split('.'); return String(+(q[1] || q[0]) || ''); };

export class Stops {
  /** G: window.LDN */
  constructor(G) { this.G = G; this.s = G.streets; this.places = []; this.grid = new Grid(48); this.pool = []; this.t = 0; }
  /** Stops of one kerb, a few metres apart, are one place: TMB and AMB both count the post they share. */
  async load() {
    const S = this.s, by = new Map(); let n = 0;
    for (const s of NET.stops) { if (s.station || !s.at.length) continue; if (++n % 200 === 0) await new Promise(r => setTimeout(r)); const g = S.nearest(s.x, s.z, 40, 8); if (!g) continue; const side = (s.z - g.z) * g.dx - (s.x - g.x) * g.dz > 0 ? 1 : -1; let p = null; for (const q of this.grid.near(s.x, s.z, 13)) if (Math.hypot(q.sx - s.x, q.sz - s.z) < 13 && (q.g.dx * g.dx + q.g.dz * g.dz) * q.side * side > .3) p = q; if (p) { p.stops.push(s); continue; }
      const d = Math.max(g.d, S.w[g.e] / 2 + .75), nx = -g.dz * side, nz = g.dx * side; p = { x: g.x + nx * d, y: KERB, z: g.z + nz * d, sx: s.x, sz: s.z, yaw: Math.atan2(-nx, nz), side, g, stops: [s], state: {} }; this.places.push(p); this.grid.add(p, s.x, s.z, s.x, s.z); }
    // the shelters of the map take the stop beside them
    const w = this.G.world; this.posts = await w.add('parada_pal', [], { near: 30, far: 170, maxNear: 8, maxFar: 60, farShadow: false }); this.G.cells.use('stops', { add: c => this.add(c), remove: c => this.remove(c) }); for (const c of this.G.cells.live.values()) if (c.L) for (const _ of this.add(c));
    const post = { shelter: [...sheets(K).name, ...sheets(K).post], post: sheets(K, 0, 0).post }, geo = { shelter: K.merge(post.shelter), post: K.merge(post.post) }, led = panel(K);
    for (let i = 0; i < POOL; i++) { const mk = (W, H, o) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const m = K.sign(c, o); m.polygonOffsetFactor = m.polygonOffsetUnits = -4; m.transparent = true; m.depthWrite = false; m.opacity = 0; return [c.getContext('2d'), m]; }, [c, m] = mk(AW, AH, { rough: .4, glow: .25 }), [lc, lm] = mk(LW, LH, { rough: .4, glow: 2 }), a = new THREE.Mesh(geo.shelter, m), b = new THREE.Mesh(led, lm); a.visible = b.visible = false; a.receiveShadow = true; this.G.scene.add(a, b); this.pool.push({ c, lc, a, b, p: null, said: '', on: false, seen: 0 }); } this.geo = geo; return this;
  }
  /** The posts of one cell: places without a shelter within a few steps. */
  *add(c) {
    if (c.pals) return; const S = this.s, L = [], taken = new Set(); for (const o of c.L?.bus_stop || []) { let b = null, bd = 26; for (const p of this.grid.near(o.x, o.z, 26)) { const d = Math.hypot(p.x - o.x, p.z - o.z); if (d < bd && Math.cos(p.yaw - o.yaw) > .4) { bd = d; b = p; } } o.place = b; if (b) { b.at = o; taken.add(b); } } yield;
    for (const p of this.places) { if (Math.floor(p.x / 512) !== c.cx || Math.floor(p.z / 512) !== c.cz || taken.has(p) || p.at) continue; const q = { x: p.x, z: p.z }; for (const more of [0, .6, 1.2]) { q.x = p.x - Math.sin(p.yaw) * more; q.z = p.z + Math.cos(p.yaw) * more; if (!S.resolve({ ...q }, .25)) break; } p.x = q.x; p.z = q.z; S.post(p.x, p.z, .06); L.push(p); p.pal = true; } if (this.posts && L.length) this.posts.join(L); c.pals = L; yield;
  }
  *remove(c) { for (const o of c.L?.bus_stop || []) if (o.place) { if (o.place.at === o) o.place.at = null; o.place = null; } if (c.pals?.length) this.posts?.leave(c.pals); for (const p of c.pals || []) p.pal = false; c.pals = null; yield; }
  /** The place whose stops are s. */
  of(s) { for (const p of this.grid.near(s.x, s.z, 14)) if (p.stops.includes(s)) return p; return null; }

  /** What is printed at a place, worked out once a day. */
  facts(p) {
    const { day } = now(); if (p.facts?.day === day) return p.facts; const by = new Map(); for (const s of p.stops) for (let j = 0; j < s.at.length; j += 2) { const P = s.at[j], k = P.line.op + P.line.id + '/' + P.dir, q = by.get(k); if (!q) by.set(k, { id: P.line.id, color: '#' + String(P.line.color).replace('#', ''), to: tidy(P.headsign || P.to), key: k, n: P.profiles.length, stops: new Set([s]) }); else { q.stops.add(s); if (P.profiles.length > q.n) { q.n = P.profiles.length; q.to = tidy(P.headsign || P.to); } } }
    const lines = [...by.values()].sort((a, b) => /^N/.test(a.id) - /^N/.test(b.id) || a.id.localeCompare(b.id, 'ca', { numeric: true })); for (const l of lines.slice(0, 6)) { const from = (/^N/.test(l.id) ? 15 : 4) * 3600, D = departures([...l.stops], { day, s: from }, 400, P => P.line.op + P.line.id + '/' + P.dir === l.key).filter(d => d.s < from + 86400); /* a night runs from one afternoon to the next */ if (!D.length) continue; l.first = text(D[0].s); l.last = text(D[D.length - 1].s); const every = Math.round((D[D.length - 1].s - D[0].s) / Math.max(1, D.length - 1) / 60); if (D[D.length - 1].s - D[0].s > 23.3 * 3600) { l.first = 'dia'; l.last = 'nit'; } if (D.length > 5) l.every = `cada ${every} min`; }
    return p.facts = { day, name: tidy(p.stops[0].name), code: code(p.stops[0].id), lines };
  }
  update(dt, x, z) {
    if (this.geo) for (const q of this.pool) { if (!q.p) continue; q.seen = Math.min(1, Math.max(0, q.seen + (q.on ? dt : -dt) / .9)); q.a.material.opacity = q.b.material.opacity = q.seen; if (!q.seen && !q.on) { q.a.visible = q.b.visible = false; q.p = null; } }
    if (!this.geo || (this.t -= dt) > 0) return; this.t = .25; const L = []; for (const p of this.grid.near(x, z, SEEN)) { const o = p.at || (p.pal ? p : null); if (!o) continue; const d = Math.hypot(o.x - x, o.z - z); if (d < SEEN) L.push([d, p, o]); } L.sort((a, b) => a[0] - b[0]); L.length = Math.min(L.length, POOL); const now1 = new Set(L.map(q => q[1]));
    for (const q of this.pool) if (q.p) q.on = now1.has(q.p); let fresh = 0;
    for (const [, p, o] of L) { let q = this.pool.find(q => q.p === p); if (!q) { if (fresh++) continue; /* one picture at a time */ q = this.pool.find(q => !q.p); if (!q) break; q.p = p; q.on = true; q.seen = 0; q.a.material.opacity = q.b.material.opacity = 0; const F = this.facts(p); draw(q.c, K.FONT, K, F); q.a.material.map.needsUpdate = true; q.a.geometry = p.at ? this.geo.shelter : this.geo.post; q.a.visible = true; q.b.visible = !!p.at; for (const m of [q.a, q.b]) { m.position.set(o.x, o.y, o.z); m.rotation.set(o.pitch || 0, -o.yaw, o.roll || 0); } q.said = ''; }
      if (p.at && (q.age = (q.age || 0) - .25) <= 0 || !q.said) { q.age = 3; this.minutes(q, p); } }
  }
  /** The next three buses, by the timetable and by how late the one in the street is. */
  minutes(q, p) {
    const D = departures(p.stops, now(), 3), V = this.G.buses?.v || [], rows = D.map(d => { const v = V.find(v => v.run.id === d.run), m = d.wait + Math.max(-60, Math.min(300, v?.late || 0)); return [d.line.id, tidy(d.headsign), v && v.at !== undefined && p.stops.includes(v.run.pattern.stops[v.at]) ? 'ara' : m < 45 ? 'imminent' : m < 5400 ? Math.round(m / 60) + ' min' : text(d.s)]; }), said = rows.flat().join('|') || '-'; if (said === q.said) return; q.said = said; const c = q.lc;
    c.fillStyle = '#0a0b0c'; c.fillRect(0, 0, LW, LH); c.textBaseline = 'middle'; c.fillStyle = '#ffa826'; rows.forEach(([a, b, m], i) => { const y = 25 + i * 43; c.font = '700 32px "Menlo", monospace'; c.textAlign = 'left'; c.fillText(a, 10, y, 72); c.textAlign = 'right'; c.fillText(m, LW - 10, y, 128); c.font = '600 21px "Menlo", monospace'; c.textAlign = 'left'; c.fillText(b, 90, y, 150); }); if (!rows.length) { c.font = '600 22px "Menlo", monospace'; c.textAlign = 'center'; c.fillText('Sense servei', LW / 2, LH / 2); }
    c.fillStyle = 'rgba(10,11,12,.5)'; for (let i = 0; i < LW; i += 4) c.fillRect(i, 0, 1, LH); for (let i = 0; i < LH; i += 4) c.fillRect(0, i, LW, 1); q.b.material.map.needsUpdate = true;
  }
}
