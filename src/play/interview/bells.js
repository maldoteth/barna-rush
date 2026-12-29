// What a company has at its street door: a sign that stands out from the wall with its logo on both sides, below it a green strip when it is looking for people, and a brass panel with the bell.
import * as THREE from 'three';
const W = 512, H = 1024, V = new THREE.Vector3();
/** A glass door of two leaves for a house that has none, beside the panel. s: to which side. */
function leaves(s) { const c = 1.9 * s, B = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), g = new THREE.Group(), bars = [B(.09, 2.75, .06, c - .7, 1.375, .012), B(.09, 2.75, .06, c + .7, 1.375, .012), B(1.49, .09, .06, c, 2.75, .012), B(1.4, .06, .045, c, 2.2, .012), B(.07, 2.2, .045, c, 1.1, .012), B(1.4, .22, .04, c, .11, .012), B(.03, .5, .03, c - .09, 1.15, .06), B(.03, .5, .03, c + .09, 1.15, .06), B(1.6, .035, .24, c, .017, .12)]; for (const b of bars) { const m = new THREE.Mesh(b, iron); m.castShadow = m.receiveShadow = true; g.add(m); } pane ??= new THREE.MeshStandardMaterial({ color: 0x2c3438, roughness: .07, metalness: .35, emissive: 0xffc98a, emissiveIntensity: .05 }); g.add(new THREE.Mesh(B(1.4, 2.7, .01, c, 1.35, .004), pane)); g.name = 'company door'; return g; }
/** Where things are in the one picture of a company, in shares of it: sign, strip, panel. */
const AT = { sign: [0, .5, 1, 1], strip: [0, .39, 1, .5], panel: [0, 0, .56, .39], brass: [.6, .02, .98, .37] };
let iron = null, box = null, pane = null;
/** The dark metal of all signs: frame, arm, bracket; with and without a strip, the panel to the right (1) or to the left (-1) of the sign. */
function frames(kind, side) {
  if (box) return box[kind + side]; const part = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), join = L => { const P = [], N = [], I = []; let n = 0; for (const g of L) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); I.push(...[...g.index.array].map(i => i + n)); n += g.attributes.position.count; g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
  const base = s => [part(.07, .66, .66, 0, 3.02, .5), part(.035, .035, .2, 0, 3.24, .09), part(.035, .035, .2, 0, 2.8, .09), part(.09, .56, .015, 0, 3.02, .008), part(.33, .5, .035, .62 * s, 1.47, .012)]; box = {}; for (const s of [1, -1]) Object.assign(box, { ['plain' + s]: join(base(s)), ['hiring' + s]: join([...base(s), part(.07, .19, .66, 0, 2.57, .5)]), ['post' + s]: join([...base(1), part(.07, .19, .66, 0, 2.57, .5), part(.1, 3.4, .1, 0, 1.7, -.05), part(.66, .06, .05, .34, 1.62, -.025), part(.66, .06, .05, .34, 1.32, -.025), part(.05, 1.7, .05, .77, .85, -.025)]) }); return box[kind + side]; // post: where there is no wall
}
function quads(hiring, s0) {
  const P = [], N = [], U = [], I = [], quad = (c, n, [u0, v0, u1, v1]) => { const k = P.length / 3; for (const q of c) P.push(...q); for (let i = 0; i < 4; i++) N.push(...n); U.push(u0, v0, u1, v0, u1, v1, u0, v1); I.push(k, k + 1, k + 2, k, k + 2, k + 3); }, side = (s, y0, y1, r) => { const x = s * .037, a = .5 + s * .31, b = .5 - s * .31; quad([[x, y0, a], [x, y0, b], [x, y1, b], [x, y1, a]], [s, 0, 0], r); };
  for (const s of [1, -1]) { side(s, 2.71, 3.33, AT.sign); if (hiring) side(s, 2.485, 2.655, AT.strip); } const a = .62 * s0 - .15, b = .62 * s0 + .15; quad([[a, 1.235, .031], [b, 1.235, .031], [b, 1.705, .031], [a, 1.705, .031]], [0, 0, 1], AT.panel);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const load = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
/** The largest size at which the words fit into w, on up to two lines. */
function words(g, t, x, y, w, size, lines = 2) { const L = lines > 1 && t.length > 9 && t.includes(' ') ? t.split(' ').reduce((a, s) => { const l = a.at(-1); (l + ' ' + s).length <= Math.max(9, t.length / 2 + 2) ? a[a.length - 1] = (l + ' ' + s).trim() : a.push(s); return a; }, ['']) : [t]; let s = size; for (; s > 14; s -= 2) { g.font = `700 ${s}px Cabin, sans-serif`; if (L.every(l => g.measureText(l).width <= w)) break; } g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((l, i) => g.fillText(l, x, y + (i - (L.length - 1) / 2) * s * 1.08)); }
function paint(c, logo) {
  const e = document.createElement('canvas'), g = e.getContext('2d'), n = c.roles?.length || 0; e.width = W; e.height = H; g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H);
  if (logo) { const k = 400 / Math.max(logo.width, logo.height); g.drawImage(logo, 256 - logo.width * k / 2, 256 - logo.height * k / 2, logo.width * k, logo.height * k); } else { g.fillStyle = '#17181b'; words(g, c.name, 256, 260, 430, 120); }
  g.fillStyle = '#0f8a50'; g.fillRect(0, 512, W, 113); g.fillStyle = '#fff'; words(g, n > 1 ? `Busquem gent: ${n}` : 'Busquem gent', 256, 572, 460, 66, 1);
  // the panel: brass, name, bell with a lit ring
  const y0 = 625, w = 287, h = 399, q = g.createLinearGradient(0, y0, w, H); q.addColorStop(0, '#dcbc78'); q.addColorStop(.5, '#ab8741'); q.addColorStop(1, '#d2b16b'); g.fillStyle = q; g.fillRect(0, y0, w, h); g.fillStyle = '#fbf8ee'; g.fillRect(20, y0 + 22, w - 40, 128); if (logo) { const k = 104 / Math.max(logo.width, logo.height); g.drawImage(logo, w / 2 - logo.width * k / 2, y0 + 86 - logo.height * k / 2, logo.width * k, logo.height * k); } else { g.fillStyle = '#17181b'; words(g, c.name, w / 2, y0 + 88, w - 60, 46); }
  g.fillStyle = '#2b2114'; words(g, c.name, w / 2, y0 + 186, w - 36, 34, 1); g.fillStyle = '#2f2616'; g.beginPath(); g.arc(w / 2, y0 + 292, 68, 0, 7); g.fill(); g.strokeStyle = n ? '#46e08c' : '#ffd98a'; g.lineWidth = 11; g.beginPath(); g.arc(w / 2, y0 + 292, 54, 0, 7); g.stroke(); const key = g.createRadialGradient(w / 2 - 13, y0 + 274, 5, w / 2, y0 + 292, 43); key.addColorStop(0, '#fff0bd'); key.addColorStop(.8, '#d7a552'); key.addColorStop(1, '#7b5020'); g.fillStyle = key; g.beginPath(); g.arc(w / 2, y0 + 292, 41, 0, 7); g.fill(); return e;
}

