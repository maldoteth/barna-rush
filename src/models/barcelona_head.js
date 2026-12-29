// El Cap de Barcelona (Roy Lichtenstein, 1992): 15 m of concrete sheets on a round pillar, covered with broken tiles in the manner of Gaudí.
// A face of brushstrokes: a dotted red and white side with torn edges, a pale pink side, a blue nose, a black eye, a red mouth.
const RY = -1.33, M = ([x, y]) => [(x - 495) / 131, 5 + (1350 - y) / 131];           // outlines are written on a drawing with 131 units to the metre
const FACE = [[420, 268], [545, 268], [752, 233], [755, 250], [640, 322], [618, 350], [628, 378], [690, 392], [772, 390], [768, 406], [730, 436], [736, 466], [770, 478], [832, 470], [830, 492], [765, 512], [702, 535], [668, 600], [674, 645], [720, 685], [820, 692], [782, 736], [796, 760], [855, 762], [820, 805], [740, 850], [682, 888], [662, 925], [665, 993], [548, 938], [403, 932], [420, 600]];
const ARM = [[315, 947], [262, 980], [266, 1008], [340, 1018], [402, 1018], [452, 1068], [446, 1145], [350, 1150], [270, 1180], [215, 1232], [180, 1305], [112, 1220], [180, 1160], [268, 1122], [170, 1108], [65, 1112], [150, 1082], [166, 1060], [100, 1040], [178, 1020], [180, 1000], [128, 988], [200, 966]];
export const meta = {
  id: 'barcelona_head', name: 'El Cap de Barcelona',
  about: "This was Lichtenstein's first outdoor work in glazed tiles: a greeting to Gaudí and his mosaics of broken pottery.",
  kind: 'landmark', at: [41.3805, 2.1830], solid: [Array.from({ length: 12 }, (_, i) => [+(Math.cos(i / 6 * Math.PI) * 1.45).toFixed(2), +(Math.sin(i / 6 * Math.PI) * 1.45).toFixed(2)])],
};
export function build(k, detail) {
  const { THREE, plate, put, paint, cyl, hash, shade } = k, far = detail > 0, P = { plain: [], paint: [] };
  const PINK = 0xd9bfb4, CREAM = 0xcdbd95, WHITE = 0xd8d8d2, RED = 0x9c1a1e, BLUE = 0x1c3190, INK = 0x1b1d20, YELLOW = 0xd6b81c;
  const inside = (R, x, y) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [a, b] = R[i], [d, e] = R[j]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) c = !c; } return c; };
  const soft = (R, n = far ? 1 : 4) => n < 2 ? R : new THREE.CatmullRomCurve3(R.map(p => new THREE.Vector3(p[0], p[1], 0)), true, 'centripetal').getPoints(R.length * n).slice(0, -1).map(p => [p.x, p.y]);
  /** one sheet: outline on the drawing, thickness, colour, distance from the middle plane; holes */
  const sheet = (R, d, hex, z = 0, round = true, holes = []) => { const g = plate((round ? soft(R) : R).map(M), d, hex, holes.map(h => soft(h).map(M)), far ? 0 : .025); if (!far) shade(g, (x, y, q, c) => c.multiplyScalar(.93 + .1 * hash(Math.round(x * 2.6), Math.round(y * 2.6)))); P.paint.push(g.translate(0, 0, z)); };
  // the two sides of the face and the torn arm
  const PALE = [[345, 285], [385, 255], [424, 266], [425, 400], [416, 650], [405, 930], [350, 958], [325, 930], [290, 800], [270, 700], [264, 607], [298, 675], [292, 560], [300, 420], [320, 340]];
  sheet(PALE, .5, PINK, 0, false); sheet([[395, 290], [416, 300], [396, 380], [376, 500], [372, 640], [386, 760], [405, 860], [400, 905], [380, 870], [360, 760], [345, 600], [345, 480], [365, 360]], .56, CREAM); sheet([[312, 700], [322, 740], [340, 800], [356, 880], [344, 890], [326, 820], [310, 750]], .56, CREAM); sheet([[362, 300], [372, 310], [352, 360], [336, 400], [334, 370]], .56, CREAM);
  const DOT = far ? 0xc78a82 : 0xdddcd4; sheet(FACE, .42, DOT, -.02, false); sheet(ARM, .4, DOT, .05, false);
  const bare = [[[420, 332], [556, 326], [545, 370], [480, 402], [422, 410]], [[460, 566], [614, 535], [600, 600], [490, 604], [604, 650], [560, 682], [430, 682]], [[440, 742], [692, 714], [610, 762], [480, 770]]], hand = [[296, 1048], [330, 1034], [420, 1036], [452, 1070], [330, 1074]]; for (const b of bare) sheet(b, .47, WHITE, -.02, false); sheet(hand, .45, WHITE, .05);
  // raised red discs on both faces of the dotted sheets
  if (!far) for (const [R, z, t] of [[FACE, -.02, .42], [ARM, .05, .4]]) for (let j = 0; j < 40; j++) for (let i = 0; i < 28; i++) { const x = 62 + (i + (j % 2) / 2) * 31, y = 238 + j * 27.5; if (![[0, 0], [9, 0], [-9, 0], [0, 9], [0, -9]].every(([a, b]) => inside(R, x + a, y + b)) || [...bare, hand].some(b => inside(b, x, y)) || (R === ARM && x > 440)) continue; const [u, v] = M([x, y]); for (const s of [-1, 1]) { const g = new THREE.CircleGeometry(.093, 9); if (s < 0) g.rotateY(Math.PI); P.paint.push(paint(g, RED, u, v, z + s * (t / 2 + .012))); } }
  // features stand proud on both sides
  sheet([[515, 490], [560, 460], [640, 455], [720, 475], [765, 520], [750, 565], [700, 560], [680, 535], [600, 530], [488, 567], [540, 505], [590, 487]], .95, INK, 0, true, [[[672, 507], [700, 502], [728, 520], [700, 526]]]);
  sheet([[232, 490], [268, 470], [330, 500], [385, 515], [416, 508], [420, 432], [440, 428], [465, 480], [460, 560], [430, 670], [415, 655], [383, 675], [410, 610], [418, 570], [350, 565], [290, 550]], 1.05, BLUE, 0, true, [[[430, 500], [442, 520], [438, 580], [428, 610], [424, 560]]]); sheet([[276, 432], [345, 488], [334, 508], [285, 470]], .8, BLUE);
  sheet([[350, 755], [380, 725], [415, 700], [470, 710], [560, 708], [480, 728], [450, 742], [480, 752], [582, 748], [560, 763], [597, 765], [530, 790], [440, 805], [380, 795]], .95, RED, 0, true, [[[382, 752], [425, 740], [446, 768], [505, 772], [430, 782]]]);
  sheet([[424, 270], [480, 262], [484, 395], [460, 408], [440, 390], [448, 350], [430, 320]], 1, INK); sheet([[456, 296], [468, 292], [470, 312], [460, 316]], 1.05, YELLOW, 0, false); sheet([[474, 366], [484, 370], [482, 388], [472, 384]], 1.05, YELLOW, 0, false); sheet([[462, 264], [484, 212], [502, 180], [550, 184], [545, 272]], .9, BLUE, 0, false); sheet([[470, 85], [490, 84], [498, 118], [510, 122], [514, 140], [522, 146], [528, 184], [500, 184], [483, 208]], .45, INK, 0, false);
  // the neck: black, blue and yellow strokes that come down to the pillar
  sheet([[375, 945], [490, 935], [496, 1352], [433, 1352], [428, 1150], [458, 1080], [402, 1020], [440, 985]], .8, INK, -.05, false); sheet([[487, 935], [550, 940], [545, 1080], [568, 1200], [568, 1352], [508, 1352], [498, 1150], [487, 1050]], 1.25, BLUE, .1);
  sheet([[540, 945], [650, 985], [720, 1050], [752, 1140], [745, 1250], [710, 1350], [678, 1420], [648, 1352], [545, 1352]], .7, INK, -.05); sheet([[550, 965], [620, 1000], [690, 1080], [710, 1170], [690, 1280], [655, 1355], [625, 1350], [665, 1250], [675, 1160], [640, 1080], [550, 1010]], .78, YELLOW, -.05); sheet([[552, 1042], [600, 1075], [640, 1130], [660, 1200], [640, 1290], [610, 1345], [588, 1342], [625, 1260], [625, 1170], [590, 1110], [554, 1096]], .78, YELLOW, -.05);
  P.plain.push(cyl(1.4, 1.42, 5, 0x77746f, far ? 14 : 36, .15, 2.5, 0), cyl(1.7, 1.75, .12, 0x8d8a83, far ? 14 : 36, .15, .06, 0));
  for (const n in P) put(P[n], { rot: [0, RY, 0] });
  return { parts: P };
}
