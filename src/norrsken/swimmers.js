import { Hero } from '../hero.js';
import { Face } from '../hero/face.js';
import { fabric } from '../hero/skin.js';
import { solve } from '../hero/acts.js';
import { gait } from '../play/gait.js';
import { turned, toWorld } from './entrance.js';
import { colours, swimwear } from './swimwear.js';
import { cast } from './people-cast.js';
import { say } from './people-lines.js';

/** Only the pool deck needs other swimmers. They never enter either changing room. */
export function swimmers(house, detail) {
  const F = house.foot, guests = [], me = F.bike.hero.look.person;
  let ended = false;
  function dispose({ hero, suit }) {
    hero.root.removeFromParent();
    suit?.dispose();
    hero.face?.dispose();
    hero.skel.dispose();
    const { body } = hero.fabric;
    body.map.dispose();
    body.normalMap.dispose();
    body.dispose();
  }
  async function add(person, voice, line, x, z, yaw, colour) {
    const hero = new Hero(null, { person }, fabric());
    const guest = { hero, voice, line, yaw: turned(yaw) };
    try {
      hero.face = await new Face(hero, person).load();
      if (ended) return;
      guest.suit = await swimwear(hero, detail, colour);
      if (ended) return;
      const [a, b] = toWorld(x, z);
      hero.root.position.set(a, house.floors.height(a, b, house.y - 4.3), b);
      hero.root.rotation.y = -guest.yaw;
      hero.cam = F.camera;
      guest.suit.wear(true);
      solve(hero.body, gait({ t: 1 }));
      await house.G.firsts.ready(hero.root, house.scene);
      if (ended) return;
      house.scene.add(hero.root);
      guests.push(guest);
    } catch (error) {
      console.warn('Inner Flow swimmer', error);
    } finally { if (!guests.includes(guest)) dispose(guest); }
  }
  add(me === 'fp2' ? 'sf2' : 'fp2', 'claudia', 'swim.f', 44.7, 7.8, 2.45, colours.Coral);
  add(me === 'm12' ? 'bm6' : 'm12', 'ferran', 'swim.m', 48.5, 4.2, -1.32, colours.Pine);

  function update(active) {
    for (const { hero, yaw, line } of guests) {
      const p = hero.root.position, dx = F.pos.x - p.x, dz = F.pos.z - p.z, d = Math.hypot(dx, dz);
      hero.root.visible = active && d > .6;
      if (!hero.root.visible) continue;
      const t = F.t + yaw, pose = gait({ t, cut: line === 'swim.m' ? 'm' : '' });
      hero.kit.relax(pose, 0);
      pose.face = { ...pose.face, blink: Math.max(0, Math.sin(t * 1.53) * 120 - 119), smile: .21 };
      if (d < 2) pose.face.look = [.24 * Math.sin(Math.atan2(dx, -dz) - yaw), 0];
      solve(hero.body, pose);
    }
  }
  function near() {
    for (const { hero, voice, line } of guests) {
      const p = hero.root.position, dx = p.x - F.pos.x, dz = p.z - F.pos.z, d = Math.hypot(dx, dz);
      if (d < .6 || d > 1.95 || Math.abs(F.y - p.y) > .6 || dx * Math.sin(F.yaw) - dz * Math.cos(F.yaw) < .5 * d) continue;
      if (house.floors.room(F.pos.x, F.y + 1.4, F.pos.z, dx / d, dz / d, d) < d - .04) continue;
      const { name } = cast[voice];
      return [`Talk to ${name}`, () => F.ask.show({ chat: true, voice, who: name, text: say(line), options: [{ text: 'See you upstairs' }] })];
    }
  }
  function leave() {
    ended = true;
    guests.forEach(dispose);
    guests.length = 0;
  }
  return { update, near, leave };
}
