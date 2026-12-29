import { progress } from '../play/interview/progress.js';
import { gait } from '../play/gait.js';
import { FRAME } from './entrance.js';
import { cast } from './people-cast.js';
import { say } from './people-lines.js';

const outings = {
  coffee: { label: 'Go to FIKA together', floor: 0, at: [30.9, 4.65], friend: [32.15, 4.55], line: 'cafe' },
  gym: { label: 'Stretch at Inner Flow', floor: 0, at: [45, 7.6], friend: [46.6, 7.15], line: 'stretch' },
  view: { label: 'See the sea from the roof', floor: 5, at: [59, 4.6], friend: [57.9, 3.8], line: 'roof' },
};
const bye = { text: 'See you later', quit: true };
const sex = p => cast[p.part].sex, nameOf = p => cast[p.part].name;
const facing = ([x, z], [a, b]) => Math.atan2(a - x, z - b);

function stretch(t) {
  const pose = gait({ t }), up = Math.sin(t * Math.PI / 2) ** 2;
  for (const [side, sign] of [['L', -1], ['R', 1]]) {
    const hand = pose['hand' + side];
    hand.p.set(sign * (.24 + .48 * Math.sin(up * Math.PI)), .84 + 1.16 * up, -.14);
    hand.pole.set(sign, -.1, .2);
    hand.q = null;
  }
  return pose;
}

