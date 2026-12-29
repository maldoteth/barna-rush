const PERIOD = 6.2,
  OMEGA = (2 * Math.PI) / PERIOD,
  SLOW = 2.6,
  HEIGHT = 0.6;
/** Metres from the beach at which the water begins to rise in waves of its own. */
export const REACH = 60;

const n = (v) => (+v).toFixed(5);
export const WAVES = `
  struct Wave { float h, crest, back, broken, power; };
  float waveLag(vec2 w) { return 1.5 * sin(dot(w, vec2(.011, .007))) + 1.1 * sin(dot(w, vec2(-.006, .017)) + 1.3) + .32 * sin(dot(w, vec2(.058, .049))); }
  float wavePower(float k, vec2 w) { return clamp(.62 + .28 * sin(k * 2.399 + .6 * sin(k * .7)) + .26 * sin(dot(w, vec2(.045, .031)) + k * 1.9) + .22 * sin(dot(w, vec2(-.083, .052)) + k * 3.7), .14, 1.25); }
  float wavePhase(float x, vec2 w, float t) { return (${n(OMEGA)} * (t + ${n(SLOW)} * sqrt(max(x, 0.) + .3)) + waveLag(w)) / 6.283185; }
  Wave waveAt(float x, vec2 w, float t) {
    float ph = wavePhase(x, w, t), k = floor(ph), q = ph - k - .5, a = wavePower(k, w), s = max(x, 0.) / (5.5 + 6.5 * a), steep = smoothstep(2.6, 1., s);
    float high = a * ${n(HEIGHT)} * (s > 1. ? mix(1., .22, smoothstep(1., 4.6, s)) : mix(.26, 1., s)) * smoothstep(${n(REACH)}, ${n(REACH * 0.6)}, x), wide = q < 0. ? mix(.14, .052, steep) : mix(.15, .19, steep), top = exp(-q * q / (wide * wide));
    Wave v; v.h = high * top - .05 * smoothstep(0., 9., x) * smoothstep(60., 30., x); v.crest = top; v.back = q; v.power = a; v.broken = smoothstep(1.12, .84, s) * smoothstep(.24, .52, a); return v; }
  /** Metres that the water has run up the sand. */
  float runUp(vec2 w, float t) { float ph = wavePhase(0., w, t) - .5, k = floor(ph), s = ph - k, far = .8 + 3.5 * wavePower(k, w), u = s < .34 ? 1. - (1. - s / .34) * (1. - s / .34) : 1. - (s - .34) * (s - .34) / .4356; return mix(.3, far, u); }
  /** How long ago the water left this spot, 0 to 1 of a period; 1 where it has not been. */
  float dryFor(float d, vec2 w, float t) { float ph = wavePhase(0., w, t) - .5, k = floor(ph), s = ph - k; float r = runUp(w, t); if (d < r) return 0.; for (int i = 0; i < 2; i++) { float far = .8 + 3.5 * wavePower(k - float(i), w); if (far > d) { float u = clamp((d - .3) / (far - .3), 0., 1.), left = .34 + .66 * sqrt(1. - u), since = s + float(i) - left; if (since > 0.) return clamp(since, 0., 1.); } } return 1.; }`;

const sin = Math.sin,
  clamp = (v, a, b) => (v < a ? a : v > b ? b : v),
  mix = (a, b, t) => a + (b - a) * t,
  step = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
const lag = (x, z) => 1.5 * sin(x * 0.011 + z * 0.007) + 1.1 * sin(x * -0.006 + z * 0.017 + 1.3) + 0.32 * sin(x * 0.058 + z * 0.049);
const power = (k, x, z) =>
  clamp(
    0.62 + 0.28 * sin(k * 2.399 + 0.6 * sin(k * 0.7)) + 0.26 * sin(x * 0.045 + z * 0.031 + k * 1.9) + 0.22 * sin(x * -0.083 + z * 0.052 + k * 3.7),
    0.14,
    1.25
  );
const phase = (d, x, z, t) => (OMEGA * (t + SLOW * Math.sqrt(Math.max(d, 0) + 0.3)) + lag(x, z)) / (2 * Math.PI);
/** Height of the water over its still level at x, z, d metres out from the beach. */
export function waveHeight(d, x, z, t) {
  const ph = phase(d, x, z, t),
    k = Math.floor(ph),
    q = ph - k - 0.5,
    a = power(k, x, z),
    s = Math.max(d, 0) / (5.5 + 6.5 * a),
    steep = step(2.6, 1, s);
  const high = a * HEIGHT * (s > 1 ? mix(1, 0.22, step(1, 4.6, s)) : mix(0.26, 1, s)) * step(REACH, REACH * 0.6, d),
    wide = q < 0 ? mix(0.14, 0.052, steep) : mix(0.15, 0.19, steep);
  return high * Math.exp((-q * q) / (wide * wide)) - 0.05 * step(0, 9, d) * step(60, 30, d);
}
/** Metres that the water has run up the sand at x, z. */
export function runUp(x, z, t) {
  const ph = phase(0, x, z, t) - 0.5,
    k = Math.floor(ph),
    s = ph - k,
    far = 0.8 + 3.5 * power(k, x, z),
    u = s < 0.34 ? 1 - (1 - s / 0.34) ** 2 : 1 - (s - 0.34) ** 2 / 0.4356;
  return mix(0.3, far, u);
}
/** Depth of the still water d metres out, for whoever stands in it. */
export const depthAt = (d) => (d <= 0 ? 0 : 1.9 * (1 - Math.exp(-d * 0.062)));
