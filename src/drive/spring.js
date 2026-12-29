const STEP = 1 / 240;

/** A weight on a spring: `at` follows what to() is told, with a lag. No three.js, no page. */
export class Spring {
  constructor(at = 0) { this.set(at); }
  set(at) { this.at = at; this.speed = 0; }
  /** w: how stiff, in radians a second; a steady climb of the goal is followed 2 z / w seconds late. z: 1 never swings past, less does. most: the fastest it may go. */
  to(goal, w, dt, z = 1, most = Infinity) {
    const n = Math.max(1, Math.round(dt / STEP)), h = dt / n;
    for (let i = 0; i < n; i++) { const v = this.speed + (w * w * (goal - this.at) - 2 * z * w * this.speed) * h; this.speed = v > most ? most : v < -most ? -most : v; this.at += this.speed * h; }
    return this.at;
  }
}
