import { FIRMS, GROUND, LEVELS, LIFTS, level, toWorld, turned } from './plan.js';
import { workplace } from './people.js';
import { cast } from './people-cast.js';
import { sportswear } from './people-kit.js';
import { changing } from './changing.js';
import { say } from './people-lines.js';
import { lounger, poolAction } from './spa.js';

const drinks = [
  ['Espresso', 200],
  ['Cortado', 220],
  ['Flat white', 300],
  ['Latte', 320],
  ['Cappuccino', 300],
  ['Americano', 250],
];
const euros = cents => `€${(cents / 100).toFixed(2)}`;
const cancel = { text: 'Not now', quit: true };

function order(I, after) {
  const { foot, ui, G } = I, server = I.own()[0] < 32 ? 'barista' : 'barista2';
  if (!after) I.members?.focusStaff(server);
  const tab = (ui.saved.fika ??= { cups: 0, cents: 0 });
  const take = (name, cents) => {
    tab.cups++;
    tab.cents += cents;
    ui.save();
    foot.wind = 1;
    G.sound.one('gear', 0.1, { rate: 1.4 });
    ui.toast(`FIKA · ${name}`, `${euros(cents)} charged to your café tab · ${euros(tab.cents)} total`, 'Stamina restored', 3800);
    after?.();
  };
  foot.ask.show({
    chat: true, voice: server, who: cast[server].name, title: 'FIKA Coffee',
    text: say(server),
    small: `Your café tab: ${euros(tab.cents)}. A coffee restores your stamina.`,
    options: [...drinks.map(([name, cents]) => ({ text: name, note: euros(cents), go: () => take(name, cents) })), cancel],
  });
}

function reception(I) {
  const { foot } = I;
  I.members?.focusStaff('reception');
  foot.ask.show({
    chat: true, voice: 'reception', who: cast.reception.name, title: 'Norrsken House',
    text: say('reception'),
    options: [
      {
        text: 'Where are the companies?',
        go: () =>
          foot.ask.show({
            chat: true, title: 'House directory',
            options: [
              ...FIRMS.map(f => ({ text: f.name, note: `Floor ${f.level} · ${f.where ?? f.room ?? 'Right-hand desks by the sea'}` })),
              { text: 'Back', go: () => reception(I) },
            ],
          }),
      },
      { text: 'Thanks', quit: true },
    ],
  });
}

