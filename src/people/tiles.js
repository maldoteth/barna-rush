// A 1024 square holds four background outfits. Faces, held objects and
// the four outfits closest to the camera each keep their own full page.
// Layer order is shared by the colour pass and the sun shadow.
export function layout(bodies, outfits, faces, compact) {
  const tiles = compact ? Math.ceil((bodies + outfits) / 4) : bodies + outfits;
  const close = compact ? 4 : 0;
  return { tiles, close, faces:tiles + close, depth:tiles + close + faces + 1 };
}

export function quarter(slot, side) {
  if (!Number.isInteger(slot) || slot<0 || side<2 || side%2) throw RangeError('Wrong tile size');
  const half = side/2;
  return [Math.floor(slot/4),(slot&1)*half,((slot>>1)&1)*half,half];
}

// Consider visible pedestrians nearest first. Keep a little extra range for
// anyone already close. No extra network requests or geometry changes.
export class ClosePages {
  constructor(count, upload) {
    this.count = count;
    this.upload = upload;
    this.slots = new Map();
    this.want = new Set();
    this.bad = new Set();
    this.next = 0;
    this.uploads = 0;
  }
  begin() {
    // Replace a page only between frames. The colour and depth draws for
    // a given pose must never see different clothes in the same slot.
    if (this.pending) {
      const { body, pixels, index, old } = this.pending;
      this.pending = null;
      if (this.want.has(body) && !this.want.has(old)) {
        this.upload(pixels, index);
        this.slots.delete(old);
        this.slots.set(body, index);
        this.uploads++;
      }
    }
    this.want.clear();
  }
  page(body, distance) {
    const index = this.slots.get(body);
    if (body.expand && distance < (index === undefined ? 8 : 10) &&
        this.want.size < this.count && !this.bad.has(body)) this.want.add(body);
    return index;
  }
  async end(now) {
    if (this.busy || this.pending || now < this.next) return;
    let body;
    for (const b of this.want) if (!this.slots.has(b)) { body = b; break; }
    if (!body) return;
    let index = this.slots.size, old;
    if (index === this.count) {
      for (const [b,i] of this.slots) if (!this.want.has(b)) { old=b; index=i; break; }
      if (!old) return;
    }
    this.busy = true;
    this.next = now + 320;
    try {
      const pixels = await body.expand();
      if (this.want.has(body)) this.pending = { body, pixels, index, old };
    } catch {
      this.bad.add(body);
    } finally { this.busy = false; }
  }
}
