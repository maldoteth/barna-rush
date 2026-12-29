// Railings, slats and louvres as paint: one sheet with the bars drawn on it, for wherever a bar is thinner than a dot. Between the bars the sheet is not there. The numbers are those of the real bars in parts/bcn_balcony.js.
/** The first five are wrought iron with a hand rail; bars and lines are the grey steel of terraces, upright or level; tube is a ship's rail. */
export const RAIL = .024; // half the thickness of the hand rail
export const KIND = { plain: 0, belly: 0, spears: 0, scroll: 2, knop: 3, cross: 4, bars: 5, lines: 6, tube: 7 };

/** One stretch of railing. a, b: its ends [x, z], the outside on the right of the way from a to b as seen from above. profile: [[y, out], ...] from the foot to the hand rail at height h. gap: metres from bar to bar, 0 for none. both: to be seen from behind as well. */
export function sheet(k, a, b, profile, h, gap, kind, both) {
  const T = k.THREE, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ox = -(b[1] - a[1]) / L, oz = (b[0] - a[0]) / L, P = [], N = [], U = [], n = gap ? Math.max(1, Math.min(255, Math.round(L / gap))) : 0;
  const top = h + RAIL; for (let i = 0; i + 1 < profile.length; i++) {
    const [y0, q0] = profile[i], q1 = profile[i + 1][1], y1 = i + 2 === profile.length ? top : profile[i + 1][0], at = (e, y, q) => [e[0] + ox * q, y, e[1] + oz * q], c = [[...at(a, y0, q0), 0, y0 / top], [...at(b, y0, q0), 1, y0 / top], [...at(b, y1, q1), 1, y1 / top], [...at(a, y1, q1), 0, y1 / top]];
    for (const way of both ? [[0, 1, 2, 0, 2, 3], [0, 2, 1, 0, 3, 2]] : [[0, 1, 2, 0, 2, 3]]) for (const v of way) { const s = way[1] === 1 ? 1 : -1; P.push(...c[v].slice(0, 3)); U.push(...c[v].slice(3)); N.push(ox * s, 0, oz * s); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.userData.rail = { say: [n, Math.min(255, Math.round(L / (n || 1) * 100)), Math.round(h * 100)], kind: KIND[kind] }; return g;
}

/** In relief.js. rC says how many gaps a sheet has, how wide they are and how high it is, rK.z its kind, rU where on it we are. */
export const RAILS = /* glsl */`
float inBar(float d, float r, float w) { return clamp((min(d + w * .5, r) - max(d - w * .5, -r)) / w, 0., 1.); }
void rails() { vec3 q = floor(rC * 255. + .5); float gap = q.g / 100., kind = rK.z, h = q.b / 100., u = rU.x * q.r, y = rU.y * (h + ${RAIL}), wu = max(fwidth(u), 1e-4), wy = max(fwidth(y), 1e-4), many = smoothstep(.5, 1.1, wu), side = min(rU.x, 1. - rU.x) * q.r * gap;
  vec3 V = rW - landEye, N = normalize(rN); float out1 = abs(dot(V, N)), lean = max(.15, out1 / length(V.xz)), tip = max(.2, out1 / length(vec2(out1, V.y))), r = .0085; // bars are round: looked at along the wall they stay as wide, and only the gaps between them close
  bool steel = kind > 4.5; if (kind > 6.5) r = .016; else if (kind > 5.5) r = .02; else if (steel) r = .0095; r /= lean;
  float bars = q.r < .5 ? 0. : max(mix(inBar(abs(fract(u + .5) - .5) * gap, r, wu * gap), min(1., 2. * r / gap), many), steel ? 0. : inBar(side, .015 / lean, wu * gap)), a = 1. - bars;
  if (kind > 5.5) { bool tube = kind > 6.5; float s = tube ? .22 : .18, t = tube ? (h - y) / s : (y - .14) / s; a *= (1. - inBar(h - y, .024 / tip, wy)) * (1. - mix(inBar(abs(fract(t + .5) - .5) * s, (tube ? .014 : .0125) / tip, wy), min(1., (tube ? .028 : .025) / s / tip), smoothstep(.5, 1.1, wy / s)) * step(tube ? .5 : -.3, t) * step(t, tube ? 3.3 : 4.3)); }
  else if (steel) a *= (1. - inBar(h - y, .0225 / tip, wy)) * (1. - inBar(y - .09, .015 / tip, wy));
  else a *= (1. - inBar(h - y, .024 / tip, wy)) * (1. - inBar(y - .06, .014 / tip, wy)) * (1. - inBar(h - .11 - y, .01 / tip, wy));
  a = 1. - a; if (kind > 1.5 && kind < 2.5) { vec2 p = vec2((fract(u) - .5) * gap, y), w2 = vec2(wu * gap, wy); float w = max(w2.x, w2.y), k = gap * .27, g = h - .11, fuzz = smoothstep(.10, .22, w); // a ring under the hand rail, and an S below it
    float s = inBar(abs(length(p - vec2(0., g - k - .02)) - k), .012, w); vec2 lo = p - vec2(k * .35, .17 + k * .9), hi = p - vec2(-k * .35, g - k * 3.3); s = max(s, inBar(abs(length(lo) - k * .8), .011, w) * step(lo.y, max(0., lo.x * -2.))); s = max(s, inBar(abs(length(hi) - k * .8), .011, w) * step(max(0., hi.x * 2.) * -1., hi.y));
    vec2 A = vec2(-k * .45, .17 + k * .9), B = vec2(k * .45, g - k * 3.3), t = B - A; float f = clamp(dot(p - A, t) / dot(t, t), 0., 1.); s = max(s, inBar(length(p - A - t * f), .011, w)); a = 1. - (1. - a) * (1. - mix(s, .13 * step(.08, y) * step(y, g), fuzz)); }
  if (kind > 2.5 && kind < 3.5) a = max(a, mix(inBar(abs(fract(u + .5) - .5) * gap, .021, wu * gap), .042 / gap, many) * inBar(y - h * .48, .045, wy));
  if (kind > 3.5 && kind < 4.5) { float v = (y - .07) / (h - .2), x = fract(u), w = (wu + wy / (h - .2)) * .5; a = max(a, step(0., v) * step(v, 1.) * max(inBar(x - v, .024, w), inBar(1. - x - v, .024, w))); }
  float shade = 0.; // real bars throw a thin shade on the wall behind them: where the sun shines, the paint is that much denser
#if NUM_DIR_LIGHTS > 0
  shade = smoothstep(0., .35, dot((vec4(directionalLights[0].direction, 0.) * viewMatrix).xyz, normalize(rN) * (gl_FrontFacing ? 1. : -1.))) * min(1., dot(directionalLights[0].color, vec3(.3)));
#endif
  a = 1. - pow(1. - a, 1.05 + .7 * shade);
  if (lTick > 0.) { if (a < .02) discard; fA = a; } /* src/light/chunks.js scatters it, and the pictures laid over one another make a clean line of it again */ else { float n = max(uReach.z, 1.), k4 = floor(a * n + lGrain(lDot)); if (k4 < .5) discard; fA = (k4 + .1) / n; } /* whole samples, so that every card counts them alike */ fCol = steel ? vec3(.069, .074, .076) : vec3(.011, .0115, .012); fRough = .5; fN = normalize(vec3(-V.x, 0., -V.z)); /* what one sees of round bars looks back at the eye: a sheet would shine like glass along the wall */ }
void slats(vec3 base, float nb, bool leaf) { float pitch = leaf ? .13 : .1, dark = leaf ? .35 : .26, t = rW.y / pitch, w = max(fwidth(t), 1e-4); vec2 e = vec2(t - w * .5, t + w * .5), I = floor(e) * dark + min(fract(e), dark); fCol = base * (.86 + .22 * nb) * mix(1., .111, clamp((I.y - I.x) / w, 0., 1.)); fRough = .34; }`;
