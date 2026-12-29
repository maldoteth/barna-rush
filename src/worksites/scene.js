import * as THREE from 'three';
import { box, cyl, rod, merge, torus } from '../shapes.js';
import { KERB } from '../ground.js';

const yellow = 0xffb21c, white = 0xeee9d9, red = 0xc53522, steel = 0x818789, rubber = 0x252731, orange = 0xe84f17;
const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 });
const labels = {
  street: 'Urbanització', paving: 'Pavimentació', park: 'Espais verds', pipe: 'Serveis', sewer: 'Clavegueram',
  transit: 'Transport públic', metro: 'Metro', rail: 'Ferrocarril', building: 'Edificació', restoration: 'Rehabilitació',
  tower: 'Grua torre', lift: 'Càrregues suspeses', repair: 'Treballs de millora'
};
const names = {
  '01-2026G0028': 'Antiga Foneria de Canons', '01-2026G0039': 'Portal de l’Àngel, 19–21',
  '04-2023G0007': 'Camp Nou', '01-2025G0002': 'Ampliació del MACBA', '07-2025G0034': 'L9 · Guinardó',
  '01-2026G0005': 'Teatre Principal', '10-2022G0002': 'La Sagrera'
};
function notice(site) {
  const canvas = document.createElement('canvas');
  canvas.width = 640; canvas.height = 384;
  const g = canvas.getContext('2d');
  g.fillStyle = '#eceadf'; g.fillRect(0, 0, 640, 384);
  g.fillStyle = '#eabc28'; g.fillRect(0, 0, 640, 239);
  g.fillStyle = '#252427'; g.font = '900 96px sans-serif'; g.fillText('OBRES', 225, 118, 389);
  g.font = 'bold 47px sans-serif'; g.fillText(labels[site.type], 231, 184, 383);
  g.lineJoin = 'round'; g.lineWidth = 15; g.strokeStyle = '#c32817';
  g.beginPath(); g.moveTo(117, 32); g.lineTo(22, 202); g.lineTo(212, 202); g.closePath(); g.stroke();
  g.beginPath(); g.arc(120, 97, 13, 0, 2 * Math.PI); g.fill();
  g.strokeStyle = '#222'; g.lineCap = 'round'; g.lineWidth = 13;
  g.beginPath(); g.moveTo(64, 179); g.lineTo(93, 134); g.lineTo(110, 178); g.moveTo(93, 134); g.lineTo(110, 115); g.lineTo(127, 141); g.stroke();
  g.lineWidth = 6; g.beginPath(); g.moveTo(84, 121); g.lineTo(162, 162); g.stroke();
  g.beginPath(); g.moveTo(123, 184); g.lineTo(155, 151); g.lineTo(181, 184); g.fill();
  const place = names[site.id] || site.location.split(/ entre | · /i)[0].slice(0, 48);
  g.font = 'bold 41px sans-serif'; g.fillText(place, 18, 296, 601);
  g.font = '29px sans-serif'; g.fillText('Barcelona   /   ' + site.id, 19, 353);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, roughness: .7 });
}

