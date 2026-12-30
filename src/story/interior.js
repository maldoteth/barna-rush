import * as T from 'three';
import { L } from '../light/chunks.js';
import { U } from '../data.js';
import { welcome } from './shopkeeper.js';
import { asleep } from '../land.js';
import { solve } from '../hero/acts.js';
import { Attention } from '../play/attention.js';
import { gait, strideOf } from '../play/gait.js';
import { places } from './district.js';
import { furnish } from './furnish.js';
import { stepInside, service } from './floor.js';

const clamp = T.MathUtils.clamp;
const angle = (a,b) => Math.atan2(Math.sin(b-a),Math.cos(b-a));
const keys = new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight','KeyQ']);

// Borrow the live skeleton and the game's WebGL context. Only one room exists at a time.
export class Interior {
  constructor(book,id,interact) {
    this.b = book;
    this.id = id;
    this.interact = interact;
    const { renderer, finish } = book.p.A.indoorRenderer();
    this.r = renderer;
    this.finish = finish;
    this.hero = book.p.bike.hero;
    this.held = new Set();
    this.attention = new Attention();
    this.x = this.yaw = this.time = this.cycle = this.speed = this.door = 0;
    this.z = 5.42;
    this.cam = new T.PerspectiveCamera(59,1,.04,48);
    this.reverse = new T.PerspectiveCamera(29,1,.08,48);
    this.reverse.userData.studio = true;
    this.scene = new T.Scene();
    this.scene.background = new T.Color(0x171e23);
    this.scene.fog = new T.FogExp2(0x211d1a,0);
    this.room = furnish(this.scene,id,finish,{ night:U.uNight.value, wet:U.uWet.value });
    this.events = new AbortController();
    this.hud = document.createElement('div');
    this.hud.className = 'story-interior';
    this.hud.dataset.place = id;
    this.hud.innerHTML = '<header><b></b><span></span></header><button class="room-exit">Street <kbd>Esc</kbd></button><button class="room-use"></button>';
    this.hud.querySelector('b').textContent = places[id][0];
    this.hud.querySelector('.room-exit').onclick = () => this.exit();
    this.prompt = this.hud.querySelector('.room-use');
    this.prompt.onclick = () => this.use();
  }
  start() {
    const { hero:h, r, b } = this, root = h.root, foot = b.p.walk.foot;
    this.before = {
      parent:root.parent, pos:root.position.clone(), rot:root.quaternion.clone(),
      cam:h.cam, on:h.on, eyes:h.fabric.stir.uEyes.value, pose:foot.drawn?.P,
      grade:this.finish.look, rain:U.uWet.value, haze:L.lAir.value.z, sun:L.lSun.value.w,
      localLights:L.lSh.value.z, farShadow:L.lQ.value.y, auto:r.shadowMap.autoUpdate,
      clear:r.getClearColor(new T.Color()), alpha:r.getClearAlpha(), shadows:r.shadowMap.enabled,
    };
    // Spend some of the unused city budget on hair, clothing and lettering.
    // Keep the output canvas, quality setting and the player's street scale.
    const { inner, outer, level, remembers } = this.finish;
    const k = Math.min(1,Math.sqrt((level ? 1966080 : 921600)/(outer.x*outer.y)));
    if (remembers && k*outer.x > 1.08*inner.x) {
      this.outsideSize = [inner.x,inner.y,0,outer.x,outer.y];
      this.finish.resize(Math.round(outer.x*k),Math.round(outer.y*k),0,outer.x,outer.y);
      this.roomTarget = this.finish.rt;
    }
    document.body.classList.add('in-business');
    document.body.append(this.hud);
    asleep(true);
    this.scene.add(root);
    h.cam = this.cam;
    h.eyes(false);
    h.show(true);
    // Keep the city's film curve, contact shadows and temporal antialiasing.
    // Rain, distant shadows and sun shafts stay outside.
    this.finish.look = { ...this.finish.look, con:1.55, sat:1.12, cool:.8, warm:.6,
      key:.31, open:.54, air:0, mist:0, shutter:-1, bloom:.037, near:0 };
    this.finish.blank = this.finish.fresh = true;
    U.uWet.value = L.lAir.value.z = L.lSun.value.w = L.lQ.value.y = 0;
    L.lSh.value.z = 3;
    r.shadowMap.autoUpdate = r.shadowMap.enabled = true;
    this.welcome = welcome(this);
    const listen = (event,fn) => addEventListener(event,fn,{ capture:true,signal:this.events.signal });
    listen('keydown',e => {
      if (b.dialog.open || e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab') return;
      if (e.target?.tagName === 'BUTTON' && ['Enter',' '].includes(e.key)) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      if (keys.has(e.code)) this.held.add(e.code);
      if (!e.repeat && ['KeyE','Digit0','Numpad0','Enter'].includes(e.code)) this.use();
      if (!e.repeat && e.key === 'Escape') this.exit();
    });
    listen('keyup',e => this.held.delete(e.code));
    listen('blur',() => this.held.clear());
    listen('pagehide',() => b.save());
    this.frame = now => {
      if (this.closed || b.dialog.open) return;
      const dt = clamp((now-this.last)/1000,0,.065);
      this.last = now;
      if (!document.hidden) {
        this.move(dt);
        if (this.closed) return;
        this.render();
      }
      this.raf = requestAnimationFrame(this.frame);
    };
    this.move(0);
    this.render();
    this.resume();
  }
  use() {
    if (this.b.dialog.open || this.closed) return;
    if (this.near) this.interact();
    else if (this.z > 3.8 && this.crossed) this.exit();
  }
  move(dt) {
    const held = (...codes) => +codes.some(k => this.held.has(k));
    let dx = held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
    let dz = held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
    const n = Math.hypot(dx,dz);
    const motion = n ? (held('ShiftLeft','ShiftRight') ? 3.1 : 1.78) * dt/n : 0;
    const next = stepInside(this.room,this.x,this.z,dx*motion,dz*motion);
    const distance = Math.hypot(next.x-this.x,next.z-this.z);
    const speed = dt ? distance/dt : 0;
    const turn = n ? angle(this.yaw,Math.atan2(dx,-dz)) : 0;
    this.yaw += turn*(1-Math.exp(-13*dt));
    this.time += dt;
    this.speed = T.MathUtils.damp(this.speed,speed,15,dt);
    const length = this.b.s.actor ? .974 : 1.018;
    this.cycle += distance / (strideOf(this.speed)*length);
    Object.assign(this,next);
    if (this.z < 4.05) this.crossed = true;
    if (this.z >= 6.12 || (this.crossed && this.z > 5.1)) return this.exit();
    this.near = service(this.room,this.x,this.z);
    this.staff?.step(dt);
    const action = this.near ? 'E   ' + this.near : this.z > 3.8 && this.crossed ? 'E   Back to the street' : 'W A S D    Walk to the ' + this.room.destination;
    if (action !== this.prompt.textContent) this.prompt.textContent = action;
    this.prompt.disabled = !this.near && !(this.z > 3.8 && this.crossed);
    this.door = T.MathUtils.damp(this.door,this.z > 2.45 && this.z < 5.37 ? 1 : 0,11,dt);
    this.room.update(this.door,this.z,this.time,this.x);
    const cash = this.hud.querySelector('span'), balance = '€' + this.b.s.euros;
    if (cash.textContent !== balance) cash.textContent = balance;
    const h = this.hero, root = h.root;
    root.position.set(this.x,0,this.z);
    root.rotation.set(0,-this.yaw,0);
    root.updateMatrix();
    h.stir(dt,this.speed,0);
    const spin = clamp(6*turn,-3,3);
    const attention = this.attention.step(dt,this.b.s.actor,this.x,this.z,this.yaw,this.speed,spin,
      this.staff ? [this.staff.root.position] : [],true);
    solve(h.body,gait({actor:this.b.s.actor,cut:this.b.p.walk.foot.cut,t:this.time,cycle:this.cycle,
      short:length,v:this.speed,turn:clamp(turn,-1,1),spin,attention}));
  }
  render(lens) {
    const { r, cam, x, z } = this;
    if (!lens && this.held.has('KeyQ')) {
      // Hold Q to look back through the door. Keep the camera inside the
      // solid walls and place it above the counter even at the back.
      lens = this.reverse;
      lens.aspect = r.domElement.width/r.domElement.height;
      const back = Math.min(1.42,Math.max(.5,z+4.42));
      lens.position.set(clamp(x-.42,-4.38,4.38),1.63,z-back);
      lens.fov = 2*Math.atan(.367/back)*180/Math.PI;
      lens.lookAt(x,1.555,z-.085);
      lens.updateProjectionMatrix();
    }
    if (!lens) {
      cam.aspect = r.domElement.width/r.domElement.height;
      const sway = this.b.p.tricks.calm ? 0 : Math.min(1,this.speed*.5);
      const side = .67 - x*.18;
      cam.position.set(x+side+Math.sin(this.cycle*6.283)*sway*.029,
        1.96 + sway*.023*Math.cos(this.cycle*12.566), z+2.86);
      cam.lookAt(x*.84+side*.5,1.03,z-1.08);
      cam.updateProjectionMatrix();
      lens = cam;
    }
    lens.updateMatrixWorld();
    this.hero.cam = lens;
    this.hero.face.follow(0);
    r.info.reset();
    const {front,outside,reflection} = this.room;
    const visible = front.visible;
    if (this.lastLens !== lens) this.finish.blank = true;
    this.lastLens = lens;
    if (lens === cam) reflection?.draw(r,lens,front,this.time,outside);
    if (lens.matrixWorld.elements[10] < 0 && lens.position.z < front.position.z) {
      front.visible = outside.visible = true;
    }
    this.finish.look.shutter = -1;
    if (this.finish.blank) this.finish.focused = false;
    try { this.finish.render(this.scene,lens,1.48); }
    finally { front.visible = visible; outside.visible = false; }
  }
  // Photograph the person actually behind this counter, in the light of their shop.
  banner(header) {
    if (!this.staff) return;
    const lens = this.cam.clone(), {h} = this.staff;
    h.detail(0);
    const p = h.middle();
    const seen = this.hero.root.visible;
    this.hero.root.visible = false;
    try {
      lens.position.set(p.x-.26,p.y+.065,p.z+1.84);
      lens.fov = 33;
      lens.lookAt(p.x-.38,p.y+.006,p.z);
      lens.updateProjectionMatrix();
      this.finish.blank = true;
      this.render(lens);
      const c = document.createElement('canvas'), screen = this.r.domElement;
      c.width = screen.width;
      c.height = screen.height;
      c.getContext('2d').drawImage(screen,0,0);
      header.querySelector('img')?.replaceWith(c);
      header.classList.add('counter-photo');
    } finally {
      this.hero.root.visible = seen;
      this.finish.blank = true;
      this.hero.cam = this.cam;
    }
  }
  portrait(canvas,close,a) {
    const { hero:h, x,z } = this, root = h.root, rot = root.quaternion.clone();
    const lens = this.cam.clone(), dist = close ? 1.39 : 3.45;
    const restore = this.b.p.walk.foot.fittingPose();
    try {
      root.position.set(.9,0,.28);
      root.rotation.set(0,Math.PI,0);
      root.updateMatrix();
      lens.userData.studio = true;
      lens.fov = close ? 27 : 36;
      lens.near = dist - (close ? .55 : .8);
      // Hair volume and eye height change with the person and their stance.
      const face = this.hero.face.h.middle();
      lens.position.set(.9+Math.sin(a)*dist,close ? face.y : 1.14,.28+Math.cos(a)*dist);
      lens.lookAt(close ? face.x : .9,close ? face.y-.057 : .90,close ? face.z : .28);
      lens.updateProjectionMatrix();
      this.room.front.visible = false;
      this.room.indoorSign.visible = false;
      this.finish.blank = true;
      this.render(lens);
      this.render(lens);
      const source = this.r.domElement;
      canvas.width = source.width;
      canvas.height = source.height;
      canvas.getContext('2d').drawImage(source,0,0);
      canvas.dataset.ready = 'true';
    } finally {
      restore();
      this.room.indoorSign.visible = true;
      this.finish.blank = true;
      root.position.set(x,0,z);
      root.quaternion.copy(rot);
      root.updateMatrix();
      h.cam = this.cam;
    }
  }
  pause() { this.held.clear(); cancelAnimationFrame(this.raf); this.hud.hidden = true; }
  resume() {
    this.pause();
    this.hud.hidden = false;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }
  exit() {
    if (this.closed) return;
    this.closed = true;
    this.pause();
    this.events.abort();
    this.hud.remove();
    document.body.classList.remove('in-business');
    const { hero:h, r, before, b } = this;
    before.parent.add(h.root);
    h.root.position.copy(before.pos);
    h.root.quaternion.copy(before.rot);
    h.root.updateMatrix();
    h.cam = before.cam;
    h.eyes(before.eyes);
    h.show(before.on);
    asleep(false);
    if (before.pose) solve(h.body,before.pose);
    if (this.outsideSize && this.finish.rt === this.roomTarget) this.finish.resize(...this.outsideSize);
    this.finish.look = before.grade;
    this.finish.blank = this.finish.fresh = true;
    U.uWet.value = before.rain;
    L.lAir.value.z = before.haze;
    L.lSun.value.w = before.sun;
    L.lSh.value.z = before.localLights;
    L.lQ.value.y = before.farShadow;
    r.shadowMap.autoUpdate = before.auto;
    r.shadowMap.needsUpdate = true;
    this.staff?.remove();
    r.shadowMap.enabled = before.shadows;
    r.setClearColor(before.clear,before.alpha);
    this.room.dispose();
    b.room = null;
    b.s.shop = null;
    b.sync();
    if (!b.dialog.open) {
      b.p.A.sleep(false);
      b.p.walk.canvas.focus();
    }
  }
}
