import { Texture, Vector2, Vector3 } from 'three';
import { turned } from './entrance.js';
import { FIRMS, level } from './plan.js';
import { cast } from './people-cast.js';
import { voices } from './people-voice.js';

const ANGLES = { enginy: -.81, 'delfos-energy': Math.PI / 12 };
/** Metres: the hosts of a storey this far above or below are fetched, for one may take the stairs to them; a coworker this near may be spoken to in a moment; one further than this is out of mind. */
const NEXT_STOREY = 4.6, NEAR = 4.5, GONE = 14;
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const faceOf = p => (p.gym && cast[p.part].gym) || cast[p.part].face;
const idle = p => p?.gaze != null ? 'type' : 'rest';

const rest = () => new Promise(resolve => setTimeout(resolve, 16));

/** Gives the graphics card the pictures of somebody band by band, a million points a frame: a whole one of 2048 by 2048 holds up the game for longer than two frames. */
async function upload(root, renderer) {
  const pictures = new Set(), at = new Vector2();
  root.traverse(({ material }) => {
    for (const m of [material ?? []].flat()) for (const v of [...Object.values(m), ...Object.values(m.uniforms ?? {}).map(u => u.value)]) if (v?.isTexture && v.image && !v.isRenderTargetTexture) pictures.add(v);
  });
  for (const picture of pictures) {
    const { image, source } = picture, { width, height } = image, band = Math.floor(2 ** 20 / width), whole = !(image instanceof ImageBitmap) || height <= band;
    source.dataReady = whole;
    renderer.initTexture(picture);
    source.dataReady = true;
    const { generateMipmaps } = picture;
    for (let y = 0; !whole && y < height; y += band) {
      const part = new Texture(await createImageBitmap(image, 0, y, width, Math.min(band, height - y), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }));
      picture.generateMipmaps = generateMipmaps && y + band >= height;
      renderer.copyTextureToTexture(part, picture, null, at.set(0, y));
      part.image.close();
      await rest();
    }
    await rest();
  }
}

/** Where the camera stands for a talk, or nothing if there is no room. Somebody in a chair cannot turn round, so it never goes further than 57 degrees from their front. */
function portrait(house, p, eye) {
  const F = house.foot, portrait = innerWidth < innerHeight, compact = innerWidth < 900 && innerHeight >= 500;
  const counter = p.mark === 'barista' || p.mark === 'barista2';
  const angle = counter ? Math.PI : ANGLES[p.firm?.id];
  let yaw = angle == null ? Math.atan2(p.x - F.pos.x, F.pos.z - p.z) : turned(angle);
  if (p.sit) {
    const front = p.yaw + Math.PI, side = Math.atan2(Math.sin(yaw - front), Math.cos(yaw - front));
    yaw = front + Math.max(-1, Math.min(1, side));
  }
  const sx = Math.sin(yaw), sz = -Math.cos(yaw), y = house.y + level(p.storey).y + eye;
  const d = Math.min(counter ? .7 : 1.04, house.floors.room(p.x, y, p.z, -sx, -sz, 1.12) - .035);
  if (d < .5) return;
  const shift = compact ? 0 : .105 * innerWidth / innerHeight;
  return {
    from: [p.x - sx * d, y + .036, p.z - sz * d],
    at: [p.x - sz * shift, y - (portrait ? .28 : compact ? .25 : .107), p.z + sx * shift],
    fov: 2 * Math.atan((portrait ? .58 : .417) / d) * 180 / Math.PI,
    width: innerWidth, height: innerHeight,
  };
}

/**
 * People with a face of their own among the figures of the crowd. The five hosts are never figures: they are there as soon as their face is, and stay for as long as one is on their storey.
 * Anybody else changes from figure to face only out of the picture or behind a dark veil. One face stands in one place at a time.
 */
