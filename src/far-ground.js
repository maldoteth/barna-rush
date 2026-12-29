// A few hundred metres off the ground is a sliver a few dots high. There the squares of a cell give way to the horizon's own ground, which lies under everything anyway: some twenty shapes a cell less to draw. See docs/HORIZON.md
import { H, under } from './land.js';
import { CELL } from './pack.js';
import { COVER, PATCH, SPAN } from './outline.js';
import { GROUND } from './cells.js';

const NEAR = 350, FLAT = .045, HOLD = 24, WIDE = SPAN * PATCH, EDGE = CELL / PATCH; // metres; how steeply the eye may look down on it; metres a square must come nearer again before it changes back
export class FarGround {
  constructor(cells, changed) { this.cells = cells; this.changed = changed; this.at = [1e9, 0, 0]; }
  /** The squares under the horizon's ground from now on, or no longer. */
  cover(c, q) { const n = q.size / EDGE, a = Math.round(q.x / EDGE), b = Math.round(q.z / EDGE), a0 = c.cx * PATCH, b0 = c.cz * PATCH; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = a + i, z = b + j; COVER[(z + WIDE / 2) * WIDE + x + WIDE / 2] = q.far || !c.ground ? 0 : c.ground[(z - b0) * PATCH + x - a0]; } }
  /** Once a frame, before anything is drawn. */
  update(cam) {
    const { x, y, z } = cam.position, at = this.at, n = this.cells.stats.built; if (Math.hypot(x - at[0], z - at[2]) < 8 && Math.abs(y - at[1]) < 2 && n === at[3]) return; this.at = [x, y, z, n]; const eye = y + under(cam); let any = false;
    for (const c of this.cells.live.values()) if (c.state === 'ready' && c.squares) { for (const q of c.squares) {
      const d = Math.hypot(Math.max(q.x - x, 0, x - q.x - q.size), Math.max(q.z - z, 0, z - q.z - q.size)), far = d - (q.far ? 0 : HOLD) > Math.max(NEAR, (eye - q.low) / FLAT); if (far === !!q.far) continue;
      q.far = far; for (const m of q.meshes) m.visible = !far; this.cover(c, q); any = true; }
      if (c.earth) c.earth.visible = c.squares.some(q => !q.far); }
    if (any) { GROUND.value.needsUpdate = true; this.changed(); }
  }
}
/** The square of a cell whose corner is at x, z: what lies in it, and the lowest ground in it. */
export const square = (x, z, size) => ({ x, z, size, meshes: [], low: Math.min(...[0, .5, 1].flatMap(a => [0, .5, 1].map(b => H(x + a * size, z + b * size)))) });
