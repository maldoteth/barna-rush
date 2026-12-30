// A 1024 square holds four background outfits. Faces, held objects and
// the four outfits closest to the camera each keep their own full page.
// Layer order is shared by the colour pass and the sun shadow.
export function layout(bodies, outfits, faces, compact) {
  const tiles = compact ? Math.ceil((bodies + outfits) / 4) : bodies + outfits;
  const close = compact ? 4 : 0;
  return { tiles, close, faces:tiles + close, depth:tiles + close + faces + 1 };
}

export function quarter(data, slot, pixels, side) {
  const stride = side * 4, row = stride / 2;
  const at = Math.floor(slot / 4) * side * stride + (slot & 1) * row + (slot & 2) * side * stride / 4;
  if (pixels.length !== row * side / 2) throw new RangeError('Wrong tile size');
  for (let i=0; i<side/2; i++) data.set(pixels.subarray(i*row, (i+1)*row), at+i*stride);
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
