// Where the sun of Barcelona stands at a moment, seen from inside the temple, and what light sun and sky give then.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const RAD = Math.PI / 180, LAT = 41.4036 * RAD, LON = 2.1744;
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), soft = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

/** Azimuth clockwise from north and height above the horizon, in radians, at a moment in ms (after the Astronomical Almanac, good to a hundredth of a degree). */
export function sunAt(ms) {
  const n = ms / 864e5 + 2440587.5 - 2451545, g = (357.528 + .9856003 * n) * RAD, q = 280.46 + .9856474 * n, l = (q + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RAD, e = (23.439 - 4e-7 * n) * RAD;
  const ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), de = Math.asin(Math.sin(e) * Math.sin(l)), h = ((280.46062 + 360.98564737 * n + LON) % 360) * RAD - ra;
  const el = Math.asin(Math.sin(LAT) * Math.sin(de) + Math.cos(LAT) * Math.cos(de) * Math.cos(h)), az = Math.atan2(-Math.sin(h), Math.tan(de) * Math.cos(LAT) - Math.sin(LAT) * Math.cos(h));
  return { az: (az + 2 * Math.PI) % (2 * Math.PI), el: el + .0003 / Math.tan(Math.max(el, -.01) + .0031 / (Math.max(el, -.01) + .0892)) };
}

/** The same in the temple's own frame: +x south-east to the Glory front, +z south-west to the Passion. */
export function direction({ az, el }) { const a = az - 135 * RAD, c = Math.cos(el); return [Math.cos(a) * c, Math.sin(el), Math.sin(a) * c]; }

/** Everything the light of a moment needs. cloud 0..1: how much of the sun the clouds take away. */
export function daylight(ms, cloud = 0) {
  const s = sunAt(ms), dir = direction(s), deg = s.el / RAD, up = soft(-.8, 3.5, deg), day = soft(-7, 9, deg), low = 1 - soft(2, 24, deg);
  const m = 1 / (Math.sin(Math.max(s.el, 0)) + .5057 * (Math.max(deg, 0) + 6.08) ** -1.6364), sun = [.045, .085, .17].map((t, i) => [12.6, 12, 11][i] * Math.exp(-t * Math.min(m, 16)) * up * (1 - .94 * cloud));
  const clear = mix([.62, .86, 1.2], [.66, .62, .78], low * .6), grey = [.92, .96, 1.02], sky = mix(clear, grey, cloud * .85).map(v => v * (.05 + .95 * day) * day), glow = mix([.5, .47, .42], [1.5, .72, .3], low).map(v => v * day * (1 - .8 * cloud));
  return { dir, deg, sun, sky, glow, day, night: 1 - soft(-6, 2, deg), town: [.03, .022, .018].map(v => v * (1 - day)) };
}

/** Light that comes from one direction of the sky; the same words as skyFrom in rays.js. */
export function skyFrom(D, d) {
  const s = Math.max(d[0] * D.dir[0] + d[1] * D.dir[1] + d[2] * D.dir[2], 0), y = d[1], land = .34 + .66 * soft(-.12, .16, y);
  return D.sky.map((v, i) => (v * (.8 + .5 * Math.exp(-Math.max(y, 0) * 3)) + D.glow[i] * (.55 * s ** 3 + 1.1 * s ** 16)) * land + D.town[i] * (1.3 - Math.max(y, 0)));
}
