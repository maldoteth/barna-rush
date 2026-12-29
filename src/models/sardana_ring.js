// Ten people dancing a sardana, hands joined and held high, bags in a heap in the middle. The bodies are those of the crowd in src/people, in their simpler shape.
import { statue } from '../people/statue.js';
export const meta = {
  id: 'sardana_ring', name: 'Sardana',
  about: 'Anyone may join the ring, but never between a man and the woman on his right. The counting is the hard part.',
  kind: 'person', demo: {},
};
const WHO = ['old_woman', 'polo_man', 'dress_woman', 'old_man', 'linen_woman', 'chore_man', 'old_woman', 'office_man', 'shopper_woman', 'dad'], R = 1.8;
export async function build(k, detail) {
  const { put, rbox, hash, cyl, THREE } = k, joints = {}, far = detail > 0;
  await Promise.all(WHO.map(async (id, i) => { const L = await statue(id, { detail: far ? 2 : 1, pal: (i * 3 + 1) % 4, seed: i * 17, pose: { t: i, seed: i * 1.7 + 1, L: 'ring', R: 'ring', stoop: 0 } }), a = i / WHO.length * Math.PI * 2; joints['p' + i] = { at: [0, 0, 0], extra: L.map(p => { const g = p.geo.clone(); g.applyMatrix4(new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().makeTranslation(0, 0, R))); return { geo: g, mat: p.mat }; }) }; }));
  const heap = [[0, .13, 0, .34, .26, .16, 0x8a5a38], [.24, .1, .1, .28, .2, .14, 0x2f4a5c], [-.2, .11, .14, .3, .22, .15, 0x7c2f3a], [.04, .09, -.24, .32, .18, .18, 0xc9b48a]].map(([x, y, z, w, h, d, c], i) => rbox(w, h, d, .03, c, x, y, z, 0, i * .9, 0));
  return { parts: { leather: heap, cloth: [cyl(.13, .14, .1, 0xd8bd86, far ? 8 : 16, -.12, .29, .02)] }, joints,
    /** Two steps one way, two back, and on the long steps everybody rises on the toes. */
    animate(J, t) { const b = t * 1.83, long = Math.sin(b * .098) > 0 ? 1 : 0, q = b % 4, sway = (q < 2 ? q : 4 - q) - 1; for (let i = 0; i < WHO.length; i++) { const p = J['p' + i]; p.rotation.y = sway * .075 + Math.sin(b * .05) * .6; p.position.y = Math.abs(Math.sin(b * Math.PI + i * .04)) * (.018 + long * .05); } } };
}
