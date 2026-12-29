// Real heads on our people: `await crown(ana, 'berta')` takes head, eyes and hair off a person of src/people/face.js and seats a head of the library (src/people/head/mesh.js, docs/HEADS.md) in their place. Body, clothes, hands, glasses, poses and every word of Face.set() stay as they are.
import * as THREE from 'three';
import { head } from './head/mesh.js';
const cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, smooth = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** What an old word of the face is in the movements of the library: [[movement, how much], ...]. */
const WORDS = {
  jaw: [['jawOpen', .62]], wide: [['mouthStretch', .45], ['mouthDimple', .2]], round: [['mouthPucker', .55], ['mouthFunnel', .45]], press: [['mouthPress', .40], ['mouthRollLower', .22], ['mouthRollUpper', .16]],
  smileL: [['mouthSmileLeft', .95], ['mouthDimpleLeft', .2], ['cheekSquintLeft', .4]], smileR: [['mouthSmileRight', .95], ['mouthDimpleRight', .2], ['cheekSquintRight', .4]], sad: [['browInnerUp', 1.0], ['mouthFrown', .16], ['mouthShrugLower', .30]], grin: [['mouthUpperUp', .25]],
  browL: [['browOuterUpLeft', 1.0], ['browInnerUp', .10]], browR: [['browOuterUpRight', 1.0], ['browInnerUp', .10]], frown: [['browDown', .7]], blinkL: [['eyeBlinkLeft', 1]], blinkR: [['eyeBlinkRight', 1]], open: [['eyeWide', .30]], squint: [['eyeSquint', .6]],
};
const HEAD = 5 * 16, CHEST = 3 * 16;

/** The body's own neck goes, its hands stay: skin of the clothes' mesh above the collar bones. */
function neckless(cloth, from) {
  const g = cloth.geometry.clone(), I = g.index.array, P = g.attributes.position, slot = g.attributes.slot, keep = []; for (let t = 0; t < I.length; t += 3) { const own = [I[t], I[t + 1], I[t + 2]]; if (!own.every(i => slot.getX(i) === 1 && P.getY(i) > from && Math.abs(P.getX(i)) < .16)) keep.push(...own); }
  g.setIndex(keep); cloth.geometry = g;
}
/** Leaves out the triangles of a part of the library whose three points all lie where `gone(x, y, z)` says; places are told from the middle between the eyes. */
function trim(g, gone) { const I = g.index.array, P = g.attributes.position, keep = []; for (let t = 0; t < I.length; t += 3) if (![0, 1, 2].every(k => gone(P.getX(I[t + k]), P.getY(I[t + k]), P.getZ(I[t + k])))) keep.push(I[t], I[t + 1], I[t + 2]); g.setIndex(keep); }
/** face: a loaded person of face.js. id: a person of the library. o: { renderer, size, look: changes to head/looks.js, calm: how far the lids sink over the iris (0), glasses: metres they move forward, arms: how wide their arms stand behind the hinges (1), bare: how far below the eyes the skin ends under the collar (.17), lock: [left, right, up], a strand that hangs into the face and goes }. */
export async function crown(face, id, o = {}) {
  await face.ready; const h = head(id, { renderer: o.renderer, look: o.look }), eyes = face.d.b.eyes, middle = new THREE.Vector3(...[0, 1, 2].map(k => (eyes[0][k] + eyes[1][k]) / 2)), size = o.size ?? 1; await h.ready; face.library = h;
  for (const m of [...face.children]) if (['face-skin', 'face-mouth', 'face-eye', 'face-hair'].includes(m.name)) m.removeFromParent(); for (const k of ['skin', 'mouth', 'eye', 'hair']) face.mats[k] = [];
  h.parts.body.visible = false; trim(h.near, (x, y) => y < -(o.bare ?? .17)); if (o.lock) trim(h.parts.hair.geometry, (x, y, z) => x > o.lock[0] && x < o.lock[1] && y < o.lock[2] && z < 0); neckless(face.children.find(m => m.name === 'face-cloth'), face.d.b.J[4][1] - .10); h.root.scale.setScalar(size); face.add(h.root);
  if (o.glasses) for (const m of face.children) if (m.name === 'face-frame' || m.name === 'face-lens') { const g = m.geometry = m.geometry.clone().translate(...o.glasses), P = g.attributes.position; let front = 1; for (let i = 0; i < P.count; i++) front = Math.min(front, P.getZ(i)); if (o.arms) for (let i = 0; i < P.count; i++) P.setX(i, P.getX(i) * (1 + (o.arms - 1) * smooth(front + .012, front + .05, P.getZ(i)))); }
  const neck = h.bones.Neck, skull = h.bones.Head, A = new THREE.Matrix4(), B = new THREE.Matrix4(), chest = new THREE.Quaternion(), turn = new THREE.Quaternion(), half = new THREE.Quaternion(), place = new THREE.Vector3(), aim = new THREE.Vector3(), none = new THREE.Quaternion();
  const bend = (bone, q) => { const u = bone.userData; bone.quaternion.copy(u.up).invert().multiply(q).multiply(u.w); };
  /** The library's chest goes with ours and its head with ours; the neck between them takes half of the turn. */
  const seat = () => {
    const M = face.skeleton.boneMatrices; A.fromArray(M, HEAD); chest.setFromRotationMatrix(B.fromArray(M, CHEST)); turn.setFromRotationMatrix(A).premultiply(half.copy(chest).invert()); half.copy(none).slerp(turn, .45); bend(neck, half); bend(skull, turn.premultiply(half.invert()));
    h.root.quaternion.copy(chest); h.root.position.set(0, 0, 0); face.updateMatrixWorld(true); place.set(0, 0, 0).applyMatrix4(h.skull.matrixWorld).applyMatrix4(B.copy(face.matrixWorld).invert()); h.root.position.copy(middle).applyMatrix4(A).sub(place); h.root.updateMatrixWorld(true);
  };
  const moves = face.d.j.moves, apply = face.apply.bind(face), names = {}; for (const k in WORDS) names[k] = WORDS[k].flatMap(([m, v]) => h.S.moves[m] ? [[m, v]] : ['Left', 'Right'].map(s => [m + s, v]));
  face.apply = () => {
    apply(); seat(); const W = {}, add = (k, v) => W[k] = (W[k] || 0) + v; moves.forEach((word, i) => { const v = face.weights[i]; if (v) for (const [m, k] of names[word] || []) add(m, v * k); }); for (const [k, v] of Object.entries(face.more || {})) add(k[0].toLowerCase() + k.slice(1), v); if (o.calm) for (const s of ['Left', 'Right']) add('eyeBlink' + s, o.calm * (1 - cl(W['eyeBlink' + s] || 0)));
    for (const k in W) W[k] = cl(W[k], 0, k.startsWith('eyeBlink') ? 1 : 1.4); h.set(null); h.set(W); if (face.meet) aim.copy(face.meet); else { const n = face.now, y = (n.lookX + face.dart[0]) * .5, x = (n.lookY + face.dart[1]) * .36; aim.set(Math.sin(y) * Math.cos(x), Math.sin(x), -Math.cos(y) * Math.cos(x)).multiplyScalar(3).applyMatrix4(h.skull.matrixWorld); } h.look(aim); h.tick();
  }; const dispose = face.dispose.bind(face); face.dispose = () => { h.dispose(); dispose(); }; face.apply(); return face;
}
