// A hall for tests: a floor, stairs, an escalator, a gallery, and a platform that moves with two doors and a seat. below.enter({ station: 'test' }).
import { H } from '../../land.js';

export function build(k, below) {
  const p = below.foot.pos, S = k.station('test', { x: p.x, z: p.z, y: H(p.x, p.z) - 14, yaw: .6 }), F = S.floors, f = S.finishes, T = k.THREE;
  const tile = f.add({ kind: 'tile', color: '#e4e2d8', joint: '#9a978c', gloss: .85, size: [30, 15], gap: .35, bond: true }), band = f.add({ kind: 'panel', color: '#2f6b3c', joint: '#1d3f25', gloss: .5, size: [120, 60], gap: .5 }), ground = f.add({ kind: 'terrazzo', color: '#8d8a83', gloss: .55, size: [60, 60], gap: .2 }), roof = f.add({ kind: 'concrete', color: '#a5a29b', size: [120, 240] }), steel = f.add({ kind: 'metal', color: '#b9bdbe', gloss: .8 }), lamp = f.add({ kind: 'glow', color: '#fff6e6', glow: 7 }), ribs = f.add({ kind: 'ribs', color: '#8a8e90', gloss: .5, size: [.9, .9] }), stone = f.add({ kind: 'stone', color: '#9c978e', joint: '#6e6a62', gloss: .3, size: [90, 30], gap: .2 }), warn = f.add({ kind: 'tactile', color: '#d8b21c', gloss: .2, size: [5, 5] });
  const tubes = []; for (const x of [-4, 4]) for (let i = 0; i < 4; i++) tubes.push([x, 6.1, -10 + i * 6, x, 6.1, -6 + i * 6, 1.2]); const light = { box: [-8, 0, -13, 8, 6.4, 13], tubes };
  S.room(light, s => {
    s.floor(-8, -13, 8, 13, 0, ground).ceil(-8, -13, 8, 13, 6.4, roof); for (const [a, b] of [[[-8, 13], [-8, -13]], [[-8, -13], [8, -13]], [[8, -13], [8, 13]], [[8, 13], [-8, 13]]]) { s.wall(a, b, 0, 2.2, tile).wall(a, b, 2.2, 2.6, band).wall(a, b, 2.6, 6.4, tile); }
    for (const t of tubes) s.rod([t[0], t[1], t[2]], [t[3], t[4], t[5]], .02, lamp); s.box(-8, 2.8, -13, 8, 3, -9, stone); s.floor(-8, -13, 8, -9, 3.001, ground);
    for (let i = 0; i < 18; i++) s.box(-6, 0, -9 + (17 - i) * .3, -3.6, (i + 1) * 3 / 18, -8.7 + (17 - i) * .3, stone, 'y'); s.pipe([[-3.5, .95, -3.6], [-3.5, 3.95, -9]], .022, steel); s.floor(5.6, -6, 6, 6, .003, warn);
  });
  F.flat(-8, -13, 8, 13, 0); F.flat(-8, -13, 8, -9, 3); F.stair([-4.8, -3.6], [-4.8, -9], 2.4, 0, 3); F.escalator([-1, -2], [-1, -9], 1, 0, 3, .5); F.block(-8, -13, 8, 13, 0, 7); F.wall([-3.5, -3.6], [-3.5, -9], 0, 3.9); F.wall([-6.05, -3.6], [-6.05, -8.9], 0, 2.8); F.wall([-3.5, -9], [-1.6, -9], 2.9, 4); F.wall([-.4, -9], [8, -9], 2.9, 4); for (const x of [-1.55, -.45]) F.wall([x, -1.6], [x, -9], 0, 3.9);
  // steps of the escalator, one mesh drawn many times
  const one = new k.Shape(); one.box(-.5, -.2, -.2, .5, 0, .2, ribs, 'y'); const steps = new T.InstancedMesh(one.geometry(), k.surface(f, light), 22); S.group.add(steps); steps.frustumCulled = false; const M = new T.Matrix4(); let t = 0;
  S.ticks.push(dt => { t = (t + dt * .5) % .4; for (let i = 0; i < 22; i++) { const s = i * .4 + t - .6, u = Math.max(0, Math.min(1, (s - 1.1) / 4.8)); M.makeTranslation(-1, u * 3 + .005, -2 - s); steps.setMatrixAt(i, M); } steps.instanceMatrix.needsUpdate = true; });
  // the carrier: 5 m of floor that goes to and fro along the right wall
  const cf = new k.Floors(); cf.flat(-1.2, -2.5, 1.2, 2.5, 0, { sound: 'rubber', top: 2.2 }); for (const [a, b] of [[[-1.2, -2.5], [1.2, -2.5]], [[1.2, -2.5], [1.2, 2.5]], [[1.2, 2.5], [-1.2, 2.5]], [[-1.2, 2.5], [-1.2, .8]], [[-1.2, -.8], [-1.2, -2.5]]]) cf.wall(a, b, 0, 2.2);
  const car = { matrix: new T.Matrix4(), floor: cf, seats: [{ x: .8, y: .45, z: 1.6, yaw: -Math.PI / 2 }], doors: [{ x: -1.2, z: 0, w: 1.3, side: -1, open: 1 }] }, cm = S.room(light, s => { s.box(-1.2, .02, -2.5, 1.2, .12, 2.5, ribs); s.box(.6, .12, 1.3, 1.15, .57, 1.9, band); for (const z of [-2.5, 2.5]) for (const x of [-1.15, 1.15]) s.rod([x, .1, z], [x, 2.2, z], .02, steel); });
  F.wall([5.55, -13], [5.55, 13], 0, .5, { edge: true }); S.car = car; let ct = 0; const R = new T.Matrix4();
  S.ticks.push(dt => { ct += dt; const u = ct % 24, z = u < 6 ? 4 : u < 12 ? 4 - 8 * (q => q * q * (3 - 2 * q))((u - 6) / 6) : u < 18 ? -4 : -4 + 8 * (q => q * q * (3 - 2 * q))((u - 18) / 6); car.doors[0].open = u < 5.5 || u > 12.5 && u < 17.5 ? 1 : 0; cm.matrix.makeTranslation(6.75, 0, z); cm.updateMatrixWorld(true); car.matrix.copy(S.group.matrixWorld).multiply(R.makeTranslation(6.75, .12, z)); });
  S.start = S.world(1.5, 0, 8, 0); S.enter = () => below.cars.add(car); S.exit = () => below.cars.delete(car); return S;
}
