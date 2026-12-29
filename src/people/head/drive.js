/** Moves a head of mesh.js (whole person, 80 bones, the library's own shapes) by a score of motion.js:
 *   const h = head('berta', { renderer }); scene.add(h.root); await h.ready;  const body = drive(h);
 *   const ana = actor({ ...body.score, places: { you: { at: body.toOwn([x, y, z]), face: true } }, mood, do, look, arms, say });
 *   every frame: body.show(ana, t, { seat: .475, table: .74 }); */
import * as THREE from 'three';
import { embody } from './body.js';
import { direction } from './gaze.js';
import { HAND_BONES } from './hands.js';
import { PAIRS, SINGLES } from './shapes.js';

/** Our movements told in the shapes of the library, which are uneven: some hardly act, some act on the wrong thing. `Side` becomes Left or Right. */
const RECIPE = {
  browDown: { browDownSide: 1 }, browInnerUp: { browInnerUp: .31 }, browOuterUp: { browOuterUpSide: 1.25 }, cheekPuff: { cheekPuff: .4 }, cheekSquint: { cheekSquintSide: .7, eyeSquintSide: .35 },
  eyeBlink: { eyeBlinkSide: 1 }, eyeLookDown: { eyeLookDownSide: 1, eyeBlinkSide: .55 }, eyeLookIn: { eyeLookInSide: 1 }, eyeLookOut: { eyeLookOutSide: 1 }, eyeLookUp: { eyeLookUpSide: 1 }, eyeSquint: { eyeSquintSide: .6 }, eyeWide: { eyeWideSide: .6 },
  jawForward: { jawForward: 1 }, jawLeft: { jawLeft: 1 }, jawRight: { jawRight: 1 }, jawOpen: { jawOpen: 1.9 }, mouthClose: { mouthClose: 1.9 },
  mouthDimple: { mouthDimpleSide: 1.1 }, mouthFrown: { mouthFrownSide: .9 }, mouthFunnel: { mouthFunnel: 1.2 }, mouthLeft: { mouthLeft: 1.6 }, mouthRight: { mouthRight: 1.6 }, mouthLowerDown: { mouthLowerDownSide: .9 }, mouthPress: { mouthPressSide: 1 }, mouthPucker: { mouthPucker: 1.9 },
  mouthRollLower: { mouthRollLower: 1 }, mouthRollUpper: { mouthRollUpper: 1 }, mouthShrugLower: { mouthShrugLower: .6 }, mouthShrugUpper: { mouthShrugUpper: .5 }, mouthSmile: { smileSide: .95, mouthSmileSide: .35 }, mouthStretch: { smileSide: .22, mouthUpperUpSide: .30, mouthLowerDownSide: .42 }, mouthUpperUp: { mouthUpperUpSide: 1 }, noseSneer: { noseSneerSide: 1.15 },
};
/** Bones of pose.js by the library's names. */
const BONES = { Pelvis: 0, Spine: 1, Spine1: 2, Spine2: 3, Neck: 4, Head: 5 };
['L', 'R'].forEach((side, r) => {
  ['Clavicle', 'UpperArm', 'Forearm', 'Hand'].forEach((part, i) => { BONES[`${side} ${part}`] = 6 + 4 * r + i; });
  ['Thigh', 'Calf', 'Foot', 'Toe0'].forEach((part, i) => { BONES[`${side} ${part}`] = 14 + 4 * r + i; });
  for (let f = 1; f < 5; f++) ['', '1'].forEach((k, q) => { BONES[`${side} Finger${f}${k}`] = 30 + 8 * r + 2 * (f - 1) + q; });
});
/** The way arms hang in pose.js, left side: shoulder to elbow, elbow to wrist, wrist to knuckles. */
const HANGING = [[-.054, -.2336, .0048], [-.0304, -.2122, -.0529], [-.0063, -.0908, -.0165]];

const V = (...p) => new THREE.Vector3(...p), sides = [['_L', 'Left'], ['_R', 'Right']];

/** Weights by our names -> weights by the library's. The lids' following of the gaze is left to the head itself. */
export function toLibrary(face) {
  const out = {}, put = (recipe, weight, side) => { for (const [name, k] of Object.entries(recipe)) if (!name.startsWith('eyeLook')) { const key = name.replace('Side', side); out[key] = (out[key] || 0) + k * weight; } };
  for (const name of PAIRS) for (const [end, side] of sides) if (face[name + end]) put(RECIPE[name], face[name + end], side);
  for (const name of SINGLES) if (face[name]) put(RECIPE[name], face[name], '');
  for (const name in face) if (name.startsWith('viseme_')) out[name] = face[name];
  return out;
}

