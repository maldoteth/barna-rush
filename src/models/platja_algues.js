export const meta = {
  id: 'platja_algues',
  name: 'Seagrass on the sand',
  kind: 'street',
  about: 'Posidonia: not rubbish but the reason why there is a beach.',
};
export function build(k, detail) {
  const { hash } = k,
    far = detail > 0,
    pos = [],
    nor = [],
    col = [],
    c = new k.THREE.Color(),
    n = far ? 46 : 230,
    cols = [0x6d4a2c, 0x85603a, 0x553820, 0x9a7347, 0xae8a5b];
  for (let i = 0; i < n; i++) {
    const r = Math.sqrt(hash(i, 1)) * 0.75 * (0.35 + 0.65 * hash(i, 8)),
      a = hash(i, 2) * 6.283,
      x0 = Math.cos(a) * r * 1.25,
      z0 = Math.sin(a) * r * 0.8,
      dir = hash(i, 3) * 6.283,
      L = 0.1 + 0.2 * hash(i, 4),
      w = (far ? 0.016 : 0.0065) * (0.7 + 0.7 * hash(i, 5)),
      bend = (hash(i, 6) - 0.5) * 3,
      S = far ? 2 : 4,
      base = 0.008 + 0.05 * Math.max(0, 1 - r / 0.5) * hash(i, 7),
      P = [];
    let x = x0,
      z = z0,
      d = dir;
    for (let s = 0; s <= S; s++) {
      const t = s / S,
        y = base + 0.018 * Math.sin(t * Math.PI) * hash(i, 9) + (hash(i, 11) < 0.16 ? t * 0.03 : 0);
      P.push([x - Math.sin(d) * w, y, z + Math.cos(d) * w, x + Math.sin(d) * w, y + 0.004 * (hash(i, s + 20) - 0.5), z - Math.cos(d) * w]);
      x += (Math.cos(d) * L) / S;
      z += (Math.sin(d) * L) / S;
      d += bend / S;
    }
    c.set(cols[Math.floor(hash(i, 10) * 5)]);
    for (let s = 0; s < S; s++) {
      const p = P[s],
        q = P[s + 1];
      for (const v of [
        [p, 0],
        [p, 3],
        [q, 0],
        [q, 0],
        [p, 3],
        [q, 3],
      ]) {
        pos.push(v[0][v[1]], v[0][v[1] + 1], v[0][v[1] + 2]);
        nor.push(0, 1, 0);
        col.push(c.r, c.g, c.b);
      }
    }
  }
  const g = new k.THREE.BufferGeometry();
  g.setAttribute('position', new k.THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new k.THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new k.THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setAttribute('color', new k.THREE.Float32BufferAttribute(col, 3));
  const P = { leaf: [g], stone: [], timber: [] };
  if (!far) {
    for (let i = 0; i < 16; i++) {
      const a = hash(i, 31) * 6.283,
        r = 0.15 + hash(i, 32) * 0.85,
        s = 0.008 + 0.017 * hash(i, 33) ** 2;
      P.stone.push(
        k.put(k.paint(new k.THREE.IcosahedronGeometry(1, 1), [0xb9b2a4, 0x8d8f8e, 0xe5ddcf, 0xa88a6d, 0xd9c9b8][i % 5]), {
          at: [Math.cos(a) * r, s * 0.35, Math.sin(a) * r],
          rot: [0, a * 3, 0],
          scale: [s, s * 0.5, s * 0.75],
        })
      );
    }
    for (let i = 0; i < 4; i++) {
      const a = hash(i, 41) * 6.283,
        x = Math.cos(a) * 0.4,
        z = Math.sin(a) * 0.3;
      P.timber.push(k.rod([x, 0.014, z], [x + Math.cos(a * 2) * 0.3, 0.024, z + Math.sin(a * 2) * 0.3], 0.006, 0x9a8a70, 0.004, 6));
    }
  }
  return { parts: P };
}
