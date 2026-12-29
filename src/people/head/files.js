// Reads the small squeezed files of public/data/heads (written by tools/people/scan/pack.mjs).
const KIND = { u8: Uint8Array, i8: Int8Array, u16: Uint16Array, i16: Int16Array, u32: Uint32Array, f32: Float32Array };
/** { meta, name: list, ... } */
export async function open(url) { const r = await fetch(url); if (!r.ok) throw new Error('head file ' + url + ' ' + r.status); const b = await new Response(r.body.pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer(), n = new DataView(b).getUint32(0, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = { meta }; for (const [name, kind, at, len] of meta.lists) o[name] = new KIND[kind](b, 4 + n + at, len);
  if (!o.pic_color) await Promise.all(['color', 'relief', 'mask', 'hair'].map(async name => {
    const path = url.replace(/\.bin$/, `-${name}.webp`);
    const image = await fetch(path);
    if (!image.ok) throw new Error(`head texture ${path} ${image.status}`);
    o['pic_' + name] = new Uint8Array(await image.arrayBuffer());
  }));
  return o;
}
/** two layers of bytes -> signed numbers of 16 bits */
export function join(a) { const n = a.length / 2, o = new Int16Array(n); for (let i = 0; i < n; i++) { const z = a[i] | a[n + i] << 8; o[i] = (z >> 1) ^ -(z & 1); } return o; }