/** Millimetres by which each of our movements opens (+) or shuts (-) lips and lids of this very head, for fit(). */
export function gapsOf(h) {
  const moves = h.S.moves, rest = h.rest, count = h.S.c.move ?? h.S.c.skin, shift = {};
  for (const name in moves) { const d = new Float32Array(count * 3), { id, d: by } = moves[name]; for (let i = 0; i < id.length; i++) if (id[i] < count) for (let k = 0; k < 3; k++) d[id[i] * 3 + k] = by[i * 3 + k]; shift[name] = d; }
  const size = (name, i) => Math.hypot(shift[name][i * 3], shift[name][i * 3 + 1], shift[name][i * 3 + 2]), all = Array.from({ length: Math.min(count, h.S.c.skin) }, (_, i) => i), at = (i, k, name) => rest[i * 3 + k] + (name ? shift[name][i * 3 + k] : 0);
  const pairs = (A, B, name, near) => A.flatMap(a => { let best = -1, d = near; for (const b of B) { const e = Math.hypot(at(a, 0, name) - at(b, 0, name), at(a, 1, name) - at(b, 1, name), at(a, 2, name) - at(b, 2, name)); if (e < d) { d = e; best = b; } } return best < 0 ? [] : [[a, best]]; });
  const mouth = all.filter(i => Math.abs(rest[i * 3]) < .022 && rest[i * 3 + 1] < -.03 && size('mouthClose', i) + size('mouthRollUpper', i) + size('mouthRollLower', i) > .001), jaw = i => -shift.jawOpen[i * 3 + 1];
  const lips = pairs(mouth.filter(i => jaw(i) < .0032), mouth.filter(i => jaw(i) > .0095), null, .004), lids = sides.map(([, side]) => { const blink = 'eyeBlink' + side; return pairs(all.filter(i => -shift[blink][i * 3 + 1] > .004), all.filter(i => size(blink, i) < .003 && size('eyeSquint' + side, i) > .0002), blink, .0025); });
  const mean = (name, list) => list.reduce((s, [a, b]) => s + shift[name][a * 3 + 1] - shift[name][b * 3 + 1], 0) / (list.length || 1) * 1000, told = (recipe, side, list) => Object.entries(recipe).reduce((s, [name, k]) => { const key = name.replace('Side', side); return s + (shift[key] ? k * mean(key, list) : 0); }, 0);
  const gaps = { lips: {}, lids: {}, open: 0, pairs: [lips.length, ...lids.map(l => l.length)] };
  for (const name of PAIRS) sides.forEach(([end, side], k) => { gaps.lips[name + end] = told(RECIPE[name], side, lips); gaps.lids[name + end] = told(RECIPE[name], side, lids[k]); });
  for (const name of SINGLES) { gaps.lips[name] = told(RECIPE[name], '', lips); gaps.lids[name] = 0; }
  for (const name in shift) if (name.startsWith('viseme_')) gaps.lips[name] = mean(name, lips);
  gaps.open = lids.reduce((s, list, k) => { const blink = 'eyeBlink' + sides[k][1]; return s + list.reduce((q, [a, b]) => q + (at(a, 1) - at(b, 1)) - (at(a, 1, blink) - at(b, 1, blink)), 0) / (list.length || 1) * 500; }, 0);
  return gaps;
}