export class Bells {
  /** o: scene, firsts, streets */
  constructor(o) { this.o = o; this.up = new Map(); this.dark = null; }
  has(id) { return this.up.has(id); }
  async bank(doors) {
    const B = { root: null };
    for (const d of doors) this.up.set(d.id, B);
    B.free = () => {
      for (const d of doors) if (this.up.get(d.id) === B) this.up.delete(d.id);
      B.panel?.dispose();
    };
    try {
      const { intercom } = await import('./intercom.js');
      B.panel = await intercom(doors, this.o.streets);
      B.root = B.panel.group;
      await this.o.firsts?.ready(B.root, this.o.scene);
      if (this.up.get(doors[0].id) === B) this.o.scene.add(B.root); else B.free();
    } catch (error) {
      B.free();
      console.error('Norrsken intercom', error);
    }
  }
  /** Puts up what belongs to a door (Door.door). Resolves when it can be seen. */
  async put(D) {
    if (this.has(D.id)) return; const B = { root: null }; this.up.set(D.id, B); iron ??= new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: .5, metalness: .6 }); const c = D.c, logo = c.logo ? await load(`./data/logos/${c.logo}`) : null, hiring = !!c.roles?.length;
    const map = new THREE.CanvasTexture(paint(c, logo)); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; const m = B.face = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: this.glow, roughness: .45 }), g = B.root = new THREE.Group(), face = new THREE.Mesh(quads(hiring, D.side || 1), m), body = new THREE.Mesh(frames(D.free ? 'post' : hiring ? 'hiring' : 'plain', D.side || 1), iron); face.name = body.name = 'company sign'; body.castShadow = true; face.receiveShadow = body.receiveShadow = true; g.add(face, body); if (D.leaf) g.add(leaves(D.side)); g.position.set(D.wx, this.o.streets.height(D.x, D.z), D.wz); g.rotation.y = Math.atan2(D.nx, D.nz); g.updateMatrixWorld(true);
    B.free = () => { this.o.scene.remove(g); face.geometry.dispose(); if (D.leaf) g.children[2].traverse(o => o.geometry?.dispose()); map.dispose(); m.dispose(); }; await this.o.firsts?.ready(g, this.o.scene); if (this.up.get(D.id) === B) this.o.scene.add(g); else B.free();
  }
  drop(id) { const B = this.up.get(id); this.up.delete(id); B?.root?.parent && B.free(); }
  get glow() { return this.dark ? .5 : .06; }
  night(on) { if (on === this.dark) return; this.dark = on; for (const B of this.up.values()) if (B.face) B.face.emissiveIntensity = this.glow; }
  /** The lamp of the bell answers. */
  press(id) { const B = this.up.get(id); if (B?.panel) return B.panel.press(id); const m = B?.face; if (!m) return; m.emissiveIntensity = 1.4; setTimeout(() => { m.emissiveIntensity = this.glow; }, 700); }
}