function fence(parts, z) {
  for (const x of [-1.25, 1.25]) {
    parts.push(box(.31, .092, .27, rubber, x, .046, z), box(.063, 1.03, .06, yellow, x, .55, z));
    parts.push(cyl(.068, .068, .1, rubber, 10, x, 1.09, z), cyl(.066, .075, .11, orange, 10, x, 1.19, z));
  }
  for (const y of [.23, .79, 1]) parts.push(box(2.48, .048, .045, yellow, 0, y, z));
  for (let i = -7; i <= 7; i++) parts.push(box(.033, .52, .026, yellow, i * .16, .51, z));
  for (let i = 0; i < 10; i++) parts.push(box(.25, .156, .042, i % 2 ? red : white, (i - 4.5) * .25, .894, z));
}
function scaffold(parts) {
  for (const x of [-1.14, 1.14]) for (const z of [-.31, .31]) parts.push(rod([x, 0, z], [x, 3.8, z], .036, steel));
  for (const z of [-.31, .31]) for (let i = 0; i < 2; i++) {
    const y = .2 + i * 1.65;
    for (const s of [-1, 1]) parts.push(rod([-1.14 * s, y, z], [1.14 * s, y + 1.63, z], .02, steel));
    parts.push(box(2.34, .05, .34, 0xa68059, 0, y, z / 2), box(2.34, .055, .04, steel, 0, y + 1.65, z));
  }
}
function load(parts, x, y, z, drop) {
  for (const d of [-.06, .06]) parts.push(rod([x + d, y, z], [x + d, y - drop, z], .017, rubber));
  parts.push(box(.32, .36, .24, yellow, x, y - drop, z), torus(.14, .04, rubber, x, y - drop - .27, z));
}
function tower(parts) {
  const h = 43, w = .55;
  parts.push(box(1.7, .84, 1.2, 0x868179, 0, .42, 0));
  for (const s of [-w, w]) for (const t of [-w, w]) {
    parts.push(box(.13, h, .13, yellow, s, h / 2, t));
    for (let i = 0; i < 25; i++) {
      const a = i * h / 25, b = (i + 1) * h / 25;
      const end = s === t ? [-s, b, t] : [s, b, -t];
      parts.push(rod([s, a, t], end, .057, yellow, .057, 5));
    }
  }
  parts.push(cyl(1.05, 1, .7, rubber, 14, 0, h, 0), box(1.45, 1.85, 1.36, white, 1.2, h + 1, 0), box(1.5, 1.27, 1.42, 0x233d49, 1.2, h + 1.1, 0));
  const y = h + 2.2;
  for (const s of [-1, 1]) {
    const z = s * .73;
    parts.push(box(44, .16, .15, yellow, 11, y, z), rod([s * 2, y, 0], [0, y + 7, 0], .13, yellow));
    for (let x = -11; x < 33; x += 2) for (const k of [0, 2]) parts.push(rod([x + k, y, z], [x + 1, y + 1.23, 0], .061, yellow, .061, 5));
  }
  parts.push(box(44, .12, .12, yellow, 11, y + 1.23, 0), box(4.5, 2.6, 1.8, 0x88847b, -8.7, y, 0), box(1.25, .52, 1.54, orange, 14, y - .27, 0));
  for (const x of [-10, 16, 29]) parts.push(rod([0, y + 7, 0], [x, y + 1.23, 0], .044, rubber));
  load(parts, 14, y, 0, 8);
}
function hoist(parts) {
  parts.push(box(1.95, .53, .84, yellow, 0, .45, 0), cyl(.38, .4, .58, steel, 12, -.3, 1, 0));
  for (const x of [-.6, .6]) for (const z of [-.41, .41]) parts.push(cyl(.28, .28, .13, rubber, 12, x, .28, z, Math.PI / 2));
  parts.push(rod([-.45, 1.1, 0], [1.1, 5.2, 0], .29, yellow, .26, 6), rod([1.1, 5.2, 0], [2.4, 8.6, 0], .21, steel, .16, 6));
  load(parts, 2.4, 8.6, 0, 4.9);
}
function materials(parts, type) {
  if (type === 'tower') return tower(parts);
  if (type === 'lift') return hoist(parts);
  if (type === 'restoration') return scaffold(parts);
  if (type === 'sewer' || type === 'pipe') {
    parts.push(box(2.3, .04, .8, 0x3c3225, 0, .02, 0));
    for (const [y, z] of [[.23, -.2], [.23, .2], [.55, 0]]) {
      parts.push(cyl(.18, .18, 1.92, type === 'pipe' ? 0x2669a1 : 0x985032, 14, 0, y, z, 0, 0, Math.PI / 2));
      parts.push(cyl(.15, .15, 1.94, rubber, 14, 0, y, z, 0, 0, Math.PI / 2));
    }
    return;
  }
  if (type === 'park') {
    for (const x of [-.84, 0, .84]) {
      parts.push(cyl(.26, .19, .45, 0x553826, 10, x, .23, 0), rod([x, .36, 0], [x, 1.8, 0], .036, 0x74513c));
      for (let i = 0; i < 5; i++) parts.push(cyl(.09, .27, .61, i % 2 ? 0x466333 : 0x6a873e, 6, x + Math.cos(i * 3) * .14, 1.45 + .12 * i, Math.sin(i * 3) * .12, 0, i, .31 * Math.cos(i * 3)));
    }
    return;
  }
  if (['rail', 'metro', 'transit', 'building'].includes(type)) {
    for (const x of [-1.1, -.7, .7, 1.1]) for (const z of [-.28, .28]) {
      parts.push(rod([x, 0, z], [x, 2.3, z], .026, 0x734537), cyl(.05, .05, .08, orange, 7, x, 2.3, z));
    }
    for (const z of [-.28, .28]) for (let i = 0; i < 7; i++) parts.push(box(2.28, .029, .03, 0x875b45, 0, .24 + i * .29, z));
    if (type !== 'building') for (const z of [-.32, .32]) parts.push(box(2.36, 1.12, .05, 0x3a616e, 0, .64, z));
    return;
  }
  for (const x of [-.67, .67]) {
    for (const z of [-.28, .28]) parts.push(box(.98, .13, .1, 0xa77b4d, x, .065, z));
    for (let i = 0; i < 8; i++) parts.push(box(.96, .068, .72, i % 2 ? 0xa19a8c : 0x87847a, x, .17 + i * .074, 0));
  }
  parts.push(rod([-.43, .06, 0], [-1.2, 1.6, .25], .024, 0x996430), box(.26, .35, .04, steel, -.45, .2, 0, 0, 0, .4));
}

/** Adds each mesh and collision post to its streaming cell. The cell owns geometry, the sign owns its texture. */
export function buildSite(site, cell, streets) {
  const parts = [], { x, z, yaw, compact, type } = site;
  const put = (geometry, mat) => {
    const m = new THREE.Mesh(geometry, mat);
    m.name = 'Obres ' + site.id;
    m.position.set(x, KERB, z); m.rotation.y = -yaw;
    m.receiveShadow = true; m.castShadow = mat === material;
    return cell.put(m);
  };
  if (!compact) {
    for (const d of [-.48, .48]) fence(parts, d);
    materials(parts, type);
  }
  const dz = compact ? .1 : type === 'tower' ? .69 : .53;
  for (const side of [-1, 1]) {
    for (const u of [-.38, .38]) parts.push(box(.075, 1.96, .06, steel, u, .97, side * dz), box(.29, .084, .24, rubber, u, .042, side * dz));
    parts.push(box(1.21, .745, .065, rubber, 0, 1.65, side * dz));
  }
  put(merge(parts), material);
  const sign = notice(site);
  const faces = [-1, 1].map(s => new THREE.PlaneGeometry(1.17, .705).toNonIndexed().rotateY(s < 0 ? Math.PI : 0).translate(0, 1.65, s * (dz + .04)));
  put(merge(faces), sign);
  const end = compact ? 1 : 2;
  for (let i = -end; i <= end; i++) {
    const u = i * (compact ? .37 : .52);
    streets.post(x + Math.cos(yaw) * u, z + Math.sin(yaw) * u, compact ? .23 : .54);
  }
  return sign;
}