/** h: a head of mesh.js that is ready. -> { score: what actor() needs to know of this body, show(actor, t, { seat, table, seed, more: what solve() of pose.js takes besides }), toOwn(point of the world), M } */
export function drive(h) {
  const list = h.d.meta.bones, rests = new Map(list.map(b => [b[0], new THREE.Matrix4().set(b[2], b[5], b[8], b[11], b[3], b[6], b[9], b[12], b[4], b[7], b[10], b[13], 0, 0, 0, 1)])), place = name => V().setFromMatrixPosition(rests.get(name));
  const J = [], hung = new Map(), hands = [];
  for (const [name, k] of Object.entries(BONES)) if (k < 22) J[k] = place(name);
  ['L', 'R'].forEach((side, r) => {
    const o = 6 + 4 * r, rest = [J[o + 1], J[o + 2], J[o + 3]].map(p => p.clone()), knuckles = [1, 2, 3, 4].reduce((s, f) => s.add(place(`${side} Finger${f}`)), V()).multiplyScalar(.25), way = HANGING.map(([x, y, z]) => V(r ? -x : x, y, z).normalize()), next = [rest[1], rest[2], knuckles];
    const turns = rest.map((p, i) => new THREE.Quaternion().setFromUnitVectors(next[i].clone().sub(p).normalize(), way[i])), after = [rest[0]];
    for (let i = 0; i < 2; i++) after.push(after[i].clone().add(rest[i + 1].clone().sub(rest[i]).applyQuaternion(turns[i])));
    ['UpperArm', 'Forearm', 'Hand'].forEach((part, i) => { J[o + 1 + i] = after[i]; hung.set(o + 1 + i, new THREE.Matrix4().makeTranslation(after[i]).multiply(new THREE.Matrix4().makeRotationFromQuaternion(turns[i])).multiply(new THREE.Matrix4().makeTranslation(rest[i].clone().negate()))); });
    const hand = hung.get(o + 3), fingers = [1, 2, 3, 4].map(f => ['', '1'].map(k => place(`${side} Finger${f}${k}`).applyMatrix4(hand))), axis = fingers[3][0].clone().sub(fingers[0][0]).normalize();
    for (let k = 0; k < 8; k++) hung.set(30 + 8 * r + k, hand);
    hands.push({ axis: (r ? axis.negate() : axis).toArray(), fingers: fingers.map(f => f.map(p => p.toArray())) });
  });
  const mid = h.mid.toArray(), eyes = [...h.d.eyes].sort((a, b) => a.c[0] - b.c[0]).map(e => e.c.map((v, k) => v + mid[k])), middle = (hand, q) => [0, 1, 2].map(i => hand.fingers.reduce((s, f) => s + f[q][i], 0) / 4);
  const body = { J: J.map(p => p.toArray()), H: h.d.meta.height || 1.05 * mid[1] + .02, eyes, fing: hands.map(hand => [middle(hand, 0), middle(hand, 1), hand.axis]) }, M = new Float32Array(HAND_BONES * 12), gaps = gapsOf(h);
  const wanted = new Map(), bone = (k, out) => { const o = k * 12; return out.set(M[o], M[o + 1], M[o + 2], M[o + 3], M[o + 4], M[o + 5], M[o + 6], M[o + 7], M[o + 8], M[o + 9], M[o + 10], M[o + 11], 0, 0, 0, 1); }, A = new THREE.Matrix4(), S0 = new THREE.Matrix4(), S = V();
  for (const b of list) wanted.set(b[0], rests.get(b[0]).clone());

  function show(actor, t, { seat = 0, table = 0, seed = 1, more } = {}) {
    const now = actor.at(t);
    embody(body, hands, now.pose, M, { t, seat, table, seed, more });
    const seen = actor.see(now, M);
    for (const [name, parent] of list) {
      const k = BONES[name], q = h.bones[name], up = parent < 0 ? null : wanted.get(list[parent][0]);
      if (k === undefined) { q.updateMatrix(); const w = wanted.get(name); if (up) w.multiplyMatrices(up, q.matrix); else w.copy(q.matrix); continue; }
      const w = bone(k, wanted.get(name));
      if (hung.has(k)) w.multiply(hung.get(k));
      w.multiply(rests.get(name));
      A.copy(w);
      if (up) A.premultiply(S0.copy(up).invert());
      A.decompose(q.position, q.quaternion, S);
    }
    h.root.updateMatrixWorld(true);
    bone(5, A).premultiply(h.root.matrixWorld);
    const points = seen.eyes.map((e, k) => { const d = direction(e); return V(...eyes[k].map((v, i) => v + d[i] * 1.5)).applyMatrix4(A); });
    h.set(null).set(toLibrary(seen.face)).look(...(h.d.eyes[0].c[0] < 0 ? points : points.reverse())).tick();
    return { now, seen };
  }
  return { score: { eyes, gaps, visemes: true }, show, M, hands, body, toOwn: point => { h.root.updateWorldMatrix(true, false); return h.root.worldToLocal(V(...point)).toArray(); } };
}
