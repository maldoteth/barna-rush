import { hash } from '../../data.js';
import { H } from '../../land.js';
import { axis, direction, middle, near } from './batches.js';

const rust = 0x614637, steel = 0x999b97, rail = 0x444344, orange = 0xe7a027;
const concrete = [0x9d9585, 0x928e84, 0x827b72, 0x999186];
const bridges = [[-1492, 3861, 21], [-1982, 4102, 36]];

function base([x, z], elevated) {
  if (z > 7620) return 0;
  const h = H(x, z);
  if (elevated) return h + 6.9;
  if (x > -1250 || x < -2200) return h;
  for (const [u, v, half] of bridges) {
    const across = (x - u) * .44 + (z - v) * .898;
    if (Math.abs(across) > 16) continue;
    const distance = Math.abs((x - u) * .898 - (z - v) * .44) - half;
    if (distance < 135) return h + 6.9 * Math.min(1, 1 - distance / 135);
  }
  return h;
}

function trackBed(a, s, elevated, hillside) {
  const h = base(a.at(s), elevated);
  return hillside ? Math.max(h, H(...a.at(s, 1.18)) - .035, H(...a.at(s, -1.18)) - .035) : h;
}

/** Rail positions measured to the running faces; mixed lines share the left rail. */
function gauges(t) {
  const width = t.gauge === 'metric' ? 1 : t.gauge === 'standard' ? 1.435 : 1.668;
  const left = width / 2 + .033, offsets = [left, -left];
  if (t.gauge === 'mixed') {
    if (t.standard !== false) offsets.push(width / 2 - 1.435 - .033);
    if (t.metric) offsets.push(width / 2 - 1 - .033);
  }
  return offsets;
}

function buffer(put, top) {
  for (const d of [-.7, .7]) {
    put(.83, d, top + .42, 1.66, .16, .17, rail, 'box', -.89);
    put(.16, d, top + .5, .21, .22, 1, rail);
  }
  put(0, 0, top + .99, .28, 2.45, .34, 0xb34536);
  for (const d of [-.82, 0, .82]) put(0, d, top + .99, .29, .39, .342, 0xe9e5d7);
}

function switchGear(put, top, lit) {
  put(0, 0, top - .003, .13, 3.26, .046, rail);
  put(0, 1.48, top + .1, 1, .53, .29, 0x455054);
  put(.12, 1.48, top + .27, .7, .45, .08, orange);
  if (!lit) return;
  put(-3, 1.88, top + .77, .12, .13, 1.78, steel);
  put(-3, 1.88, top + 1.49, .28, .47, .93, 0x242729);
  for (const sign of [-1, 1]) {
    put(-3 + sign * .163, 1.88, top + 1.69, .058, .2, .2, 0xff4930, 'lamp');
    put(-3 + sign * .163, 1.88, top + 1.28, .058, .2, .2, 0x2d4840);
    put(-3 + sign * .24, 1.88, top + 1.84, .25, .31, .035, rail);
  }
}

function masts(put, s, h, side) {
  put(s, 2.68 * side, h + 3.68, .18, .2, 7.4, 0x656e6c);
  put(s, 2.68 * side, h + .42, .61, .65, .71, 0x918a7f);
  put(s, 1.25 * side, h + 6.82, .11, 3.18, .12, steel);
  put(s, 1.25 * side, h + 5.73, .07, 3.13, .065, rail);
  for (let i = 0; i < 4; i++) put(s, side * .14, h + 6.55 + i * .065, .18, .18, .036, 0x473e38);
}