export function closeUp(house) {
  const F = house.foot, eye = new Vector3(), screen = new Vector3(), voice = voices(house), slots = new Map();
  let speaker, shot, card, clock = 0, ended = false, serving = false;
  const waiting = [];

  const floorOf = p => house.y + level(p.storey).y;
  const dark = () => +getComputedStyle(house.veil).opacity > .97;
  /** Whether any of a person, .45 m to each side, can stand between the left and the right edge of the picture. */
  function inPicture(p, camera) {
    screen.set(p.x, floorOf(p) + 1, p.z).applyMatrix4(camera.matrixWorldInverse);
    return -screen.z > -.45 && Math.abs(screen.x) - .45 < Math.max(-screen.z, .1) * 1.05 / camera.projectionMatrix.elements[0];
  }

  async function load(slot) {
    let actor;
    try {
      const [{ Actor }, { face }] = await Promise.all([import('../play/interview/actors.js'), import('../people/face.js')]);
      if (slot.gone) return;
      actor = await Actor.load(slot.id, { face, seed: slot.seed, mood: 'warm, quick' });
      if (slot.gone) return;
      await rest();
      actor.do('rest');
      actor.settle(.7);
      await rest();
      await upload(actor.root, house.G.renderer);
      if (slot.gone) return;
      actor.person.paint(house.G.renderer);
      await house.G.firsts.ready(actor.root, house.scene);
      if (slot.gone) return;
      slot.actor = actor;
      actor = null;
    } catch (error) {
      slot.failed = true;
      console.warn('Norrsken conversation', slot.id, error);
    } finally { actor?.dispose(); }
  }
  /** The slot of a face. One at a time is loaded, for two made in the same moment would hold up a picture; whoever is wanted `first` goes before all who wait. */
  function slotOf(id, seed, first) {
    let slot = slots.get(id);
    if (!slot) {
      slot = { id, seed, until: 0, still: 0, turn: slots.size };
      slot.loaded = new Promise(resolve => { slot.done = resolve; });
      slots.set(id, slot);
      waiting.push(slot);
      serve();
    }
    const place = waiting.indexOf(slot);
    if (first && place > 0) waiting.unshift(...waiting.splice(place, 1));
    return slot;
  }
  async function serve() {
    if (serving) return;
    serving = true;
    while (waiting.length) {
      const slot = waiting.shift();
      if (!slot.gone) await load(slot);
      slot.done();
    }
    serving = false;
  }
  function drop(slot) {
    slot.gone = true;
    slot.actor?.dispose();
    slots.delete(slot.id);
  }

  function release() {
    if (shot && F.shot === shot) F.shot = null;
    shot = speaker = null;
  }
  function focus(p) {
    if (ended) return;
    if (speaker !== p) release();
    speaker = p;
    slotOf(faceOf(p), p.n + 9, true).person = p;
  }
  /** Fetches faces that will be wanted in a moment. Resolves when they are there, or after `patience` milliseconds. */
  function fetch(faces, patience) {
    const wait = new Promise(resolve => setTimeout(resolve, patience));
    return Promise.race([wait, Promise.all(faces.map(id => {
      const slot = slotOf(id, 9, true);
      slot.until = clock + 12;
      return slot.loaded;
    }))]);
  }
  const expect = id => fetch(FIRMS.filter(f => f.level === id).map(f => cast[f.id].face), 2500);
  const dress = (p, gym) => fetch([faceOf({ ...p, gym })], 2500);

  function blink(slot) {
    if (slot.cutting || house.busy) return;
    slot.cutting = true;
    const p = slot.person;
    house.fade(() => { slot.cut = p; }).finally(() => { slot.cutting = false; });
  }
  /** Lets the actor of a slot take the place of the figure it is meant for, if nobody can see that happen. */
  function move(slot, present, camera) {
    const { person: p, shown, actor } = slot;
    const watched = inPicture(p, camera) || (present.has(shown) && inPicture(shown, camera));
    if (watched && slot.cut !== p && !dark()) {
      if (speaker === p || (p.firm && distance(p, F.pos) < NEAR)) blink(slot);
      return;
    }
    actor.place(p.x, p.z, p.yaw * 180 / Math.PI, p.sit, p.gaze != null ? .738 : 0);
    actor.root.position.y = floorOf(p);
    actor.look = slot.looks = null;
    house.scene.add(actor.root);
    slot.shown = p;
    slot.cut = null;
    actor.do(speaker === p ? 'talk' : idle(p));
    actor.settle(.5);
  }

  /** Turns, shows and moves the actor of a slot. Someone far away moves in every second or fourth picture only. */
  function frame(slot, camera, dt) {
    const { actor, shown: p } = slot, talking = speaker === p, d = distance(p, F.pos);
    if (talking && (!shot || shot.width !== innerWidth || shot.height !== innerHeight)) {
      shot = portrait(house, p, actor.headAt().y - actor.root.position.y);
      if (shot) {
        F.shot = shot;
        F.blend = null;
      }
    }
    if (talking && shot) {
      eye.fromArray(shot.from);
      const { sun } = house.stage, dx = eye.x - shot.at[0], dz = eye.z - shot.at[2];
      sun.position.set(p.x + dx * 10 - dz * 5, eye.y + 6, p.z + dz * 10 + dx * 5);
      F.bike.hero.show(false);
    } else eye.set(F.pos.x, F.y + 1.63, F.pos.z);
    const looks = talking || d < (p.sit ? 2.6 : 5);
    if (looks !== slot.looks) actor.look = (slot.looks = looks) ? eye : null;
    const target = Math.atan2(eye.x - p.x, p.z - eye.z), turn = Math.atan2(Math.sin(target - p.yaw), Math.cos(target - p.yaw));
    const facing = talking || (!p.sit && d < 2.6) ? p.yaw + (p.sit ? Math.max(-.45, Math.min(.45, turn)) : turn) : p.yaw;
    const gap = facing + actor.root.rotation.y;
    actor.root.rotation.y -= Math.atan2(Math.sin(gap), Math.cos(gap)) * (talking ? 1 : 1 - Math.exp(-8 * dt));
    const range = distance(p, camera.position);
    actor.root.visible = talking || (inPicture(p, camera) && range > .58);
    if (!actor.root.visible) return;
    actor.far(talking ? 1 : range / 2);
    slot.still += dt;
    if (++slot.turn % (talking || d < 6 ? 1 : d < 16 ? 2 : 4)) return;
    actor.update(Math.min(slot.still, .1));
    slot.still = 0;
  }

  /** Prepare one coworker and one member of staff before they enter the picture. Keep cups in their owners' hands. */
  function approach(near, friend) {
    if (speaker) return [];
    let coworker, staff, seatRange = 9, deskRange = GONE;
    for (const p of near) {
      if (p.firm || p === friend || p.has.length) continue;
      const d = distance(p, F.pos) - (slots.get(faceOf(p))?.person === p ? 1.5 : 0);
      if (p.mark && d < deskRange) {
        staff = p;
        deskRange = d;
      } else if (!p.mark && d < seatRange) {
        coworker = p;
        seatRange = d;
      }
    }
    return [staff, coworker];
  }

  /**
   * people: everybody on the storeys in sight; near: those on the visitor's own; friend: who came along for a break.
   * Returns who must not be drawn as a figure.
   */
  function draw({ people, near, friend }, camera, dt) {
    clock += dt;
    if (speaker && (!F.ask.now?.chat || !near.includes(speaker))) release();
    const present = new Set(people), wanted = new Set();
    const nearby = approach(near, friend);
    for (const f of FIRMS) if (Math.abs(level(f.level).y - F.y + house.y) < NEXT_STOREY) wanted.add(slotOf(cast[f.id].face, 9));
    for (const p of [...people.filter(p => p.firm && slots.has(faceOf(p))), ...nearby, friend, speaker]) {
      if (!p) continue;
      const slot = slotOf(faceOf(p), p.n + 9, p === speaker || nearby.includes(p));
      if (!p.firm || p === speaker || p === friend) wanted.add(slot);
      const held = present.has(slot.person) && (slot.person === speaker || slot.person === friend);
      if (p === speaker || (!held && (present.has(p) || !present.has(slot.person)))) slot.person = p;
    }
    const actors = new Set();
    for (const slot of [...slots.values()]) {
      const { actor, shown } = slot;
      if (!wanted.has(slot) && clock > slot.until && (!present.has(shown) || (distance(shown, F.pos) > GONE && !inPicture(shown, camera)))) {
        drop(slot);
        continue;
      }
      if (!actor) continue;
      if (slot.person !== shown && present.has(slot.person)) move(slot, present, camera);
      if (present.has(slot.shown)) {
        actors.add(slot.shown);
        frame(slot, camera, dt);
      } else actor.root.visible = false;
    }
    for (const p of people) if (p.firm && !slots.get(faceOf(p))?.failed) actors.add(p);

    const slot = speaker && slots.get(faceOf(speaker)), actor = slot && slot.shown === speaker ? slot.actor : null;
    if (card !== F.ask.now) {
      card = F.ask.now;
      for (const slot of slots.values()) {
        slot.actor?.hush();
        slot.actor?.do(slot.actor === actor ? 'talk' : idle(slot.shown));
      }
    }
    voice.follow(actor, !!slot && !actor && !slot.failed, dt);
    return actors;
  }
  /** Whether somebody is there to talk to. */
  const there = p => !p.firm || slots.get(faceOf(p))?.shown === p || slots.get(faceOf(p))?.failed;

  function leave() {
    ended = true;
    release();
    voice.leave();
    for (const slot of [...slots.values()]) drop(slot);
  }
  return { focus, expect, dress, draw, there, leave };
}
