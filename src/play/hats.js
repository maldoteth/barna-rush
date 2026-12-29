// Something for the head, won with dares: a golden helmet, and a barretina, the red cap of Catalan shepherds, porters and one squatting figure.
import { model } from '../art/library.js';
export const HATS = [['', 'None'], ['helmet', 'Golden helmet'], ['barretina', 'Barretina']];
export function wear(hero, id) {
  if (!hero?.helmet || !hero.skel) return; hero.won = id === 'helmet' ? 0xd1a02a : null; if (id === 'barretina' && !hero.cap) { const c = hero.cap = model('props', 'barretina'), b = hero.body.bones[4]; c.position.set(0, 1.712, -.004); c.rotation.x = .1; c.updateMatrix(); c.applyMatrix4(hero.skel.boneInverses[4]); b.add(c); }
  hero.capOn = id === 'barretina'; hero.dye(); if (hero.cap) hero.cap.visible = hero.capOn && hero.on;
}