function span(register, t, a, start, end, chain, offsets, crossing) {
  const len = end - start, mid = (start + end) / 2, pt = a.at(mid);
  const embedded = crossing || (pt[0] > 28 && pt[1] > 2800 && pt[1] < 3040) || (pt[0] < -950 && pt[1] > 5700 && pt[1] < 7170);
  const flat = pt[1] > 7620 || (pt[0] > -852 && pt[1] > 3130 && pt[1] < 4410 && pt[0] + (pt[1] - 3130) * .58 > -395);
  const mountainside = pt[0] > -1100 && pt[1] < 3790 && !embedded;
  const height = s => flat ? 0 : trackBed(a, s, t.viaduct, mountainside);
  register(middle, pt, along => {
    const put = along(a);
    const count = flat ? 1 : Math.ceil(len / (mountainside ? 2.5 : 5)), size = len / count;
    let y = height(start);
    for (let j = 0; j < count; j++) {
      const s = start + (j + .5) * size, next = height(start + (j + 1) * size), h = (y + next) / 2;
      const grade = next - y;
      put(s, 0, h + .058, size + .035, embedded ? 3.22 : 3.85, .156, embedded ? 0x8c8981 : 0x72685b, 'box', grade);
      if (h > .3 && !t.viaduct) {
        const lift = h - H(...a.at(s));
        if (lift > .05) {
          const wall = mountainside ? lift * 3.1 + .25 : lift + .35;
          put(s, 0, h - wall / 2, size + .03, 3.8, wall, 0x858175, 'box', grade);
        }
      }
      for (const d of offsets) {
        put(s, d, h + .14, size + .019, embedded ? .195 : .13, .031, embedded ? rail : rust, 'box', grade);
        put(s, d, h + .163, size + .01, .066, .012, steel, 'sheet', grade);
      }
      if (t.electrified) {
        put(s, 0, h + 5.68, size + .02, .024, .024, rail, 'box', grade);
        put(s, 0, h + 6.48, size + .02, .023, .023, rail, 'box', grade);
      }
      y = next;
    }
    if (t.electrified) {
      for (let s = start + (48 - chain % 48); s <= end; s += 48) {
        if (!crossing) masts(put, s, height(s), t.gauge === 'mixed' ? 1 : -1);
      }
    }
  });
  if (embedded) return;
  register(near, pt, along => {
    const put = along(a);
    for (let s = start + (.63 - chain % .63); s <= end; s += .63) {
      const h = height(s), tone = hash(chain + s, pt[0]);
      put(s, 0, h + .149, .238, t.gauge === 'metric' ? 2 : 2.67, .023, concrete[Math.floor(tone * 4)], 'sheet');
      if (tone < .21) put(s, 1.52, h + .148, .23, .42, .026, 0x827668, 'sheet');
    }
    if (t.electrified) {
      for (let s = start + (6 - chain % 6); s <= end; s += 6) put(s, 0, height(s) + 6.08, .022, .022, .8, rail);
    }
  });
}

function crossingDeck(register, c) {
  const a = direction(c.x, c.z, c.bearing);
  register(middle, a.at(0), along => {
    const put = along(a), h = H(c.x, c.z);
    put(0, 0, h + .066, 4.1, c.width, .143, 0x656766);
    for (const side of [-1, 1]) {
      put(side * 2.75, 0, h + .021, 1.4, c.width, .09, 0x737574, 'box', -side * .14);
      put(side * 4.3, side * c.width * .24, h + .012, .36, c.width * .46, .018, 0xeae3d2);
    }
  });
}

export function railways(register, { tracks, crossings }) {
  const byTrack = new Map(), switches = new Set();
  for (const c of crossings) {
    if (!byTrack.has(c.track)) byTrack.set(c.track, []);
    byTrack.get(c.track).push(c);
    crossingDeck(register, c);
  }
  for (const t of tracks) {
    const offsets = gauges(t), points = byTrack.get(t.id) || [];
    let chain = 0;
    for (let i = 1; i < t.line.length; i++) {
      const p = t.line[i - 1], q = t.line[i], a = axis(p, q);
      if (a.length < .02) continue;
      const n = Math.ceil(a.length / 45), l = a.length / n;
      for (let j = 0; j < n; j++) {
        const [x, z] = a.at((j + .5) * l);
        const crossing = points.some(c => Math.hypot(c.x - x, c.z - z) < l / 2 + c.width);
        span(register, t, a, j * l, (j + 1) * l, chain, offsets, crossing);
        chain += l;
      }
      for (const [end, other] of [[p, q], [q, p]]) {
        const key = end.join();
        if (switches.has(key)) continue;
        const stop = t.buffers.some(b => b[0] === end[0] && b[1] === end[1]);
        if (!stop && !t.switches.some(b => b[0] === end[0] && b[1] === end[1])) continue;
        switches.add(key);
        register(middle, end, along => {
          const local = axis(end, other), put = along(local);
          const hillside = end[0] > -1100 && end[1] < 3790;
          const top = .16 + trackBed(local, 0, t.viaduct, hillside);
          if (stop) buffer(put, top);
          else switchGear(put, top, hash(...end) < .24);
        });
      }
    }
  }
}
