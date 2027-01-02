import { curlGeometry } from '../src/hero/curls.js';
import { openingLinks } from '../src/light/links.js';
import { moisture } from '../src/people/rain.js';
import { distanceMaps, firstMip } from '../src/light/distance.js';
import { touches, nextCell } from '../src/stream.js';
import { unpack } from '../src/data.js';
import { ClosePages, quarter, layout } from '../src/people/tiles.js';
import { readCast, sharePages } from '../src/people/pages.js';
import { cityAsset, playerFile } from '../src/net.js';
import { LightBudget } from '../src/light/budget.js';
import { contactUniforms, groundContact } from '../src/light/contact.js';
import { groomField } from '../src/hero/groom.js';
import { stepInside, service } from '../src/story/floor.js';
import { places, stock, price, deedPrice, directions, transact, revenue, change, outfit } from '../src/story/district.js';
import { wearable } from '../src/together/people.js';
import { gait } from '../src/play/gait.js';
import { mix } from '../src/hero/acts.js';
import { Attention } from '../src/play/attention.js';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import assert from 'node:assert/strict';
import { cards, collected, discover } from '../src/story/postcards.js';
import { tickets } from '../src/story/service.js';
import { Street } from '../src/story/street.js';
import { PerspectiveCamera, Group, Matrix4, Color } from 'three';
import { opposite } from '../src/story/opposite.js';
import { STARTS } from '../src/places.js';
import { contacts, read, chapter, launch, current, miss, advance, buyHome } from '../src/story/progress.js';

const start = () => read({ intro: 3, active: true });

test('the street behind the glazing stays outside and takes one draw per view', () => {
  const parent = new Group();
  const day = opposite(parent,'club',1,0);
  assert.equal(parent.children.length,1);
  assert.ok(day.isInstancedMesh && day.count > 0 && day.count < 2000);
  const item = new Matrix4();
  for(let i=0;i<day.count;i++) {
    day.getMatrixAt(i,item);
    assert.ok(item.elements.every(Number.isFinite));
    const m = item.elements;
    assert.ok(m[14] - .5*(Math.abs(m[2])+Math.abs(m[6])+Math.abs(m[10])) >= -.03);
  }
  const dark = opposite(new Group(),'club',0,1);
  const a = new Color(), b = new Color();
  day.getColorAt(0,a);
  dark.getColorAt(0,b);
  assert.ok(a.r>b.r && a.g>b.g && a.b>b.b);
  for(const set of [day,dark]) { set.dispose(); set.geometry.dispose(); set.material.dispose(); }
});

test('eyes find a passing face before the head and return to the street', () => {
  const cue = new Attention(), passer = {x:1.6,z:-2.1};
  const aim = (dt, speed=1) => cue.step(dt,0,0,0,0,speed,0,[passer]);
  aim(.04);
  assert.ok(cue.eyes > .28 && cue.head === 0);
  const early = gait({actor:0,t:.04,attention:cue});
  for (let i=0;i<14;i++) aim(.035);
  const late = gait({actor:0,t:.53,attention:cue});
  const plain = gait({actor:0,t:.53});
  assert.ok(cue.head > .34 && late.face.look[0] < early.face.look[0]);
  assert.ok(late.head.y < plain.head.y);
  for (const key of ['footL','footR']) assert.ok(late[key].p.distanceTo(plain[key].p)<1e-6);
  for (let i=0;i<25;i++) aim(.05);
  assert.equal(cue.who,null);
  assert.ok(cue.weight<.01);
  cue.reset();
  aim(.06,5);
  assert.equal(cue.who,null);
  passer.z = 2;
  aim(.06);
  assert.equal(cue.who,null);
});

test('both leads greet a shopkeeper and turn away without locking their gaze', () => {
  for (const actor of [0,1]) {
    const cue = new Attention(), counter = {x:-.74,z:-3.98};
    for (let i=0;i<25;i++) cue.step(1/30,actor,0,-1.7,0,0,0,[counter],true);
    assert.ok(cue.greet>.91 && cue.head<-.18);
    const pose = gait({actor,t:.76,attention:cue});
    assert.ok(pose.face.smile>gait({actor,t:.76}).face.smile+.14);
    for (let i=0;i<22;i++) cue.step(1/30,actor,0,-1.7,Math.PI,0,0,[counter],true);
    assert.ok(Math.abs(cue.head)<.01 && cue.who === null && cue.greet<.07);
  }
});

test('loose curls blend on all three axes as the character changes actions', () => {
  const a = gait({actor:1,cycle:.3,t:1.2,v:1.5}), b = gait({t:.1});
  assert.equal(b.face.locks,undefined);
  const pose = mix(a,b,.5);
  assert.deepEqual(pose.face.locks,a.face.locks.map(v=>v*.5));
  assert.ok(pose.face.locks.every(Number.isFinite));
});
const restore = s => read(JSON.parse(JSON.stringify(s)));
const routes = {};
for (const id of Object.keys(contacts)) routes[id] = (await import('../src/story/' + id + '.js')).default;

