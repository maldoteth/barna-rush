// The body comes from tools/cars/cars.mjs; here it gets a plumber's lettering and what the night has sprayed over it.
import { car } from './_car.js';
export const meta = {
  id: 'van_white_bcn', name: 'Painted van',
  about: 'White vans that sleep in the street wake up with names on them: in Barcelona hardly one stays white for long.',
  kind: 'vehicle', demo: { roll: .3, brake: 0 },
};
/** A signature with a fat pen: a few loops, never a real name. */
function tag(k, c, n, x, y, s, col, w) { c.save(); c.translate(x, y); c.rotate((k.hash(n, 1) - .5) * .3); c.scale(s, s); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); let a = -120; c.moveTo(a, 20); for (let i = 0; i < 6; i++) { const h = q => k.hash(n * 13 + i, q), b = a + 26 + h(2) * 26; c.bezierCurveTo(a + h(3) * 40, -90 * h(4) - 30, b - 40 * h(5), -80 * h(6) - 20, b, 24 - 40 * h(7)); if (h(8) > .5) c.quadraticCurveTo(b - 30, 60, b - 40 * h(9), 8); a = b; } c.lineTo(a + 60, -12); c.stroke(); c.beginPath(); c.moveTo(-130, 54); c.quadraticCurveTo(0, 30, a + 50, 50); c.stroke(); c.restore(); }
/** Fat letters with an outline and a shine. */
function piece(k, c, t, x, y, px, fill, line) { c.save(); c.translate(x, y); c.font = `900 ${px}px 'Arial Black', Impact, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; [...t].forEach((q, i) => { c.save(); c.translate((i - (t.length - 1) / 2) * px * .66, (k.hash(i, 5) - .5) * px * .2); c.rotate((k.hash(i, 6) - .5) * .34); c.scale(1.1, 1 + k.hash(i, 7) * .25); c.lineWidth = px * .3; c.strokeStyle = line; c.strokeText(q, 0, 0); c.lineWidth = px * .1; c.strokeStyle = '#f4f4f0'; c.strokeText(q, 0, 0); c.fillStyle = fill; c.fillText(q, 0, 0); c.restore(); }); c.restore(); }
export const build = (k, detail) => car(k, 'van_white_bcn', detail, { who: 3, more({ add, extra, far, wrap }) {
  const uv = ([a, b, w, h]) => [a / 2048, 1 - (b + h) / 1024, (a + w) / 2048, 1 - b / 1024], n = far ? 2 : 14, m = far ? 1 : 7, up = far ? .02 : .005, P = [wrap('left', [.27, 2.02, .56, 1.68], uv([0, 0, 1000, 640]), n, m, up), wrap('right', [.27, 2.02, .56, 1.68], uv([1024, 0, 1000, 640]), n, m, up), wrap('back', [-.7, .7, .66, 1.16], uv([0, 660, 1000, 357]), far ? 1 : 10, far ? 1 : 4, up)]; if (!far) P.push(wrap('right', [-.9, .2, .5, 1.02], uv([1024, 660, 618, 330]), 8, 4), wrap('left', [-.9, .2, .5, 1.02], uv([1430, 660, 618, 330]), 8, 4));
  extra.push(k.decal(k.merge(P), 2048, 1024, c => {
    const T = (t, x, y, px, f, w) => { c.font = `700 ${px}px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(t, x, y, w); }; c.clearRect(0, 0, 2048, 1024);
    for (const x of [500, 1524]) { T('LAMPISTERIA', x, 120, 128, '#1d3f7c', 900); T('AIGUA · GAS · LLUM', x, 220, 62, '#a52a22', 760); } piece(k, c, 'ROKA', 480, 440, 230, '#3f8fb8', '#141518'); tag(k, c, 3, 760, 250, 1.5, '#17181a', 9); piece(k, c, 'NUS', 1560, 440, 250, '#b9bfc2', '#16181b'); tag(k, c, 5, 1260, 560, 1.3, '#a3232b', 8); tag(k, c, 8, 1780, 300, 1.2, '#1b1c20', 10);
    tag(k, c, 11, 330, 800, 1.7, '#22242a', 8); tag(k, c, 14, 730, 900, 1.2, '#2b5f3b', 9); tag(k, c, 17, 1210, 830, 1.1, '#1b1c20', 9); tag(k, c, 21, 1800, 830, 1.05, '#4b2a7c', 9);
  }, { clear: true, key: 'van-white-bcn', rough: .5 }));
} });
