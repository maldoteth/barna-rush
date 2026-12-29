import { gait } from '../play/gait.js';
import { toWorld, turned } from './entrance.js';
import { changingRoom, colours, styles, swimwear } from './swimwear.js';
import { changingFixtures } from './shower.js';
import { duration, rinse, showerPose } from './shower-pose.js';
import { swimmers } from './swimmers.js';

const doors = new WeakMap();
const near = (x, z, [a, b], r) => Math.hypot(x - a, z - b) < r;
const wet = [43.15, 14];

function passages(floors, rooms, y) {
  if (doors.has(floors)) return doors.get(floors);
  const span = ([x, z], r) => floors.wall([x - r, z], [x + r, z], y, y + 3, { gate: true, open: 0 });
  const gates = {
    women: span(rooms.women.door, .56), men: span(rooms.men.door, .56), spa: span(wet, .92), stairs: span([48.63, 16.6], 3.13),
  };
  for (const room of Object.values(rooms)) {
    const { x, z } = room.shower.leaf;
    span([(x[0] + x[1]) / 2, z], .41);
  }
  doors.set(floors, gates);
  return gates;
}

/** A visit starts dry. Crossing back to the pools after rinsing always calls for another shower. */
export function changing(house) {
  const F = house.foot, hero = F.bike.hero, level = house.house.levels.get(-1), { info } = level;
  const rooms = info.marks.change;
  if (!rooms) return null;
  const who = changingRoom(hero.look.person), other = who === 'women' ? 'men' : 'women';
  const room = rooms[who], label = who === 'women' ? 'women’s' : 'men’s';
  const gates = passages(house.floors, rooms, info.y);
  const tell = text => house.ui.toast('Inner Flow', text, '', 3000);
  const hint = text => [text, () => tell(text)];
  let phase = 'street', suit, fixtures, pending, guests, ended = false, action, lastHint;

  function dress(next) {
    phase = next;
    const dressed = phase === 'street';
    gates.women.open = +(who === 'women');
    gates.men.open = +(who === 'men');
    gates.spa.open = +!dressed;
    gates.stairs.open = +dressed;
    if (suit && (!dressed || hero.kit === suit.mesh)) suit.wear(!dressed);
    if (fixtures) fixtures.towel.visible = phase === 'rinsed';
  }
  dress(phase);

  async function prepare() {
    fixtures ??= changingFixtures(level, rooms, hero);
    const outfit = await swimwear(hero);
    try {
      if (ended) return;
      await house.G.firsts.ready(outfit.mesh, house.scene);
      if (!ended) suit = outfit;
    } finally { if (suit !== outfit) outfit.dispose(); }
  }

  function load() {
    pending ??= prepare().catch(error => {
      pending = null;
      console.warn('Inner Flow locker', error);
      if (!ended) tell('Could not load your swimwear. Try the locker again.');
    });
    return pending;
  }

  function point([x, z], y) {
    const [a, b] = toWorld(x, z);
    return [a, house.y + info.y + y, b];
  }

  function privateAction(name, len, move, finish) {
    F.blend = null;
    F.start(name, len, { pose: t => {
      if (name === 'shower') return showerPose(t, F.cut, who === 'women');
      const p = gait({ t, cut: F.cut });
      const reach = Math.min(1, t * 5, (len - t) * 4);
      p.handR.p.lerp(p.handR.p.clone().set(.13, 1.38, -.53), reach);
      p.handR.pole.lerp(p.handR.pole.clone().set(.54, -.36, -.31), reach);
      return p;
    }, move, end: () => {
      action = null;
      F.shot = null;
      house.veil.style.opacity = 0;
      house.ui.hint('');
      F.h = '';
      finish();
    } });
    action = F.act;
    action.private = true;
    action.hurry = () => { action.t = len; };
    house.ui.hint('<kbd class="tap">E</kbd> or Space · Finish');
  }

  function change(colour) {
    if (ended || action || !suit || !near(...house.own(), room.locker.stand, 1.65)) return;
    const { stand, yaw } = room.locker;
    house.stand(-1, ...stand, yaw);
    let changed = false;
    const putOn = () => {
      if (changed) return;
      changed = true;
      if (colour) suit.dye(colour);
      dress(colour ? 'changed' : 'street');
    };
    F.shot = { from: point([stand[0] - .36, stand[1] - 1.33], 1.52), at: point([stand[0] + .29, stand[1]], 1.24), fov: 58 };
    privateAction('locker', 1.65, t => {
      fixtures.open(who, 'locker', Math.min(t / .49, (1.65 - t) / .56));
      house.veil.style.opacity = t > .4 && t < 1.1 ? 1 : 0;
      if (t >= .77) putOn();
    }, () => {
      putOn();
      fixtures.open(who, 'locker', 0);
      tell(colour ? 'Swimwear on. The pools are across the corridor.' : 'All set. Take the lift or the stairs back up.');
    });
  }

  async function locker() {
    await load();
    if (!suit || ended || !house.on || house.id !== -1 || F.act || !near(...house.own(), room.locker.stand, 1.65)) return;
    if (phase !== 'street') return change();
    F.ask.show({ chat: true, who: 'Inner Flow', title: who === 'women' ? 'Choose a bikini' : 'Choose briefs or trunks',
      text: 'Your clothes and backpack will stay in this locker.',
      options: [...Object.entries(colours).map(([name, colour]) => ({ text: `${name} · ${styles[colour[who]]}`, go: () => change(colour) })), { text: 'Not now', quit: true }],
    });
  }

  function shower() {
    if (ended || action || phase !== 'wet') return;
    const { stand, front, yaw, leaf } = room.shower;
    house.stand(-1, ...front, yaw + Math.PI);
    privateAction('shower', duration, t => {
      const state = rinse(t, who === 'women');
      const [x, z] = toWorld(stand[0], front[1] + (stand[1] - front[1]) * state.travel);
      F.pos.set(x, 0, z);
      F.yaw = turned(yaw + Math.PI * (1 - state.turn));
      const push = state.travel * (.54 + .46 * state.shadow);
      const from = point([front[0] + .23 - .16 * push, leaf.z - 2.97 + 1.04 * push], 1.32);
      F.shot = { from, at: point([stand[0], leaf.z], .9 + .32 * push), fov: 58 };
      fixtures.run(who, t, state);
    }, () => {
      fixtures.run(who, 0);
      house.stand(-1, ...front, yaw);
      dress('rinsed');
      tell('All rinsed. Change back at the lockers.');
    });
  }

  const exitLine = () => phase === 'wet' ? `Shower in the ${label} changing room first.` : 'Change back at your locker first.';
  function instruction(x, z) {
    if (!room) return hint('Choose an adult rider to visit the spa.');
    if (near(x, z, rooms[other].door, 1.35)) return hint(`Please use the ${label} changing room.`);
    if (near(x, z, wet, 1.56) && phase === 'street') return hint(`Change into swimwear in the ${label} room first.`);
    if (phase !== 'street' && (z > 10.85 && z < 13.25 && x < 36.5 || x > 45.4 && x < 52 && z > 15.35)) return hint(exitLine());
    if (near(x, z, room.door, 1.34) && z < room.door[1]) return hint(phase === 'wet' ? 'Showers at the back' : 'Lockers on the left as you enter');
    if (near(x, z, room.locker.stand, 1.6)) {
      if (phase === 'wet') return hint('Shower at the back of this room first.');
      return [phase === 'street' ? 'Open locker · Change into swimwear' : 'Change back into your clothes', locker];
    }
    if (near(x, z, room.shower.front, 1.38)) return phase === 'wet' ? ['Take a shower', shower] : hint(phase === 'rinsed' ? 'Back to your locker for your clothes.' : 'Use this shower after the spa.');
    if (phase === 'wet' && z < 14) return guests?.near();
    if (z > 17 && z < 26.95 && x > room.door[0] - 2.1 && x < room.door[0] + 6.8) {
      if (phase === 'wet') return hint('Showers · Back right');
      if (phase !== 'changed') return hint('Your locker · Left wall, beside the bench');
    }
  }

  function update() {
    guests?.update(house.id === -1);
    if (house.id !== -1) {
      if (phase !== 'street') dress('street');
      return;
    }
    const [x, z] = house.own();
    if (!room || ended || action) return;
    if (!fixtures) load();
    if (suit) guests ??= swimmers(house, suit.detail);
    if (phase !== 'street' && phase !== 'wet' && z < wet[1] && x > 36.45) dress('wet');
    const blocked = near(x, z, rooms[other].door, .76) || (phase === 'street' && near(x, z, wet, 1.02)) || (phase !== 'street' && x > 45.55 && x < 51.8 && z > 16.05);
    const text = blocked && instruction(x, z)?.[0];
    if (text && text !== lastHint) tell(text);
    lastHint = text;
  }

  function leave() {
    ended = true;
    if (action) {
      if (F.act === action) F.act = null;
      F.shot = null;
      house.veil.style.opacity = 0;
      house.ui.hint('');
    }
    dress('street');
    guests?.leave();
    suit?.dispose();
    fixtures?.dispose();
  }
  return { instruction, update, leave, dressed: () => phase === 'street', exitLine };
}