for (const [id, route] of Object.entries(routes)) {
  test(id + ' has five playable chapters and a shift, with adult contacts and valid city destinations', () => {
    assert.equal(route.chapters.length, 5);
    assert.ok(route.ending.length);
    for (const book of [...route.chapters, route.shift]) {
      assert.ok(book.steps.length > 1);
      for (const [index, raw] of book.steps.entries()) {
        for (const step of raw.variants || [raw]) {
          assert.ok(STARTS[step.place], step.name);
          assert.ok(step.age == null || step.age >= 18);
          assert.ok(step.options.some(c => !c.retry && !c.cost));
          assert.ok(step.options.every(c => !c.heat || index + 1 < book.steps.length));
          if (step.limit) assert.ok(step.limit >= 60);
        }
      }
    }
  });

  for (const pickLast of [true, false]) test(id + ' reaches the ending and can earn again after reloading every stop ' + pickLast, () => {
    let s = start();
    for (let i = 0; i < 6; i++) {
      const before = s.euros;
      launch(s, id, route);
      const book = chapter(s.tracks[id], route);
      for (let k = 0; k < book.steps.length; k++) {
        const saved = JSON.stringify(s);
        assert.ok(saved.length < 4096);
        s = restore(s);
        const t = s.tracks[id], j = t.job;
        assert.equal(s.focus, id);
        assert.equal(j.step, k);
        if (j.heat) {
          const next = current(t, route);
          assert.equal(advance(s, route, next.options[0]), null);
          j.heat = 0;
        }
        const step = current(t, route);
        if (step.needsCargo) assert.equal(j.cargo, true);
        if (step.dress) j.style = step.dress;
        if (step.limit) assert.ok(j.seconds >= step.limit);
        const valid = step.options.filter(c => !c.retry && !(c.cost > s.euros));
        const result = advance(s, route, pickLast ? valid.at(-1) : valid[0]);
        assert.ok(!result.short && !result.retry);
        assert.equal(!!result.complete, k === book.steps.length - 1);
        if (result.complete) assert.equal(result.ending, i === 4);
      }
      assert.equal(s.tracks[id].done, Math.min(5, i + 1));
      assert.ok(s.euros > before);
      if (id === 'crema' && i === 0) assert.equal(s.euros - before, 20);
      if (id === 'vuelta' && i === 4) assert.ok(s.cell);
      s.cell = false;
    }
    assert.equal(s.tracks[id].shifts, 1);
    assert.equal(s.focus, null);
  });
}

test('wrong pitch, timeout and changing contacts cannot duplicate payment or erase a checkpoint', () => {
  const s = start(), a = routes.crema, b = routes.mesa;
  launch(s, 'crema', a);
  const c = s.tracks.crema, first = current(c, a);
  assert.ok(advance(s, a, first.options[0]).retry);
  assert.equal(c.job.step, 0);
  assert.equal(s.euros, 28);
  advance(s, a, first.options[1]);
  assert.equal(s.euros, 38);
  assert.equal(advance(s, a, first.options[1]), null);
  assert.equal(s.euros, 38);
  launch(s, 'mesa', b);
  const m = s.tracks.mesa;
  advance(s, b, current(m, b).options[1]);
  const full = m.job.seconds;
  miss(m, b);
  assert.equal(m.job.step, 1);
  assert.ok(m.job.seconds > full);
  m.job.seconds = 8.5;
  const r = restore(s);
  launch(r, 'crema', a);
  assert.equal(r.tracks.crema.job.step, 1);
  const paid = advance(r, a, current(r.tracks.crema, a).options[0]);
  assert.equal(paid.paid, 10);
  assert.equal(r.euros, 48);
  launch(r, 'mesa', b);
  assert.equal(r.tracks.mesa.job.seconds, 8.5);
  assert.equal(r.tracks.mesa.job.tip, 8);
});

test('zero cash, a legacy save, housing and mixed business income', () => {
  const s = read();
  assert.equal(s.intro, 0);
  assert.equal(s.active, false);
  assert.equal(buyHome(s), false);
  s.euros = 0;
  launch(s, 'sal', routes.sal);
  const offer = current(s.tracks.sal, routes.sal);
  assert.ok(advance(s, routes.sal, offer.options[0]).short);
  assert.equal(s.tracks.sal.job.step, 0);
  s.tracks.mesa.done = 4;
  launch(s, 'crema', routes.crema, true);
  for (let i = 0; i < 2; i++) {
    const step = current(s.tracks.crema, routes.crema);
    advance(s, routes.crema, step.options.find(c => !c.retry));
  }
  assert.equal(s.euros, 30);
  s.euros = 565;
  assert.ok(buyHome(s));
  assert.ok(buyHome(s));
  assert.equal(s.euros, 0);
  assert.equal(restore(s).home, 2);
  assert.equal(buyHome(s), false);
});

test('rest survives free roam and applies once on a timed route', () => {
  const s = start();
  s.home = 1;
  s.rested = true;
  launch(s, 'crema', routes.crema);
  assert.ok(s.rested);
  launch(s, 'mesa', routes.mesa);
  assert.ok(!s.rested);
  let t = s.tracks.mesa;
  advance(s, routes.mesa, current(t, routes.mesa).options[1]);
  assert.equal(t.job.seconds, current(t, routes.mesa).limit + 60);
  s.visiting = true;
  s.focus = null;
  const r = restore(s);
  assert.ok(r.visiting);
  r.rested = true;
  launch(r, 'mesa', routes.mesa);
  t = r.tracks.mesa;
  assert.equal(t.job.seconds, current(t, routes.mesa).limit + 60);
  assert.ok(r.rested);
  assert.ok(!r.visiting);
});

test('the ticket rail varies between shifts and caps out at six covers', () => {
  assert.equal(tickets(0).length, 3);
  assert.notDeepEqual(tickets(0), tickets(1));
  assert.equal(tickets(500).length, 6);
});

