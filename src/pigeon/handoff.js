import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, Vector3 } from 'three';
import { bird, FEET } from './bird.js';
import { clamp } from '../data.js';

export class Handoff {
  constructor(courier) {
    this.courier = courier;
    const letter = this.letter = new Group();
    const paper = new Mesh(new BoxGeometry(.125, .08, .006), new MeshBasicMaterial({ color: 0xfff0cc }));
    const seal = new Mesh(new CylinderGeometry(.015, .015, .009, 16), new MeshBasicMaterial({ color: 0xb3271d }));
    seal.rotation.x = Math.PI / 2;
    letter.add(paper, seal);
    letter.visible = false;
    courier.game.scene.add(letter);
    this.hand = new Vector3();
  }

  perch(p) {
    const { game, flight, pigeon } = this.courier;
    game.bodies.drop(p);
    p.home[2] = p.yaw;
    p.s0.L = 'tray';
    p.s0.R = 'point';
    p.s0.at = [[-.18, 1.12, -.37], [.26, 1.24, -.25]];
    const x = p.x + Math.sin(p.yaw) * .44, z = p.z - Math.cos(p.yaw) * .44;
    flight.land({ x, z, y: p.y + 1.12 * p.scale, what: 'hand' });
    bird.yaw = p.yaw + Math.PI - .55;
    bird.pitch = bird.speed = flight.flap = flight.fold = flight.x = 0;
    pigeon.model.watch = [0, .18];
  }

  pose() {
    const { scene, contact, dispatch, flight } = this.courier;
    const p = contact.person, arm = p.s0.at[1];
    const pass = dispatch.note && (scene.receiving ? !scene.line : scene.line === scene.lines.length);
    const stroke = scene.line === 0 || !dispatch.note;
    const t = scene.t;
    const reach = pass ? clamp((scene.receiving ? 1.25 - t : t) / .95, 0, 1) : stroke ? Math.min(1, t * 2) : 0;
    const rub = stroke && !pass ? Math.sin(t * 7) : 0;
    arm[0] = .28 - reach * .42;
    arm[1] = .92 + reach * (pass ? .405 : .48 + .015 * rub);
    arm[2] = -.17 - reach * (.14 + rub * .047);
    p.nod = .4;
    p.look = -.25;
    flight.peck = rub > .5 ? .52 : 0;
  }

  sit() {
    const { game, contact } = this.courier;
    game.hand(contact.person, true, bird.pos);
    bird.pos.y += FEET - .052;
  }

  draw() {
    const { scene, contact, carrying, game, dispatch } = this.courier;
    const letter = this.letter;
    const pass = scene && dispatch.note && (scene.receiving ? !scene.line : scene.line === scene.lines.length);
    letter.visible = !!pass || !scene && !!carrying && bird.view !== 1;
    if (!letter.visible) return;
    const beak = game.place.eyes();
    letter.position.copy(beak);
    letter.position.y -= .044;
    letter.position.x += .048 * Math.sin(bird.yaw);
    letter.position.z -= .048 * Math.cos(bird.yaw);
    let transfer = 0;
    if (pass) {
      transfer = clamp((scene.receiving ? scene.t : 1.2 - scene.t) / .35, 0, 1);
      letter.position.lerp(game.hand(contact.person, false, this.hand), transfer);
    }
    letter.rotation.set(.1, -bird.yaw, .18 + transfer * .35, 'YXZ');
  }

  release(p) {
    p.s0.at = null;
    p.s0.L = p.s0.R = null;
    this.courier.pigeon.model.watch = null;
    this.letter.visible = false;
  }
}
