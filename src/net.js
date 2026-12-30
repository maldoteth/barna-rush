// Built copies carry their data zipped (vite.config.js), because not every host zips files on the way out. This puts the unzipping in one place: ask for data/x.json as ever, and data/x.z is fetched and opened.
// Imported first by the game and by each worker. While developing, the plain files are used.
const real = globalThis.fetch.bind(globalThis), early = new Map(), asked = new Set(); let mapHere; const map = new Promise(r => mapHere = r), Z = /^(.*\/data-\w+\/.*)\.json$/;
const open = r => r.ok ? new Response(r.body.pipeThrough(new DecompressionStream('gzip')), { status: 200 }) : r;
// Only the packaged city data is retried. Never repeat an aborted request,
// a write or a missing file. Consume a speculative response once as a Blob
// instead of keeping a second, unread stream alive for every pack.
export async function cityAsset(read, url, options) {
  const wait = options?.signal;
  const get = () => read(url, options);
  if (wait?.aborted || (options?.method && options.method !== 'GET')) return get();
  try {
    const response = await get();
    if (![408, 500, 502, 503, 504].includes(response.status)) return response;
    await response.body?.cancel();
  } catch (e) {
    if (wait?.aborted || e?.name === 'AbortError') throw e;
  }
  await new Promise(resolve => setTimeout(resolve, 320));
  wait?.throwIfAborted?.();
  return get();
}
let complete = false;
export function endPrefetch() { complete = true; early.clear(); asked.clear(); }
// Match only files fetched as buffers by the player. Surface textures
// and worker-owned wall maps have their own early readers.
export const playerFile = u => /\/data-\w+\/(?:wear\/[^/]+\.webp|heads\/[^/]+\.bin|hero-(?:grip|sleeve)(?:-n)?\.webp)$/.test(u);
if (import.meta.env?.PROD) self.fetch = (u, o) => {
  if (typeof u !== 'string') return real(u, o);
  const m = Z.exec(u);
  if (!m && !playerFile(u)) return real(u, o);
  const k = m ? m[1] + '.z' : u, e = early.get(k);
  early.delete(k);
  if (!complete) asked.add(k);
  const get = () => cityAsset(real, k, o);
  const response = e ? e.then(blob => {
    o?.signal?.throwIfAborted?.();
    return blob ? new Response(blob) : get();
  }) : get();
  return m ? response.then(open) : response;
};
/** To be called once the map itself has arrived: only then does the rest of the queue move on. */
export { mapHere };
/** Fetches the files needed first in small batches. Keep compressed data and the selected outfit for the first reader. */
export async function ahead(base, names) {
  if (!import.meta.env?.PROD) return;
  const wave = n => /^(districts|land|streets|parked|zones)\.json$/.test(n) ? 0
    : /^(people|hero|wear|heads)|\.car\.json$/.test(n) ? 2 : 1;
  const one = async n => {
    const u = base + n, zipped = n.endsWith('.json');
    try {
      if (!zipped && !playerFile(u)) return;
      const k = zipped ? u.slice(0, -5) + '.z' : u;
      if (asked.has(k) || early.has(k)) return;
      const p = real(k, { priority: wave(n) === 0 ? 'high' : 'auto' }).then(r => r.ok ? r.blob() : null).catch(() => null);
      early.set(k, p);
      await p;
    } catch {}
  };
  const send = async w => { const L = names.filter(n => wave(n) === w); let i = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (!complete && i < L.length) await one(L[i++]); })); };
  await Promise.all([send(0), map]); await send(1); await send(2);
}

const T4 = new Set(['float32', 'uint32', 'int32']), T2 = new Set(['uint16', 'int16']);
/** Undoes what tools/zip.mjs did to a packed file: numbers were stored as steps from the one `s` places before, with their first bytes together, then their second bytes ... It zips to about half. */
export function unshuffle(buf, head, base) {
  for (const k in head.sections) { const [t, off, len, s] = head.sections[k]; if (!s) continue; const w = T4.has(t) ? 4 : T2.has(t) ? 2 : 1, at = base + off, src = buf.slice(at, at + len * w), a = w === 4 ? new Uint32Array(buf.buffer, at, len) : w === 2 ? new Uint16Array(buf.buffer, at, len) : new Uint8Array(buf.buffer, at, len);
    if (w === 4) { const b = len, c = len * 2, d = len * 3; for (let i = 0; i < len; i++) { const v = src[i] | src[b + i] << 8 | src[c + i] << 16 | src[d + i] << 24; a[i] = i >= s ? v + a[i - s] : v; } } else if (w === 2) for (let i = 0; i < len; i++) { const v = src[i] | src[len + i] << 8; a[i] = i >= s ? v + a[i - s] : v; } else for (let i = 0; i < len; i++) a[i] = i >= s ? src[i] + a[i - s] : src[i]; }
}