test('closed Arcade saves before exit, strips oversized photos and reloads the same checkpoint', async () => {
  const script = readFileSync(new URL('../src/arcade/boot.js', import.meta.url), 'utf8');
  function frame(saved, timed=false) {
    const events = {}, out = [], stages=[];
    const parent = { postMessage(m) { out.push(m); } };
    const w = {
      parent, document: { documentElement: { classList:new Set() }, addEventListener() {} }, Worker: class {}, Image: class {},
      addEventListener(type, fn) { events[type] = fn; }, removeEventListener() {},
      setTimeout() { return 1; }, clearTimeout() {},
    };
    w.self = w;
    if (timed) {
      w.performance={ now:()=>149.9 };
      w.console={ info:line=>stages.push(line) };
    }
    runInNewContext(script, w);
    if (timed) {
      w.MARK('private test');
      w.MARK('playing');
      assert.deepEqual(stages,['Barca | entry | 150 ms','Barca | playing | 150 ms']);
    } else assert.equal(w.MARK,undefined);
    assert.ok(w.document.documentElement.classList.has('framed'));
    events.message({ source: parent, data: { source: 'arcade-save', data: saved } });
    return { w, out };
  }
  const { w, out } = frame('',true);
  await w.BOOT;
  const s = start();
  for (const [id, route] of Object.entries(routes)) launch(s, id, route);
  const state = JSON.stringify({ play: { story: s } });
  w.localStorage.setItem('city', state);
  w.localStorage.setItem('city-shots', 'x'.repeat(199999));
  w.ARCADE.exit();
  assert.deepEqual(out.map(e => e.type), ['load', 'save', 'exit']);
  assert.ok(out.every(e => e.source === 'barca'));
  assert.ok(out[1].data.length < 190000);
  const again = frame(out[1].data).w;
  await again.BOOT;
  assert.equal(again.localStorage.getItem('city'), state);
  assert.equal(again.localStorage.getItem('city-shots'), null);
});

test('street position and active lead survive reload without carrying the city into the save', () => {
  const s = start();
  s.actor = 1;
  s.resume = { x: 108, z: -409, yaw: 80, extra: 'discard' };
  const again = restore(s);
  assert.deepEqual(again.resume, { x: 108, z: -409, yaw: 80 });
  assert.equal(again.actor, 1);
  assert.equal(read({ resume: { x: null, z: 'wrong', yaw: 75 } }).resume, null);
});

test('city markers respect other goals, distance, travel mode and braking at every stop', () => {
  const signs = new Map(), other = { kind: 'errand' };
  const gps = {
    target: other,
    add(b) { signs.set(b.id, b); }, remove(key) { signs.delete(key); },
    set(goal) { this.target = goal; }, clear() { this.target = null; },
  };
  const pin = { style: {} }, pos = { x: 0, z: 0 };
  let mode = 'foot';
  const play = {
    camera: new PerspectiveCamera(), mode: () => mode, walk: { gps: () => gps, foot: { pos } },
    ui: { root: { append() {} } }, streets: { nearest: () => null }, traffic: { people: {} },
    game: {}, drive: { body: { speed: 0 }, taxi: {} }, bike: { pos, v: 0 },
  };
  const original = globalThis.document;
  try {
    globalThis.document = { createElement: () => pin };
    const street = new Street(play);
    street.point(routes.crema.chapters[0].steps[0]);
    assert.equal(gps.target, other);
    street.clear();
    assert.equal(gps.target, other);
    gps.clear();
    for (const route of Object.values(routes)) for (const book of [...route.chapters, route.shift]) {
      for (const raw of book.steps) for (const step of raw.variants || [raw]) {
        street.point(step);
        assert.equal(gps.target.kind, 'story');
        assert.equal(signs.get('story-contact').label, step.name);
        mode = step.mode || 'ride';
        pos.x = street.target.x + 120;
        pos.z = street.target.z;
        assert.ok(street.status);
        pos.x = street.target.x;
        if (step.mode) {
          mode = step.mode === 'foot' ? 'drive' : 'foot';
          assert.ok(street.status);
          mode = step.mode;
        }
        if (step.tail) {
          for (let i = 0; i < 50; i++) street.update(.1);
          assert.ok(street.status);
          for (let i = 0; i < 45; i++) { pos.x += .1; street.update(.1); }
        }
        if (mode === 'drive' || mode === 'ride') {
          play.bike.v = play.drive.body.speed = 8;
          assert.ok(street.status);
          play.bike.v = play.drive.body.speed = 0;
        }
        assert.equal(street.status, '', step.name);
      }
    }
    street.clear();
    assert.equal(signs.size, 0);
    assert.equal(gps.target, null);
  } finally {
    if (original === undefined) delete globalThis.document;
    else globalThis.document = original;
  }
});


test('postcard discoveries require a street visit and only pay once across reloads', () => {
  let s = start();
  s.active = false;
  assert.equal(discover(s, cards[0]), undefined);
  s.active = true;
  assert.equal(discover(s, { x: 90000, z: 90000 }), undefined);
  for (const [i, card] of cards.entries()) {
    assert.ok(readFileSync(new URL('../public/data/spawn/' + card.photo + '.webp', import.meta.url)).length);
    assert.equal(discover(s, card).full, i === cards.length - 1);
    s = restore(s);
    assert.equal(collected(s), i + 1);
    assert.equal(discover(s, card), undefined);
  }
  assert.equal(s.euros, 103);
});

