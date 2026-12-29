// Builds a station: await build(id, below) -> S. What S is, and how a station with a file of its own joins in, stands in docs/TRANSIT.md ("A special station").
import * as THREE from 'three';
import { Shape, breath, Way } from './shape.js'; import { Finishes, surface, COMMON } from './surface.js'; import { Floors } from '../floor.js'; import { OWN } from '../special/list.js'; import { net, T, departures, track } from '../timetable.js'; import { now } from '../clock.js'; import { Sheet } from './signs.js'; import { survey, platform } from './platform.js'; import { halls, passage, flights, ownLinks } from './halls.js';

/** An empty station in its frame: x, z in game metres, y the true height of the platform, yaw the way its tracks run. In the frame -z is that way, +x its right hand, y 0 the platform. */
export function station(id, frame, facts = {}) {
  const group = new THREE.Group(); group.name = 'station ' + id; group.position.set(frame.x, frame.y, frame.z); group.rotation.y = -(frame.yaw || 0);
  const S = { id, facts, frame, group, floors: new Floors(frame), finishes: new Finishes(), mouths: [], ticks: [], readers: [], seats: [], lifts: [], spots: [], screens: [], cars: null, routes: [], zones: new Map(), start: null, live: false,
    /** One room: fn(shape) puts the shapes in, light says how it is lit (surface.js). Its mesh is added and given back. */
    room(light, fn) { const s = new Shape(); fn(s); const m = s.mesh(S.finishes, light); m.updateMatrix(); m.matrixAutoUpdate = false; const z = light.zone || S.floors.zone; if (z) { m.userData.zone = z; if (!S.zones.has(z)) S.zones.set(z, []); S.zones.get(z).push(m); } group.add(m); return m; },
    /** A place of the frame in the world: { x, z, y, yaw }. */
    world(x, y, z, yaw = 0) { const [X, Z] = S.floors.out(x, z); return { x: X, z: Z, y: y + (frame.y || 0), yaw: yaw + (frame.yaw || 0) }; },
    dispose() { group.traverse(o => { if (o.isMesh) { o.geometry.dispose(); for (const m of [].concat(o.material)) { if (m.map?.userData?.own) m.map.dispose(); m.dispose(); } } }); } };
  return S;
}
/** Handed to every special station. */
export const K = { THREE, Shape, Finishes, surface, COMMON, Floors, station, halls, T };

export async function build(id, below) {
  if (id === 'test') return (await import('./testhall.js')).build(K, below);
  const own = OWN[id], file = own && await import(`../special/${id}.js`); let S;
  await net(); const facts = await fetch(`./data/transit/stations/${id}.json`).then(r => r.ok ? r.json() : {}).catch(() => ({}));
  if (own === 'whole') S = station(id, file.frame(facts, below), facts); else { file?.facts?.(facts, K); S = await plan(id, facts, below, file); }
  S.station = T.stations.get(id);
  await file?.add?.(K, S); ownLinks(S); if (file?.beside) await beside(S, below, { ...file.beside(facts), change: file.change }); S.start ??= S.world(0, 0, 0); return S;
}

/** The other lines of a station that builds one of them itself: made by the kit from their facts, and joined to it, so that one floor carries both. `skip`: the doors that are not theirs. */
async function beside(S, below, { facts, skip, after, change }) {
  const Q = await plan(S.id, facts, below, { before: (K, Q) => { Q.skip = new Set(skip); }, after }); S.group.updateMatrixWorld(true); Q.group.updateMatrixWorld(true); S.group.attach(Q.group); Q.group.updateMatrix(); const own = Q.floors, f = Q.frame; Q.world = (x, y, z, yaw = 0) => { const [X, Z] = own.out(x, z); return { x: X, z: Z, y: y + (f.y || 0), yaw: yaw + (f.yaw || 0) }; }; S.floors.join(own); Q.floors = S.floors; S.beside = Q; Object.defineProperty(Q, 'live', { get: () => S.live, set() {} });
  if (Q.change && change) { // the corridor the station has built to them, for people (flow.js) and for whoever asks how to change
    const w = Q.change, h = Object.values(Q.doors)[0].h, pts = [], F = S.floors, A = change; let y = S.world(0, A.then.at(-1)[1], 0).y; for (let s = 0; s <= w.s1; s += 1) { const o = w.at(s), q = Q.world(o.x, 0, o.z); y = F.level(q.x, q.z, y) ?? y; if (s % 2 === 0) pts.push({ x: q.x, z: q.z, y }); } const inn = Object.values(Q.doors)[0], e = inn.way.out(inn.x - inn.side * 1.4, inn.at), end = Q.world(e[0], inn.y, e[1]); pts.push(end); const then = A.then.map(([x, y, z]) => S.world(x, y, z));
    S.routes2 = [...S.routes2 || [], { zones: [A.zone, 'way1', h.zone], y0: A.then.at(-1)[1], pts: [then.at(-1), ...pts] }]; for (const r of S.routes.filter(r => r.door === A.via)) { const u = S.world(A.until[0], 0, A.until[1]), i = r.pts.reduce((b, p, i) => Math.hypot(p.x - u.x, p.z - u.z) < Math.hypot(r.pts[b].x - u.x, r.pts[b].z - u.z) ? i : b, 0); for (const g of h.ports) (S.links ||= []).push({ from: r.part, to: h.P.zone, zones: [r.zones[0], r.zones[1], ...A.through, 'way1', h.zone, g.zone, h.P.zone], pts: [...r.pts.slice(0, i + 1), ...then, ...pts, ...g.pts.slice().reverse().map(([x, z]) => Q.world(x, 0, z))] }); } }
  for (const [z, L] of Q.zones) S.zones.set(z, [...S.zones.get(z) || [], ...L]); for (const k of ['ticks', 'mouths', 'readers', 'seats', 'lifts', 'screens']) S[k].push(...Q[k]); const old = S.dispose, too = Q.dispose; S.dispose = () => { too?.(); old?.(); };
}

