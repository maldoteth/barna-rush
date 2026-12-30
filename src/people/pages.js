// The album and the street both need the original colour and relief pages.
// Keep their byte views on the same buffers as the live crowd. Clothing
// streams into its own range between the default bodies and their faces.
export function sharePages(bodies, textures, slots) {
  const [col, relief] = textures.map(t => t.image);
  const page = (a, plane, n) => {
    const bytes = plane.width * plane.height * 4;
    if (a.byteLength !== bytes || a.BYTES_PER_ELEMENT !== 1 || n >= plane.depth)
      throw new RangeError('Unexpected crowd page');
    return new a.constructor(plane.data.buffer, plane.data.byteOffset + bytes * n, bytes);
  };
  let saved = 0;
  function pointAt(body, layer) {
    saved += body.a.byteLength + body.x.byteLength;
    body.a = page(body.a, col, layer);
    body.x = page(body.x, relief, layer);
  }
  const faces = new Map();
  bodies.forEach((body, layer) => {
    pointAt(body, layer);
    if (body.portrait) faces.set(body.portrait.id, body.portrait);
  });
  let layer = bodies.length + slots;
  for (const face of faces.values()) pointAt(face, layer++);
  if (layer !== col.depth - 1 || col.depth !== relief.depth)
    throw new RangeError('Unexpected crowd layout');
  return saved;
}

// Keep the deterministic cast order while limiting simultaneous image
// decodes. A missing outfit must not remove a healthy neighbour.
export async function readCast(ids, load, lanes = 4) {
  const bodies = new Array(ids.length);
  let next = 0;
  const lane = async () => {
    while (next < ids.length) {
      const i = next++;
      bodies[i] = await load(ids[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(lanes, ids.length) }, lane));
  return bodies.filter(Boolean);
}
