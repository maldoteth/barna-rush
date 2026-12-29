// A living statue of the lower Rambla: a gentleman sprayed bronze from hat to shoes, on a box, with a tin for coins. The body is one of the crowd in src/people.
import { statue } from '../people/statue.js';
export const meta = {
  id: 'human_statue', name: 'Human statue',
  about: 'The living statues of the Rambla need a permit, and pitches are few. They keep to the harbour end of it, and never blink first.',
  kind: 'person', demo: {},
};
let bronze = null;
export async function build(k, detail) {
  const { rbox, box, cyl, lathe, put, THREE, hash, shade } = k, L = await statue('suit_man', { detail, pal: 1, pose: { t: 1, seed: 4, L: 'hip', R: 'stick', look: .35 }, has: ['stick'] }), Y = .46;
  bronze ||= new THREE.MeshStandardMaterial({ color: 0x9a7440, metalness: .62, roughness: .46, side: THREE.DoubleSide }); bronze.name = 'living-bronze';
  const body = L.map(p => { const geo = p.geo.clone(); geo.translate(0, Y, 0); const n = geo.attributes.position.count, c = new Float32Array(n * 3).fill(1); for (let i = 0; i < n; i++) { const g = .8 + .3 * hash(Math.round(geo.attributes.position.getX(i) * 120), Math.round(geo.attributes.position.getY(i) * 90)); c[i * 3] = g; c[i * 3 + 1] = g * .98; c[i * 3 + 2] = g * .92; } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); const mat = bronze.clone(); mat.vertexColors = true; if (p.mat.normalMap) { mat.normalMap = p.mat.normalMap; } return { geo, mat }; });
  // hat: a bowler of the same metal, set on the head; the box; the tin
  const box3 = new THREE.Box3(); for (const p of body) { p.geo.computeBoundingBox(); box3.union(p.geo.boundingBox); } const top = box3.max.y, head = body[0].geo.attributes.position; let hx = 0, hz = 0, n = 0; for (let i = 0; i < head.count; i++) if (head.getY(i) > top - .1) { hx += head.getX(i); hz += head.getZ(i); n++; } hx /= n; hz /= n;
  const hat = put(lathe([[0, .13], [.045, .126], [.082, .1], [.095, .05], [.098, .008], [.135, .0], [.15, .014], [.146, .018], [.13, .008], [.09, .012]].reverse(), 0x8a6838, detail ? 10 : 26), { at: [hx, top - .085, hz], scale: [1, 1, 1.12] });
  return { parts: { gold: [hat], paint: [rbox(.62, .42, .5, .015, 0x3a2f26, 0, .21, 0), rbox(.68, .04, .56, .012, 0x6f5630, 0, .44, 0), rbox(.68, .05, .56, .012, 0x6f5630, 0, .025, 0)], metal: [lathe([[0, .002], [.075, .002], [.085, .1], [.081, .1], [.071, .008], [0, .008]], 0xaeb2b5, detail ? 9 : 20, -.12, 0, -.52), ...(detail ? [] : Array.from({ length: 7 }, (_, i) => cyl(.0115, .0115, .0022, i % 3 ? 0xc9a85a : 0xb87a4a, 10, -.12 + (hash(i, 1) - .5) * .09, .011 + i * .0016, -.52 + (hash(i, 2) - .5) * .09)))] }, extra: body };
}
