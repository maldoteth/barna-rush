export const OUTFITS = 5;
export const outfitFile = (id, index) => index ? `outfits/${id}-${index}` : id;

/** A bounded set of alternate outfits. Actors ask in order of distance. The default outfit stays resident. */
export class Wardrobe {
  constructor(capacity, load, install) {
    this.capacity = capacity;
    this.load = load;
    this.install = install;
    this.ready = new Map();
    this.wanted = new Set();
    this.failed = new Set();
    this.next = 0;
  }

  begin() {
    this.wanted.clear();
  }

  wear(person, base) {
    const file = person.outfit;
    if (!file || file === base.id) return base;
    if (person.d < 50 && this.wanted.size < this.capacity && !this.failed.has(file)) this.wanted.add(file);
    const slot = this.ready.get(file);
    if (!slot) return base;
    slot.used = performance.now();
    return slot.body;
  }

  async update() {
    const now = performance.now();
    if (this.busy || now < this.next) return;
    let file;
    for (const key of this.wanted) if (!this.ready.has(key)) { file = key; break; }
    if (!file) return;
    let index = this.ready.size, old;
    if (index === this.capacity) {
      let oldest = Infinity;
      for (const [key, slot] of this.ready) {
        if (this.wanted.has(key) || slot.used >= oldest) continue;
        oldest = slot.used;
        old = key;
        index = slot.index;
      }
      if (!old) return;
    }
    this.busy = true;
    this.next = now + 140;
    try {
      const body = await this.load(file);
      if (!this.wanted.has(file) || (old && this.wanted.has(old))) return;
      this.install(body, index);
      this.ready.delete(old);
      this.ready.set(file, { index, body, used: performance.now() });
    } catch (error) {
      this.failed.add(file);
      console.warn('Keeping the default outfit:', file, error);
    } finally {
      this.busy = false;
    }
  }
}