test('only buy at the correct shop with enough cash and keep the preview separate', () => {
  const s = start();
  assert.ok(directions(s,'tall'));
  assert.equal(outfit(s,'taper').cutStyle, 1);
  assert.equal(outfit(s).cutStyle, 0);
  assert.ok(!transact(s,'tall','taper',false));
  assert.ok(!transact(s,'tall','copper',true));
  assert.ok(!transact(s,'tall','property',true));
  assert.equal(s.euros,28);
  assert.ok(transact(s,'tall','taper',true));
  assert.ok(transact(s,'tall','taper',true));
  assert.equal(s.euros,18);
  const r = restore(s);
  assert.equal(r.shop,'tall');
  assert.equal(outfit(r).cutStyle,1);
  assert.ok(change(r,'cut',null));
  assert.equal(price(r,'taper'),0);
  r.actor = 1;
  assert.ok(!change(r,'cut','taper'));
  assert.equal(price(r,'taper'),10);
});

test('both partners can equip every stocked item, change back and train independently', () => {
  let s = start();
  s.euros = 5000;
  for (const actor of [0,1]) {
    s.actor = actor;
    assert.equal(s.closets[actor].ring,0);
    for (const [key,[shop,slot,,,value]] of Object.entries(stock)) {
      assert.ok(STARTS[places[shop][1]]);
      assert.ok(directions(s,shop));
      assert.ok(transact(s,shop,key,true));
      s = restore(s);
      assert.deepEqual(outfit(s)[slot === 'cut' ? 'cutStyle' : slot],value);
      if (Array.isArray(value)) assert.ok(wearable(slot,value));
      assert.ok(change(s,slot,null));
    }
    for (const id of ['ring','ferro']) {
      assert.ok(directions(s,id));
      for (let i=0;i<3;i++) assert.ok(transact(s,id,'train',true));
      assert.ok(!transact(s,id,'train',true));
    }
  }
  assert.ok(JSON.stringify(s).length < 4096);
  assert.equal(restore(s).closets[0].ferro,3);
});

test('a deed changes the price and pays once per completed job after a reload', () => {
  let s = start();
  launch(s,'crema',routes.crema);
  s.euros = 300;
  assert.ok(directions(s,'tall'));
  assert.equal(s.focus,null);
  assert.ok(s.tracks.crema.job);
  assert.ok(transact(s,'tall','property',true));
  assert.equal(price(s,'taper'),8);
  assert.ok(transact(s,'tall','property',true));
  assert.ok(!transact(s,'tall','property',true));
  s = restore(s);
  assert.equal(revenue(s),24);
  launch(s,'crema',routes.crema);
  assert.equal(s.shop,null);
  let result;
  for (let i=0;i<2;i++) {
    const step = current(s.tracks.crema,routes.crema);
    result = advance(s,routes.crema,step.options.find(o => !o.retry && !o.cost));
  }
  assert.ok(result.complete);
  assert.equal(result.dividend,24);
  assert.equal(revenue(read({ deeds: { tall: 800, junk: 5, fil: -1 }, shop: 'constructor' })),24);
});

test('lead motion remains finite at rest, in turns and across the sprint cycle', () => {
  for (const v of [0,1.4,4,6.1]) for (const actor of [0,1]) {
    for (let i=0;i<24;i++) {
      const o = { actor, t: 1+i/24, cycle: i/24, spin: .7, turn: .4, puff: .6, v };
      const p = gait(o);
      for (const q of [p.hips,p.chest,p.head]) assert.ok(Math.abs(q.length() - 1) < 1e-4);
      assert.ok([...p.hip.toArray(),...p.handL.p.toArray(),...p.handR.p.toArray(),...p.face.look].every(Number.isFinite));
    }
  }
  assert.notDeepEqual(gait({ actor: 0, t: 2 }).face,gait({ actor: 1, t: 2 }).face);
});


test('a glance starts with the eyes and leaves the planted feet alone', () => {
  for (const actor of [0,1]) {
    const start = 2.08-(actor ? .63 : .05);
    const at = dt => gait({actor,t:start+dt,v:0,turn:0,spin:0});
    const before = at(-.1), glance = at(.11), follow = at(.51);
    assert.ok(Math.abs(glance.face.look[0]) > .14);
    assert.ok(Math.abs(follow.face.look[0]) < Math.abs(glance.face.look[0]));
    for (const key of ['footL','footR']) {
      assert.ok(before[key].p.distanceTo(follow[key].p) < .045);
    }
    for (const pose of [before,glance,follow]) {
      for (const value of [pose.face.blink,pose.face.blinkR]) assert.ok(value>=0 && value<=1);
    }
  }
});

test('a shop has a walkable threshold and a solid counter even for a long frame', () => {
  const room = { solids:[[0,-3.18,3.62,.96]], stops:[[0,-2.29,'Counter'],[2,1,'Chair']] };
  const entry = stepInside(room,0,5.42,0,-3);
  assert.ok(entry.z < 4 && entry.z > 2);
  assert.equal(service(room,entry.x,entry.z),null);
  const stopped = stepInside(room,0,entry.z,0,-12);
  assert.ok(stopped.z > -2.47 && stopped.z < -2.35);
  assert.equal(service(room,stopped.x,stopped.z),'Counter');
  assert.equal(service(room,1.3,1.2),'Chair');
  assert.ok(stepInside(room,2,2,0,6).z <= 4.02);
  assert.ok(stepInside(room,0,2,0,4).z > 5.1);
  assert.ok(stepInside(room,0,5,4,0).x < 1);
});

