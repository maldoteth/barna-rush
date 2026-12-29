import { H } from '../land.js';
import { palette } from '../people/cast.js';
import { toOwn, toWorld, turned } from './entrance.js';
import { FIRMS } from './plan.js';
import { cast, companion, topic } from './people-cast.js';
import { breaks } from './people-break.js';
import { closeUp } from './people-close.js';

/** Who works at which mark of the floor plan, and which way they face. */
const staff = [
  ['reception', -Math.PI / 2],
  ['barista', 0],
  ['barista2', 0],
  ['studio', -Math.PI / 2],
  ['bar', Math.PI],
  ['spa', Math.PI],
];
const SEATED = /^(taskchair|hallchair|barnchair|clubchair|redchair|orangechair|canechair|tanchair|sofa|wicker)$/;
const members = ['f', 'm', 'm', 'f', 'm', 'f', 'm'];
const BAG = 7, HEADPHONES = 8;
const accessories = { student_f: [BAG], student_m: [BAG, HEADPHONES], linen_woman: [BAG] };

/** Borrow the existing crowd for one visit. Every storey keeps the same people while it can be seen, so nobody appears or leaves as one climbs. Return the original people and all allocated animation rows on exit. */
export function membersOf(house) {
  const people = house.G.traffic.people;
  if (!people.crowd || people.lent) return null;
  const street = people.p, visible = people.crowd.visible, { last, k, cam } = people;
  const seats = new Set(), floors = new Map();
  people.p = [];
  people.lent = true;
  house.scene.add(people.crowd);
  people.crowd.visible = true;

  const outfits = new Map(), detailed = new Map(), close = closeUp(house);
  const { accompany, part, release, active, guest } = breaks(house, people.free);
  const here = id => active(id, floors.get(id)?.people ?? []);
  function focusStaff(mark) {
    const p = here(house.id).find(p => p.mark === mark);
    if (!p) return;
    house.foot.glide();
    close.focus(p);
  }
  /** Keep the full mesh through the middle distance without changing the street's shared body or animation rows. */
  function figure(p, id, d) {
    const body = people.B[p.id];
    if (p.storey !== id || d > (p.body === body ? 14 : 16)) return body;
    if (!detailed.has(body)) {
      const [full, , far] = body.lods;
      detailed.set(body, { ...body, lods: [full, full, far] });
    }
    return detailed.get(body);
  }
  function empty(id) {
    for (const p of floors.get(id).people) release(p);
    for (const s of floors.get(id).seats) seats.delete(s);
    floors.delete(id);
  }
  function place(here, floor, part, [x, z], facing, seat, role) {
    const forward = seat?.name === 'sofa' ? .3 : seat?.name === 'taskchair' ? .055 : 0;
    const [X, Z] = toWorld(x + forward * Math.sin(facing), z - forward * Math.cos(facing)), yaw = turned(facing);
    const sit = seat ? seat.y - floor.y : 0;
    const { body: id, wear } = cast[part], key = seat ?? part, outfit = outfits.get(key);
    const p = people.make({ id, ...outfit, x: X, z: Z, y: house.y + floor.y - H(X, Z), yaw, mode: seat ? 'sit' : 'stand', sit, how: 'inside', home: [X, Z, yaw] });
    if (!p) return;
    p.pal = outfit?.pal ?? wear ?? p.pal;
    outfits.set(key, { id, pal: p.pal, scale: p.scale, wide: p.wide, seed: p.seed });
    const colours = palette(p.id, p.pal, Math.floor(p.seed * 100));
    for (const slot of accessories[p.id] ?? []) colours[slot * 4 + 3] = -1;
    people.crowd.colours(p.row, colours);
    Object.assign(p, { storey: here.id, part, topic: topic(here.id, z, p.n) }, role);
    here.people.push(p);
    p.has = [];
    p.R = p.L = p.s0.R = p.s0.L = seat ? 'lap' : null;
    if (seat) {
      seats.add(seat);
      here.seats.push(seat);
      if (seat.name === 'taskchair') {
        p.gaze = .24;
        p.C = { ...p.C, lean: .23 };
        p.R = p.L = p.s0.R = p.s0.L = 'table';
        p.s0.at = [-.096, .096].map(x => [x, .79 / p.scale, -.375 / (p.scale * p.wide)]);
      }
      if (seat.name === 'hallchair') {
        p.has.push('coffeeL');
        p.L = p.s0.L = 'coffee';
      }
    }
  }
  function populate(id) {
    const floor = house.house.levels.get(id).info, here = { id, people: [], seats: [] };
    floors.set(id, here);
    people.p.length = 0;
    for (const [mark, yaw] of staff) if (floor.marks[mark]) place(here, floor, mark, floor.marks[mark], yaw, null, { mark });
    const firms = FIRMS.filter(f => f.level === id);
    for (const firm of firms) {
      const { host: { x, z }, at } = firm;
      place(here, floor, firm.id, [x, z], Math.atan2(at.x - x, z - at.z), null, { firm });
    }
    const candidates = floor.seats.filter(s => SEATED.test(s.name) && !firms.some(f => Math.hypot(s.x - f.host.x, s.z - f.host.z) < .75));
    const count = Math.min(Math.floor(candidates.length / 4), 35, Math.max(0, people.free.length - 10));
    for (let i = 0; i < count; i++) {
      const s = candidates[Math.floor((i + .45) * candidates.length / count)];
      place(here, floor, companion(members[(i + id + 7) % members.length], here.people.length + 1), [s.x, s.z], s.yaw, s);
    }
  }
  return {
    seats, here, accompany, part, focusStaff, focus: close.focus, expect: close.expect, dress: close.dress, there: close.there,
    /** seen: the groups the eye sees; id: the storey of the visitor, whose people move. */
    draw(seen, id, camera, dt) {
      const want = [...seen].filter(n => n < 8);
      for (const n of [...floors.keys()]) if (!want.includes(n) && Math.abs(n - id) > 1) empty(n);
      for (const n of want) if (!floors.has(n)) populate(n);
      const all = want.flatMap(here);
      people.cam = camera;
      const near = here(id), shadows = house.lights.uBody.value;
      let slot = 1;
      for (const p of near) {
        if (p.sit || slot === shadows.length) continue;
        const [x, z] = toOwn(p.x, p.z);
        shadows[slot++].set(x, house.house.levels.get(id).info.y, z, 1);
      }
      while (slot < shadows.length) shadows[slot++].w = 0;
      const actors = close.draw({ people: all, near, friend: guest() }, camera, dt);
      people.p = all.filter(p => {
        if (actors.has(p)) return false;
        const d = Math.hypot(p.x - camera.position.x, p.z - camera.position.z);
        if (d <= .58) return false;
        p.body = figure(p, id, d);
        return true;
      });
      try { people.draw(dt, house.foot.pos, people.clock || 0); }
      finally { people.p = all; }
    },
    leave() {
      close.leave();
      for (const v of house.lights.uBody.value) v.w = 0;
      part();
      for (const n of [...floors.keys()]) empty(n);
      Object.assign(people, { p: street, lent: false, last, k, cam });
      house.b.street.add(people.crowd);
      people.crowd.visible = visible;
    },
  };
}
