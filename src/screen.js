/** How many dots of the screen lie side by side in one CSS pixel: at least 1, at most `most`. Ask each time it is needed: it changes when the window moves to another screen or the page is zoomed. */
export const density = (most = 3) => Math.min(most, Math.max(1, devicePixelRatio || 1));

/**
 * Counts the dots of the screen under a canvas that fills the window. On a page zoomed to 110 % the width in CSS pixels times the density is not a whole number, and a picture that is one dot too wide is softened all over when the browser fits it in.
 * Where the browser cannot count them (Safari), or while the canvas is hidden, the product is rounded.
 */
export class Dots {
  /** changed: called when the count turns out to be another one than `size` said before. */
  constructor(canvas, changed) {
    this.counted = null; if (typeof ResizeObserver !== 'function') return;
    const watch = new ResizeObserver(([entry]) => {
      const before = this.size.join(), box = entry.devicePixelContentBoxSize?.[0];
      this.counted = box ? [box.inlineSize, box.blockSize] : null;
      if (this.size.join() !== before) changed();
    });
    try { watch.observe(canvas, { box: 'device-pixel-content-box' }); } catch { watch.disconnect(); }
  }
  /** [width, height], each at least 1. */
  get size() {
    const about = [innerWidth, innerHeight].map(n => Math.max(1, Math.round(n * devicePixelRatio)));
    return this.counted?.every((n, i) => n > 0 && Math.abs(n - about[i]) <= 2) ? [...this.counted] : about;
  }
}