test('Crema Alta is a story partnership and has no free deed', () => {
  const s = start();
  assert.equal(Object.keys(places).length,11);
  assert.equal(directions(s,'club'),true);
  assert.equal(deedPrice(s,'club'),null);
  assert.equal(transact(s,'club','property',true),false);
  assert.equal(restore({...s,deeds:{club:1}}).deeds.club,undefined);
  assert.equal(restore(s).shop,'club');
  assert.equal(Object.keys(places).filter(id => deedPrice(s,id)>0).length,10);
});

import { startRun, resumeRun, activeRun, tickRun, destination, openLine, equip, express, atFinish } from '../src/story/courier.js';

function delivery(s,mode='ride',distance=2) {
  const meter = {};
  tickRun(s,meter,{distance:24,mode,speed:5},.1);
  let result;
  for (let i=0;i<6 && !result;i++) result = tickRun(s,meter,{distance,mode,speed:0},.1);
  return result;
}

test('approach, release, brake and hold before a single clean payout', () => {
  const s=start(), meter={};
  s.deeds.tall = 1;
  assert.ok(startRun(s,0));
  const frame=(distance,speed,mode='ride')=>tickRun(s,meter,{mode,distance,speed},.1);
  for(let i=0;i<9;i++) assert.equal(frame(0,0),null);
  assert.equal(frame(27,8),null);
  assert.equal(frame(6,6),null);
  for(let i=0;i<4;i++) assert.equal(frame(2,0),null);
  assert.equal(frame(2,2),null);
  for(let i=0;i<4;i++) assert.equal(frame(2,0),null);
  const event=frame(2,0);
  assert.equal(event.paid,15);
  assert.equal(s.euros,43);
  const copy=restore(s);
  assert.equal(destination(activeRun(copy)).id,'soles');
  for(let i=0;i<15;i++) assert.equal(tickRun(copy,meter,{distance:0,mode:'ride',speed:0},.1),null);
  assert.equal(copy.euros,43);
});

test('three deliveries unlock transport choices, equipment is paid once, express protects earlier fees', () => {
  let s=start();
  assert.ok(!openLine(s.courier,1) && !startRun(s,1) && !equip(s,'book'));
  assert.ok(startRun(s,0));
  assert.equal(delivery(s,'foot',9).paid,8);
  assert.equal(delivery(s).paid,12);
  assert.equal(delivery(s).choice,true);
  s=restore(s);
  assert.ok(atFinish(activeRun(s)) && openLine(s.courier,1));
  assert.equal(s.courier.records[0].clean,2);
  assert.ok(s.courier.records[0].best>0);
  assert.equal(delivery(s),null);
  assert.ok(express(s,100) && !express(s,200));
  const bank=s.euros;
  s=restore(s);
  assert.ok(tickRun(s,{}, {distance:100,mode:'ride',speed:0},200).missed);
  assert.equal(s.euros,bank);
  assert.ok(!activeRun(s));
  assert.ok(equip(s,'book') && !equip(s,'book') && !equip(s,'constructor'));
  assert.equal(s.euros,bank-32);
  assert.ok(startRun(s,1,true));
  assert.equal(destination(activeRun(s)).id,'gel');
  assert.equal(delivery(s,'drive'),null);
  assert.equal(delivery(s,'ride'),null);
  assert.ok(delivery(s,'foot') && delivery(s) && delivery(s).choice);
  assert.ok(openLine(s.courier,2));
  assert.ok(express(s,100));
  assert.equal(delivery(s).paid,24);
  assert.equal(delivery(s),null);
  assert.ok(equip(s,'bag') && !equip(s,'bag'));
  assert.ok(startRun(s,2));
  assert.ok(delivery(s,'ride') && delivery(s,'ride'));
  assert.ok(delivery(s).choice);
});

test('practice is repeatable without accumulating money, unlocks or times', () => {
  const s=start();
  assert.ok(startRun(s,0,false,true));
  const initial=JSON.stringify(s.courier.records);
  for(let i=0;i<30;i++) assert.equal(delivery(s).paid,0);
  assert.equal(s.euros,28);
  assert.equal(s.courier.run.index,0);
  assert.equal(JSON.stringify(s.courier.records),initial);
  assert.ok(!openLine(s.courier,1));
});

test('a chapter and a paused run survive the same save without sharing a marker', () => {
  let s=start();
  launch(s,'crema',routes.crema);
  const old=JSON.stringify(s.tracks.crema.job);
  assert.ok(startRun(s,0));
  assert.equal(s.focus,null);
  assert.ok(delivery(s));
  s.courier.run.paused=true;
  launch(s,'crema',routes.crema);
  s=restore(s);
  assert.equal(s.focus,'crema');
  assert.equal(activeRun(s),null);
  assert.ok(resumeRun(s));
  assert.equal(s.focus,null);
  assert.equal(activeRun(s).index,1);
  assert.equal(JSON.stringify(s.tracks.crema.job),old);
  assert.equal(read({courier:{run:{line:902,index:0}}}).courier.run,null);
  assert.equal(read({courier:{run:{line:0,index:-1}}}).courier.run,null);
});

test('loose hair trails a stride and rests when the lead stops',()=>{
  const pose=(actor,cycle,v=1.6)=>gait({actor,cycle,v,t:.5}).face.locks;
  const front=pose(1,.31), back=pose(1,.81);
  assert.ok(front[0]*back[0]<0);
  assert.ok(Math.abs(pose(0,.31)[0])<Math.abs(front[0]));
  for(const x of [...front,...back]) assert.ok(Number.isFinite(x) && Math.abs(x)<.012);
  assert.ok(pose(1,.12,0).every(x=>Math.abs(x)<1e-6));
});

