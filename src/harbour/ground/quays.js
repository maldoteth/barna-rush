import { hash } from '../../data.js';
import { axis, distant, middle, near } from './batches.js';

const ochre = 0xe7a729, iron = 0x393e3d, rubber = 0x262b30, chalk = 0xe8e3cc;
const slabs = [0xaba9a1, 0xb2b0a7, 0xa6a5a0, 0xb9b5aa, 0xb5b3a9];

function mooring(put, s, ladder, paint) {
  put(s, .77, .214, 1.16, .91, .126, iron);
  put(s, .77, .45, .57, .57, .47, paint, 'round');
  put(s, .72, .702, .79, .76, .165, paint, 'round');
  put(s, .63, .67, 1.03, .4, .16, paint);
  if (ladder) {
    for (const end of [-1, 1]) {
      put(s + 2.45 + end * .32, -.21, -1.02, .055, .061, 2.37, ochre);
      put(s + 2.45 + end * .32, .25, .195, .066, 1, .085, ochre);
    }
    for (let i = 0; i < 7; i++) put(s + 2.45, -.21, -.13 - i * .297, .68, .065, .053, ochre);
  }
  for (const end of [-1, 1]) {
    put(s + end * .43, .47, .296, .092, .092, .065, 0x827969, 'round');
    put(s + end * .43, 1.07, .296, .092, .092, .065, 0x827969, 'round');
  }
}

const digits = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
const strokes = [[0, .51], [.29, .26], [.29, -.26], [0, -.51], [-.29, -.26], [-.29, .26], [0, 0]];

function stencil(put, s, index) {
  const text = String(index).padStart(2, '0');
  for (let j = 0; j < text.length; j++) {
    const mask = digits[Number(text[j])];
    for (let k = 0; k < strokes.length; k++) {
      if (!(mask & 1 << k)) continue;
      const [x, y] = strokes[k];
      put(s + x + (j - .5) * .86, 2.64 + y, .151, x === 0 ? .51 : .116, x === 0 ? .113 : .422, .01, chalk, 'sheet');
    }
  }
}

function quay(register, { id, line }) {
  const a = axis(...line), cargo = ['alvarez', 'sud', 'prat'].includes(id);
  const jetty = id === 'energia-est' || id === 'energia-oest';
  const passengers = id.startsWith('adossat') || id.startsWith('wtc');
  const width = cargo ? 44 : passengers ? 10.8 : 9;
  const n = Math.ceil(a.length / (jetty ? 74 : 17)), step = a.length / n;
  for (let i = 0; i < n; i++) {
    const s = (i + .5) * step, pt = a.at(s), seed = hash(...pt), l = jetty ? 10 : step;
    register(distant, pt, along => {
      const put = along(a);
      put(s, .28, -1.29, l, .76, 2.82, seed < .4 ? 0x807d72 : 0x868379);
      put(s, -.09, -1.64, l, .08, .68, 0x585648);
      if (jetty) {
        put(s, 4.65, -.21, 10, 9.3, .7, 0x989487);
        put(s, 4.8, -1.7, 8, 8, 2.71, 0x777569, 'round');
        const reach = id === 'energia-est' ? 119 : 39;
        put(s, reach / 2, -.22, 2.2, reach, .58, 0x86877e);
        for (const sign of [-1, 1]) put(s + sign * .96, reach / 2, 1.03, .076, reach, .086, ochre);
      } else {
        put(s, width / 2, .06, l - .035, width, .15, slabs[Math.floor(seed * slabs.length)]);
        put(s, 1.8, .144, l, .16, .012, ochre);
        if (cargo) put(s, 10.5, .15, l, .18, .012, chalk);
      }
    });
    register(middle, pt, along => {
      const put = along(a);
      put(s, .24, .12, l - .05, .72, .088, 0xbfb9a9);
      put(s, -.24, -.82, 2.26, .33, 1.27, iron);
      put(s, -.565, -.98, 1.7, .39, 1.95, rubber);
      put(s, -.796, -.98, 1.46, .09, 1.81, 0x44484a);
      if (i % 2 === 0 || jetty) mooring(put, s, i % 4 === 0, passengers || jetty ? ochre : iron);
      if (!jetty) {
        for (const j of [-1, 1]) put(s + j * l * .25, .026, .18, l * .5 - .08, .25, .065, j < 0 ? iron : ochre);
        put(s, width - .42, .143, l - .03, .11, .012, passengers ? ochre : chalk);
        if (cargo) {
          for (let j = -1; j <= 1; j++) put(s + j * l / 3, 21, .144, 2.8, .14, .016, chalk);
          put(s, 31.7, .147, l, .14, .014, chalk);
        }
      }
    });
    register(near, pt, along => {
      const put = along(a);
      for (const k of [-1, 0, 1]) {
        put(s + k * .445, -.854, -.95, .04, .035, 1.75, rubber);
        for (const y of [-.3, -1.36]) put(s + k * .445, -.894, y, .085, .06, .084, 0x9c998b);
      }
      if (jetty) return;
      for (const k of [-1, 0, 1]) put(s + k * l / 3, width / 2 + 1, .138, .031, width - 2, .012, 0x7d7a70);
      if (i % 2 === 0) stencil(put, s, 1 + i / 2);
      const lane = cargo ? 14.15 : 5.61;
      for (const sign of [-1, 1]) {
        const offset = lane + sign * .94 + .13 * (seed - .5);
        put(s, offset, .14, l, .29, .006, seed < .5 ? 0x9e9c94 : 0xa39f97, 'sheet');
        if (seed < .53) put(s + 1, offset - .19, .142, 4.3 + seed * 12, .095, .006, 0x85837d, 'sheet');
      }
      put(s, 3.3, .139, l, .032, .011, 0x78776c);
      put(s, width - .84, .144, .88, .43, .016, iron);
      for (let j = -5; j <= 5; j++) put(s + j * .075, width - .84, .155, .035, .42, .012, 0x777869);
    });
  }
}

function craneWay(register, { line, gauge }) {
  const a = axis(...line), n = Math.ceil(a.length / 45), l = a.length / n;
  for (const sign of [-1, 1]) {
    const d = sign * gauge / 2;
    for (let i = 0; i < n; i++) {
      const s = (i + .5) * l, pt = a.at(s, d);
      register(middle, pt, along => {
        const put = along(a);
        put(s, d, .136, l, .76, .025, 0x827f74);
        put(s, d, .151, l, .29, .022, 0x453e36);
        put(s, d, .166, l, .12, .026, 0xadb0aa);
        put(s, d + sign * .75, .146, l, .14, .017, ochre);
        if (i === 0 || i === n - 1) {
          const end = i === 0 ? .8 : a.length - .8;
          put(end, d, .43, 1.5, .68, .59, ochre);
          put(end, d, .94, .46, .63, .64, iron);
        }
      });
      register(near, pt, along => {
        const put = along(a);
        for (let k = 0; k < l; k += 1.3) {
          put(i * l + k, d, .16, .18, .42, .029, 0x574e44);
          for (const side of [-1, 1]) put(i * l + k, d + side * .17, .197, .07, .078, .052, iron);
        }
      });
    }
  }
}

export function quays(register, layout) {
  for (const q of layout.quays) quay(register, q);
  for (const r of layout.craneRails) craneWay(register, r);
}
