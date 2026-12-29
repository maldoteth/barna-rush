import { PEOPLE, CLOTHES, personOf } from '../together/people.js';
import { WHO } from './who.js';

const sheets = new Map(), W0 = 1920, H0 = 1080;
/** The dots of a sheet of public/cover/who, laid out as who.js says. */
const load = url => { if (!sheets.has(url)) sheets.set(url, (async () => { const im = new Image(); im.fetchPriority = 'high'; im.src = url; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g.getImageData(0, 0, c.width, c.height); })().catch(e => { sheets.delete(url); throw e; })); return sheets.get(url); };
export const forgetPeople = () => sheets.clear();
const tint = {"bike":{"top":[[1.058,0.45,-0.316],[1.027,-0.062,-0.181],[0.05,0.306,0.026],[-0.021,0.265,0.657],[0.968,-0.053,0.303],[0.916,0.863,0.746],[0.505,0.308,0.855],[0.156,0.036,0.001]],"helmet":[null,[0.947,0.91,0.833],[0.051,0.041,0.107],[1.033,0.056,0],[0.006,0.342,0.699],[1.076,0.694,-0.113],[0.473,0.818,0.621]]},"walk":{"top":[[0.969,0.426,-0.063],[0.861,0.039,0.022],[0.008,0.275,0.17],[-0.017,0.257,0.604],[0.812,0.055,0.383],[0.849,0.816,0.749],[0.411,0.334,0.834],[0.026,0.048,0.101]],"helmet":[null,[0.885,0.881,0.88],[-0.025,0.034,0.179],[0.855,0.052,0.088],[-0.006,0.316,0.743],[0.981,0.631,-0.001],[0.361,0.756,0.722]]}};
const asPictured = (m, brand) => brand === 'bicing' && m.person === PEOPLE[0].id && !m.helmet && CLOTHES.every(([key]) => m[key][0] === PEOPLE[0][key][0] && m[key][1] === 0);
const rgb = n => [n >> 16, n >> 8 & 255, n & 255].map(v => (v / 255) ** 1.24);

/** The bike is painted last and gives way where it is as near as a hand on its grip. */
const BEHIND_HANDS = -1;

function paint(out, depth, sheet, [x, y], colour, skin, bias) {
  const { data: src, width: stride, height } = sheet, width = stride / 2;
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
    const p = (j * stride + i) * 4, alpha = src[p + 3] / 255;
    if (!alpha) continue;
    const mask = p + width * 4, code = src[mask + 3], z = (code & 127) - bias;
    const at = (y + j) * out.width + x + i;
    if (depth[at] < z) continue;
    depth[at] = z;
    const mix = src[mask] / 255, dye = code & 128 ? skin : colour;
    for (let k = 0; k < 3; k++) {
      const o = at * 4 + k;
      out.data[o] += alpha * (src[p + k] * Math.max(0, 1 + mix * (dye[k] - 1)) - out.data[o]);
    }
    out.data[at * 4 + 3] = Math.max(out.data[at * 4 + 3], src[p + 3]);
  }
}

/** Paints the rider of the look m, and on the bike picture also the bike of the scheme brand, over the cover's own picture. Rosie on a Bicing is that picture, so then the canvas goes. A later call for the same canvas wins. */
export async function dressCover(canvas, way, m, brand) {
  const picture = WHO[way];
  canvas.wanted = m;
  if (!picture || asPictured(m, way === 'bike' ? brand : 'bicing')) { canvas.style.opacity = 0; return; }
  const { box: [x, y, w, h], pos, skin } = picture;
  const cut = personOf(m.person).cut ? '-m' : '';
  const parts = [[m.person + (m.helmet ? '-hat' : ''), tint[way].helmet[m.helmet] || [1, 1, 1], 0]];
  for (const [key, , , colours] of CLOTHES) {
    if (key === 'shoes' && way === 'walk') continue;
    const [style, index] = m[key];
    parts.push([style + (key === 'shoes' ? '' : cut), key === 'top' ? tint[way].top[index] : rgb(colours[index][1]), key === 'top' ? 1 : 0]);
  }
  if (way === 'bike') parts.push([brand, [1, 1, 1], BEHIND_HANDS]);
  let sheets;
  try {
    sheets = await Promise.all(['empty', ...parts.map(([id]) => id)].map(id => load('./cover/who/' + way + '-' + id + '.webp')));
  } catch {
    if (canvas.wanted === m) canvas.style.opacity = 0;
    return;
  }
  if (canvas.wanted !== m) return;
  const out = new ImageData(sheets[0].data.slice(), w, h), depth = new Uint8Array(w * h).fill(255);
  parts.forEach(([id, colour, bias], i) => paint(out, depth, sheets[i + 1], pos[id], colour, skin[m.person], bias));
  if (canvas.width !== W0) { canvas.width = W0; canvas.height = H0; }
  canvas.getContext('2d').putImageData(out, x, y);
  canvas.style.opacity = 1;
}