/** A station nobody has surveyed yet: plain platforms along its tracks, so that one can get off there (TRAINS). Lines that share a track share the platform. */
export function bare(id, facts = {}) { const S = T.stations.get(id), L = [], at = []; facts.name ??= S?.name; for (const line of S?.lines || []) { if (T.lines.find(l => l.id === line)?.kind === 'bus') continue; const p = { line, layout: 'side', shape: 'box', length: /^L\d/.test(line) && !/^L([678]|12)$/.test(line) ? 90 : 84, platform: 3.4, bare: true }, V = survey(id, p); if (!V || at.some(q => Math.hypot(q.x - V.A.x, q.z - V.A.z) < 6 || V.B && Math.hypot(q.x - V.B.x, q.z - V.B.z) < 6)) continue; at.push(V.A); L.push(p); } facts.parts = L; return L; }
/** A station from its facts: first the platforms of every line, then halls, gates and ways out. */
async function plan(id, facts, below, file) {
  for (const [i, t] of T.tracks.entries()) if (t.stops.some(s => s.stop.station === id)) { track(i); await breath(); }
  const parts = (facts.parts || bare(id, facts)).map(p => ({ part: p, V: survey(id, p) })).filter(q => q.V).flatMap(q => { const { A, B } = q.V; if (q.part.layout !== 'stacked' || !B || Math.abs(A.rail - B.rail) < 3) return [q]; // two floors, one track each, doors on the right as TRAINS opens them
    return [A, B].map((t, i) => ({ part: { ...q.part, layout: 'single', side: q.part.sides?.[i] ?? 1 }, V: { ...q.V, A: { ...t, side: 0, y: t.rail + 1.05 }, B: null, all: q.V.all.filter(o => Math.abs(o.rail - t.rail) < 1.5).map(o => ({ ...o, side: 0 })) } })); }); if (!parts.length) throw new Error('no plan of ' + id);
  const A = parts[0].V.A, S = station(id, { x: A.x, z: A.z, y: A.y, yaw: A.yaw }, facts); S.station = T.stations.get(id); S.sheet = new Sheet(2048, file?.sheet || (file?.pictures || file?.stage ? 3072 : 2560) + 1024 * Math.max(0, parts.length - 1)); S.parts = []; S.pictures = file?.pictures || {}; S.dress = file?.dress; S.passages = file?.passages; await file?.before?.(K, S);
  for (const [i, { part, V }] of parts.entries()) { S.parts.push((file?.platform || platform)(S, part, V, S.sheet, 'p' + i)); await breath(); }
  S.annexed = !!file?.annex; await (file?.halls || ((K, S, b) => halls(S, b)))(K, S, below); await file?.annex?.(K, S, below); await file?.after?.(S, { passage, flights, Way }); for (const P of S.parts) { S.floors.in(P.zone); await (file?.stage ? file.stage(K, S, P, P.holes) : P.finish(P.holes)); await breath(); } S.floors.in(null);
  const P = S.parts[0], q = P.strips.find(q => q.wall > 0) || P.strips[0], x = q.wall ? (q.x0 + q.x1) / 2 : q.x0 + 1.2, [px, pz] = P.way.out(x, P.half * .6); S.start = S.world(px, P.y, pz, P.way.at(-P.half * .6).yaw); S.sheet.map.needsUpdate = true;
  let t = 9; S.ticks.push(dt => { if ((t += dt) < .5 || !T.ready) return; t = 0; const c = now(); for (const q of S.screens) { const L = departures(q.stops, c, 2, P => q.ways.has(P.way)); q.wait = L[0]?.wait ?? 1e9; q.scr.draw(L[0]?.line || q.line, L[0]?.to || q.to, L.length ? L.map(d => time(d, c)) : ['Fora de servei']); } });
  return S;
}
const two = n => String(n).padStart(2, '0'), time = (d, c) => { const w = Math.max(0, d.s - c.s); return w > 3600 ? `${two(Math.floor(d.s / 3600) % 24)}:${two(Math.floor(d.s / 60) % 60)} h` : w < 25 ? 'Entra' : w < 600 ? `${two(Math.floor(w / 60))}:${two(Math.floor(w % 60))}` : `${Math.round(w / 60)} min`; };
