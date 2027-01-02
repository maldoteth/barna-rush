// Her head: the person `rosie` of src/people/head (docs/HEADS.md) on the bones of the hero. The neck of that person is fitted into the ribbed collar once; everything else about face and hair is hers.
import * as THREE from 'three';
import { crown } from './curls.js';
import { shadeLocks } from './groom.js';
import { U } from '../data.js';
import { head } from '../people/head/mesh.js'; import { glasses } from '../people/head/glasses.js';
import { personOf } from '../together/people.js'; import { INDEX } from './rig.js';

/** Where the middle between her eyes stands in the pose she is modelled in, and how much larger than life the library's head is taken so that it suits her body. */
export const EYES = new THREE.Vector3(0, 1.664, -.085), SCALE = 1.035;
const CARRIES = ['head', 'neck', 'chest'], NEAR = 4, TINY = 26;
const soft = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** How far the collar of her jumper stands from the middle of her neck, in metres: `side` 0 in front and behind, 1 beside; `wide`: 1, or as much more as the broader clothes give. */
const collar = (side, back, wide) => (1 + (wide - 1) * side * side) * ((back ? .053 : .0465) + ((back ? .064 : .061) - (back ? .053 : .0465)) * side * side);
/** Moves the neck back over her shoulders and draws it in where the collar holds it. P: points told from the middle between the eyes, changed in place. */
function fitNeck(P, count, wide) {
  for (let i = 0; i < count * 3; i += 3) {
    const y = P[i + 1] * SCALE + EYES.y; if (y > 1.585) continue;
    P[i + 2] += .020 * soft(1.585, 1.515, y);
    const hold = soft(1.545, 1.508, y); if (!hold) continue;
    const x = P[i] * SCALE, z = P[i + 2] * SCALE + EYES.z - .024, r = Math.hypot(x, z), most = collar(Math.abs(x) / (r || 1), z > 0, wide), k = 1 + (1 / (1 + (r / most) ** 6) ** (1 / 6) - 1) * hold;
    P[i] *= k; P[i + 2] = (z * k + .024 - EYES.z) / SCALE;
  }
}
/** Three bones carry it all: head, neck and, under the collar, the chest, which there take the same shares as the jumper. */
function carriers(d) {
  const kind = d.meta.bones.map(([name, up], i, all) => { for (let k = i; k >= 0; k = all[k][1]) { if (all[k][0] === 'Head') return 0; if (all[k][0] === 'Neck') return 1; } return 2; }), n = d.bone.length / 4, bone = new Uint8Array(n * 4), weight = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const w = [0, 0, 0]; for (let k = 0; k < 4; k++) w[kind[d.bone[i * 4 + k]]] += d.weight[i * 4 + k] / 255;
    const y = d.rest[i * 3 + 1] * SCALE + EYES.y, k = soft(1.54, 1.508, y), knit = .45 * soft(1.46, 1.54, y); w[0] *= 1 - k; w[1] = w[1] * (1 - k) + knit * k; w[2] = w[2] * (1 - k) + (1 - knit) * k;
    const a = Math.round(w[0] * 255), b = Math.min(255 - a, Math.round(w[1] * 255)); bone.set([0, 1, 2, 0], i * 4); weight.set([a, b, 255 - a - b, 0], i * 4);
  }
  return { skinIndex: new THREE.BufferAttribute(bone, 4), skinWeight: new THREE.BufferAttribute(weight, 4, true) };
}
/** What lies below the edge of the collar is never seen; in front it is cut a little higher, for some come with a necklace. */
const above = (index, P) => { const out = []; for (let i = 0; i < index.length; i += 3) if ([0, 1, 2].some(k => P[index[i + k] * 3 + 1] * SCALE + EYES.y > (P[index[i + k] * 3 + 2] < .05 ? 1.518 : 1.482))) out.push(index[i], index[i + 1], index[i + 2]); return new THREE.BufferAttribute(new Uint16Array(out), 1); };
/** How freely each point of the hair moves: 0 where its lock grows from the head, 1 from seven centimetres below on. */
function looseness(index, P) {
  const up = Int32Array.from({ length: P.length / 3 }, (_, i) => i), find = a => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, top = new Map(), out = new Uint8Array(up.length);
  for (let i = 0; i < index.length; i += 3) { up[find(index[i + 1])] = find(index[i]); up[find(index[i + 2])] = find(index[i]); }
  for (const v of index) { const r = find(v); top.set(r, Math.max(top.get(r) ?? -1, P[v * 3 + 1])); }
  for (const v of index) out[v] = 255 * soft(.008, .07, top.get(find(v)) - P[v * 3 + 1]);
  return new THREE.BufferAttribute(out, 1, true);
}
/** Fair hair asks for its place in the sun's shadow 18 cm nearer to the sun, so that her own head draws no hard edges on it; its dark side comes from the shape alone (AIRY in src/people/head/skin.js). share: GLSL, how much of this point is hair */
const sunlit = share => `#include <shadowmap_vertex>\n#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0\nvDirectionalShadowCoord[0].z -= .0002 * ${share};\n#endif`;
/** The same for the hair that is painted on the head. */
function clear(m, airy, stir) { const was = m.onBeforeCompile; m.customProgramCacheKey = () => 'herSkin'; m.onBeforeCompile = s => { was(s); s.uniforms.uHelm = stir.uHelm; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D tMask; ' + PRESSED).replace('#include <skinning_vertex>', 'transformed = pressed(transformed);\n#include <skinning_vertex>').replace('#include <shadowmap_vertex>', airy ? sunlit('smoothstep(.05, .4, texture2D(tMask, uv).g)') : '#include <shadowmap_vertex>'); }; }
/** The shade painted into the library's necks is that of the clothes they came in: hers leave the nape free. */
function bright(h, P) { const a = h.near.attributes.shade; for (let i = 0; i < h.S.c.skin; i++) { const k = soft(1.62, 1.56, P[i * 3 + 1] * SCALE + EYES.y); if (k) a.array[i * 2] += (Math.max(a.array[i * 2], 225) - a.array[i * 2]) * k; } }
/** While the lips are shut, teeth and gums draw back: on some faces they came through the skin below the lip. */
function behind(m) { const was = m.onBeforeCompile; m.customProgramCacheKey = () => 'herMouth'; m.onBeforeCompile = s => { was(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uOpen;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.z += .008 * (1. - smoothstep(.15, .6, uOpen));'); }; }
/** Hair under a helmet lies close to the head, and comes out wide again below the rim, however much of it there is. Points told from the middle between the eyes. */
const PRESSED = 'uniform float uHelm; vec3 pressed(vec3 p) { if (uHelm < .5) return p; const vec3 c = vec3(0., .033, .094); vec3 d = p - c; float low = .018 - p.z * .16 - p.y; if (low < 0.) return c + d / max(1., length(d / vec3(.103, .107, .126))); d.xz /= max(1., length(d.xz / vec2(.098, .119)) / (1. + low * 11.)); return c + d; }';
/** Short hair in the wind: the ends lift outwards and flutter, the roots stay. Left out are what stands above the rim of a helmet, and, of `lobes` people, the ends behind the lobes of the ears, which hung there like rings. */
function loosen(m, airy, lobes, stir, locks) {
  const was = m.onBeforeCompile; m.customProgramCacheKey = () => 'herCards';
  m.onBeforeCompile = s => {
    was(s); Object.assign(s.uniforms, stir, { uLobes: { value: lobes ? 1 : 0 }, uLocks: locks });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float loose; uniform float uStir, uFlap, uLobes; uniform vec3 uSway, uLocks; varying float vCut; ' + PRESSED)
      .replace('#include <skinning_vertex>', `{ float ph = uFlap * .55 + position.x * 31. + position.y * 17.; vec3 out_ = normalize(position - vec3(0., .02, .075)); transformed += loose * (out_ * uStir * (.0020 + .0018 * sin(ph) + .0010 * sin(ph * 2.3 + position.z * 40.)) + vec3(0., 0., .0025) * uStir + uSway * .04);
      float tip = loose*loose*(1.-uHelm);
      transformed += tip * uLocks * (.87+.13*sin(position.x*39.+position.z*21.));
      vCut = max(uHelm * step(.018 - position.z * .16, position.y), uLobes * step(.050, abs(position.x)) * step(.085, position.z) * step(position.y, -.044)); transformed = pressed(transformed); }\n#include <skinning_vertex>`).replace('#include <shadowmap_vertex>', airy ? sunlit('1.') : '#include <shadowmap_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vCut;').replace('#include <map_fragment>', 'if (vCut > .5) discard;\n#include <map_fragment>');
  };
}

const cuts = [[0,0,0],[-.18,-.045,0],[-.09,.22,0],[.04,.08,.28]];
const dyes = [null,[.52,.005],[1.45,.07],[2.25,.135]];
const eyewear = [null,
  { wide:.046, high:.041, square:.1, rim:.002, color:0x49271a },
  { wide:.052, high:.038, square:.85, rim:.0024, color:0x1e222a, tint:.66 },
  { wide:.047, high:.042, square:.17, rim:.00135, color:0xdfa953, metal:.8 },
];
const comb = `
uniform vec3 uTrim;
vec3 combed(vec3 p, float mask) {
  vec3 d = p - vec3(0., .028, .092);
  float crown = smoothstep(.024, .106, p.y);
  float ends = smoothstep(.078, .142, length(d));
  float k = mask * (1.-uHelm) * max(ends, .56*crown);
  p.x += k * (uTrim.x * d.x + uTrim.z * crown * .105);
  p.z += k * d.z * uTrim.x * .56;
  p.y += k * uTrim.y * crown * .112;
  return p;
}`;
function cutMaterial(m, trim, cards) {
  const prior = m.onBeforeCompile;
  m.customProgramCacheKey = () => cards ? 'lead-hair-2' : 'lead-skin-2';
  m.onBeforeCompile = shader => {
    prior(shader);
    shader.uniforms.uTrim = trim;
    shader.vertexShader = shader.vertexShader
      .replace('vec3 pressed(vec3 p)', comb + '\nvec3 pressed(vec3 p)')
      .replace('transformed = pressed(transformed);', 'transformed = pressed(combed(transformed, ' +
        (cards ? '1.' : 'smoothstep(.08,.58,texture2D(tMask, uv).g)') + '));');
  };
}

export class Face {
  /** hero: her bones and the group she is drawn in; id: whose head, a name in src/people/head/looks.js */
  constructor(hero, id = 'rosie') { this.hero = hero; this.id = id; this.on = false; this.point = new THREE.Vector3(); }
  /** The cards of the hair throw no shadow, or patches lay on her head: the hair modelled below them does. */
  async load() {
    const { ease } = personOf(this.id), h = this.h = head(this.id, { look: {
      ...(ease ? { ease } : {}),
      ...(this.id === 'm12' ? { years:21, sharedGaze:true, tired:.08, folds:.64, iris:0x633f25, core:0x33231b, closeCut:true } :
        this.id === 'fp2' ? { years:19, sharedGaze:true, tired:.05, folds:.58, iris:0x6a4528, core:0x362213 } : {}),
    } }), { hero } = this; await h.ready;
    const S = h.S, rest = h.rest.slice(); fitNeck(rest, S.c.skin, personOf(this.id).cut ? 1.09 : 1); h.rest = rest; h.now.set(rest);
    const place = new THREE.Matrix4().compose(EYES, new THREE.Quaternion(), new THREE.Vector3(SCALE, SCALE, SCALE)), bones = CARRIES.map(n => hero.body.bones[INDEX[n]]), inverse = CARRIES.map(n => hero.skel.boneInverses[INDEX[n]].clone().multiply(place));
    this.skel = new THREE.Skeleton(bones, inverse); const share = carriers({ ...h.d, rest }), { skin, mouth, hair, body } = h.parts;
    h.near.setIndex(above(S.near, rest)); h.far.setIndex(above(S.farI, rest)); body.geometry.dispose(); body.material.dispose(); h.pic.body.dispose(); h.pic.bodyRelief?.dispose(); h.pic.body = h.pic.bodyRelief = null; delete h.parts.body;
    for (const g of [h.near, h.far, mouth.geometry, ...(hair ? [hair.geometry] : [])]) for (const k in share) g.setAttribute(k, share[k]);
    this.locks = { value:new THREE.Vector3() };
    const { airy } = h.look_; clear(skin.material, airy, hero.fabric.stir); behind(mouth.material); bright(h, rest); if (hair) { hair.geometry.setAttribute('loose', looseness(hair.geometry.index.array, rest)); loosen(hair.material, airy, this.id === 'rosie', hero.fabric.stir, this.locks); hair.castShadow = false; }
    this.trim = { value: new THREE.Vector3() };
    cutMaterial(skin.material, this.trim, false);
    if (hair) cutMaterial(hair.material, this.trim, true);
    shadeLocks(h);
    this.coils = crown(h);
    this.originalDye = skin.material.uniforms.uDye.value.clone();
    this.meshes = [skin, mouth, hair, this.coils].filter(Boolean); for (const m of this.meshes) { hero.root.add(m); m.bind(this.skel, new THREE.Matrix4()); }
    inverse[0].decompose(h.skull.position, h.skull.quaternion, h.skull.scale); bones[0].add(h.skull); h.root = hero.root; if (h.look_.glasses) h.skull.add(glasses(h, h.look_.glasses));
    skin.onBeforeRender = renderer => { this.renderer = renderer; };
    this.show(false); return this;
  }
  style(role) {
    const h = this.h;
    this.trim.value.fromArray(cuts[role?.cutStyle] || cuts[0]);
    const tint = dyes[role?.dye];
    for (const part of [h.parts.skin,h.parts.hair]) {
      const v = part?.material.uniforms.uDye.value;
      if (v) tint ? v.fromArray(tint) : v.copy(this.originalDye);
    }
    const next = role?.frames || 0;
    if (this.pair === next) return;
    if (this.specs) {
      this.specs.removeFromParent();
      this.specs.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
      this.specs = null;
    }
    this.pair = next;
    if (eyewear[next]) {
      this.specs = glasses(h, eyewear[next]);
      h.skull.add(this.specs);
    }
  }
  /** Lays the straps of the helmet round this face. */
  wearing(helm) { const { h, hero } = this, L = h.d.meta.landmarks, at = (h.rest.slice(0, h.S.c.skin * 3)).map((v, i) => v * SCALE + EYES.getComponent(i % 3)), up = y => (y - h.d.meta.mid[1]) * SCALE + EYES.y; helm.fit(at, up(L.lipLow[1]), up(L.chin), hero.skel.boneInverses[INDEX.head]); }
  /** Everything of the head that is drawn. */
  get all() { const L = [...this.meshes]; this.h.skull.traverse(o => o.isMesh && L.push(o)); return L; }
  dispose() { const { h } = this; this.show(false); h.root = h.skull; h.dispose(); for (const m of this.meshes) { m.removeFromParent(); m.geometry.dispose(); if (m!==this.coils) m.material.dispose(); } this.skel.dispose(); head.forget(this.id); }
  /** Pores and folds, once. */
  paint(renderer) { if (!this.h.paper) this.h.paint(renderer); }
  show(on) { this.on = on; if (!this.h) return; for (const m of this.meshes) m.visible = on && (m!==this.coils || !this.h.level); this.h.skull.visible = on; }
  /** After every move of the bones: takes over the expression of the pose (Body.face). far: the camera's distance times half its field, or nothing for a close shot. Pores are painted here, between two pictures: painting while one is drawn leaves its textures unbound and turns her black. */
  follow(far = 0) {
    const { h, hero } = this, f = hero.body.mood; if (this.renderer) this.paint(this.renderer);
    if (this.coils) this.coils.visible = this.on && far <= NEAR;
    if (!this.on || !f || far > TINY) return;
    if (f.locks) this.locks.value.fromArray(f.locks);
    else this.locks.value.set(0,0,0);
    h.detail(far > NEAR ? 1 : 0);
    const smile = f.smile || 0, crook = f.crook ?? .07, part = soft(.76, 1.06, smile), open = Math.max(part, f.open || 0), brow = f.brow || 0, [right, up] = f.look || [0, 0], blink = f.blink || 0;
    h.set({ smileLeft: smile * (1 + crook) * 1.05, smileRight: smile * (1 - crook) * 1.05, cheekSquint: smile * .35, mouthUpperUp: open * .28, mouthLowerDown: open * .22, jawOpen: open * .07 + (f.open || 0) * .16, eyeBlinkLeft: blink, eyeBlinkRight: f.blinkR ?? blink, browInnerUp: brow * .5, browOuterUp: brow * .55, browDown: (f.frown || 0) * .9, eyeSquint: (f.squint || 0) * .45, eyeWide: (f.wide || 0) * .6 - blink * .24 });
    if (f.at) hero.root.localToWorld(this.point.copy(f.at));
    else {
      // The skeleton can move between two draws. Use this pose for both
      // eyes, even when a greeting starts during a turn.
      h.skull.updateWorldMatrix(true,false);
      const distance = 1 / Math.max(.125,1/3 + (f.focus || 0));
      const flat = Math.cos(up);
      this.point.set(Math.sin(right)*flat,Math.sin(up),-Math.cos(right)*flat)
        .multiplyScalar(distance/SCALE).applyMatrix4(h.skull.matrixWorld);
    }
    // Change the pupil over time in the city rather than snapping it when
    // the weather changes. Repeated passes in the mirror do not advance it.
    const now = U.uTime.value;
    const goal = .285 + .153*U.uNight.value + .024*U.uWet.value;
    const dt = Math.min(.25,Math.max(0,now-(this.lastLight ?? now)));
    const pupil = this.pupil ?? goal;
    this.pupil = pupil + (goal-pupil)*(1-Math.exp(-dt*(pupil>goal ? 4.5 : 1.65)));
    this.lastLight = now;
    for (const eye of h.eyes.balls) {
      const u = eye.material.uniforms;
      u.uPupil.value = this.pupil;
      u.uDaylight.value = (1-.82*U.uNight.value)*(1-.32*U.uWet.value);
    }
    h.look(this.point).tick();
  }
}
