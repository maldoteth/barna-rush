// The inside of the Sagrada Família: going in and out, and who draws it. docs/INSIDE.md tells how the parts fit together.
//   need()          loads and builds the room beside the game; resolves when it can be walked
//   enter(door)     in through 'nativity' or 'passion'     leave(door)   out into the street at that door     visit()   there and in from anywhere
//   on              true while one is inside, on foot or as the pigeon: then only this scene is drawn
import { U } from '../data.js'; import { H } from '../land.js'; import { LOOK } from '../light/finish.js'; import { levelOf } from '../footing.js'; import { bird, parts } from '../pigeon/bird.js'; import { emit } from '../play/bus.js'; import { Floors } from '../transit/floor.js'; import { breath, hurry } from '../transit/kit/breath.js'; import { meta } from '../models/sagrada_familia.js';
import { DOORS, FRAME, doorInside, doorOutside, floorOf, free, toOwn, toWorld, turned } from './plan.js'; import { Stage } from './stage.js'; import { Plan2d } from './map.js'; import { Cover, streetAt } from './cover.js';
const NEAR = 110, FAR = 420; // metres from the middle of the temple: the room is built, is let go
const GUARD = ['Amb la bici no pot ser, perdoni.', 'Not with the bike. Leave it here, I will keep an eye on it.'];
/** How a picture is developed in here, unless the light says otherwise. */
export const EXPOSURE = 1.25, DEVELOP = { con: 1.25, sat: 1.05, cool: .15, warm: .1, bloom: .1 };

export class Inside {
  constructor(below) {
    const G = this.G = below.G; this.b = below; this.foot = G.foot; this.ui = G.ui; this.y = H(FRAME.x, FRAME.z) + levelOf(meta); this.stage = new Stage(below); this.scene = this.stage.scene; this.room = null; this.parts = []; this.saved = G.ui.saved.inside ||= { visits: 0, signs: [], at: null }; this.exposure = EXPOSURE; this.develop = { ...DEVELOP }; this.t = 0; this.plan2d = new Plan2d(this); this.cover = new Cover();
    this.veil = document.createElement('div'); this.veil.style.cssText = 'position:fixed;inset:0;background:#0b0a08;opacity:0;pointer-events:none;transition:opacity .16s'; G.renderer.domElement.after(this.veil);
    this.queue = G.traffic.people.queue;
    this.foot.more.push({ key: k => this.key(k), hint: () => this.hint(), landing: p => this.before(p) && 'Sagrada Família' }); this.foot.before.add(dt => { if (this.on && !bird.on) this.step(dt); }); parts.push({ update: dt => { if (this.on) for (const p of this.parts) p.step?.(dt); } }); this.guard(); this.marks(); if (this.saved.at) this.recall();
  }
  get on() { const R = this.room; return !!R && (this.foot.floor === R.floors || !!this.flying && bird.on); }
  /** She came straight in from far away: the street before the door is not built yet, and rests until she leaves, so that nothing stumbles in here. */
  get hushed() { return !!this.quiet && this.on; }
  /** Where she is, for the plate that names the street. */
  get place() { return this.on ? { street: 'Sagrada Família', hood: 'Inside the basilica', cross: '', two: true } : null; }
  /** Her place, or the bird's, in the frame of the temple. */
  own() { const p = bird.on ? bird.pos : this.foot.pos; return toOwn(p.x, p.z); }

  // ---- the room
  need() { if (!this.making) { this.building = true; this.making = this.build().catch(e => { console.error('inside', e); this.making = null; throw e; }).finally(() => { this.building = false; }); } return this.making; }
  async build() {
    const { furnish } = await import('./furnish.js'), R = await furnish(this, breath); R.floors = floorOf(R.plan, Floors, this.y); await this.b.above.ready(this.scene, R.group, breath); this.scene.add(R.group); this.room = R; for (const make of R.life) { const p = this.use(await make(this)); if (p.group) { R.group.add(p.group); p.group.updateMatrixWorld(true); await this.b.above.ready(this.scene, p.group, breath); } } emit('inside', { ready: true }); return R;
  }
  /** Lets the room go when she is far away and has only passed by; who was inside once may come back, and then it stands ready. One that is still being built is finished first: frame() asks again. */
  drop() { const R = this.room; if (!R || this.building || this.on || this.busy) return; for (const p of this.parts) p.drop?.(); this.parts = []; this.scene.remove(R.group); R.group.traverse(o => { o.geometry?.dispose(); }); R.material.dispose(); this.room = this.making = null; }
  use(part) { this.parts.push(part); return part; }

