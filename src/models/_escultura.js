// Shared by the statues and sculptures of the street: figures cast from the freely licensed scans of src/credits, plinths, and rust.
export const BRONZE = 0x3b3226, VERDIGRIS = 0x5f7f70, MARBLE = 0xd2cdc0, GRANITE = 0x8f8b84, SANDSTONE = 0xb0a184;

/** A scanned figure h metres tall, feet on y, looking to -z, as plain shapes for one of the kit's slots. from: only what is above this share of its height, for busts. */
export async function cast(k, id, detail, { h = 1.9, y = 0, hex = BRONZE, wash = VERDIGRIS, turn = Math.PI, from = 0 } = {}) {
  const [{ geo }] = await k.scan(detail ? id + '_far' : id), g = geo.index ? geo.toNonIndexed() : geo.clone(), b = k.bounds(g), P = g.attributes.position, low = b.min.y + (b.max.y - b.min.y) * from, keep = [];
  for (let i = 0; i < P.count; i += 3) if (!from || [0, 1, 2].every(j => P.getY(i + j) >= low)) keep.push(i, i + 1, i + 2);
  const o = new k.THREE.BufferGeometry(), N = g.attributes.normal; o.setAttribute('position', new k.THREE.Float32BufferAttribute(keep.flatMap(i => [P.getX(i), P.getY(i), P.getZ(i)]), 3)); o.setAttribute('normal', new k.THREE.Float32BufferAttribute(keep.flatMap(i => [N.getX(i), N.getY(i), N.getZ(i)]), 3));
  const c = k.bounds(o), s = h / (c.max.y - c.min.y), green = new k.THREE.Color(wash), out = k.paint(o, hex);
  k.shade(out, (a, q, d, col) => { const t = k.hash(Math.round(a * 31), Math.round(d * 31 + q * 3)); col.lerp(green, t * .35).multiplyScalar(.85 + t * .25); });
  return k.put(out, { at: [-(c.min.x + c.max.x) / 2 * s, y - c.min.y * s, -(c.min.z + c.max.z) / 2 * s], rot: [0, 0, 0], scale: s }).rotateY(turn);
}
/** A stepped plinth of stone, w wide and h tall, darker near the ground. */
export function plinth(k, w, h, hex = GRANITE, d = w) {
  const L = [k.box(w * 1.36, .16, d * 1.36, hex, 0, .08, 0), k.box(w * 1.16, .14, d * 1.16, hex, 0, .23, 0), k.box(w, h - .42, d, hex, 0, .3 + (h - .42) / 2, 0), k.box(w * 1.12, .12, d * 1.12, hex, 0, h - .06, 0)], mud = new k.THREE.Color(0x5b5548);
  for (const g of L) k.shade(g, (x, y, z, c) => { c.multiplyScalar(.93 + .12 * k.hash(Math.round(x * 9 + z * 7), Math.round(y * 9))); if (y < .5) c.lerp(mud, .4 * (1 - y / .5)); }); return L;
}
/** A small plate with engraved lines, looking to -z. Too fine to read, as they are from the saddle. */
export function plate(k, w, h, y, z, detail) {
  if (detail) return [];
  return [k.box(w, h, .015, 0x4c4334, 0, y, z), ...[.28, .06, -.16, -.32].map((t, i) => k.box(w * [.7, .8, .55, .4][i], h * .06, .004, 0xb09a63, 0, y + h * t, z - .009))];
}
/** Mottled steel that has rusted as it was meant to. */
export const rust = (k, g) => k.shade(g, (x, y, z, c) => { const t = k.hash(Math.round(x * 6 + z * 5), Math.round(y * 5)); c.multiplyScalar(.78 + t * .4); });
