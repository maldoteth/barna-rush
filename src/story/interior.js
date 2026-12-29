import * as T from 'three';
import { asleep } from '../land.js';
import { solve } from '../hero/acts.js';
import { gait, strideOf } from '../play/gait.js';
import { places } from './district.js';
import { furnish } from './furnish.js';
import { stepInside, service } from './floor.js';

const clamp = T.MathUtils.clamp;
const angle = (a,b) => Math.atan2(Math.sin(b-a),Math.cos(b-a));
const keys = new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight']);

// Borrow the live skeleton and the game's WebGL context. Only one room exists at a time.
export class Interior {
  constructor(book,id,interact) {
    this.b = book;
    this.id = id;
    this.interact = interact;
    this.r = book.p.A.indoorRenderer();
    this.hero = book.p.bike.hero;
    this.held = new Set();
    this.x = this.yaw = this.time = this.cycle = this.speed = this.door = 0;
    this.z = 5.42;
    this.cam = new T.PerspectiveCamera(59,1,.04,48);
    this.scene = new T.Scene();
    this.scene.background = new T.Color(0x171e23);
    this.room = furnish(this.scene,id);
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
      tone:r.toneMapping, exposure:r.toneMappingExposure, colour:r.outputColorSpace,
      clear:r.getClearColor(new T.Color()), alpha:r.getClearAlpha(), shadows:r.shadowMap.enabled,
    };
    document.body.classList.add('in-business');
    document.body.append(this.hud);
    asleep(true);
    this.scene.add(root);
    h.cam = this.cam;
    h.eyes(false);
    h.show(true);
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.14;
    r.outputColorSpace = T.SRGBColorSpace;
    r.shadowMap.enabled = true;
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
    const action = this.near ? 'E   ' + this.near : this.z > 3.8 && this.crossed ? 'E   Back to the street' : 'W A S D    Walk to the ' + this.room.destination;
    if (action !== this.prompt.textContent) this.prompt.textContent = action;
    this.prompt.disabled = !this.near && !(this.z > 3.8 && this.crossed);
    this.door = T.MathUtils.damp(this.door,this.z < 5.37 ? 1 : 0,11,dt);
    this.room.update(this.door,this.z,this.time);
    this.hud.querySelector('span').textContent = '€' + this.b.s.euros;
    const h = this.hero, root = h.root;
    root.position.set(this.x,0,this.z);
    root.rotation.set(0,-this.yaw,0);
    root.updateMatrix();
    h.stir(dt,this.speed,0);
    solve(h.body,gait({actor:this.b.s.actor,cut:this.b.p.walk.foot.cut,t:this.time,cycle:this.cycle,
      short:length,v:this.speed,turn:clamp(turn,-1,1),spin:clamp(6*turn,-3,3)}));
  }
  render(lens) {
    const { r, cam, x, z } = this;
    if (!lens) {
      cam.aspect = r.domElement.width/r.domElement.height;
      cam.position.set(x*.85+.36,2.04,z+2.86);
      cam.lookAt(x*.96,1.08,z-.84);
      cam.updateProjectionMatrix();
      lens = cam;
    }
    lens.updateMatrixWorld();
    this.hero.cam = lens;
    this.hero.face.follow(0);
    r.info.reset();
    r.setRenderTarget(null);
    r.clear();
    r.render(this.scene,lens);
  }
  portrait(canvas,close,a) {
    const { hero:h, x,z } = this, root = h.root, rot = root.quaternion.clone();
    const lens = this.cam.clone(), dist = close ? 1.39 : 3.45;
    const restore = this.b.p.walk.foot.fittingPose();
    try {
      root.position.set(0,0,0);
      root.rotation.set(0,Math.PI,0);
      root.updateMatrix();
      lens.fov = close ? 27 : 36;
      lens.near = dist - (close ? .55 : .8);
      lens.position.set(Math.sin(a)*dist,close ? 1.54 : 1.14,Math.cos(a)*dist);
      lens.lookAt(0,close ? 1.52 : .90,0);
      lens.updateProjectionMatrix();
      this.room.front.visible = false;
      this.render(lens);
      const source = this.r.domElement;
      canvas.width = source.width;
      canvas.height = source.height;
      canvas.getContext('2d').drawImage(source,0,0);
      canvas.dataset.ready = 'true';
    } finally {
      restore();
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
    r.toneMapping = before.tone;
    r.toneMappingExposure = before.exposure;
    r.outputColorSpace = before.colour;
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