  // ---- in and out
  /** The dark lies over the picture only as long as one blinks. */
  async shade(work) { this.busy = true; this.veil.style.opacity = 1; await new Promise(r => setTimeout(r, 170)); try { return await work(); } finally { this.busy = false; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); this.veil.style.opacity = 0; } }
  /** covered: a picture lies over everything already. */
  enter(id = 'nativity', covered = false) {
    const d = DOORS.find(q => q.id === id) || DOORS[0], F = this.foot; if (this.on || this.busy) return null;
    const work = async () => { await this.need(); this.queue.clear(); if (!F.on) { F.leave('drop'); F.act = F.shot = null; } this.stand(d.in.x, d.in.z, d.yaw); this.b.mode = 'below'; /* the street rests from this moment on */ this.known = true; this.saved.visits++; this.saved.at = d.id; this.ui.save(); F.loss.stop(); this.entered = d; for (const p of this.parts) p.enter?.(d); this.G.sound.one('knock', .16, { rate: .5, send: .4 }); emit('inside', { on: true, door: d.id }); }; return covered ? work() : this.shade(work);
  }
  leave(id) {
    const d = DOORS.find(q => q.id === id) || DOORS[0], F = this.foot; if (!this.on || this.busy || bird.on) return null;
    return this.shade(async () => { const [x, z] = toWorld(d.step.x, d.step.z); await this.ahead(d); F.sat = F.act = null; F.land(null, x, z, undefined, turned(d.yaw + Math.PI)); this.G.walk.head = F.yaw; this.G.bike.look = this.G.bike.camPitch = 0; this.end(d); this.G.sound.one('knock', .12, { rate: .5, send: .4 }); if (F.left && !F.left.dock && !F.left.away) F.loss.start(); emit('inside', { on: false, door: d.id }); });
  }
  /** Before she steps out: the street stands, or it is built now, behind its picture. */
  async ahead(d) { if (!this.quiet) return; const [x, z] = toWorld(d.step.x, d.step.z); this.cover.show(d.street, `Out through the ${d.name}`, streetAt(d.id)); await new Promise(r => setTimeout(r, 300)); await this.G.A.arrive(x, z); this.quiet = false; this.cover.lift(); }
  /** The visit is over, whichever way she went: the people go back to the street, the room falls silent. */
  end(d) { this.entered = null; this.quiet = false; this.saved.at = null; this.ui.save(); for (const p of this.parts) p.leave?.(d); }
  /** Straight in from wherever one is: the place chooser, the map. A picture of the room covers it all; the world stands still behind it, so that the whole computer builds the room, and the street before the door is built when she goes out. */
  async visit(id = 'nativity') {
    const { A, walk, firsts } = this.G, d = DOORS.find(q => q.id === id) || DOORS[0], [x, z] = toWorld(d.out.x, d.out.z); if (this.on || this.coming) return; this.coming = this.busy = true; this.ui.hint(''); this.cover.show('Sagrada Família', `In through the ${d.name}`);
    try {
      await new Promise(r => setTimeout(r, 300)); if (this.G.mode === 'pause') A.resume(); await walk.set(x, z, turned(d.yaw), true); walk.glide(0); A.sleep(true); hurry(true); firsts.haste(this.scene); await this.need(); this.busy = false; A.sleep(false); await this.enter(d.id, true); this.quiet = true; this.cover.lift();
    } finally { hurry(false); firsts.haste(null); A.sleep(false); this.busy = this.coming = false; this.cover.lift(); }
  }
  /** The page was closed while she was in here: the next ride offers to go on where it ended. */
  recall() { const G = this.G, at = this.saved.at, look = setInterval(() => { if (this.on || !this.saved.at) return clearInterval(look); if (G.mode !== 'ride' || G.pigeon.busy?.() || bird.on || this.foot.ask.open || this.foot.away) return; clearInterval(look); this.foot.ask.show({ title: 'Back into the Sagrada Família?', text: 'You were inside when you left.', options: [{ text: 'Go in', go: () => this.visit(at) }, { text: 'Stay in the street', go: () => { this.saved.at = null; this.ui.save(); } }] }); }, 700); }
  /** Puts her on the floor at a place of the frame, looking along yaw. */
  stand(x, z, yaw = 0) { const F = this.foot, [X, Z] = toWorld(x, z); F.land(this.room.floors, X, Z, this.y, turned(yaw)); F.blend = null; this.safe = [X, Z]; this.G.walk.head = F.yaw; this.G.bike.look = 0; this.G.bike.camPitch = .2; }

  // ---- hands
  key(k) {
    if (this.busy) return true;
    if (k !== 'use') return false;
    if (!this.on) {
      if (this.foot.away) return false;
      const d = this.before();
      if (this.queue.use(d)) return true;
      if (!d) return false;
      this.enter(d.id);
      return true;
    }
    for (const p of this.parts) if (p.key?.(k)) return true; const d = doorInside(...this.own()); if (d) this.leave(d.id); return true;
  }
  hint() {
    if (this.busy) return '';
    const E = '<kbd class="tap">E</kbd> ';
    if (!this.on) {
      if (this.foot.away) return '';
      const d = this.before();
      return this.queue.hint(d, E) || (d ? E + 'Go into the Sagrada Família' : '');
    }
    const d = doorInside(...this.own()); if (d) return E + `Out by the ${d.name}`; for (const p of this.parts) { const h = p.hint?.(); if (h) return h; } return '';
  }
  /** The open door she stands before in the street, or null. */
  before(p = this.foot.pos) { return Math.abs(p.x - FRAME.x) + Math.abs(p.z - FRAME.z) > 90 ? null : doorOutside(...toOwn(p.x, p.z)); }
  /** No bikes: a kind word, and the bike stays where it is. */
  guard() {
    const F = this.foot, was = F.key.bind(F); F.key = k => { if (k === 'use' && !F.on && !bird.on && this.G.mode === 'ride' && !F.ask.open && Math.abs(this.G.bike.v) < 2.2 && this.before()) { this.ui.toast(`“${GUARD[0]}”`, GUARD[1], '', 4200); F.leave('drop'); return true; } return was(k); };
  }
  /** The way in on both maps, and on the card of the sight. */
  marks() { const { gps } = this.G; gps.inside = this; for (const d of DOORS) { const [x, z] = toWorld(d.out.x, d.out.z); gps.add({ id: 'inside ' + d.id, x, z, icon: 'door', label: d.id === 'nativity' ? 'Sagrada Família, way in' : 'Sagrada Família, Passion door', data: { inside: d.id, text: 'Walk up to the door and press E.' } }); } const s = gps.blips.get('sight Sagrada Família'); if (s) s.data.inside = 'nativity'; }

  // ---- each step
  /** While she is inside, before she moves. */
  step(dt) {
    this.t += dt; const F = this.foot, p = F.pos, P = this.room.plan, [x, z] = toOwn(p.x, p.z), I = this.G.I; if (F.act?.name === 'sit' && (I.go || I.hop)) { F.sat = null; F.play('rise'); }
    if (free(P, x, z, .02)) this.safe = [p.x, p.z]; else if (!F.act && this.safe) [p.x, p.z] = this.safe; if (this.G.K.gaze && !F.shot) { I.looking = true; this.G.bike.camPitch = Math.min(1.1, this.G.bike.camPitch + dt * 1.6); this.gazed = true; } else if (this.gazed) { this.gazed = false; I.looking = false; }
    for (const q of this.parts) q.step?.(dt);
  }
  /** From src/transit/below.js, once a picture while one is not inside: is it time to build? Ends the visit if the map took her away. */
  frame() {
    if (this.entered && !this.on && !this.busy) this.end(this.entered);
    const p = this.G.pigeon.at, d = Math.hypot(p.x - FRAME.x, p.z - FRAME.z); if (d < NEAR && !this.making && !this.b.on) this.need().catch(() => {}); else if (d > FAR && this.room && !this.known) this.drop(); if (!this.foot.on && !bird.on && !this.busy) { const h = this.G.mode === 'ride' && this.before() && Math.abs(this.G.bike.v) < 2.2; if (h !== this.told) { this.told = h; if (h) this.ui.hint('<kbd class="tap">E</kbd> Go into the Sagrada Família'); else if (/Go into/.test(this.ui.h0 || '')) this.ui.hint(''); } } for (const q of this.parts) q.street?.();
  }
  /** Takes the place of below.render while one is inside. */
  render(finish, camera, dt) {
    const b = this.b, F = this.foot, keep = {}, night = U.uNight.value, wet = U.uWet.value, S = this.scene; b.mode = 'below'; b.depth = 1; b.open(null); b.above.tick(); this.home(S); this.stage.follow(F.pos.x, this.y, F.pos.z); for (const p of this.parts) p.frame?.(dt, camera); this.b.echo?.frame();
    for (const q in this.develop) { keep[q] = LOOK[q]; LOOK[q] = this.develop[q]; } const lit = this.room.light; finish.paint = (r, s, c) => { lit.swap(); try { r.render(S, c); } finally { lit.swap(); } U.uNight.value = U.uWet.value = 0; };
    try { finish.render(S, camera, this.exposure); } finally { finish.paint = null; Object.assign(LOOK, keep); U.uNight.value = night; U.uWet.value = wet; }
  }
  /** She, the bird and the camera (which carries its wings) belong to the scene that is drawn. */
  home(S) { const b = this.b, pg = this.G.pigeon; if (b.hero.parent !== S) S.add(b.hero); if (this.G.camera.parent !== S) S.add(this.G.camera); if (pg.model.root.parent !== S) S.add(pg.model.root); this.away = S === this.scene; }
  /** The first picture of the street again. */
  outside() { if (this.away) this.home(this.b.street); }
}
