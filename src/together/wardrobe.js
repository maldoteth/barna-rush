import { me, lookOf } from './me.js';

/** Puts on the rider what was chosen, whenever it changes: before the start, behind the loading screen, and later from the menu. */
export class Wardrobe {
  /** ready(meshes): makes new things ready on the graphics card, so that nothing stops when they come into the picture. `done` resolves when the rider wears what was asked for last. */
  constructor({ hero, ready }) { Object.assign(this, { hero, ready }); this.done = this.wear(); addEventListener('me', () => { this.done = this.wear(); }); }
  // Story costumes are temporary. Keep the player's saved appearance and online identity intact.
  costume(person) { this.role = person; this.done = this.wear(); }
  async wear() {
    const { hero } = this, look = lookOf(this.role || me), now = hero.coming?.look ?? hero.look; if (!hero.coming && Object.keys(look).every(k => String(look[k]) === String(now[k]))) return;
    try { await hero.become(look, this.ready); } catch (e) { console.warn('stays as they are:', e); }
  }
}