test('light quality handles missing timers, isolated spikes and sustained pressure',()=>{
  const cost=new LightBudget({getExtension:()=>null});
  assert.equal(cost.begin(),false);
  assert.deepEqual([0,1,2].map(level=>cost.samples(level)),[6,10,16]);
  cost.record(9);
  cost.record(1.7);
  assert.equal(cost.samples(2),16);
  for(let i=0;i<10;i++) cost.record(3);
  assert.equal(cost.samples(0),4);
  assert.equal(cost.samples(2),10);
  for(let i=0;i<15;i++) cost.record(.8);
  assert.equal(cost.samples(2),16);
  cost.reset();
  assert.equal(cost.ms,null);
});

test('a late timer never stalls a draw and a clock reset discards the sample',()=>{
  let live=false, ready=false, disjoint=false, reads=0, deleted=0;
  const gl={
    getExtension:()=>({TIME_ELAPSED_EXT:1,GPU_DISJOINT_EXT:2}),
    CURRENT_QUERY:3, QUERY_RESULT_AVAILABLE:4, QUERY_RESULT:5,
    getParameter:()=>disjoint, isContextLost:()=>false, getQuery:()=>live,
    createQuery:()=>({}), beginQuery:()=>{ assert.ok(!live); live=true; }, endQuery:()=>{live=false;},
    getQueryParameter:(query,key)=>{ if(key===4)return ready; assert.ok(ready); reads++; return 1500000; },
    deleteQuery:()=>{deleted++;},
  };
  const b=new LightBudget(gl);
  const frame=()=>{b.wait=0; if(b.begin())b.end();};
  frame(); frame();
  assert.ok(b.query);
  assert.equal(reads,0);
  disjoint=ready=true;
  frame();
  assert.equal(b.ms,null);
  assert.equal(deleted,1);
  disjoint=false;
  frame(); frame();
  assert.equal(reads,1);
  assert.equal(b.ms,1.5);
  live=true;
  frame();
  assert.equal(b.query,null);
});

test('contact shade follows car loads and clears when leaving the car',()=>{
  const wheels = [1,.2,0,.7].map((load,i)=>({a:i<2 ? 1.4 : -1.5,b:i%2 ? .8 : -.8,load}));
  const body = {x:42,z:-13,ride:{y:.09},fx:0,fz:-1,hl:2.4,hw:.95,wheels};
  groundContact('drive',null,null,{on:true,body});
  assert.deepEqual(contactUniforms.groundActor.value.toArray(),[42,-13,.09,2]);
  assert.deepEqual(contactUniforms.groundLoad.value.toArray(),[1,.2,0,.7]);
  assert.deepEqual(contactUniforms.groundBack.value.toArray(),[-1.5,-.8,-1.5,.8]);
  groundContact('drive',null,null,{on:true,brake:1,body});
  assert.deepEqual(contactUniforms.groundLamps.value.toArray(),[1,0,0,1]);
  body.v=-1;
  groundContact('drive',null,null,{on:true,lit:1,body});
  assert.deepEqual(contactUniforms.groundLamps.value.toArray(),[0,1,1,1]);
  for(const w of wheels) w.load=0;
  groundContact('drive',null,null,{on:true,body});
  assert.equal(contactUniforms.groundLamps.value.w,0);
  groundContact('ride');
  assert.equal(contactUniforms.groundActor.value.w,0);
  assert.deepEqual(contactUniforms.groundLamps.value.toArray(),[0,0,0,0]);
});

test('a curl shades its roots and leaves distant skin uncovered',()=>{
  const rest = new Float32Array([-.035,.045,.085, .035,.045,.085, 0,.103,.085,
    0,.06,.085, 0,-.115,-.047]);
  const triangles = [0,1,2];
  const field = groomField(rest,triangles);
  assert.equal(field.length,20);
  assert.ok(field[12]>0 && field[13]>0);
  assert.deepEqual([...field.slice(16)],[0,0,128,128]);
  assert.ok(groomField(rest,[...triangles,...triangles])[12]>field[12]);
  assert.deepEqual([...groomField(rest,[0,0,1]).slice(12,16)],[0,0,128,128]);
});

test('only streets in walking range enter the opening queue, then the surroundings fill', () => {
  const opening = touches(450, 450, 140, 512);
  const cells = [];
  for (let x = -2; x <= 2; x++) for (let z = -2; z <= 2; z++)
    cells.push({ x: (x + .5) * 512, z: (z + .5) * 512, state:'asked' });
  assert.equal(cells.filter(opening).length, 4);
  const far = c => Math.hypot(c.x - 450, c.z - 450);
  const first = nextCell(cells, far, opening, 2);
  assert.deepEqual([first.x, first.z], [256, 256]);
  first.sent = true;
  assert.notEqual(first, nextCell(cells, far, opening, 2));
  for (const cell of cells.filter(opening)) cell.state = 'here';
  assert.equal(nextCell(cells, far, null, 2), null);
  for (const cell of cells.filter(opening)) cell.state = 'ready';
  assert.equal(nextCell(cells, far, opening, 2), null);
  assert.ok(nextCell(cells, far, null, 2));
  assert.equal(cells.filter(touches(256, 256, 140, 512)).length, 1);
});

