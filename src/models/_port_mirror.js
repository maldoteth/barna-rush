let glass = null;
/** The dark mirror over the entrance of the Maremàgnum. What it shows is worked out for each dot: the ray from the eye is turned back at the glass and followed down to the boards, the tables, the parasols, the people and the water. yaw: how the house is turned; deep: how far in the boards go. */
export function mirror(k, yaw, deep) {
  if (glass) return glass;
  const m = (glass = new k.THREE.MeshStandardMaterial({ color: 0x0b0e10, roughness: 0.06, metalness: 0 }));
  m.name = 'port mirror';
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSpot, vOff;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSpot = position; vOff = (modelMatrix * vec4(position, 1.)).xyz - position;');
    const night = /uniform float uNight/.test(s.fragmentShader) ? '' : 'uniform float uNight;\n';
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        ${night}varying vec3 vSpot, vOff;
        float mSeed(vec2 p) { return fract(sin(dot(p, vec2(41.7, 289.3))) * 43758.5453); }
        vec4 mGround(vec2 h, float w) {
          float wood = step(h.y, 5.4) * step(${(-deep).toFixed(1)}, h.y) * step(26., h.x) * step(h.x, 108.), n = mSeed(floor(h * vec2(.7, 2.2)));
          vec3 c = mix(vec3(.50, .47, .42) * (.86 + .24 * mSeed(floor(h / 1.2))), vec3(.17, .092, .062) * (.8 + .4 * n), wood);
          c *= 1. - .45 * wood * (1. - smoothstep(0., .05 + w, abs(fract(h.y / .6) - .5) * .6)) * (1. - smoothstep(.1, .5, w));
          c = mix(c, vec3(.035, .085, .105), smoothstep(26., 26.5, h.y)); float sun = smoothstep(-1.5, 1., h.y);
          vec2 q = vec2(h.x, h.y + 5.4), g = floor((q + vec2(0., 1.9)) / vec2(3.55, 3.7)), f = q - (g + .5) * vec2(3.55, 3.7) + vec2(0., 1.9); float shade_ = step(42., h.x) * step(h.x, 58.) * step(abs(q.y), 3.9);
          c = mix(c, vec3(.80, .78, .73) * (.9 + .1 * step(f.x, f.y)), shade_ * (1. - smoothstep(1.36, 1.4 + w, max(abs(f.x), abs(f.y)))));
          float bar_ = step(84., h.x) * step(h.x, 105.4) * step(abs(h.y + 4.), 5.); vec2 t = floor(h / 1.9), u = abs(h - (t + .5) * 1.9);
          c = mix(c, mix(vec3(.55, .07, .06), vec3(.75, .72, .66), step(.45, mSeed(t))), bar_ * (1. - smoothstep(.4, .42 + w, max(u.x, u.y)))); c = mix(c, vec3(.70, .50, .05), bar_ * step(4.6, abs(h.y + 4.)));
          vec2 i = floor(h / 2.6), o = (vec2(mSeed(i), mSeed(i + 9.)) - .5) * 1.7, e = (h - (i + .5) * 2.6 - o) * vec2(1.8, 1.); float who = mSeed(i + 3.), man = step(who, .3) * (1. - bar_) * (1. - shade_) * step(h.y, 22.);
          c = mix(c, vec3(.10, .09, .09) + .45 * vec3(step(.2, who), step(.1, who) * .6, step(.25, who)), man * (1. - smoothstep(.42, .5 + w, length(e - vec2(0., .25))))); c = mix(c, vec3(.22, .13, .08), man * (1. - smoothstep(.16, .2 + w, length(e + vec2(0., .32)))));
          return vec4(c, sun); }`
      )
      .replace(
        '#include <opaque_fragment>',
        `{ vec3 eye_ = cameraPosition - vOff, in_ = normalize(vSpot - eye_), n_ = normalize((vec4(normal, 0.) * viewMatrix).xyz), r_ = reflect(in_, n_);
          float down_ = smoothstep(-.02, -.1, r_.y), t_ = (vSpot.y - .2) / max(-r_.y, .02); vec3 p_ = vSpot + r_ * min(t_, 300.); vec2 h_ = vec2(p_.x * ${Math.cos(yaw).toFixed(6)} + p_.z * ${Math.sin(yaw).toFixed(6)}, -p_.x * ${Math.sin(yaw).toFixed(6)} + p_.z * ${Math.cos(yaw).toFixed(6)});
          vec4 g_ = mGround(h_, length(fwidth(h_)) * .7); vec3 sky_ = vec3(.35, .4, .45), sun_ = vec3(1.1);
          #ifdef LIGHT_PARS
            sky_ = lSky * .30; sun_ = lSunC * max(lSun.y, 0.) * .20;
          #endif
          vec3 seen_ = g_.rgb * (sky_ * (.45 + .55 * g_.a) + sun_ * g_.a + vec3(1., .62, .32) * uNight * .55 * exp(-max(h_.y + 8., 0.) * .09));
          float f_ = .42 + .58 * pow(1. - clamp(-dot(in_, n_), 0., 1.), 4.); outgoingLight = mix(outgoingLight, seen_ * f_ * vec3(.86, .93, .95) + outgoingLight * .25, down_); }
        #include <opaque_fragment>`
      );
  };
  m.customProgramCacheKey = () => 'port-mirror';
  return m;
}
