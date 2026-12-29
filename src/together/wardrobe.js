import { me, lookOf } from './me.js';

/** Puts on the rider what was chosen, whenever it changes: before the start, behind the loading screen, and later from the menu. */
export class Wardrobe {
  /** ready(meshes): makes new things ready on the graphics card, so that nothing stops when they come into the picture. `done` resolves when the rider wears what was asked for last. */
  constructor({ hero, ready }) { Object.assign(this, { hero, ready }); this.done = this.wear(); addEventListener('me', () => { this.done = this.wear(); }); }
  // Story costumes are temporary. Keep the player's saved appearance and online identity intact.
  costume(person) { this.role = person; this.done = this.wear(); }
  async wear() {
    const { hero, role } = this, look = lookOf(role || me);
    try {
      if (hero.coming || !Object.keys(look).every(k => String(look[k]) === String(hero.look[k]))) {
        await hero.become(look, this.ready);
      }
      if (role !== this.role || hero.look.person !== look.person) return;
      hero.face.style(role);
      hero.fabric.stir.uStory.value = role ? 1 : 0;
    } catch (e) { console.warn('stays as they are:', e); }
  }
}
