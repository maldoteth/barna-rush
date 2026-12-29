import { SANS } from '../type.js';

const W = 1024, H = 580, LEFT = 302, BLACK = '#0c141b', WHITE = '#f6f7ee', DIM = '#acc1c7', MINT = '#4be4bd', GOLD = '#ffbd62';
let made;

/** One canvas for the centre display, the key symbols and the strip of light. The old car's plane takes only the top 580 rows. GLTFLoader gives the new panel top-down UVs. */
export function screen(k) {
  if (made) return made;
  const T = k.THREE, canvas = document.createElement('canvas'); canvas.width = W; canvas.height = 768;
  const g = canvas.getContext('2d', { alpha: false }); g.fillStyle = BLACK; g.fillRect(0, 0, W, 768); keys(g);
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4; map.flipY = false;
  function display(panel) {
    const m = new T.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: map, roughness: .48 }); m.name = panel ? 'screen' : 'car screen'; m.userData.noShadow = true;
    m.onBeforeCompile = s => {
      s.uniforms.uNight = k.U.uNight;
      if (!panel) s.vertexShader = s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvEmissiveMapUv.y = (1. - vEmissiveMapUv.y) * 580. / 768.;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= texture2D(emissiveMap, vEmissiveMapUv, -.55).rgb * mix(.88, .16, uNight);')
        .replace('#include <opaque_fragment>', 'outgoingLight = mix(totalEmissiveRadiance, outgoingLight, .09);\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => m.name; return m;
  }
  return made = { canvas, g, material: display(false), panel: display(true), dirty() { map.needsUpdate = true; } };
}
export const theScreen = () => made;

function keys(g) {
  const paths = { 1: 'M15 22v-5a10 10 0 0 1 20 0v5M10 22h30v20H10Z', 2: 'M7 36l5-19 27-4 3 23ZM16 27h17', 4: 'M25 10v30M10 25h30', 5: 'M10 25h30', 8: 'M17 25h-6v8h6l11 8V13ZM36 20q8 6 0 13', 9: 'M10 13l9-3 5 10-6 4q2 6 8 8l5-5 10 6-4 9Q14 39 10 13Z', 10: 'M28 12L15 25l13 13', 11: 'M22 12l13 13-13 13', 12: 'M11 16h28M11 25h28M11 34h28', 15: 'M12 25l10 10 17-21' };
  g.strokeStyle = WHITE; g.lineWidth = 3.8; g.lineCap = g.lineJoin = 'round';
  for (const [i, path] of Object.entries(paths)) { g.save(); g.translate(622 + 50 * (i % 8), 582 + 50 * Math.floor(i / 8)); g.stroke(new Path2D(path)); g.restore(); }
  g.fillStyle = '#f8ae68'; g.fillRect(630, 708, 390, 60);
}

function text(g, s, x, y, size, color, width, align = 'center') {
  g.font = `700 ${size}px ${SANS}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y, width);
}
function limit(g, x, y, n) {
  if (!n) return;
  g.beginPath(); g.arc(x, y, 52, 0, Math.PI * 2); g.fillStyle = WHITE; g.fill(); g.strokeStyle = '#ed3943'; g.lineWidth = 12; g.stroke(); text(g, n, x, y + 3, 62, BLACK, 77);
}
function powerBar(g, power) {
  g.fillStyle = '#354951'; g.fillRect(31, 551, 240, 6);
  g.fillStyle = power < 0 ? MINT : WHITE; g.fillRect(111, 550, power * (power < 0 ? 80 : 160), 8);
}
function progress(g, race) {
  const order = race.order(), t = Math.floor(race.time * 10), sec = String(Math.floor(t / 10) % 60).padStart(2, '0');
  text(g, 'PLACE', 151, 52, 37, DIM, 240); text(g, `${order.findIndex(q => q.me) + 1}/${order.length}`, 151, 151, 136, GOLD, 244);
  text(g, 'GATE', 151, 277, 37, DIM, 240); text(g, `${race.gate + 1}/${race.gates.length}`, 151, 364, 95, WHITE, 247);
  text(g, `${Math.floor(t / 600)}:${sec}.${t % 10}`, 151, 501, 80, MINT, 250);
}
function streets(g, map, { night, goal, turn, street, line }) {
  const w = W - LEFT, cx = LEFT + w / 2, cy = 385, { sheet, at, p } = map;
  g.save(); g.beginPath(); g.rect(LEFT, 0, w, H); g.clip(); g.fillStyle = night ? '#222a32' : '#dbdbce'; g.fillRect(LEFT, 0, w, H);
  if (sheet && at && p) {
    const d = at.k * map.d, k = 2.8 * map.k / d;
    g.save(); g.translate(cx, cy); g.rotate(-line.yaw); g.scale(k, k); g.drawImage(sheet, (at.x - p.x) * d - sheet.width / 2, (at.z - p.z) * d - sheet.height / 2); g.restore();
  }
  g.fillStyle = '#dc2946'; g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx, cy - 40); g.lineTo(cx + 28, cy + 25); g.lineTo(cx, cy + 13); g.lineTo(cx - 28, cy + 25); g.closePath(); g.stroke(); g.fill();
  if (goal || street) {
    g.fillStyle = '#0c141bf5'; g.fillRect(LEFT, 0, w, goal ? 105 : 82);
    if (goal) text(g, turn, LEFT + 20, 56, 61, MINT, 226, 'left');
    const x = LEFT + (goal ? 268 : 22); text(g, goal || street, x, goal ? 55 : 43, 48, WHITE, W - x - 24, 'left');
  }
  g.restore();
}

/** Reuses the game's rotating street sheet. Negative longitudinal acceleration while moving forward fills the recovery side of the bar. */
export function drawScreen(map, data, drive) {
  if (!made) return;
  const { g } = made, { kmh, limit: max, gear, hour } = data, race = drive?.races, car = drive?.body;
  const effort = car && kmh ? car.push2 * Math.sign(car.v) : 0, power = Math.max(-1, Math.min(1, effort / (effort < 0 ? 6 : 8)));
  g.fillStyle = BLACK; g.fillRect(0, 0, LEFT, H);
  if (race?.state === 'go' || race?.state === 'red') progress(g, race);
  else {
    text(g, hour, 151, 62, 54, DIM, 254); text(g, kmh, 151, 206, 166, WHITE, 254); text(g, 'km/h', 151, 308, 42, DIM, 160);
    limit(g, 110, 452, max); text(g, gear, max ? 225 : 151, 453, 93, MINT, 90);
    powerBar(g, power);
  }
  streets(g, map, data); made.dirty();
}