test('a worker transfers the original pack without copying unrelated backing bytes', async () => {
  const header = new TextEncoder().encode(JSON.stringify({ sections:{ wall:['uint8',0,3,1] } }));
  const pack = new Uint8Array(8 + header.length + 3);
  pack.set([76,68,78,50]);
  new DataView(pack.buffer).setUint32(4,header.length,true);
  pack.set(header,8);
  pack.set([1,2,3],8 + header.length);
  const parent = new Uint8Array(pack.length + 2);
  parent.set(pack,1);
  const chunks = [pack.slice(0,7), pack.slice(7)];
  const result = await unpack([pack], 'one');
  assert.equal(result.buffer, pack.buffer);
  for (const p of [result, await unpack(chunks,'stream'), await unpack([parent.subarray(1,-1)],'window')])
    assert.deepEqual([...p.get('wall')], [1,3,6]);
  assert.deepEqual([...parent.slice(-4)], [1,2,3,0]);
});

test('temporary street outages retry once, permanent errors and cancellations stop', async () => {
  let calls = 0;
  const read = async () => new Response(null, {status: ++calls === 1 ? 503 : 200});
  assert.equal((await cityAsset(read, '/street')).status, 200);
  assert.equal(calls, 2);
  calls = 0;
  const missing = await cityAsset(async () => { calls++; return new Response(null, {status:404}); }, '/absent');
  assert.equal(missing.status,404);
  assert.equal(calls,1);
  const cancel = async () => { calls++; throw new DOMException('cancel','AbortError'); };
  await assert.rejects(cityAsset(cancel, '/street'), {name:'AbortError'});
  assert.equal(calls,2);
  calls = 0;
  await assert.rejects(cityAsset(async () => { calls++; throw new TypeError('offline'); }, '/street'), /offline/);
  assert.equal(calls,2);
});

test('a shared face follows the default bodies and all wardrobe slots', () => {
  const page = () => ({ a:new Uint8ClampedArray(16), x:new Uint8Array(4) });
  const a = { id:'a', ...page() }, b = { id:'b', ...page() };
  const cast = [a,b,a].map(portrait => ({ ...page(), portrait }));
  const textures = [2,1].map(width => {
    const stride = 4*width*width, depth = 8;
    const data = new Uint8Array(depth*stride+7).subarray(7);
    for(let i=0;i<depth;i++) data.fill(i+1,i*stride,(i+1)*stride);
    return {image:{data,width,height:width,depth}};
  });
  assert.equal(sharePages(cast,textures,2),100);
  assert.equal(cast[2].portrait,a);
  assert.ok(cast[1].a instanceof Uint8ClampedArray);
  assert.equal(cast[0].a.buffer,textures[0].image.data.buffer);
  assert.equal(cast[2].x.buffer,textures[1].image.data.buffer);
  for (const {image} of textures) {
    const size = image.width*image.height*4;
    image.data.fill(88,3*size,5*size);
  }
  assert.deepEqual([...cast,a,b].map(p=>[p.a[0],p.x.at(-1)]),[[1,1],[2,2],[3,3],[6,6],[7,7]]);
});

test('cast preparation keeps order while limiting simultaneous decoders', async () => {
  let active=0, peak=0;
  const result = await readCast([0,1,2,3,4,5],async id => {
    peak=Math.max(peak,++active);
    if(!id) await new Promise(resolve=>setImmediate(resolve));
    active--;
    return id===3 ? null : {id};
  },2);
  assert.equal(peak,2);
  assert.deepEqual(result.map(q=>q.id),[0,1,2,4,5]);
  assert.deepEqual(await readCast([],()=>assert.fail()),[]);
});

test('only reusable binary player assets enter the opening cache',()=>{
  const take = path => playerFile('./data-e91c5/' + path);
  for(const name of ['heads/m12.bin','wear/jumper-m.webp','hero-grip.webp','hero-sleeve-n.webp'])
    assert.ok(take(name));
  for(const name of ['wall-brick.webp','tx-asphalt.webp','art/heads/a.bin','heads/test.webp','wear/jumper.json'])
    assert.ok(!take(name));
  assert.ok(!playerFile('./cover/heads/m12.bin'));
});

test('packed clothes reserve isolated faces and held items and keep full quality intact',()=>{
  assert.deepEqual(layout(29,32,5,true),{tiles:16,close:4,faces:20,depth:26});
  assert.deepEqual(layout(29,32,5,false),{tiles:61,close:0,faces:61,depth:67});
  const data = new Uint8Array(4*4*3);
  for (let i=0;i<5;i++) {
    const [page,x,y,size] = quarter(i,4);
    for (let row=y;row<y+size;row++) {
      const offset=page*16+row*4+x;
      data.fill(i+1,offset,offset+size);
    }
  }
  assert.deepEqual([...data.slice(0,16)],[1,1,2,2, 1,1,2,2, 3,3,4,4, 3,3,4,4]);
  assert.deepEqual([...data.slice(16,24)],[5,5,0,0, 5,5,0,0]);
  assert.ok(data.slice(24).every(n=>!n));
  assert.deepEqual(quarter(60,1024),[15,0,0,512]);
  assert.throws(()=>quarter(-1,4),RangeError);
  assert.throws(()=>quarter(2,7),RangeError);
});

test('near clothes replace a page only between frames and cannot evict a visible neighbour',async()=>{
  const changes = [], rack = new ClosePages(2,(pixels,i)=>changes.push([pixels,i]));
  const [a,b,c] = ['a','b','c'].map(name=>({expand:async()=>name}));
  rack.begin();
  rack.page(a,8);
  await rack.end(0);
  assert.ok(!rack.pending);
  rack.page(a,4);
  rack.page(b,5);
  await rack.end(10);
  assert.equal(changes.length,0);
  rack.begin();
  assert.equal(rack.page(a,9),0);
  rack.page(b,5);
  await rack.end(350);
  rack.begin();
  rack.page(b,2);
  rack.page(c,3);
  await rack.end(750);
  rack.begin();
  assert.deepEqual(changes,[['a',0],['b',1],['c',0]]);
  assert.equal(rack.page(b,4),1);
  assert.equal(rack.page(c,1),0);
  assert.equal(rack.page(a,6),undefined);
});

