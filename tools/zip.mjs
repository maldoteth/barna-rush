// Zips every data file of a built copy: zip(folder) turns x.json into x.z. If ZIP_CACHE names a folder, what came out is kept there under the fingerprint of what went in (and of this file and of Node), so that only new and changed files are zipped again. Packed world files are first rearranged so that they zip better; src/net.js puts them back, number for number.
import fs from 'node:fs'; import path from 'node:path'; import { gzip } from 'node:zlib'; import { promisify } from 'node:util'; import { createHash } from 'node:crypto';
const gz = promisify(gzip), small = b => gz(b, { level: 9 }), W = { float32: 4, uint32: 4, int32: 4, uint16: 2, int16: 2, uint8: 1 };
function shuffle(raw, w, s) { const n = raw.length / w, out = Buffer.alloc(raw.length), g = w === 4 ? i => raw.readUInt32LE(i * 4) : w === 2 ? i => raw.readUInt16LE(i * 2) : i => raw[i]; for (let i = 0; i < n; i++) { const v = (i >= s ? g(i) - g(i - s) : g(i)) >>> 0; for (let b = 0; b < w; b++) out[b * n + i] = v >>> (b * 8); } return out; }
async function pack(parts) {
  const b = Buffer.concat(parts.map(s => Buffer.from(s, 'base64'))); if (b.toString('latin1', 0, 4) !== 'LDN1') return null; const hl = b.readUInt32LE(4), head = JSON.parse(b.toString('utf8', 8, 8 + hl)), body = Buffer.from(b.subarray(8 + hl));
  await Promise.all(Object.values(head.sections).map(async q => { const [t, off, len] = q, w = W[t], raw = Buffer.from(body.subarray(off, off + len * w)); if (raw.length < 64) return; const plain = (await gz(raw, { level: 6 })).length, best = (await Promise.all([1, 2, 3, 4, 8].map(async s => { const x = shuffle(raw, w, s); return [(await gz(x, { level: 6 })).length, s, x]; }))).sort((x, y) => x[0] - y[0])[0]; if (best[0] < plain) { q[3] = best[1]; best[2].copy(body, off); } }));
  let h = JSON.stringify(head); while ((8 + Buffer.byteLength(h)) % 8) h += ' '; const l = Buffer.alloc(8); l.write('LDN2', 0, 'latin1'); l.writeUInt32LE(Buffer.byteLength(h), 4); return Buffer.concat([l, Buffer.from(h), body]);
}
const KEPT = process.env.ZIP_CACHE || '', HOW = KEPT && createHash('sha256').update(fs.readFileSync(import.meta.filename)).update(process.versions.zlib + process.version).digest('hex');
export async function zip(dir) {
  const used = new Set(); if (KEPT) fs.mkdirSync(KEPT, { recursive: true });
  const all = fs.readdirSync(dir, { recursive: true }).filter(f => f.endsWith('.json')); let a = 0, z = 0;
  const batchSize = 8;
  for (let i = 0; i < all.length; i += batchSize) {
    await Promise.all(all.slice(i, i + batchSize).map(async f => {
      const p = path.join(dir, f), t = fs.readFileSync(p);
      const kept = KEPT && path.join(KEPT, createHash('sha256').update(HOW).update(t).digest('hex'));
      let o = kept && fs.existsSync(kept) ? fs.readFileSync(kept) : null;
      if (!o) {
        let b = null;
        if (t[0] === 91) {
          const j = JSON.parse(t);
          if (typeof j[0] === 'string') b = await pack(j);
        }
        o = await small(b || t);
        if (kept) fs.writeFileSync(kept, o);
      }
      if (kept) used.add(path.basename(kept));
      a += t.length;
      z += o.length;
      fs.writeFileSync(p.slice(0, -5) + '.z', o);
      fs.rmSync(p);
    }));
  }
  if (KEPT) for (const f of fs.readdirSync(KEPT)) if (!used.has(f)) fs.rmSync(path.join(KEPT, f)); // what no file of this copy needs
  return [a, z];
}
