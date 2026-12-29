import { DynamicDrawUsage, Float32BufferAttribute, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute } from 'three';

/** Copies of one small shape, each described by a few times four numbers that are written once and never again: the graphics card works out where it is by now. The newest takes the place of the oldest. */
export class Ring {
  /** names: one vec4 per attribute, in array order. corners: flat x, y, z. */
  constructor(max, names, corners, index) {
    this.max = max; this.wide = names.length * 4; this.next = this.used = this.fresh = 0; this.until = -1; this.array = new Float32Array(max * this.wide);
    this.tail = { start: 0, count: 0 }; this.head = { start: 0, count: 0 };
    this.buffer = new InstancedInterleavedBuffer(this.array, this.wide, 1); this.buffer.setUsage(DynamicDrawUsage); const g = this.geometry = new InstancedBufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(corners, 3)); g.setIndex(index); g.instanceCount = 1;
    names.forEach((n, i) => g.setAttribute(n, new InterleavedBufferAttribute(this.buffer, 4, i * 4)));
  }
  /** Where the next copy is to be written in `array`. until: the time at which it will be gone. */
  take(until) {
    const at = this.next; this.next = (at + 1) % this.max; this.used = Math.max(this.used, at + 1); this.fresh = Math.min(this.max, this.fresh + 1); if (until > this.until) this.until = until; return at * this.wide;
  }
  /** Sends what is new to the graphics card. */
  send() {
    if (!this.fresh) return;
    const { buffer, wide, max, next, fresh, tail, head } = this, ranges = buffer.updateRanges, from = next - fresh;
    if (ranges.length) { buffer.clearUpdateRanges(); head.count = this.used * wide; ranges.push(head); }
    else {
      tail.start = (from < 0 ? max + from : from) * wide; tail.count = (from < 0 ? -from : fresh) * wide; ranges.push(tail);
      if (from < 0 && next) { head.count = next * wide; ranges.push(head); }
    }
    buffer.needsUpdate = true; this.geometry.instanceCount = this.used; this.fresh = 0;
  }
  clear() { this.array.fill(0); this.next = this.used = 0; this.fresh = 0; this.until = -1; this.buffer.clearUpdateRanges(); this.buffer.needsUpdate = true; this.geometry.instanceCount = 1; }
}
