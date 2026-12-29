import { WATER } from '../../road/sand.js';
import { frame, group, structure, sides, white, glass, steel, graphite, concrete } from './structure.js';
import { boardingBridge, walkway } from './boarding.js';
import { lobby, shelter } from './cruise.js';

function linkspan(root, materials, ship) {
  const land = ship.side === 'port' ? -1 : 1;
  const shore = ship.beam / 2 + 2;
  const base = frame(ship.x, ship.z, ship.bearing)(0, ship.length / 2);
  const s = structure(group(root, ...base, ship.bearing), materials);
  const height = ferryDeck(ship);
  const width = ship.beam * .78;
  const road = (x, y, w, h, color) => s.beam([x, height + y, -.12], [x, .38 + y, 24], w, h, color);
  s.box(shore + width / 2 + 4, 2.8, 15, concrete, land * (shore - width / 2) / 2, -1.13, 30);
  s.box(shore + width / 2 + 4, .18, 15, 0x746e63, land * (shore - width / 2) / 2, .28, 30);
  road(0, -.26, width, .54, 0x65727a);
  road(0, .04, .16, .04, 0xebbf55);
  for (const sign of sides) {
    const x = width / 2 * sign;
    road(x, .08, .42, .74, 0xf0af32);
    road(x, 1.24, .12, .13, white);
    s.box(.81, 8.6, 1, graphite, x, 3.78, 20);
    s.box(1.37, 1.1, 1.43, 0xf1ba4a, x, 8, 20);
    s.beam([x, 7.9, 20], [x, height - .42, 4], .13, .13, graphite);
    s.light(() => s.box(.35, .39, .35, 0xff7c1f, x, 8.78, 20));
    s.detail(() => {
      for (let i = 0; i < 12; i++) {
        const y = height + (.38 - height) * i / 12;
        s.box(.11, 1.13, .11, white, x, y + .69, i * 2);
        s.box(width * .36, .053, .14, steel, x * .49, y + .04, i * 2, .16);
      }
    });
  }
  s.finish();
}

export const ferryDeck = ship => WATER + (ship.model === 'ferry-italy' ? 7 : 6);

function costa(root, materials, occupied) {
  const s = structure(group(root, 383, 2595, 30), materials);
  lobby(s, -82, 64, 59, 31, 8.3, glass);
  s.box(62, 3.72, 32, 0xddd4c2, -82, 9.91, 64);
  s.box(61, .57, 34, white, -82, 11.95, 64);
  s.box(14, 14.3, 32, 0x596573, -106, 7.2, 64);
  s.box(10, 13.65, 32, 0x7d8786, -57, 6.86, 64);
  s.box(28, 3, 14, concrete, -83, 13.72, 64);
  for (let i = -3; i <= 3; i++) {
    s.box(2.3, .92, 6, steel, -83 + i * 3.2, 15.62, 64);
    s.box(.29, 10.4, .56, white, -83 + i * 5, 5.3, 47.86);
  }
  shelter(s, -117, 64, 38, 9, 5.7);
  shelter(s, -70, 19, 20, 18, 5);
  walkway(s, [-55, 6.55, 53], [-6, 6.55, 53], 4, false);
  walkway(s, [-6, 6.55, -23], [-6, 6.55, 135], 3.5, false);
  boardingBridge(s, -6, 8, 10, 6.55, occupied ? 11 : undefined, 6.1);
  s.finish();
}

function santBertran(root, materials, occupied) {
  const s = structure(group(root, 505, 1890, 6.3), materials);
  lobby(s, 9, -64, 66, 75, 8.9, 0x596c78);
  lobby(s, 14, -116, 55, 29, 8.9, 0x7a898c);
  s.box(21, 12.5, 39, 0xced3d0, 28, 6.26, -132);
  for (const sign of sides) {
    s.box(3, 1.73, 78, white, 9 + sign * 33, 6.98, -64);
    for (let j = 0; j < 11; j++) s.box(.39, 9.6, .69, white, 9 + sign * 33, 4.84, -99 + j * 7);
  }
  for (let j = 0; j < 7; j++) s.box(2.2, .43, 63, 0xe9e5d7, -18 + j * 9, 9.25, -64);
  s.box(65, .71, 8, white, 9, 5.5, -24);
  for (let i = -3; i <= 3; i++) s.cyl(.21, .27, 5.33, steel, 8, 9 + i * 9, 2.72, -21);
  walkway(s, [47, 6.4, -182], [47, 6.4, -23], 3.5, false);
  walkway(s, [28, 6.4, -96], [47, 6.4, -96], 3.5, false);
  walkway(s, [47, 6.4, -23], [30, 6.4, 13], 3.5, false);
  walkway(s, [30, 6.4, 13], [30, 6.4, 45], 3.5, false);
  walkway(s, [30, 6.4, 45], [47, 6.4, 82], 3.5, false);
  walkway(s, [47, 6.4, 82], [47, 6.4, 245], 3.5, false);
  boardingBridge(s, 47, 60, -104, 6.4, occupied ? 63 : undefined, 5.8);
  for (let i = 0; i < 4; i++) {
    s.box(2.4, 3.34, 6, white, -18 + 11 * i, 1.74, 190);
    s.box(2.48, 1.35, 6.15, glass, -18 + 11 * i, 2.22, 190);
    s.box(9.1, .41, 12, 0x747f8a, -18 + 11 * i, 3.64, 190);
  }
  s.finish();
}

export function buildFerries(root, materials, placements) {
  costa(root, materials, placements.some(p => p.berth === 'costa'));
  santBertran(root, materials, placements.some(p => p.berth === 'sant-bertran-1'));
  const f = structure(group(root, 130, 4930, 9.218), materials);
  lobby(f, 64, -531, 24, 76, 5.3, 0x9ca49f);
  shelter(f, 44, -532, 70, 8);
  f.finish();
  for (const ship of placements) if (ship.use === 'ferry') linkspan(root, materials, ship);
}
