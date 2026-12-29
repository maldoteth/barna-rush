import { Vector3 } from 'three';
import { bird } from './bird.js';
import { contacts, dispatches } from './dispatches.js';
import { angleTo, clamp } from '../data.js';
import { H, under } from '../land.js';
import { Beacon } from './beacon.js';
import './post.css';

const letter = `<svg viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="9" width="28" height="19" rx="2"/><path d="m5 10 13 10 13-10M5 27l10-9m16 9-10-9"/><circle cx="18" cy="19" r="3" fill="currentColor"/></svg>`;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const label = (el, text) => { if (el.textContent !== text) el.textContent = text; };

export class Post {
  constructor(courier) {
    this.c = courier;
    this.markers = [];
    this.root = courier.pigeon.ui.root;
    this.beacon = new Beacon(courier);
    const box = this.box = document.createElement('div');
    box.className = 'post';
    box.innerHTML = `<div class="post-route"><div>${letter}<b></b><small></small></div><strong></strong><span></span></div>
      <div class="post-pin"></div><div class="post-threat"></div><div class="post-threat"></div><div class="post-threat"></div>
      <div class="drop-sight"><i></i><span></span></div>
      <div class="post-actions">
        <button data-key="KeyE"><kbd>E</kbd><span></span></button>
        <button data-key="KeyQ"><kbd>Q</kbd><span>Lock</span></button>
        <button data-key="KeyF"><kbd>F</kbd>Claw dive</button>
        <button data-key="KeyC"><kbd>C</kbd><span>Aim</span></button>
        <button data-key="Space"><kbd>Space</kbd><span>Drop</span></button>
        <button data-key="KeyB" class="post-seeds" title="Unlimited pocket seeds · Refill all drops"><kbd>B</kbd>Eat ∞<span></span></button>
        <button data-key="KeyV"><kbd>V</kbd>View</button>
        <button data-key="KeyJ" class="post-toggle">${letter}<kbd>J</kbd><span></span></button>
      </div>
      <section class="post-film"><header></header><button class="post-exit" data-key="KeyJ" aria-label="Leave the network">×</button><button class="post-line" data-key="KeyE"><b></b><span></span><small></small></button></section>`;
    this.root.append(box);
    this.route = box.querySelector('.post-route');
    this.pin = box.querySelector('.post-pin');
    this.threats = box.querySelectorAll('.post-threat');
    this.film = box.querySelector('.post-film');
    this.line = box.querySelector('.post-line');
    this.actions = box.querySelector('.post-actions');
    this.toggle = box.querySelector('.post-toggle');
    this.sight = box.querySelector('.drop-sight');
    this.point = new Vector3();
    const press = code => {
      if (courier.pigeon.mode() !== 'ride' || courier.pigeon.busy?.() || !bird.on) return;
      courier.pigeon.press(code);
      courier.pigeon.canvas.focus();
    };
    for (const b of box.querySelectorAll('button')) b.onclick = () => press(b.dataset.key);
    this.show(false);
  }

  show(on) {
    this.root.classList.toggle('posting', on);
    this.toggle.setAttribute('aria-pressed', on);
    label(this.toggle.lastElementChild, on ? 'Leave mission' : 'Secret missions');
    this.box.hidden = !bird.on;
    this.route.hidden = this.pin.hidden = !on;
    if (!on) for (const el of this.threats) el.hidden = true;
  }

  dialogue() {
    const { scene, contact, dispatch, index } = this.c;
    this.root.classList.toggle('post-scene', !!scene);
    if (!scene) return;
    const note = scene.line === scene.lines.length;
    this.film.firstElementChild.textContent = `Crumb Society   /   ${index + 1} of ${dispatches.length}   /   ${dispatch.title}`;
    const [speaker, text, next] = this.line.children;
    this.line.classList.toggle('post-paper', note);
    speaker.textContent = note ? `Private   /   ${contacts[index + 1].name}` : `${contact.name}   ·   ${contact.trade}`;
    text.textContent = note ? dispatch.note : scene.lines[scene.line];
    const last = scene.line === scene.lines.length - 1;
    const action = note ? 'Take flight' : !last ? 'Continue' : scene.receiving ? (dispatch.queue ? 'Finish' : 'Next case') : dispatch.queue ? 'Lead the flock' : 'Read the note';
    next.textContent = `E   ${action}  ›`;
  }

  shot(cam) {
    const { scene, contact, game } = this.c, p = contact.person;
    const close = scene.line % 2, t = reduced.matches ? 1 : 1 - Math.exp(-scene.t * .8);
    const focus = new Vector3(p.x, p.y + 1.18 * p.scale, p.z).lerp(bird.pos, .5);
    const a = p.yaw + (close ? .22 : .8) + t * .15;
    const direction = new Vector3(Math.sin(a), .15, -Math.cos(a)).normalize();
    const length = (close ? 1.86 : 2.12) - t * .18;
    const hit = this.c.pigeon.solid.ray(focus, direction, length);
    cam.position.copy(focus).addScaledVector(direction, hit ? Math.max(.45, hit.t - .18) : length);
    cam.lookAt(focus);
    cam.fov = (close ? 40 : 51) + (cam.aspect < 1 ? 12 : 0);
    cam.updateProjectionMatrix();
    game.ring.mesh.visible = false;
  }

