let stones = null;
/** Broken honey-coloured stone in wire baskets, drawn from the place on the wall; far off only its mean tone is left. */
export function gabion(k) {
  if (stones) return stones;
  const m = (stones = new k.THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.94, metalness: 0 }));
  m.name = 'port gabion';
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBasket, vFace;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBasket = position; vFace = normal;');
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vBasket, vFace;
        vec2 gSeed(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
        vec4 gStone(vec2 p) { vec2 c = floor(p), f = p - c, id = vec2(0.); float a = 8., b = 8.; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(i, j), r = g + gSeed(c + g) * .9 - f; float d = dot(r, r); if (d < a) { b = a; a = d; id = c + g; } else if (d < b) b = d; } return vec4(gSeed(id), sqrt(b) - sqrt(a), sqrt(a)); }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        { vec3 n_ = normalize(vFace); vec2 q_ = abs(n_.y) > .7 ? vBasket.xz : vec2(dot(vBasket, normalize(vec3(-n_.z, 0., n_.x))), vBasket.y); float w_ = max(fwidth(q_.x), fwidth(q_.y)), far_ = smoothstep(.035, .12, w_); vec4 g_ = gStone(q_ * vec2(3.1, 3.9));
          vec3 c_ = mix(vec3(.40, .27, .16), vec3(.60, .47, .33), g_.x) * (.72 + .5 * g_.y); c_ *= mix(.12, 1., smoothstep(.02, .17, g_.z)) * (1.12 - .35 * g_.w); vec2 m_ = abs(fract(q_ / .1) - .5) * .1; float wire_ = (1. - smoothstep(.0022, .0022 + w_, .05 - max(m_.x, m_.y))) * (1. - smoothstep(.004, .02, w_)); c_ = mix(c_, vec3(.42, .43, .42), wire_ * .7);
          diffuseColor.rgb = mix(c_, vec3(.40, .305, .21), far_); }`
      );
  };
  m.customProgramCacheKey = () => 'port-gabion';
  return m;
}
