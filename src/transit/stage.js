// A stage for the film: a platform, a train that comes in at a chosen second, and a clock that goes on by itself only between pictures. Loaded when it is asked for: `await LDN.below.trains.stage({ ... })`. Read docs/TRAINS.md, "For the film".
import { T, departures, runs, point, net } from './timetable.js';
import * as Clock from './clock.js'; import { SERIES, seriesOf, train } from './stock/index.js'; import { survey } from './kit/platform.js';
const AHEAD = 1.45, FRAME = 1 / 60; // metres from the middle of the track to the edge of the platform

/** o: station, line, to (the name on the front), series ('9000' | '2100' | none), before (seconds until it stands), hour (from when on it is looked for), day ('YYYYMMDD'), back (metres behind the front of the standing train), off (metres from the edge), turn (radians to the right of the way the train runs) */
export async function stage(L, { station = 'urquinaona', line = 'L4', to = 'La Pau', series = null, before = 12, hour = 18, day = Clock.today(), back = 22, off = 1.6, turn = null } = {}) {
  L.hold(true); L.fly = null; await net(); const B = L.below, F = L.foot, R = B.trains, wait = ms => new Promise(r => setTimeout(r, ms)); while (!R.ready) await wait(50);
  const S = await B.enter({ station }); Clock.hold(); Clock.at(day, hour * 3600);
  // the first train of that series after the hour
  const D = departures(station, Clock.now(), 60, P => P.line.id === line && P.to === to).find(d => !series || seriesOf(line, d.run) === series); if (!D) throw new Error(`stage: no ${series || 'train'} of ${line} to ${to} after ${hour}`);
  Clock.at(day, D.s - 2); const run = runs(Clock.now(), r => r.id === D.run)[0], at = run.pattern.stops.findIndex(s => s.station === station), arrives = run.base + run.R.arr[at], leaves = run.base + run.R.dep[at];
  const V = survey(station, S.facts.parts.find(q => q.line.split(/[/:, ]+/).includes(line))), q = V.all.find(q => q.i === run.pattern.way), side = R.sideOf(run.pattern.way, run.pattern.stops[at]) === -1 ? -1 : 1, head = run.pattern.at[at];
  /** A place on the platform in the world, in true height: metres behind the front of the standing train, metres from the edge, metres above the floor. */
  const spot = (back, off = 1.6, up = 0) => { const p = point(q.W, head - back, {}), k = side * (AHEAD + off); return { x: p.x + Math.cos(p.yaw) * k, y: p.y + 1.05 + up, z: p.z + Math.sin(p.yaw) * k, yaw: p.yaw }; };
  const F0 = SERIES[seriesOf(line, run.id)], I = train(F0), doors = F0.cars.flatMap((k, i) => F0.door.at[k].map(z => I.at[i] + (k === 'cab' && i === F0.cars.length - 1 ? -z : z))).sort((a, b) => a - b);
  const me = {
    run, arrives, leaves, side, spot, station: S, series: F0.id, /** Metres behind the front at which the middles of its doors stand. */ doors, get now() { return Clock.now().s; }, /** Seconds until it stands; below nought it is there. */ get left() { return arrives - Clock.now().s; }, get open() { return run.open; }, get aboard() { return F.car?.train?.run === run; },
    /** Puts her on the platform. turn: radians to the right of the way the train runs; none: she faces the track. */
    stand(back, off = 1.6, turn = null) { const p = spot(back, off); F.land(S.floors, p.x, p.z, p.y, p.yaw + (turn ?? -side * Math.PI / 2)); L.bike.camYaw = F.yaw; L.bike.look = L.bike.camPitch = 0; F.eyeY = F.y; F.blend = F.arm = null; return me; },
    /** The clock to so many seconds before the train stands. */
    to(before) { Clock.at(day, arrives - before); me.step(FRAME); return me; },
    /** The game goes on by itself, as many sixtieths as fit: her steps, people, trains, doors. */
    step(sec = FRAME) { for (let i = Math.max(1, Math.round(sec / FRAME)); i > 0; i--) { Clock.step(FRAME); L.step(FRAME, FRAME); } aim(); return me; },
    /** A camera of its own: from and at are [back, off, up] on the platform, or { x, y, z } in the world; nothing: her eyes or the camera behind her (LDN.foot.view 0 or 1). */
    camera(from, at, fov = 40) { shot = from && { from, at, fov }; if (!shot) { F.shot = F.blend = null; } aim(); return me; },
    /** One picture of this moment on the game's canvas. Read it before anything else happens: the canvas is empty afterwards. */
    draw(type = 'image/jpeg', quality = .92) { L.renderer.info.reset(); B.render(L.finish, L.scene, L.camera, L.sky.exposure, FRAME); return type && L.renderer.domElement.toDataURL(type, quality); },
    /** ready(): stands still until the next stations, tubes and trains are built. */
    /** Everybody goes on as before. */
    end() { shot = F.shot = null; Clock.hold(false); L.hold(false); },
  };
  let shot = null; const world = p => Array.isArray(p) ? spot(...p) : p, aim = () => { if (!shot) return; const h = F.lift, a = world(shot.from), b = world(shot.at), C = L.camera; F.shot = { from: [a.x, a.y - h, a.z], at: [b.x, b.y - h, b.z], fov: shot.fov }; C.position.set(...F.shot.from); C.lookAt(...F.shot.at); C.fov = shot.fov; C.updateProjectionMatrix(); C.updateMatrixWorld(); };
  me.ready = async (most = 60000) => { let calm = 0; for (const t = performance.now(); calm < 12 && performance.now() - t < most;) { L.step(FRAME, FRAME); calm = whole() ? calm + 1 : 0; await wait(20); } aim(); return calm >= 12; };
  // all that will be seen stands before the first picture: this station, the next two, the tubes between them, trains with their people
  L.K.go = false; me.stand(back, off, turn).to(before); for (const n of run.pattern.stops.slice(at + 1, at + 3)) R.ride.need(n.station);
  const whole = () => R.ride && [...B.stations.keys()].every(id => [...B.here].some(s => s.id === id)) && !R.wait && R.list.every(r => R.views.has(r.id)) && [...R.tunnels.on.values()].every(c => c.mesh) && R.people?.ok; me.whole = await me.ready();
  me.to(before); me.draw(null); me.to(before); return me;
}
