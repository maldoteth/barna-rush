let screen = null;
/** The white sheet with round holes that wraps the buildings of the yacht harbour. One sees through its holes; far off, where a hole is smaller than a dot of the picture, it closes and takes the mean tone. */
export function lattice(k) {
  if (screen) return screen;
  const m = (screen = new k.THREE.MeshStandardMaterial({ color: 0xe9e6de, roughness: 0.52, metalness: 0, side: k.THREE.DoubleSide }));
  m.name = 'port lattice';
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 aSheet; varying vec2 vSheet;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSheet = aSheet;');
    const night = /uniform float uNight/.test(s.fragmentShader) ? '' : 'uniform float uNight;\n';
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${night}varying vec2 vSheet; float sheetFar = 0.;`)
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        { vec2 s_ = vec2(.23, .3984), a_ = mod(vSheet, s_) - s_ * .5, b_ = mod(vSheet + s_ * .5, s_) - s_ * .5; float d_ = min(length(a_), length(b_)), x_ = fwidth(vSheet.x), y_ = fwidth(vSheet.y), w_ = max(sqrt(x_ * y_) * 1.15 + .12 * max(x_, y_), 1e-5);
          sheetFar = smoothstep(.075, .19, w_); float r_ = .087 * (1. - sheetFar);
          if (sheetFar < .97 && d_ < r_) discard;
          diffuseColor.rgb *= mix(1. - .4 * smoothstep(r_ + .02 + w_, r_, d_), .66, sheetFar); }`
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1., .74, .46) * uNight * (.045 + .05 * sheetFar);');
  };
  m.customProgramCacheKey = () => 'port-lattice';
  return m;
}
/** Collects sheets of lattice. sheet(corners): four points [x, y, z], counter-clockwise for who looks at it, the first two along its foot. */
export function sheets(k) {
  const P = [],
    N = [],
    U = [];
  const sheet = (a, b, c, d) => {
    const v = (p, q) => [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
      u = v(a, b),
      w = v(a, d),
      n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
      l = Math.hypot(...n),
      L = Math.hypot(...u),
      at = p => {
        const q = v(a, p),
          x = (q[0] * u[0] + q[1] * u[1] + q[2] * u[2]) / L;
        return [x, Math.sqrt(Math.max(0, q[0] ** 2 + q[1] ** 2 + q[2] ** 2 - x * x))];
      };
    for (const p of [a, b, c, a, c, d]) {
      P.push(...p);
      N.push(n[0] / l, n[1] / l, n[2] / l);
      U.push(...at(p));
    }
  };
  /** Along a line of the plan, from y0 to y1; it looks to the right of who walks from a to b with y up, so walk round a house against the clock. */
  const upright = (a, b, y0, y1) => sheet([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]);
  const done = () => {
    const g = new k.THREE.BufferGeometry();
    g.setAttribute('position', new k.THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new k.THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('aSheet', new k.THREE.Float32BufferAttribute(U, 2));
    return { geo: g, mat: lattice(k) };
  };
  return { sheet, upright, done };
}
