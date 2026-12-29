/** What blows do to a car: where it is dented, how much life is left in it, and how that is felt at the wheel. No three.js, no page. */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** The eight places of a car that can be dented, each as [ahead, right] in halves of its length and width. The order is that of the shader (dents.js) and of the net (convoy.js). */
export const PLACES = [[1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]];
const NOTHING = 2.2, DEADLY = 44, CURVE = 1.35, MARKS = 1.2, DEEPEST = 17, SPREAD = 1.25;
const COSMETIC = 3, REBOUND = .35;
export const SMOKES = .45, SPARKS = .8;
const FLAT = { grip: .62, top: 15, push: .7 };

export class Damage {
  constructor() { this.dents = new Float32Array(PLACES.length); this.mend(); }
  get dead() { return this.wear >= 1; }
  /** Is there anything to be seen? */
  get marked() { return this.dents.some(d => d > .04); }

  /** Returns added wear. The solver supplies time in seconds so contacts in one crash count as a single impact at the strongest speed (m/s). */
  take(body, blow, x, z, frail = 1, time) {
    if (!(blow > MARKS)) return 0;
    const dx = x - body.x, dz = z - body.z, u = clamp((dx * body.fx + dz * body.fz) / body.hl, -1, 1), v = clamp((dz * body.fx - dx * body.fz) / body.hw, -1, 1);
    const deep = body.player ? clamp((blow - MARKS) / 34, 0, .48) : clamp((blow - MARKS) / DEEPEST, 0, 1.2);
    PLACES.forEach(([a, b], i) => { const near = 1 - Math.hypot(u - a, v - b) / SPREAD; if (near > 0) this.dents[i] = Math.min(1, this.dents[i] + deep * near * (1 - this.dents[i] * .45)); });
    if (blow <= NOTHING) return 0;
    const was = this.wear;
    let loss = ((blow - NOTHING) / DEADLY) ** CURVE;
    if (body.player) {
      if (time == null || time >= this.nextImpact) {
        this.count++;
        this.nextImpact = time == null ? 0 : time + REBOUND;
        this.peak = 0;
      }
      if (this.count <= COSMETIC && !was) return 0;
      const severity = clamp(((blow - NOTHING) / 32) ** CURVE, .06, .34);
      loss = Math.max(0, severity - this.peak);
      this.peak = Math.max(this.peak, severity);
    }
    this.wear = Math.min(1, was + loss * frail);
    this.feel(body);
    return this.wear - was;
  }
  /** A place is broken on purpose: the window of the driver, for one. */
  mark(body, i, deep) { this.dents[i] = Math.max(this.dents[i], deep); this.feel(body); }
  burst(body) { this.flat = true; this.feel(body); }
  /** The body drives as well as it still can. */
  feel(body) {
    const { spec } = body, w = this.wear, f = this.flat ? FLAT : null, d = this.dents; if (!spec?.push) return;
    const loss = body.player ? w : ease(.3, 1, w), k = this.dead ? 0 : 1 - (body.player ? .8 : .62) * loss;
    body.push = spec.push * k * (f ? f.push : 1);
    body.power = spec.power * k;
    body.top = this.dead ? 0 : Math.min(f ? f.top : Infinity, spec.top * (1 - (body.player ? .55 : .3) * loss));
    body.grip = spec.grip * (f ? f.grip : 1 - .08 * w);
    body.pull = clamp((d[2] - d[0]) * .035 + (d[3] - d[7]) * .012, -.05, .05) * ease(.1, .6, w) + (f ? .012 : 0);
  }
  /** As new. */
  mend(body) {
    this.dents.fill(0);
    this.wear = this.count = this.nextImpact = this.peak = this.age = this.puff = 0;
    this.flat = false;
    if (body) this.feel(body);
  }
}

/** Notes a blow on a body that can be damaged; the first one gives it its Damage. body.frail: see take(); body.tender: the same when it is the player who strikes it. by: the body it was struck by. */
export function hurt(body, blow, x, z, by = null) { if (!(blow > MARKS) || body.mass > 1e6) return 0; return (body.damage ??= new Damage()).take(body, blow, x, z, by?.player ? body.tender ?? body.frail ?? 1 : body.frail ?? 1, body.driveTime); }
