// Two single steel chairs bolted to the pavement, turned a little towards each other. Each .6 m wide; the pair takes 1.75 m along the kerb. Sitters face -z.
export const meta = {
  id: 'cadira', name: 'Street chairs', kind: 'street',
  about: 'Single chairs, fixed to the ground in twos and threes: near enough to talk, far enough apart not to have to.',
};
const STEEL = 0x8d9395, FRAME = 0x5d6467;

export function build(k, detail) {
  const far = !!detail, { put, rod, box } = k, metal = [], paint = [], n = far ? 3 : 17;
  const smooth = (P, m) => new k.THREE.CatmullRomCurve3(P.map(([z, y]) => new k.THREE.Vector3(0, y, z))).getPoints(m), line = smooth([[-.27, .385], [-.245, .425], [-.18, .438], [0, .418], [.14, .41], [.205, .45], [.245, .58], [.285, .72], [.325, .86], [.355, .885], [.385, .87]], far ? 5 : n);
  /** Flat bar w wide following the seat line, with an upper and a lower face. */
  const strip = (x, w) => { const N = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], l = Math.hypot(b.y - a.y, b.z - a.z) || 1; return [(b.z - a.z) / l, -(b.y - a.y) / l]; }), t = .0035; return k.skin(line.map((p, i) => { const [ny, nz] = N[i], q = s => [p.y + ny * t * s, p.z + nz * t * s]; return [[x + w / 2, ...q(1)], [x - w / 2, ...q(1)], [x - w / 2, ...q(-1)], [x + w / 2, ...q(-1)]]; }), STEEL, { closeU: true, smooth: false }); };
  const chair = i => {
    const M = [], P = []; if (far) M.push(strip(0, .5)); else for (let j = 0; j < 9; j++) M.push(strip((j - 4) * .058, .044));
    for (const s of [-1, 1]) { const x = s * .272, leg = [[x, .008, -.235], [x, .3, -.225], [x, .6, -.215], [x, .648, -.17], [x, .65, 0], [x, .648, .235]]; P.push(far ? rod([x, 0, -.23], [x, .65, -.215], .016, FRAME, .016, 3) : k.tube(leg, .0155, FRAME, 22, 7), far ? rod([x, .65, -.215], [x, .65, .26], .016, FRAME, .016, 3) : k.tube([[x, .008, .3], [x, .25, .222], [x, .42, .2], [x, .6, .25], [x, .87, .325]], .0155, FRAME, 13, 7)); if (far) P.push(rod([x, 0, .3], [x, .87, .325], .016, FRAME, .016, 3)); else for (const z of [-.235, .3]) M.push(k.cyl(.036, .04, .012, 0x747a7c, 14, x, .006, z), k.cyl(.009, .009, .012, 0xb7babb, 6, x + s * .025, .016, z)); }
    if (!far) for (const [z, y] of [[-.2, .425], [.13, .4], [.262, .6], [.322, .82]]) P.push(rod([-.272, y, z], [.272, y, z], .0105, FRAME, .0105, 7));
    const to = { at: [(i ? 1 : -1) * .56, 0, i ? .03 : -.02], rot: [0, (i ? 1 : -1) * .2, 0] }; metal.push(...put(M, to)); paint.push(...put(P, to));
  };
  chair(0); chair(1);
  for (const g of [...metal, ...paint]) k.shade(g, (x, y, z, c) => { if (y < .3) c.lerp(new k.THREE.Color(0x5b5141), .4 * (1 - y / .3)); });
  if (far) return { parts: { metal, paint } };
  const paper = [put(k.box(.21, .006, .29, 0xd9d4c5), { rot: [.03, .4, 0], at: [.53, .431, -.03] })]; // yesterday's free newspaper
  const page = k.decal(put(k.card(.205, .285), { rot: [-Math.PI / 2 + .03, 0, .4], at: [.53, .4352, -.03] }), 256, 356, (c, w, h) => { c.fillStyle = '#e4dfd0'; c.fillRect(0, 0, w, h); c.fillStyle = '#17324f'; c.fillRect(12, 12, w - 24, 50); c.fillStyle = '#f4f0e2'; c.font = '700 38px serif'; c.textAlign = 'center'; c.fillText('EL MATÍ', w / 2, 50); c.fillStyle = '#23211f'; c.font = '700 27px serif'; c.fillText('Avui tampoc plou', w / 2, 98, w - 28); c.fillStyle = '#8d8a80'; c.fillRect(14, 112, 140, 100); for (let i = 0; i < 21; i++) { c.fillRect(i < 9 ? 166 : 14 + i % 2 * 116, i < 9 ? 114 + i * 11 : 226 + Math.floor((i - 9) / 2) * 19, i < 9 ? 76 : 104 - k.hash(i, 2) * 20, 4); } }, { key: 'cadira-diari', rough: .85 });
  return { parts: { metal, paint, matte: paper }, extra: [page] };
}