/** Offers an action only for someone on this floor, in reach and not behind a partition. */
export function workplace(I, order) {
  const F = I.foot;
  let outing, speaker, walking;

  function chat(p, id, options) {
    speaker = p;
    walking = true;
    I.members.focus(p);
    F.ask.show({ chat: true, voice: p.part, who: nameOf(p), title: p.firm?.name, text: say(id), options: [...options, bye] });
  }

  function pitch(p) {
    const answer = clear => () => {
      const options = clear ? [] : [{ text: 'Let me try again', go: () => pitch(p) }];
      if (p === outing?.person) options.push(outing.back);
      chat(p, `${clear ? 'clear' : 'vague'}.${sex(p)}`, options);
    };
    chat(p, p.mark === 'bar' ? 'bar' : `pitch.${sex(p)}`, [
      { text: 'We catch duplicate bakery orders before they reach the oven.', leads: `clear.${sex(p)}`, go: answer(true) },
      { text: 'We unlock synergy at scale.', leads: `vague.${sex(p)}`, go: answer(false) },
    ]);
  }

  /** Changes the place behind a dark veil, once whoever waits there has a face. */
  async function travel(change, ready) {
    if (!I.on || I.busy) return;
    I.busy = true;
    const visit = I.visit;
    try {
      await ready;
      await I.fade(() => { if (I.on && I.visit === visit) change(); });
    } finally { I.busy = false; }
  }

  async function exercise(p) {
    const { at, friend } = outings.gym;
    F.glide();
    I.G.walk.head = F.yaw = FRAME.yaw + .38;
    await F.start('stretch', 6, { pose: stretch });
    if (!I.on || outing?.person !== p) return;
    I.G.walk.head = F.yaw = FRAME.yaw + facing(at, friend);
    F.wind = 1;
    I.ui.toast('Inner Flow', 'Three stretches · Stamina restored', '', 2800);
    chat(p, `done.${sex(p)}`, [outing.back]);
  }

  function join(desk, kind) {
    const { floor, at, friend, line } = outings[kind];
    const origin = [I.id, ...I.own(), F.yaw - FRAME.yaw];
    const back = { text: 'Head back together', go: () => travel(() => {
      I.members.part();
      outing = null;
      I.stand(...origin);
    }, Promise.all([I.members.expect(origin[0]), I.members.dress(desk, false)])) };
    return travel(() => {
      const person = I.members.accompany(desk, floor, friend, facing(friend, at), kind);
      I.stand(floor, ...at, kind === 'view' ? -.52 : facing(at, friend));
      const activity = {
        coffee: { text: 'Order a drink', leads: `drink.${sex(person)}`, go: () => order(I, () => chat(person, `drink.${sex(person)}`, [back])) },
        gym: { text: 'Do three stretches', leads: `done.${sex(person)}`, go: () => exercise(person) },
        view: { text: 'Practise a pitch together', leads: `pitch.${sex(person)}`, go: () => pitch(person) },
      }[kind];
      const again = () => chat(person, `${line}.${sex(person)}`, [activity, back]);
      outing = { person, floor, kind, again, back };
      again();
    }, I.members.dress(desk, kind === 'gym'));
  }

  function invitation(p, kind) {
    if (kind === 'gym') I.members.dress(p, true);
    return { text: outings[kind].label, leads: `${outings[kind].line}.${sex(p)}`, go: () => join(p, kind) };
  }

  function atWork(p) {
    const { id } = p.firm, company = F.door.firms?.get(id);
    const asked = company && `${company.roles?.length ? 'roles' : 'open'}.${sex(p)}`;
    const interview = { text: 'Could I interview here?', leads: asked, go: () => F.door.jobs(F.door.door(company), { name: nameOf(p), voice: p.part, text: say(asked) }) };
    const work = { text: 'What are you working on?', leads: `${id}.work`, go: () => {
      const choices = company ? [interview] : [];
      if (id === 'remotely') choices.push({ text: 'Any advice for the interview?', leads: 'remotely.offer', go: () => {
        const memory = progress.get();
        memory.hints[id] = [...new Set([...(memory.hints[id] || []), 'offer'])];
        progress.set(memory);
        chat(p, 'remotely.offer', company ? [interview] : []);
      } });
      chat(p, `${id}.work`, choices);
    } };
    chat(p, id, [work, ...(company ? [interview] : []), invitation(p, 'coffee')]);
  }

  function talk(p) {
    const dx = p.x - F.pos.x, dz = p.z - F.pos.z;
    F.glide();
    I.G.walk.head = F.yaw = Math.atan2(dx, -dz);
    if (p === outing?.person) return outing.again();
    if (p.firm) return atWork(p);
    if (p.mark === 'spa') return chat(p, 'spa', []);
    if (p.mark === 'bar' || p.topic === 'pitch') return pitch(p);
    chat(p, `${p.topic}.${sex(p)}`, [invitation(p, p.topic === 'lobby' ? 'coffee' : p.topic)]);
  }

  function nearby(onlyFriend = false) {
    if (!I.members || (onlyFriend && !outing)) return;
    const id = I.id;
    if (Math.abs(F.y - I.y - I.house.levels.get(id).info.y) > .65) return;
    let best, score = Infinity;
    for (const p of I.members.here(id)) {
      if (onlyFriend && p !== outing.person) continue;
      if (p.mark && p.mark !== 'bar' && p.mark !== 'spa') continue;
      if (!I.members.there(p)) continue;
      const dx = p.x - F.pos.x, dz = p.z - F.pos.z, d = Math.hypot(dx, dz);
      if (d < .55 || d > (p.firm ? 2.45 : 1.85)) continue;
      const ahead = (Math.sin(F.yaw) * dx - Math.cos(F.yaw) * dz) / d;
      if (ahead < (p.firm ? -.05 : .38)) continue;
      const rank = d - ahead * .8 - (p.firm || p === outing?.person ? 2 : 0);
      if (rank >= score || I.floors.room(F.pos.x, F.y + 1.32, F.pos.z, dx / d, dz / d, d) < d - .04) continue;
      score = rank;
      best = p;
    }
    if (best) return [`Talk to ${best.firm ? `${nameOf(best)} · ${best.firm.name}` : best.mark || id >= 4 ? nameOf(best) : 'a coworker'}`, () => talk(best)];
  }

  function update() {
    if (F.ask.now?.chat && I.G.I.go && !walking) F.ask.close();
    walking = I.G.I.go;
    if (speaker && !F.ask.now?.chat) speaker = null;
    if (speaker) {
      const portrait = window.innerHeight > window.innerWidth;
      I.G.bike.camPitch = (speaker.sit ? -.36 : -.04) - (portrait ? .31 : 0);
      speaker.heed = -1;
      speaker.stop = I.G.traffic.people.t + .2;
    }
    if (outing && I.id !== outing.floor) {
      I.members.part();
      outing = null;
    }
  }
  return { nearby, update, training: () => outing?.kind === 'gym' };
}
