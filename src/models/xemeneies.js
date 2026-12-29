export const shafts = [[-21.46, -8.59, 71.6], [0, 0, 71.5], [20.78, 8.26, 71.6]];
const bases = shafts.map(([x, z]) => Array.from({ length: 16 }, (_, i) => [x + 3.9 * Math.sin(i * Math.PI / 8), z + 3.9 * Math.cos(i * Math.PI / 8)]));

export const meta = {
  id: 'xemeneies', name: 'Les Tres Xemeneies', kind: 'landmark',
  at: [41.37421548, 2.17104829], covers: bases, solid: bases,
  about: 'These three brick chimneys once served the La Canadenca power station. The 1919 strike here helped win the eight-hour working day.',
};

export function build(k, detail) {
  const brick = [], metal = [], plain = [], sides = detail ? 16 : 40;
  for (const [x, z, h] of shafts) {
    const band = (part, color, y, height, radius) => part.push(k.cyl(radius, radius, height, color, sides, x, y + height / 2, z));
    const red = 0xab5939;
    brick.push(k.lathe([[4, -.4], [4, 1], [3.8, 1.3], [3.8, 6], [3.55, 6.5], [1.95, h - 2], [2.28, h - 1.4], [2.28, h], [1.62, h]], red, sides, x, 0, z));
    plain.push(k.lathe([[1.62, h], [1.62, h - 4], [0, h - 4]], 0x392b24, sides, x, 0, z));
    band(plain, 0x90614b, .15, .55, 4.12);
    band(brick, 0x7d3929, 5.85, .36, 3.94);
    band(plain, 0x754331, h - 1.73, .3, 2.35);
    band(metal, 0x544238, h - .55, .19, 2.32);
    if (detail) continue;
    for (let y = 8; y < h - 2; y += 3.3) {
      const radius = 3.55 - 1.6 * (y - 6.5) / (h - 8.5);
      band(metal, 0x473b37, y, .105, radius + .035);
    }
  }
  return { parts: { brick, metal, plain } };
}