test('a late close-up cannot overwrite a new outfit after leaving the view',async()=>{
  let done;
  const rack = new ClosePages(1,()=>assert.fail('stale upload'));
  const actor = {expand:()=>new Promise(r=>done=r)};
  rack.page(actor,1);
  const pending = rack.end(0);
  rack.begin();
  done('old');
  await pending;
  assert.equal(rack.slots.size,0);
  rack.begin();
  const bad = {expand:async()=>{throw Error('decode');}};
  rack.page(bad,5);
  await rack.end(400);
  assert.ok(rack.bad.has(bad));
  assert.ok(!rack.busy);
});

test('only distant colour and shadow maps use the smaller Light grids',()=>{
  assert.deepEqual(distanceMaps(false),{coarse:4096,sun:4096,tree:256,step:1});
  assert.deepEqual(distanceMaps(true),{coarse:2048,sun:2048,tree:128,step:2});
  const source = Uint8Array.from({length:64},(_,i)=>i);
  const bytes = firstMip(source,4,4,4);
  const a = [0,11,12,13,0,19,20,21], b = [0,43,44,45,0,51,52,53];
  assert.deepEqual([...bytes],[...a,...b,...b,...b]);
  assert.equal(source[63],63);
  assert.throws(()=>firstMip(source,4,3),RangeError);
  assert.throws(()=>firstMip(source,4,4,1),RangeError);
});

test('pedestrian fabrics take on water faster than they dry, independent of frame time',()=>{
  assert.equal(moisture(null,2,0),1);
  assert.equal(moisture(null,-1,0),0);
  const soak = moisture(0,1,3);
  assert.ok(soak>.8 && soak<1);
  let many=0;
  for(let i=0;i<180;i++) many=moisture(many,1,1/60);
  assert.ok(Math.abs(soak-many)<1e-8);
  assert.equal(moisture(soak,1,0),soak);
  assert.ok(moisture(soak,0,3)>.7);
  assert.equal(moisture(soak,0,300),0);
});

test('opening links share a job for colour changes and preserve each geometry binding',()=>{
  const shape = o=>o.type;
  const mesh = (i,type='mesh',flags={})=>({type,material:{uuid:String(i),side:0,...flags}});
  const sky = mesh('sky'), bars = mesh('bike');
  const paint = Array.from({length:27},(_,i)=>mesh(i));
  const other = [mesh(27,'mesh',{side:2}),mesh(28,'mesh',{vertexColors:true}),
    mesh(29,'mesh',{defines:{LAND_EACH:''}}),mesh(0,'instanced')];
  const groups = openingLinks([sky,bars,bars],[...paint,...other,mesh(1),bars],shape);
  assert.deepEqual(groups.map(g=>g.length),[1,1,24,3,1,1,1,1]);
  assert.deepEqual(groups.flat(),[sky,bars,...paint,...other]);
  assert.deepEqual(openingLinks([],[],shape),[]);
});

test('both leads focus at conversation distance and relax when the customer leaves',()=>{
  for (const actor of [0,1]) {
    const cue = new Attention(), counter = {x:.15,z:-.84};
    for (let i=0;i<30;i++) cue.step(1/30,actor,0,0,0,0,0,[counter],true);
    const pose=gait({actor,t:1,attention:cue});
    assert.ok(Math.abs(1/(pose.face.focus+1/3)-Math.hypot(counter.x,counter.z))<.001);
    const blend=mix(pose,gait({t:1}),.5);
    assert.ok(Math.abs(blend.face.focus-pose.face.focus/2)<.00001);
    for (let i=0;i<34;i++) cue.step(1/30,actor,0,0,0,0,0,[],true);
    assert.ok(Math.abs(cue.focus)<.001);
    cue.reset();
    assert.equal(cue.focus,0);
  }
});

test('curls follow the crown in depth and share one rig with fixed roots',()=>{
  const p=Float32Array.of(-.09,.04,0, .09,.04,0, .09,.16,.01, -.09,.16,.01);
  const mesh=Uint16Array.of(0,1,2,2,3,0);
  const a=curlGeometry(p,mesh,mesh), b=curlGeometry(p,mesh,mesh);
  const {position,loose,skinIndex,skinWeight,aCoil}=a.attributes;
  assert.ok(position.count>24000 && position.count<65535);
  assert.deepEqual(position.array,b.attributes.position.array);
  assert.ok(position.array.every(Number.isFinite));
  assert.ok(a.index.array.every(v=>v<position.count));
  assert.ok(skinIndex.array.every(i=>i===0));
  let front=0, back=0;
  for(let i=0;i<position.count;i++) {
    assert.equal(skinWeight.getX(i),1);
    assert.equal(aCoil.getX(i),1);
    assert.ok(loose.getX(i)>=0 && loose.getX(i)<.6);
    if (i%66===0) assert.equal(loose.getX(i),0);
    if (i%66===65) assert.ok(loose.getX(i)>.3);
    if(position.getZ(i)<-.001) front++;
    if(position.getZ(i)>.005) back++;
  }
  assert.ok(front>250 && back>250);
  assert.equal(curlGeometry(p,[],[]),null);
  a.dispose(); b.dispose();
});