  marker(el, p, text, height, cam) {
    const v = new Vector3(p.x, (p.y || 0) + height + H(p.x, p.z) - under(cam), p.z).project(cam);
    const behind = v.z > 1;
    const x = clamp((1 + (behind ? -v.x : v.x)) * innerWidth / 2, 78, innerWidth - 78);
    const small = innerWidth <= 760 || innerHeight <= 560;
    const top = small ? 122 : x < 340 ? 260 : 158;
    const low = innerHeight - (small ? 180 : 205);
    let y = clamp(behind ? innerHeight : (1 - v.y) * innerHeight / 2, top, Math.max(top, low));
    const step = y > (top + low) / 2 ? -40 : 40;
    while (this.markers.some(m => Math.abs(m.x - x) < 144 && Math.abs(m.y - y) < 38)) y += step;
    this.markers.push({ x, y });
    el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    label(el, text);
  }

  aim(cam) {
    const { aimed: q } = this.c.game, el = this.sight;
    el.hidden = !q || bird.view !== 1 && !bird.sight && !q.who;
    if (el.hidden) return;
    const v = this.point.set(q.x, q.y + .05 + H(q.x, q.z) - under(cam), q.z).project(cam);
    const x = (1 + v.x) * innerWidth / 2, y = (1 - v.y) * innerHeight / 2;
    el.hidden = v.z > 1 || v.z < -1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1;
    if (el.hidden) return;
    el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    el.classList.toggle('locked', !!q.who);
    label(el.lastElementChild, q.who ? 'Drop now' : bird.sight ? `${q.t.toFixed(1)} s` : '');
  }

  draw() {
    const c = this.c, { game, contact, carrying, intercept, pigeon } = c;
    const live = bird.on && pigeon.mode() === 'ride' && !pigeon.busy?.();
    this.box.hidden = !live;
    this.beacon.update(live && !c.scene && !pigeon.gps.inside?.on);
    this.root.classList.toggle('aiming', live && !!bird.sight);
    if (!live) return;
    const cam = game.camera;
    if (c.scene) return this.shot(cam);
    cam.updateMatrixWorld();
    this.aim(cam);
    const [use, lock, claw, aim, drop, seeds] = this.actions.children;
    const ready = !!game.aimed?.who;
    label(seeds.lastElementChild, `${game.dropsLeft} ${game.dropsLeft === 1 ? 'drop' : 'drops'}`);
    seeds.classList.toggle('lit', !game.dropsLeft);
    const food = game.want && (game.want.p ? 'Snatch' : 'Eat');
    const action = pigeon.activity?.label || food;
    use.hidden = !action;
    label(use.lastElementChild, action || '');
    lock.hidden = claw.hidden = !carrying;
    label(lock.lastElementChild, intercept.lock ? 'Unlock' : 'Lock');
    lock.classList.toggle('lit', !!intercept.lock);
    aim.hidden = bird.mode !== 'air';
    aim.classList.toggle('lit', !!bird.sight);
    label(aim.lastElementChild, bird.sight ? 'Cancel aim' : 'Aim');
    drop.classList.toggle('lit', ready);
    label(drop.lastElementChild, bird.mode === 'air' ? 'Drop' : 'Fly');
    if (!contact) return;
    const dest = c.destination;
    const d = Math.round(Math.hypot(dest.x - bird.pos.x, dest.z - bird.pos.z));
    const turn = angleTo(bird.yaw, Math.atan2(dest.x - bird.pos.x, bird.pos.z - dest.z));
    const [head, goal, hint] = this.route.children;
    label(head.children[1], `${c.index + 1}/${dispatches.length}   ${c.dispatch.title}`);
    label(head.lastElementChild, carrying ? '♥'.repeat(intercept.lives) + '♡'.repeat(3 - intercept.lives) : '');
    label(goal, `${dest.place} · ${d} m`);
    let help = `Fly through the rings to meet ${dest.name}`;
    if (c.sample) help = `Follow the smell · Fly through ring ${c.sampleIndex + 1} of ${c.dispatch.samples.length}`;
    else if (c.queue?.next) help = `${c.queue.count}/${c.dispatch.queue} hit · Aim at a clean hat and drop`;
    else if (carrying) help = `Fly through the rings to deliver to ${contact.name}`;
    if (ready && (intercept.priority(game.aimed.who) || c.queue?.clean(game.aimed.who))) help = 'Gold sight · Drop now!';
    label(hint, help);
    this.markers.length = 0;
    const direction = Math.abs(turn) > 2.45 ? '↶' : turn < -.38 ? '←' : turn > .38 ? '→' : '↓';
    const target = dest.person && !dest.person.gone ? dest.person : dest;
    this.marker(this.pin, target, `${direction} ${dest.name}`, 2.6, cam);
    this.threats.forEach((el, i) => {
      const g = intercept.guards[i];
      el.hidden = !g?.visible || g.down;
      if (el.hidden) return;
      const locked = g === intercept.lock;
      el.classList.toggle('locked', locked);
      el.classList.toggle('firing', !!g.aim || !!g.shot);
      const warning = g.weapon === 'dart' ? 'Dart!' : 'Stone!';
      const status = g.shot ? 'Dodge!' : g.aim ? warning : locked ? 'F · Claw dive' : 'Q · Lock';
      this.marker(el, g.person, `${status}  ${Math.round(g.distance)}m`, 2.1, cam);
    });
  }
}
