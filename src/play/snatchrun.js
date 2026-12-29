import { hash } from '../data.js'; import { SPARED, multOf, rankOf, headline, phoneOf } from './phones.js'; import { num } from './hud.js';
export const TIME = 210; const WINDOW = 17, OVER = 30, FAST = 8, AHEAD = 2, NAME = 'Pispa!', LEAVES = new Set(['foot', 'pigeon', 'drive', 'docked']);

/**
 * The run Pispa!: three and a half minutes of snatching on the bike, wherever she rides. Snatches in a row multiply what a phone is worth,
 * somebody with a phone out is always ahead, a few of them look up now and then, and it ends on a card with the next day's front page.
 */
export class SnatchRun {
  /** s: the Snatch it belongs to */
  constructor(s) { this.s = s; this.on = null; this.free = { feed: 0, gap: 0 }; this.k = 1; }
  get play() { return this.s.play; }
  dice() { return hash(this.k++, 9133); }
  /** Starts at once, where she is. Not in the first lesson, and only on the bike. */
  start() {
    const P = this.play, U = P.ui, m = P.mode(); if (P.lesson.on) return U.toast('First the lesson', 'Enter ends it.', '', 2200); if (m !== 'ride') return U.toast('On a bike, please', m === 'docked' ? 'Take the bike out of the dock first.' : 'Get back on the bike first.', '', 2400);
    P.runs.finish(true); P.shut(); this.s.bag = []; P.heat.clear(); this.s.toggle(true);
    this.on = { t: TIME, late: 0, cash: 0, phones: 0, streak: 0, chain: 0, best: 0, biggest: null, escapes: 0, dodged: 0, seized: 0, lost: 0, busted: false, left: false, gap: 0, feed: 0 };
    P.hud.pop(NAME, 0, { note: '3:30. Snatch phones, then lose the Guardia to sell them' }); P.sound.ping(784, .2, .07); P.sound.ping(1175, .4, .07, 'sine', .16);
  }
  /** One phone taken. Gives what it is worth now, and the words under its name. */
  snatched(L, v) {
    const N = this.on, quick = v > FAST; if (!N) return { worth: L.value, note: `€${num(L.value)}. Now lose the Guardia` };
    N.streak++; N.chain = WINDOW; N.best = Math.max(N.best, N.streak); N.phones++; const mult = multOf(N.streak), worth = Math.round(L.value * mult * (quick ? 1.25 : 1)); if (!N.biggest || worth > N.biggest.worth) N.biggest = { name: L.name, worth };
    return { worth, note: `€${num(worth)}${mult > 1 ? `, ×${mult}` : ''}${quick ? ', at full tilt' : ''}` };
  }
  spotted() { const N = this.on; if (!N) return; N.dodged++; N.streak = 0; N.chain = 0; }
  fell() { const N = this.on; if (!N?.streak) return; N.streak = 0; N.chain = 0; this.play.hud.pop('Streak lost', 0, { note: 'Off the bike' }); }
  escaped() { if (this.on) this.on.escapes++; }
  sold(sum) { if (this.on) this.on.cash += sum; }
  busted(sum) { const N = this.on; if (!N) return; N.seized += sum; N.busted = true; this.end('busted'); }
  /** Every frame. Time runs only on the bike; getting off ends the run. When time is up with the police behind her, there are OVER seconds to lose them. */
  step(dt, mode) {
    const N = this.on; if (!N) return; if (LEAVES.has(mode)) { N.left = true; return this.end('left'); } if (mode !== 'ride') return;
    if (N.chain > 0 && (N.chain -= dt) <= 0) N.streak = 0; this.feed(dt);
    if (N.t > 0) { N.t = Math.max(0, N.t - dt); return; }
    const H = this.play.heat, chased = this.s.bag.length && (H.cop || H.coming || H.stars > 0); if (!chased) { this.s.sell(); this.end('time'); } else if ((N.late += dt) > OVER) this.end('time');
  }
  /** Keeps two people with a phone out in clear view ahead: somebody already there takes one out, or somebody new stands at the kerb further on. Some of them look up now and then. */
  feed(dt) {
    const N = this.on || this.free; N.gap -= dt; if ((N.feed -= dt) > 0) return; N.feed = .25;
    const s = this.s, P = s.bike.pos, [fx, fz] = s.bike.fwd(), S = this.play.streets; let ahead = 0;
    for (const p of s.P.p) {
      if (!s.can(p)) continue; const dx = p.x - P.x, dz = p.z - P.z, f = dx * fx + dz * fz; if (p.given && (f < -20 || Math.abs(dx) + Math.abs(dz) > 110)) { this.away(p); continue; }
      if (p.wary && s.t > p.wary) { s.bodies.look(p, 1 + this.dice() * .8); p.wary = s.t + 2.4 + this.dice() * 2.2; } if (f > 4 && f < 65 && Math.abs(dz * fx - dx * fz) < 9 && S.clear(P.x, P.z, p.x, p.z)) ahead++;
    }
    if (ahead >= AHEAD || N.gap > 0) return; N.gap = .8 + this.dice() * 1.4; if (this.dice() < .55 && this.give(P, fx, fz)) return; this.plant(P, fx, fz);
  }
  /** Somebody walking ahead with a free hand takes their phone out. */
  give(P, fx, fz) {
    const s = this.s, S = this.play.streets; let best = null, bs = 1e9;
    for (const p of s.P.p) { if (p.gone || p.ctl || p.fallen || p.robbed || p.sit || p.how || p.site || p.g || p.mode !== 'walk' || SPARED.has(p.id) || p.C.tags?.includes('run') || s.holds(p) || (p.R && p.R !== 'pocket')) continue; const dx = p.x - P.x, dz = p.z - P.z, f = dx * fx + dz * fz, side = Math.abs(dz * fx - dx * fz); if (f < 12 || f > 52 || side > 9) continue; const c = side + Math.abs(f - 26) * .3 + hash(p.n, 5) * 12; if (c < bs && S.clear(P.x, P.z, p.x, p.z)) { bs = c; best = p; } }
    if (!best) return false; best.R = best.s0.R = 'phone'; best.has = [...best.has, 'phone']; best.given = 1; this.wary(best); return true;
  }
  /** Left behind with a phone out that was only taken out for her: back in the pocket, or the street fills up with them. */
  away(p) { p.given = 0; p.wary = 0; if (p.R === 'phone') p.R = null; if (p.s0.R === 'phone') p.s0.R = null; p.has = p.has.filter(h => h !== 'phone'); }
  /** Somebody new at the kerb, 40 to 72 m ahead, looking at a phone. Tourists film the houses; one in sixteen is live on the internet. */
  plant(P, fx, fz) {
    const S = this.play.streets, F = this.s.P; if (F.p.length > 200) return false;
    for (let i = 0; i < 6; i++) {
      const a = (this.dice() - .5) * (i & 1 ? 1.4 : .3), d = 40 + this.dice() * 32, c = Math.cos(a), n = Math.sin(a), q = S.nearest(P.x + (fx * c - fz * n) * d, P.z + (fx * n + fz * c) * d, 26, 5); if (!q) continue;
      const sd = this.dice() < .5 ? 1 : -1, w = F.room(q.e, q.s, sd); if (!w) continue; const o = S.at(q.e, q.s), h = S.w[q.e] / 2 + Math.min(.55 + this.dice() * .75, w * .75), x = o.x - o.dz * h * sd, z = o.z + o.dx * h * sd;
      if (Math.hypot(x - P.x, z - P.z) < 30 || S.surface(x, z) < 1 || S.resolve({ x, z }, .32) || S.bumpPosts({ x, z }, .3) || F.p.some(p => Math.abs(p.x - x) + Math.abs(p.z - z) < 1.3)) continue;
      const r = this.dice(), live = r < .06, tour = r < .4, road = Math.atan2(o.dz * sd, o.dx * sd), yaw = tour ? road + Math.PI + (this.dice() - .5) * 1.6 : road + (this.dice() - .5) * 2, id0 = F.who(x, z, tour ? 'tour' : this.dice() < .5 ? 'work' : 'still');
      const id = SPARED.has(id0) || id0 === 'builder' || id0 === 'sweeper' || id0 === 'waiter' ? (tour ? 'tourist_woman' : 'office_man') : id0;
      const p = F.make({ id, x, z, yaw, mode: 'stand', how: 'work', home: [x, z, yaw], until: (F.clock || 0) + 45, e: q.e, s: q.s, sd, dir: this.dice() < .5 ? 1 : -1, off: Math.min(4, h - S.w[q.e] / 2), sp: 1.2 }); if (!p) return false;
      p.R = p.s0.R = 'phone'; p.has = [...p.has.filter(k => k.endsWith('L')), 'phone']; if (live) p.loot = { role: 'influencer', ...phoneOf('influencer', 0) }; this.wary(p); return true;
    }
    return false;
  }
  /** One in four looks up from the screen every few seconds. */
  wary(p) { if (this.dice() < .25) p.wary = this.s.t + 1 + this.dice() * 2; }
  /** The card at the left while it runs. */
  board() {
    const N = this.on, s = this.s, n = s.bag.length, H = this.play.heat, chased = H.cop || H.coming || H.stars > 0;
    return { title: NAME, list: [[`Sold: €${num(N.cash)}`, false], [n ? `In the bag: ${n}, €${num(s.worth)}` : 'The bag is empty', false], [N.streak > 1 ? `Streak ${N.streak}: ×${multOf(N.streak)}` : N.streak ? 'Streak 1: one more for ×2' : 'No streak yet', false]], text: N.t <= 0 ? 'Time! Lose them, or the bag is lost' : n && chased ? 'Lose the Guardia to sell the bag' : 'Ride past a phone in a hand and press E', k: N.streak ? Math.max(0, N.chain) / WINDOW : undefined };
  }
  /** Ends the run and shows its card, unless quiet. */
  end(why, quiet) {
    const N = this.on; if (!N) return; this.on = null; const s = this.s, S = s.saved; if (s.bag.length && why !== 'busted') { N.lost = s.worth; s.bag = []; }
    S.runs++; const record = N.cash > S.best; if (record) S.best = N.cash; this.play.ui.save(); if (quiet) return;
    const n = N.phones, goals = [[`${n} phone${n === 1 ? '' : 's'} snatched`, n > 0], [N.best > 1 ? `Best streak: ${N.best} in a row, ×${multOf(N.best)}` : 'No streak: snatch again within 17 seconds', N.best > 1]];
    if (N.biggest) goals.push([`Biggest: ${N.biggest.name}, €${num(N.biggest.worth)}`, true]); goals.push([N.escapes ? `Lost the Guardia ${N.escapes === 1 ? 'once' : N.escapes + ' times'}` : 'Never lost the Guardia', N.escapes > 0]);
    if (N.dodged) goals.push([`Spotted ${N.dodged === 1 ? 'once' : N.dodged + ' times'}`, false]); if (N.busted) goals.push([`Caught: €${num(N.seized)} of phones went back`, false]); if (N.lost) goals.push([`€${num(N.lost)} of phones dropped in the chase`, false]); if (N.left) goals.push(['Got off the bike', false]);
    this.play.result({ name: NAME.replace('!', ''), medal: rankOf(N.cash, N.busted), unit: '€', score: N.cash, best: S.best, record: record && N.cash > 0, goals, note: headline({ ...N, r: this.dice() }) }, () => this.start()); this.play.sound.chime?.();
  }
}
