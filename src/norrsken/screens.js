import * as THREE from 'three';

const width = 640, height = 360;

/** Four desks, the meeting room welcome and the keycaps share one mipmapped sheet. */
export function screens() {
  const canvas = document.createElement('canvas');
  canvas.width = width * 3;
  canvas.height = height * 2;
  const g = canvas.getContext('2d');
  function box(x, y, w, h, color, radius = 0) {
    g.fillStyle = color;
    g.beginPath();
    g.roundRect(x, y, w, h, radius);
    g.fill();
  }
  function text(line, x, y, size, color, font = 'Arial') {
    g.fillStyle = color;
    g.font = `bold ${size}px ${font}`;
    g.fillText(line, x, y);
  }
  function tile(i, color) {
    g.setTransform(1, 0, 0, 1, (i % 3) * width, Math.floor(i / 3) * height);
    box(0, 0, width, height, color);
  }
  function chrome(name) {
    box(0, 0, width, 24, '#283241');
    ['#f47567', '#eaba59', '#70bd99'].forEach((c, i) => box(10 + i * 14, 8, 8, 8, c, 4));
    text(name, 266, 16, 11, '#d4dae4');
  }
  tile(0, '#1d2434');
  chrome('studio   /   routes.ts');
  box(0, 24, 132, 336, '#151c28');
  box(0, 127, 132, 17, '#334058');
  const files = ['▾  WORKSPACE', '   ▾  src', '      ▸  assets', '      ▾  pages', '          home.ts', '          routes.ts', '          search.ts', '      ▸  utils', '   ▸  tests'];
  files.forEach((f, i) => text(f, 12, 47 + i * 19, 11, '#aebed6', 'monospace'));
  const lines = ["import { stops } from './city'", '', 'export function route(place, minutes) {', '  const nearby = stops.near(place)', '  return nearby', '    .filter(stop => stop.open)', '    .map(stop => stop.departures(minutes))', '    .sort(byTime)', '}', '', 'function byTime(a, b) {', '  return a.time - b.time', '}'];
  lines.forEach((line, i) => {
    text(String(i + 1), 143, 50 + 17 * i, 11, '#8294ab');
    let x = 172;
    for (const word of line.split(' ')) {
      const color = /^(import|from|export|function|const|return)$/.test(word) ? '#ef98bf' : word.includes('(') ? '#86c6f5' : word.includes('.') ? '#9edbb3' : '#f9c48e';
      text(word, x, 50 + 17 * i, 13, color, 'monospace');
      x += g.measureText(word + ' ').width;
    }
  });
  box(132, 271, 508, 66, '#131b27');
  text('TERMINAL', 151, 290, 10, '#c6d3e1');
  text('✓  24 checks passed', 151, 315, 13, '#91dcac', 'monospace');
  box(0, 337, 640, 23, '#376daf');
  text('⑂   main', 13, 353, 11, '#fff');

  tile(1, '#e3e9ec');
  chrome('Energy   /   Overview');
  box(0, 24, 115, 336, '#132e37');
  text('Grid', 18, 60, 25, '#91ebca');
  box(7, 81, 101, 28, '#27525a', 5);
  ['Overview', 'Generation', 'Storage', 'Forecast'].forEach((s, i) => text(s, 22, 100 + i * 33, 12, '#edf8ff'));
  text('Energy this week', 137, 64, 21, '#183e49');
  for (let i = 0; i < 3; i++) {
    const x = 137 + i * 164;
    box(x, 81, 153, 72, '#fff', 7);
    text(['Solar', 'Wind', 'Demand'][i], x + 12, 103, 13, '#527076');
    text(['7.4 MWh', '9.2 MWh', '12.8 MWh'][i], x + 12, 135, 23, '#143a41');
  }
  box(137, 163, 481, 177, '#fff', 6);
  for (let i = 0; i < 28; i++) {
    const a = 38 + 28 * Math.sin(i * 1.74), b = 52 + 31 * Math.cos(i * .49);
    box(155 + i * 16, 319 - a - b, 11, b, '#ee9b51');
    box(155 + i * 16, 319 - a, 11, a, '#219a9b');
  }

  function coast(x, y, scale) {
    g.save();
    g.translate(x, y);
    g.scale(scale, scale);
    box(0, 0, 320, 320, '#eda05d');
    box(127, 39, 130, 130, '#ffe6ad', 65);
    box(0, 159, 320, 161, '#338d99');
    for (let i = 0; i < 21; i++) box(166 + Math.sin(i * 34) * 29, 162 + i * 5, 23 + i * 2, 2, '#f4c995');
    g.fillStyle = '#133e4b';
    g.beginPath();
    g.moveTo(0, 86);
    g.lineTo(81, 86);
    g.quadraticCurveTo(129, 163, 107, 197);
    g.lineTo(0, 274);
    g.fill();
    g.restore();
  }
  tile(2, '#c4cbd2');
  chrome('Canvas   /   Mediterrani');
  box(0, 24, 52, 336, '#4a5365');
  for (let i = 0; i < 8; i++) box(17, 44 + 36 * i, 17, 17, i === 3 ? '#f5ae5d' : '#9ba6b7', i % 3 * 4);
  coast(119, 49, .88);
  box(464, 24, 176, 336, '#faf7f0');
  text('Mediterrani', 480, 64, 23, '#233946');
  text('Colour studies', 480, 98, 13, '#547484');
  ['#133e4b', '#338d99', '#eda05d', '#ffe6ad'].forEach((c, i) => box(480 + (i % 2) * 72, 117 + 74 * (i >> 1), 64, 66, c, 7));
  tile(3, '#eff0f5');
  chrome('Team   /   Calendar');
  text('This week', 23, 63, 24, '#363856');
  ['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((day, i) => {
    const x = 21 + i * 121;
    text(day, x + 42, 94, 12, '#686d89');
    box(x, 102, 117, 240, '#fff');
    for (let j = 0; j < 3; j++) {
      const k = (j * 2 + i) % 4, y = 110 + 76 * j + ((i + j) % 3) * 11;
      box(x + 4, y, 109, 44, ['#a7dacf', '#cac1f8', '#ffc397', '#aecdf5'][k], 5);
      text(['Review', 'Planning', 'Design', 'Focus'][k], x + 13, y + 26, 13, '#313d50');
    }
  });
  tile(4, '#113641');
  coast(332, 36, .9);
  text('NORRSKEN', 30, 66, 20, '#a6dbc8');
  text('Benvinguts', 28, 183, 47, '#fff4da');
  text('House Barcelona', 31, 218, 23, '#a6dbc8');
  text('Passeig del Mare Nostrum, 15', 31, 309, 14, '#f6e5c7');
  tile(5, '#66696c');
  ['1234567890−+=', 'QWERTYUIOP[]', 'ASDFGHJKL:;', 'ZXCVBNM,./', '⌃⌥⌘ ⌘⌥◀▶'].forEach((row, i) => {
    const gap = (636 - row.length * 43) / 2;
    let x = 2;
    for (const k of row) {
      const w = 43 + (k === ' ' ? gap * 2 : i === 4 ? 0 : k === row[0] || k === row.at(-1) ? gap : 0);
      box(x + 2, i * 72 + 3, w - 4, 66, '#171b20', 7);
      text(k, x + 8, i * 72 + 31, 17, '#dce0e3');
      x += w;
    }
  });
  const sheet = new THREE.CanvasTexture(canvas);
  sheet.flipY = false;
  sheet.colorSpace = THREE.SRGBColorSpace;
  sheet.anisotropy = 4;
  return sheet;
}
