// The photographs of the sky (public/data/sky-*.webp). They are unpacked beside the game and go to the graphics card a strip a frame: 16 MB at once stopped the picture for .04 to .15 s.
import * as THREE from 'three';
import { artwork } from '../lean.js';
const ROWS = 128, files = new Map(), frame = () => new Promise(ok => document.hidden ? setTimeout(ok, 30) : requestAnimationFrame(() => ok()));
/** How many doublings of light the brightest dot of a range picture stands for (tools/hdri.mjs), and the range of a photograph that has none. */
export const STOPS = 8, EVEN = new THREE.DataTexture(new Uint8Array(4), 1, 1); EVEN.needsUpdate = true;
function file(id) {
  if (!files.has(id)) files.set(id, fetch(`./data/sky-${id}.webp`).then(r => { if (!r.ok) throw new Error('sky ' + r.status); return r.blob(); }).catch(e => { files.delete(id); throw e; }));
  return files.get(id);
}
/** Fetches these skies and keeps them packed (all five are half a megabyte), so that no change of light has to wait for the network. */
export const fetchSkies = ids => Promise.allSettled(ids.flatMap(id => [id, id + '-hdr']).map(file));

async function unpack(blob) {
  try { return await artwork(blob); }
  catch { const im = new Image(), at = URL.createObjectURL(blob); im.src = at; await im.decode(); URL.revokeObjectURL(at); return im; }
}
/** The mean light of a picture, bright places near the zenith counting for more, as they do for a street. Nothing if it cannot be read. The little canvas stays off the graphics card: to read it back from there stopped the game for up to .08 s. */
export function meanOf(image) {
  try { const c = new OffscreenCanvas(32, 16), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(image, 0, 0, 32, 16); const d = g.getImageData(0, 0, 32, 16).data, s = [0, 0, 0]; let w = 0; for (let i = 0; i < 512; i++) { const e = (1 - ((i >> 5) + .5) / 16) * 1.5708, k = Math.sin(e) * Math.cos(e); w += k; for (let q = 0; q < 3; q++) s[q] += (d[i * 4 + q] / 255) ** 2 * 1.8 * k; } return s.map(q => q / w); } catch { return undefined; }
}
/** How much brighter than its eight bits each spot of a sky is. Without the file the sky is as bright as the photograph says. */
async function range(id) { try { const t = new THREE.Texture(await unpack(await file(id + '-hdr'))); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; } catch (e) { console.warn('Sky without its full range of light:', e.message); return EVEN; } }
/** One sky as a texture. It covers the upper half, sun in the middle, with a small overlap at both ends. gently(): asked before every strip whether somebody is looking; if not, the whole picture goes over at once. */
export async function picture(renderer, id, gently) {
  const [im, wide] = await Promise.all([file(id).then(b => unpack(b)), range(id)]), W = im.width, H = im.height, t = new THREE.DataTexture(null, W, H); t.source.dataReady = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; t.userData.mean = meanOf(im); t.userData.range = wide;
  const c = document.createElement('canvas'), strip = new THREE.Texture(c), at = new THREE.Vector2(); strip.flipY = false; c.width = W; c.height = ROWS; const g = c.getContext('2d', { willReadFrequently: true, alpha: false });
  for (; at.y < H; at.y += ROWS) { if (gently()) await frame(); g.drawImage(im, 0, -at.y); renderer.copyTextureToTexture(strip, t, null, at); }
  im.close?.(); return t;
}
