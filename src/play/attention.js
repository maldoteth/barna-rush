// Short, voluntary looks. A visible person must stay in the forward cone.
// Eyes settle before the neck, and compensate as the chin catches up.
const damp = (a,b,rate,dt) => a+(b-a)*(1-Math.exp(-rate*dt));
const clamp = (x,r) => Math.max(-r,Math.min(x,r));

export class Attention {
  constructor() { this.reset(); }
  reset() {
    this.who = this.welcomed = null;
    this.focus = this.age = this.wait = this.eyes = this.head = this.weight = this.lift = this.greet = 0;
  }
  step(dt, actor, x, z, yaw, speed, spin, people, counter = false) {
    if (actor !== 0 && actor !== 1) { this.reset(); return null; }
    this.wait -= dt;
    this.age += dt;
    const enabled = Math.abs(speed) < 3.45 && Math.abs(spin) < 2.45;
    const sin = Math.sin(yaw), cos = Math.cos(yaw);
    let next = null, best = Infinity, direction = 0, pitch = 0, focus = 0;
    const hold = counter ? 2.15 : actor ? .91 : .77;
    if (enabled && this.wait <= 0 && (!this.who || this.age < hold)) {
      for (const p of people) {
        if (this.who && this.who !== p || p.ctl || p.fallen || p.sit || p.visible === false) continue;
        const dx = p.x-x, dz = p.z-z, d2 = dx*dx+dz*dz;
        if (!(d2 > .32 && d2 < (counter ? 28 : 11.6))) continue;
        const along = dx*sin-dz*cos, side = dx*cos+dz*sin;
        if (along < .52 || Math.abs(side) > along*(this.who ? 1.26 : .91)) continue;
        const score = d2 + .75*Math.abs(side);
        if (score >= best) continue;
        best = score;
        next = p;
        direction = clamp(Math.atan2(side,along),.79);
        const distance = Math.sqrt(d2);
        // Offset in inverse metres from the relaxed three metre gaze.
        // Mixing this with an idle pose blends convergence continuously.
        focus = 1/Math.max(.62,distance) - 1/3;
        pitch = clamp((actor ? .026 : -.055)/distance,.08);
      }
    }
    if (!next && this.who) {
      this.wait = counter ? 1.6 : 2.6;
      if (counter && this.age > .28) this.welcomed = this.who;
    }
    if (next !== this.who) this.age = 0;
    this.who = next;
    this.eyes = damp(this.eyes,direction,next ? 37 : 21,dt);
    this.head = damp(this.head,this.age < .085 && next ? 0 : direction*.67,8.4,dt);
    this.lift = damp(this.lift,pitch,19,dt);
    this.focus = damp(this.focus,focus,next ? 14 : 7,dt);
    this.weight = damp(this.weight,next ? 1 : 0,next ? 21 : 8,dt);
    const greet = next && counter && next !== this.welcomed && this.age > .19 && this.age < 1.33;
    this.greet = damp(this.greet,greet ? 1 : 0,greet ? 6 : 3.8,dt);
    return this;
  }
}
