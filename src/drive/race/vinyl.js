import * as THREE from 'three';
import { materials } from '../../kit.js';

const INK = '#101723', PEARL = '#fff9e7', ICE = '#1de4d5', GOLD = '#ffc75e', RED = '#ed1531';
const wraps = new Map();

function artwork(kit) {
  const canvas = document.createElement('canvas'); canvas.width = 1536; canvas.height = 1152;
  const g = canvas.getContext('2d'); g.scale(3.2, 3.2);
  function path(color, d, pen) {
    const p = new Path2D(d);
    if (pen) { g.strokeStyle = color; g.lineWidth = pen; g.stroke(p); }
    else { g.fillStyle = color; g.fill(p); }
  }
  function checks(x, y, n, size, color) {
    g.save(); g.translate(x, y); g.transform(1, .18, .46, 1, 0, 0); g.fillStyle = color;
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) {
      const a = size * Math.min(1, (n - i) / 3); g.fillRect(i * size, j * size, a, a);
    }
    g.restore();
  }
  function side(s) {
    function script(text, x, y, w, h, color, outline) {
      g.save(); g.translate(x, y); g.scale(s, -1); g.transform(1, 0, -.2, 1, 0, 0);
      g.font = '900 50px "Arial Black", Arial, sans-serif'; g.textAlign = 'center';
      g.scale(w / g.measureText(text).width, h / 36);
      if (outline) { g.strokeStyle = outline; g.lineWidth = 6; g.strokeText(text, 0, 0); }
      g.fillStyle = color; g.fillText(text, 0, 0); g.restore();
    }
    switch (kit) {
      case 'brasa':
        path(PEARL, 'M-170 77 L-29 36 L58 42 L162 91 L71 66 L114 91 L15 56 L-34 51 Z');
        path(INK, 'M-175 79 L-16 40 L135 90 L76 63 L181 86 L88 46 L121 43 L-57 14 L-85 20 L14 33 Z');
        path(ICE, 'M-117 66 L-7 42 L111 81 L-10 48 Z M-55 19 L80 49 L22 29 L72 34 Z');
        path(PEARL, 'M-70 16 L42 30 L-23 26 Z M33 58 L96 78 L46 65 Z');
        checks(41, 66, 12, 6, INK);
        script('19', -20, 33, 54, 35, PEARL, INK); script('BRASA', -20, 72, 32, 4.5, INK);
        break;
      case 'nit':
        path(GOLD, 'M-210 62 L-42 64 L54 22 L176 87 L57 46 L-23 77 Z');
        path(PEARL, 'M-195 60 L-44 62 L31 28 L-47 57 Z M51 21 L158 72 L53 15 Z');
        checks(45, 50, 11, 10, GOLD); script('22', -22, 24, 43, 26, GOLD, INK);
        break;
      case 'corall':
        path(PEARL, 'M-172 34 Q-25 46 20 74 T156 71 Q87 90 44 66 T-172 34');
        path(INK, 'M-155 27 Q-13 39 45 64 T154 68 Q71 83 21 45 T-155 27');
        path(PEARL, 'M-80 17 Q7 18 73 66 Q40 31 -6 15 Z');
        g.fillStyle = PEARL; g.beginPath(); g.arc(-16, 54, 29, 0, 2 * Math.PI); g.fill();
        script('03', -19, 41, 42, 25, INK); break;
      case 'pols':
        path('#172450', 'M-220 38 L-44 35 L58 92 L13 48 L132 90 L48 27 L169 84 L91 17 L-110 12 Z');
        path(RED, 'M-225 43 H-60 L-48 54 L-39 42 H21 L40 68 L48 40 L74 96 L70 60 L210 84 L65 50 L49 25 L37 58 L24 36 H-42 L-49 48 L-57 38 Z');
        script('07', -13, 49, 45, 27, '#172450', PEARL); break;
      case 'seda':
        path('#380e55', 'M-180 60 C8 -16 76 113 167 72 C95 92 32 -37 -180 60');
        for (const y of [0, 4, 12]) path('#ffd795', `M-152 ${53 + y} C-3 ${5 + y} 68 ${99 + y} 167 76`, y ? 1 : 3);
        for (const [x, y, r] of [[-36, 36, 5], [6, 51, 15], [25, 68, 7], [47, 42, 12], [71, 74, 16], [98, 86, 6]]) {
          g.save(); g.translate(x, y); g.rotate(x); g.scale(r, r);
          for (let i = 0; i < 5; i++) { g.rotate(2 * Math.PI / 5); path('#ffdeb1', 'M0 .16 Q-.59 .56 -.18 1 L0 .89 L.18 1 Q.59 .56 0 .16'); }
          g.restore();
        }
        break;
      case 'ona':
        path(ICE, 'M-220 53 Q-5 -23 81 53 T199 65 Q157 100 48 30 Q-39 -8 -220 53');
        path(PEARL, 'M-194 55 Q-36 1 43 58 T166 73 Q135 92 21 41 Q-59 13 -194 55');
        for (let i = 0; i < 5; i++) path(ICE, `M-112 ${49 + i * 5} Q-25 ${23 + i * 6} 86 89`, 1.3);
        script('11', -13, 33, 46, 34, PEARL, '#123694'); break;
      case 'fletxa':
        path(INK, 'M-218 70 L-25 52 L-86 17 H60 L137 86 L34 49 L79 90 L-10 64 Z');
        path(PEARL, 'M-148 61 L-33 48 L-72 24 L16 60 Z M37 63 L137 86 L71 79 Z');
        for (let i = 0; i < 5; i++) path(INK, `M${-77 + i * 15} 79 l9 0 34 -63 h-9 Z`);
        script('24', 7, 31, 45, 29, PEARL, INK); break;
    }
    if (kit !== 'seda') {
      script('R  / /  MOTOR', -61, 31, 23, 3, PEARL, INK);
      script('MONTSENY', -61, 25, 21, 3, PEARL, INK);
      script('B C N', -61, 19, 16, 3, PEARL, INK);
    }
  }
  for (const s of [1, -1]) {
    g.save(); g.translate(240, s === 1 ? 105 : 200); g.scale(1, -1);
    g.beginPath(); g.rect(-240, 10, 480, 95); g.clip(); side(s); g.restore();
  }
  g.translate(240, 275);
  if (kit === 'brasa' || kit === 'fletxa') {
    path(INK, 'M-230 -29 L-91 -55 L-84 55 L-230 29 Z');
    for (const s of [-1, 1]) {
      g.save(); g.scale(1, s);
      path(PEARL, 'M-230 31 L-94 56 L-110 56 Z');
      for (let i = 0; i < 4; i++) {
        g.translate(8, 0); path('#515960', 'M-180 11 L-175 31 L-171 31 L-175 11 Z'); path('#050608', 'M-180 11 L-176 30 L-172 30 L-176 11 Z');
      }
      g.restore();
    }
  }
  const stripes = {
    nit: [[-14, 2, GOLD], [-9, 18, GOLD], [12, 2, GOLD]], corall: [[-42, 16, PEARL], [-24, 4, INK]],
    brasa: [[-31, 2, PEARL], [-27, 8, ICE], [-17, 1, PEARL]], pols: [[22, 13, RED], [36, 7, '#172450']],
    seda: [[-45, 1, GOLD], [-41, 1, GOLD], [40, 1, GOLD], [44, 1, GOLD]],
    ona: [[-47, 6, ICE], [-39, 2, PEARL], [37, 2, PEARL], [41, 6, ICE]], fletxa: [[27, 10, PEARL], [40, 4, INK]],
  };
  for (const [x, w, c] of stripes[kit]) { g.fillStyle = c; g.fillRect(-240, x, 480, w); }
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.flipY = false; return map;
}

export function vinyl(kit) {
  if (wraps.has(kit)) return wraps.get(kit);
  const base = materials().car, mat = base.clone(), map = artwork(kit); mat.name = 'livery ' + kit;
  mat.onBeforeCompile = (s, r) => {
    base.onBeforeCompile(s, r); s.uniforms.vinyl = { value: map };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D vinyl;').replace('#include <color_fragment>', `#include <color_fragment>
      float u = (kP.z + 2.4) / 4.8, x = abs(kP.x);
      vec4 side = texture2D(vinyl, vec2(u, ((kP.x < 0. ? 1.05 : 2.) - kP.y) / 3.6));
      vec4 top = texture2D(vinyl, vec2(u, (2.75 + kP.x) / 3.6));
      side.a *= smoothstep(.60, .79, x) * smoothstep(.10, .14, kP.y) * (1. - smoothstep(.92, 1.01, kP.y));
      top.a *= (1. - smoothstep(.58, .72, x)) * smoothstep(.55, .7, kP.y);
      diffuseColor.rgb = mix(mix(diffuseColor.rgb, side.rgb, side.a), top.rgb, top.a);
    `);
  };
  mat.customProgramCacheKey = () => 'tuner vinyl'; wraps.set(kit, mat); return mat;
}