/** Each visit starts with closed gates. A card tap opens only the selected lane. */
export function visit(I) {
  const { foot: F, G, ui, floors, doors } = I;
  const team = workplace(I, order), kit = sportswear(I), spa = changing(I);
  let seatFrom, journey;
  const near = (x, z, a, b, distance) => Math.hypot(x - a, z - b) < distance;
  const open = g => {
    g.want = 5;
    G.sound.one('gear', 0.12, { rate: 0.8 });
  };
  const tap = async g => {
    if ((await I.b.card.tap(g.reader, { op: 'norrsken' })) && I.on && I.visit === current) open(g);
  };
  function liftMenu(lift) {
    const destinations = LEVELS.filter(l => !l.hidden && l.id !== I.id);
    F.ask.show({
      title: 'Lift · Norrsken House',
      options: [...destinations.map(l => ({ text: `${l.id} · ${l.name}`, note: l.text, go: () => travel(l, lift) })), cancel],
    });
  }
  async function travel(l, lift) {
    if (I.busy || !I.on || (spa && !spa.dressed())) return;
    const from = I.id;
    I.busy = true;
    F.glide();
    try {
      journey = { from, lift, amount: 0 };
      await Promise.all([new Promise(resolve => setTimeout(resolve, 420)), I.members?.expect(l.id)]);
      await I.fade(() => {
        if (I.visit !== current || !I.on) return;
        doors.open(from, lift, 0);
        I.stand(l.id, lift.x, lift.door + 1.27, Math.PI);
        journey = { from: l.id, lift, amount: 1, arriving: true };
        doors.open(l.id, lift, 1);
        G.sound.ping(880, 0.28, 0.065);
        ui.toast(`${l.id} · ${l.name}`, l.text, l.id === 2 ? 'Turn left out of the lift. Remotely and Alinia AI are on the sea side, Cooltra on the right by the washrooms.' : '', 4300);
      });
    } finally {
      I.busy = false;
    }
  }

  function sit(s) {
    const [x, z] = toWorld(s.x + Math.sin(s.yaw) * 0.32, s.z - Math.cos(s.yaw) * 0.32);
    F.glide();
    F.pos.set(x, 0, z);
    F.sat = s;
    G.walk.head = turned(s.yaw);
    F.play('sit', { high: s.high ?? s.y - level(I.id).y, face: turned(s.yaw) });
  }

  function rest([label, begin]) {
    return [label, () => {
      seatFrom = [F.pos.x, F.pos.z];
      begin();
      F.h = '';
      ui.hint('<kbd class="tap">E</kbd> Stand up');
    }];
  }

  function action() {
    if (F.sat || F.act) return null;
    const [x, z] = I.own(),
      id = I.id;
    const { revolve, terrace, fika, studio } = GROUND;
    if (id === 0) {
      if (near(x, z, revolve.x, revolve.z, 2.15)) return ['Leave by the revolving door', () => I.leave(false)];
      if (near(x, z, terrace.x, 0, 1.55)) return ['Leave FIKA for the beach', () => I.leave(true)];
      const g = floors.gates.find(g => x < g.x && x > g.x - 1.65 && Math.abs(z - g.z) <= 0.59);
      if (g && !g.want) return ['Tap NFC card', () => tap(g)];
      if (x > 22.25 && x < 24 && z >= 8.5 && z < 11.32) return ['Ask at reception', () => reception(I)];
      if (x >= fika.x0 && x < fika.x1 + 0.6 && z > fika.front - 1.8 && z < fika.front) return team.nearby(true) ?? ['Buy coffee at FIKA', () => order(I)];
      if (near(x, z, studio.desk.x, studio.desk.z, 2.4))
        return [
          'Inner Flow · Studio guide',
          () => {
            I.members?.focusStaff('studio');
            F.ask.show({
              chat: true, voice: 'studio', title: 'Inner Flow Studio',
              text: say('studio'),
              options: [{ text: 'Thanks' }],
            });
          },
        ];
    }
    if (id === -1) {
      const step = spa?.instruction(x, z);
      if (step) return step;
    }
    const lift = LIFTS.find(l => z > l.door && near(x, z, l.x, l.door, 2.25));
    if (lift && spa && !spa.dressed()) return [spa.exitLine(), () => ui.toast('Inner Flow', spa.exitLine(), '', 2500)];
    if (lift) return ['Choose a floor', () => liftMenu(lift)];
    const talk = team.nearby();
    if (talk) return talk;
    if (id === -1) {
      const pool = poolAction(I, [x, z]);
      if (pool) return pool;
    }
    let best,
      distance = 1.65;
    for (const s of [...I.house.levels.get(id).info.seats, ...I.house.levels.get(9).info.seats]) {
      if (I.members?.seats.has(s)) continue;
      const d = Math.hypot(s.x - x, s.z - z);
      if (d >= distance || (s.name !== 'lounger' && d >= 1.15) || Math.abs(s.y + I.y - F.y) > 1.05) continue;
      const [a, b] = toWorld(s.x, s.z);
      if (d > 0.02 && floors.room(F.pos.x, F.y + 1.35, F.pos.z, (a - F.pos.x) / d, (b - F.pos.z) / d, d) < d - 0.01) continue;
      distance = d;
      best = s;
    }
    if (best) {
      if (best.name === 'lounger' && best.back) return rest(lounger(I, best));
      const label = best.cabin === 'Sauna' ? 'Sit in the sauna' : best.cabin === 'Steam' ? 'Sit in the steam room' : 'Sit down';
      return rest([label, () => sit(best)]);
    }
  }

  function update(dt) {
    team.update();
    kit.update(team.training() || F.act?.name === 'stretch');
    spa?.update();
    if (F.sat && I.id === -1 && F.act?.t > 2) F.wind = 1;
    if (F.act?.name === 'sit' && (G.I.go || G.I.hop)) {
      F.sat = null;
      F.play('rise');
    }
    if (seatFrom && !F.sat && !F.act) {
      F.pos.set(seatFrom[0], 0, seatFrom[1]);
      F.shot = null;
      ui.hint('');
      seatFrom = null;
    }
    if (journey) {
      const j = journey;
      j.amount = Math.max(0, Math.min(1, j.amount + dt * (j.arriving ? -1.6 : 3.2)));
      doors.open(j.from, j.lift, j.amount);
      if (!j.amount && j.arriving) journey = null;
    }
    const [x, z] = I.own();
    for (const g of floors.gates) {
      if (Math.abs(F.y - I.y) < 0.3 && Math.abs(g.z - z) < 0.59 && Math.abs(x - g.x) < 1.22) {
        if (x > g.x && !g.want) open(g);
        if (g.want && (x >= g.x || Math.abs(x - g.x) < 0.5)) g.want = Math.max(1, g.want);
      }
      g.want = Math.max(0, (g.want || 0) - dt);
      g.open = Math.min(1, Math.max(0, g.open + dt * (g.want ? 3.7 : -3.7)));
    }
    doors.update();
  }
  function end() {
    if (seatFrom) F.shot = null;
    for (const g of floors.gates) g.want = g.open = 0;
    if (journey?.lift) doors.open(journey.from, journey.lift, 0);
    doors.update();
  }
  const current = { action, update, end() { spa?.leave(); kit.leave(); end(); } };
  end();
  return current;
}
