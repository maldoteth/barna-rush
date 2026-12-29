import { Matrix4, Vector3 } from 'three';
import { H } from '../land.js';

const duration = 1.25;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export class SplatCamera {
  constructor(pigeon) {
    this.pigeon = pigeon;
    this.matrix = new Matrix4();
    this.focus = new Vector3();
    this.direction = new Vector3();
    const root = pigeon.ui.root;
    this.caption = document.createElement('button');
    this.caption.className = 'splat-shot';
    this.caption.setAttribute('aria-label', 'Return to flight');
    this.caption.onclick = () => this.stop();
    root.append(this.caption);
  }

  start(person, mark, words, points) {
    const p = this.pigeon;
    if (!mark || this.active || !p.on || p.fly || p.mode() !== 'ride' || p.courier.scene || p.flight.strike) return;
    const yaw = person.yaw + (person.fallen ? Math.PI / 2 : 0);
    this.active = { person, mark, yaw, time: 0 };
    this.caption.textContent = `${words}   +${points}`;
    p.ui.root.classList.add('splatting');
  }

  stop() {
    if (!this.active) return;
    this.active = null;
    this.pigeon.ui.root.classList.remove('splatting');
  }

  draw(dt) {
    const p = this.pigeon, { camera, solid } = p;
    const { person, mark, yaw } = this.active;
    this.active.time += dt;
    const { time } = this.active;
    if (time >= duration || person.gone || mark.gone || p.mode() !== 'ride' || p.busy?.()) return this.stop();
    const t = reduced.matches ? .5 : 1 - (1 - time / duration) ** 2;
    mark.set.getMatrixAt(mark.i, this.matrix);
    const focus = this.focus.setFromMatrixPosition(this.matrix);
    const a = yaw + .42 - .33 * t;
    const reach = .36 + .65 * t;
    const direction = this.direction.set(Math.sin(a) * reach, 1, -Math.cos(a) * reach).normalize();
    const distance = (.62 + .64 * t) * (mark.size > .4 ? 1.65 : 1);
    const wall = solid.ray(focus, direction, distance);
    camera.position.copy(focus).addScaledVector(direction, wall ? Math.max(.28, wall.t - .1) : distance);
    camera.userData.hold = H(focus.x, focus.z);
    focus.y -= .1 * t;
    camera.lookAt(focus);
    camera.fov = camera.aspect < 1 ? 56 : 43;
    camera.updateProjectionMatrix();
    p.model.show(false);
  }
}
