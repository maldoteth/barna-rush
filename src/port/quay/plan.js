/**
 * The ground of the recreational port, measured by eye in the ICGC orthophotos of 2025 (25 cm) and 2020 (10 cm): world metres [x, z], heights y.
 * No three.js here: the tools in tools/port/ read it too.
 */
export const QUAY = 0.12;
/** Height of each kind of deck: planks on floats, concrete pontoons, piers on piles, and what is level with the quay already. */
export const DECK = { float: -1.15, concrete: -0.85, pier: 0.12, quay: 0.12 };

/** Centre line and width of everything that floats or stands on piles. */
export const PONTOONS = [
  { id: 'A', marina: 'reial-club-nautic', kind: 'float', width: 2.3, line: [[977.5, 998.3], [988.5, 1005]] },
  { id: 'A', marina: 'reial-club-nautic', kind: 'float', width: 2.3, line: [[987.3, 1007.2], [1038.2, 1042.2]] },
  { id: 'A', marina: 'reial-club-nautic', kind: 'float', width: 2.6, line: [[1038.6, 1042.2], [1034.4, 1052.4]] },
  { id: 'A', marina: 'reial-club-nautic', kind: 'float', width: 2.3, line: [[1034.4, 1051.7], [1063.2, 1070.4]] },
  { id: 'A', marina: 'reial-club-nautic', kind: 'float', width: 2.6, line: [[1062.6, 1070.2], [1042, 1102.6]] },
  { id: 'A', marina: 'reial-club-nautic', kind: 'float', width: 2.3, line: [[1059, 1077.8], [1082.7, 1091]] },
  { id: 'B', marina: 'reial-club-nautic', kind: 'float', width: 2.3, line: [[949, 1048], [961.4, 1055.6]] },
  { id: 'B', marina: 'reial-club-nautic', kind: 'float', width: 2.3, line: [[960.4, 1051.2], [1042.6, 1101.9]] },
  { id: 'C', marina: 'reial-club-nautic', kind: 'float', width: 2.3, line: [[927.6, 1085.8], [1043.2, 1158.5]] },
  { id: 'D', marina: 'reial-club-maritim', kind: 'float', width: 2.2, line: [[909.4, 1118.8], [902.4, 1129.3]] },
  { id: 'D', marina: 'reial-club-maritim', kind: 'float', width: 2.2, line: [[907, 1122.4], [1008.4, 1181.8]] },
  { id: 'E', marina: 'reial-club-maritim', kind: 'float', width: 2.2, line: [[899, 1140.2], [887.2, 1159.2]] },
  { id: 'E', marina: 'reial-club-maritim', kind: 'float', width: 2.2, line: [[893.6, 1149.2], [983, 1203.6]] },
  { id: 'F', marina: 'reial-club-maritim', kind: 'float', width: 2.2, line: [[886.8, 1176.4], [873, 1198.6]] },
  { id: 'F', marina: 'reial-club-maritim', kind: 'float', width: 2.2, line: [[879.8, 1187.4], [987, 1252]] },
  { id: 'G', marina: 'reial-club-maritim', kind: 'float', width: 2.2, line: [[856, 1226.4], [941.6, 1278.4]] },
  { id: 'H', marina: 'reial-club-maritim', kind: 'float', width: 2.2, line: [[998, 1176.2], [963.6, 1237.4]] },
  { id: 'H', marina: 'reial-club-maritim', kind: 'float', width: 2.4, line: [[955, 1232.4], [931.6, 1271]] },
  { id: 'raft', marina: 'reial-club-nautic', kind: 'float', width: 6.6, line: [[1031, 857], [1050.4, 853.7]] },
  { id: 'P', marina: 'port-vell', kind: 'concrete', width: 5.2, line: [[1390.5, 867.4], [1262, 906]] },
  { id: 'P', marina: 'port-vell', kind: 'concrete', width: 5.6, line: [[1254.4, 885.4], [1268.8, 933.2]] },
  { id: 'N', marina: 'port-vell', kind: 'concrete', width: 3.4, line: [[1226.6, 701.8], [1252.6, 718]] },
  { id: 'M', marina: 'port-vell', kind: 'concrete', width: 3.2, line: [[1314.4, 757], [1328, 765]] },
  { id: 'K', marina: 'port-vell', kind: 'quay', width: 4, line: [[1327.6, 801.6], [1339.6, 799]] },
  { id: 'club', marina: 'port-vell', kind: 'concrete', width: 7.4, line: [[1374.4, 1080.2], [1435.6, 1091.2]] },
  { id: 'barge', marina: 'port-vell', kind: 'concrete', width: 13, line: [[1339.4, 1282.2], [1339.4, 1297.4]] },
  { id: '1', marina: 'pescadors', kind: 'pier', width: 6, line: [[1231.4, 1333], [1280.4, 1338.8]] },
  { id: '2', marina: 'pescadors', kind: 'pier', width: 6, line: [[1216.2, 1376.6], [1273.6, 1388.4]] },
  { id: '3', marina: 'pescadors', kind: 'pier', width: 5.7, line: [[1211, 1422.6], [1267.8, 1438]] },
  { id: '4', marina: 'pescadors', kind: 'pier', width: 5.7, line: [[1209, 1467.6], [1262, 1488.2]] },
  { id: '5', marina: 'pescadors', kind: 'pier', width: 5.7, line: [[1204.8, 1512.6], [1256.4, 1538]] },
  { id: '6', marina: 'pescadors', kind: 'pier', width: 6, line: [[1195, 1554], [1251, 1586.4]] },
  { id: 'a', marina: 'golondrines', kind: 'float', width: 2, line: [[766.9, 1262.8], [780.4, 1269.8]] },
  { id: 'b', marina: 'golondrines', kind: 'float', width: 2.4, line: [[755.2, 1282.9], [769.4, 1289.6]] },
  { id: 'c', marina: 'golondrines', kind: 'float', width: 2.4, line: [[732.1, 1321.4], [744.6, 1328.2]] },
  { id: 'd', marina: 'golondrines', kind: 'concrete', width: 2.6, line: [[722.6, 1338.6], [742, 1350.6]] },
  { id: 'e', marina: 'golondrines', kind: 'float', width: 3.4, line: [[1250.4, 1143], [1213, 1208.6]] },
  { id: 'e', marina: 'golondrines', kind: 'float', width: 2, line: [[1248.6, 1151.6], [1255.6, 1156]] },
  { id: 'f', marina: 'golondrines', kind: 'float', width: 2, line: [[1206.3, 1217.8], [1216.8, 1222.8]] },
  { id: 'g', marina: 'golondrines', kind: 'float', width: 2, line: [[1194.5, 1237.5], [1206.4, 1244.6]] },
  { id: 'A', marina: 'vela', kind: 'concrete', width: 4.4, line: [[1478.1, 2243.7], [1550.4, 2277.8]] },
  { id: 'A', marina: 'vela', kind: 'concrete', width: 4.4, line: [[1554.6, 2269.8], [1546.8, 2287.2]] },
  { id: 'B', marina: 'vela', kind: 'concrete', width: 4.4, line: [[1446.8, 2312.6], [1507.8, 2341]] },
  { id: 'B', marina: 'vela', kind: 'concrete', width: 4.4, line: [[1512.2, 2333], [1504.8, 2350]] },
  { id: 'C', marina: 'vela', kind: 'concrete', width: 4.6, line: [[1403.6, 2407.6], [1443, 2425.4]] },
  { id: 'C', marina: 'vela', kind: 'concrete', width: 10.4, line: [[1449.2, 2418.4], [1445, 2428]] },
  { id: 'lift', marina: 'vela', kind: 'pier', width: 2.2, line: [[1590.4, 2237.6], [1580.8, 2256.4]] },
  { id: 'lift', marina: 'vela', kind: 'pier', width: 2.2, line: [[1597, 2241.8], [1587, 2259]] },
];

/** Bridges from the quay down to the pontoons: from a point on land to a point on the deck. gate: a frame with a door at the top, which stands open. */
export const GANGWAYS = [
  { marina: 'reial-club-nautic', width: 1.4, from: [1083.1, 1091.2], to: [1076.4, 1087.4], y: DECK.float, gate: true },
  { marina: 'reial-club-nautic', width: 1.5, from: [1044.2, 1159.1], to: [1036.8, 1154.5], y: DECK.float, gate: true },
  { marina: 'reial-club-maritim', width: 1.5, from: [988, 1252.6], to: [980.4, 1248], y: DECK.float, gate: true },
  { marina: 'reial-club-nautic', width: 1.5, from: [1052, 853.4], to: [1045.4, 854.5], y: DECK.float },
  { marina: 'port-vell', width: 2.4, from: [1391.8, 867], to: [1385, 869.1], y: DECK.concrete, gate: true },
  { marina: 'port-vell', width: 1.5, from: [1241.6, 707.4], to: [1238.6, 709.2], y: DECK.concrete },
  { marina: 'port-vell', width: 1.5, from: [1321.6, 757.6], to: [1319.4, 760], y: DECK.concrete },
  { marina: 'golondrines', width: 1.5, from: [766.2, 1262.5], to: [772.6, 1265.8], y: DECK.float },
  { marina: 'golondrines', width: 1.5, from: [754.5, 1282.6], to: [761.2, 1285.7], y: DECK.float },
  { marina: 'golondrines', width: 1.5, from: [731.4, 1321], to: [738, 1324.6], y: DECK.float },
  { marina: 'golondrines', width: 1.6, from: [721.2, 1337.7], to: [726.6, 1341.1], y: DECK.concrete },
  { marina: 'vela', width: 2.2, from: [1477.2, 2243.3], to: [1483.6, 2246.3], y: DECK.concrete, gate: true },
  { marina: 'vela', width: 2.2, from: [1445.8, 2312.2], to: [1452.4, 2315.2], y: DECK.concrete, gate: true },
  { marina: 'vela', width: 2.2, from: [1402.6, 2407.2], to: [1409.2, 2410.1], y: DECK.concrete, gate: true },
];

/**
 * Where one can walk high above the harbour. src/models/marina_vela.js and mirador_vela.js draw these decks: the numbers here must stay the same as theirs.
 * VELA: origin and the two directions of the mole (u along it to the south, v towards the marina), height of its roof. CLIMB: the edge by the hotel, the edge by the sea and the height at each stage, from its own origin.
 */
export const VELA = { at: [1634.8, 2241.3], u: [-0.4382, 0.8989], v: [-0.8989, -0.4382], top: 9.1 };
export const CLIMB = {
  at: [1757, 1970],
  stages: [
    [[-9.5, 7.6], [-8.5, -2.4], 0.12],
    [[-4, 7.3], [-2, -0.6], 1.7],
    [[0.5, 7.2], [4, 0.9], 1.7],
    [[2.5, 9], [9.5, 4], 2.6],
    [[-1, 15.5], [11.4, 14], 4.4],
    [[-3.6, 21], [11.8, 21], 4.6],
    [[0, 24.6], [11.6, 25], 5.6],
    [[-4, 31], [9, 32], 7.4],
    [[-15, 50], [0, 50], 7.8],
    [[-24, 76], [-11, 80], 8.4],
    [[-41, 112], [-27, 114], 8.8],
    [[-61, 155], [-47, 157], 9],
    [[-75, 188], [-60, 195], 9.1],
  ],
};
/** What stands on the square above the car park, in metres of the mole: closed outlines u0, v0, u1, v1, and palms. */
export const ON_SQUARE = {
  boxes: [[-49, 27, -20, 36.5], [-33.3, 36.5, -23.7, 46.3], [-36.3, 15.2, -15.7, 27], [-67.5, 28.5, -64.5, 31.5], [-67.5, 22.5, -64.5, 25.5], [-13.7, 42, -10.3, 48], [-10, 32, -6, 40], [-7.5, 14.5, -4.5, 17.5], [-8.5, 8.5, -5.5, 11.5], [-71.3, 4.5, -68.7, 11.5]],
  palms: [[-76, 61], [-67, 60], [-64, 54], [-55, 56], [-46, 61], [-43, 55], [-36, 61], [-73, 40], [-60, 21], [-10, 50], [-16, 22], [-24, 12], [-30, 10]],
};

/** Rubble mounds: blocks lie between crest and outer, both lists of points with the same direction; y: heights at the crest and at the water's edge. */
export const MOUNDS = [
  { kind: 'cube', size: 2.55, crest: [[1685, 2174], [1471.4, 2606.3]], outer: [[1704, 2166], [1560, 2456], [1500, 2590]], y: [6.4, 0.4] },
  { kind: 'cube', size: 2.55, crest: [[1471.4, 2606.3], [1447, 2690], [1414, 2801]], outer: [[1500, 2590], [1486, 2626], [1465, 2697], [1436, 2806]], y: [3.4, 0.4] },
  { kind: 'cube', size: 2.55, crest: [[1761, 2022], [1750, 2052], [1734, 2086], [1714, 2129], [1700, 2167], [1685, 2174]], outer: [[1786, 2010], [1768, 2036], [1752, 2068], [1742, 2092], [1722, 2132], [1704, 2166]], y: [6, 0.4] },
  { kind: 'boulder', size: 1.25, crest: [[1275, 2411], [1291, 2470], [1303, 2474], [1342, 2514], [1358, 2528], [1384, 2541], [1390, 2540], [1392, 2533]], outer: [[1265.6, 2411], [1283.6, 2479], [1296, 2483], [1335, 2524], [1354, 2538], [1384, 2551.4], [1393, 2550], [1397, 2538]], y: [0.45, 0.1] },
  { kind: 'boulder', size: 1.15, crest: [[1685, 1943], [1718, 1953], [1760, 1970]], outer: [[1688, 1937], [1720, 1946.6], [1765, 1964.6]], y: [0.4, 0.1] },
];

/** Harbour lights: colour, foot, height of the lamp above the quay. Green to starboard on the breakwater's head, red on the mole of Marina Vela. */
export const LIGHTS = [
  { colour: 'green', at: [1276.4, 3237], y: 0.12, height: 11 },
  { colour: 'red', at: [1389.4, 2537.4], y: 0.12, height: 5.4 },
  { colour: 'green', at: [1457.4, 2597.6], y: 0.12, height: 5.4 },
  { colour: 'yellow', at: [1816, 1899], y: 3.2, height: 4.2 },
];

/** The fences between the marina's own quays and the promenades of the Moll de la Barceloneta and the Moll d'Espanya; gaps are gateways. */
export const FENCES = [
  { line: [[1376, 772], [1386, 806], [1392.4, 830], [1401, 860], [1411.4, 900], [1419.6, 930], [1424.6, 946], [1437, 981], [1450.4, 1029], [1456.6, 1046.4]], gaps: [[1376, 772, 3], [1402.6, 866, 3], [1422.4, 939, 2.5], [1441, 995, 2.5], [1456.6, 1046.4, 3]], hedge: 1 },
  { line: [[1456.6, 1046.4], [1453, 1062], [1449, 1086], [1441.4, 1126], [1433.2, 1171], [1427, 1211]], gaps: [[1456.6, 1046.4, 3], [1447.4, 1094, 2.5], [1435.2, 1160, 2.5]], hedge: 1 },
  { line: [[1146, 764], [1173, 862], [1198.6, 953], [1225, 1050], [1246, 1126]], gaps: [[1146, 764, 3], [1184, 901, 2.5], [1198.6, 953, 5], [1236.6, 1092, 2.5], [1246, 1126, 4]] },
];

/** Long white cabins on the Moll d'Espanya: two ends, width, height. Those across the water are src/models/port_vell_pavellons.js. */
export const CABINS = [
  [[1165.6, 832], [1171.4, 853], 4, 2.7], [[1173.4, 859], [1179, 879], 4, 2.7], [[1207.4, 985], [1211.6, 1000], 4, 2.7], [[1232.6, 1067], [1238.4, 1087], 4, 2.7],
];

/** Surfaces that the map does not know, laid over the paving in this order: colour (sRGB), joints in metres (0: none), direction of the joints in degrees. */
export const GROUND = [
  { name: 'promenade', hex: 0x7c6860, joint: 0.4, turn: 15, ring: [[1376, 770], [1373.6, 748], [1386, 738], [1420, 738], [1436, 782], [1452, 832], [1464, 872], [1480, 926], [1497, 986], [1511, 1031], [1530, 1091], [1548, 1151], [1566, 1212], [1560, 1236], [1500, 1222], [1427, 1211], [1433.2, 1171], [1441.4, 1126], [1449, 1086], [1453, 1062], [1456.6, 1046.4], [1450.4, 1029], [1437, 981], [1424.6, 946], [1419.6, 930], [1411.4, 900], [1401, 860], [1392.4, 830], [1386, 806]] },
  { name: 'stripe', hex: 0xaaa498, joint: 1.2, turn: 30, ring: [[1376, 749], [1379.6, 747], [1400, 779], [1420.6, 817], [1440.6, 856], [1452, 882], [1448.6, 884], [1436.8, 858], [1416.8, 819], [1396.6, 781]] },
  { name: 'square', hex: 0x8c867a, joint: 0.25, turn: 8, ring: [[1468.6, 1067], [1503, 1108], [1528, 1160], [1552, 1206], [1558, 1231], [1500, 1221], [1441, 1211.6], [1448, 1170], [1459, 1119], [1466, 1085]] },
  { name: 'steps', hex: 0xb8b1a3, joint: 2.4, turn: 8, ring: [[1467.4, 1070], [1468.6, 1100], [1465, 1150], [1459.4, 1199], [1441, 1211.6], [1448, 1170], [1459, 1119], [1466, 1085]] },
  { name: 'dock east', hex: 0x9d978b, joint: 5, turn: 16, ring: [[1376.4, 817], [1384, 845], [1391, 867], [1402.6, 905.6], [1420.2, 962.8], [1436.8, 1018], [1444.6, 1045.8], [1456.2, 1046], [1450, 1029], [1436.6, 981], [1424.2, 946], [1419.2, 930], [1411, 900], [1400.6, 860], [1392, 830], [1385.6, 806], [1376, 773], [1369, 776]] },
  { name: 'dock south-east', hex: 0x9d978b, joint: 5, turn: 10, ring: [[1444.6, 1046], [1439, 1084], [1429.4, 1140], [1415, 1213], [1426.6, 1211], [1432.8, 1171], [1441, 1126], [1448.6, 1086], [1452.6, 1062], [1456.2, 1046.4]] },
  { name: 'planks east', hex: 0x55585a, joint: 0.145, turn: 164, ring: [[1390.8, 867.2], [1402.6, 905.6], [1420.2, 962.8], [1436.8, 1018], [1444.6, 1045.8], [1447, 1045.8], [1439, 1017.4], [1422.4, 962.2], [1404.8, 905], [1393, 866.6]] },
  { name: 'planks south-east', hex: 0x55585a, joint: 0.145, turn: 10, ring: [[1439, 1084], [1429.4, 1140], [1415, 1213], [1417.2, 1213.4], [1431.6, 1140.4], [1441.2, 1084.4]] },
  { name: 'plaza middle', hex: 0x857d70, joint: 4, turn: 26, ring: [[1612.4, 2137], [1677.7, 2168.2], [1689, 2146], [1702, 2121], [1716, 2098], [1725, 2084], [1716, 2070], [1694, 2069], [1650, 2064], [1637, 2084], [1624, 2112]] },
  { name: 'ramp north', hex: 0xb0603f, joint: 0, turn: 0, ring: [[1107, 742], [1112, 752], [1126, 790], [1135.6, 815], [1135, 831], [1120.6, 841], [1121, 825], [1112.6, 780]] },
  { name: 'ramp west', hex: 0xa8664a, joint: 0.6, turn: 30, ring: [[1054, 832], [1062, 840], [1077, 886], [1092, 862], [1099, 872], [1075, 906]] },
  { name: 'ramp east', hex: 0xb0603f, joint: 0, turn: 0, ring: [[1150, 834], [1154, 846], [1133, 876], [1128.6, 862]] },
  { name: 'ramp south', hex: 0xb0603f, joint: 0, turn: 0, ring: [[1103, 904], [1111, 912], [1107, 930], [1113, 960], [1120.6, 1002], [1116, 1000], [1107, 964], [1098, 940], [1096.6, 924]] },
  { name: 'terrace', hex: 0xa06455, joint: 0.6, turn: 32, ring: [[1036, 1169], [1083, 1186], [1105, 1200], [1165, 1250], [1148, 1283], [1057, 1227], [1018, 1206]] },
  { name: 'deck', hex: 0x86704e, joint: 0.15, turn: 119, ring: [[1146, 1112], [1156.6, 1119], [1111, 1203], [1099.6, 1196.4]] },
  { name: 'fusta edge', hex: 0x9a9489, joint: 1.2, turn: 32, ring: [[1027.6, 826.6], [799, 1193.6], [793, 1190], [1021.8, 822.8]] },
  { name: 'dock north', hex: 0x9f957f, joint: 3, turn: 32, ring: [[1141.6, 719], [1224.4, 698.6], [1321, 758], [1325, 752], [1226, 691], [1139.4, 712]] },
  { name: 'dock west', hex: 0x9f957f, joint: 5, turn: 16, ring: [[1141.6, 719.6], [1254, 1136], [1245, 1136], [1132.6, 721.6]] },
];

/** Which things stand along the water's edge: [x0, z0, x1, z1, style], the first box that holds a place counts. */
export const EDGES = [
  [1130, 690, 1460, 1226, 'yachts'],
  [1255, 1226, 1440, 1331, 'yachts'],
  [1190, 1331, 1475, 1660, 'fishing'],
  [1340, 2180, 1625, 2612, 'marina'],
  [1040, 820, 1125, 1100, 'marina'],
  [770, 800, 1050, 1235, 'old'],
  [960, 1100, 1260, 1420, 'public'],
  [640, 1235, 800, 1480, 'public'],
];
/** Metres between things of one kind along an edge of each style, and how far they stand back from it. */
export const STYLES = {
  yachts: { horn: [6.5, 0.5], cabinet: [13, 1.7], column: [26, 2.7], ladder: [42, 0], lifering: [75, 1.1], ring: [6.5, 0] },
  marina: { horn: [5, 0.45], cabinet: [15, 1.1], ladder: [36, 0], lifering: [60, 1], ring: [6, 0] },
  fishing: { bollard: [11, 0.5], tyre: [3.6, 0], ladder: [30, 0], lifering: [90, 1.1] },
  old: { bollard: [22, 0.75], ladder: [48, 0], lifering: [95, 1.2], ring: [8, 0] },
  public: { bollard: [24, 0.7], ladder: [55, 0], lifering: [80, 1.2] },
};

/** Tall lamps of the promenade: [x, z, compass bearing of the arm]. */
export const FLOODLIGHTS = [[1391, 778, 255], [1404, 823, 255], [1421, 879, 255], [1437, 932.6, 255], [1453, 985.6, 255], [1468.6, 1042, 260], [1461.6, 1093, 280], [1450.6, 1152, 280], [1440.4, 1205, 280]];

/** The parapets on the outer arm of the breakwater, beyond the raised walk: line, height, thickness. */
export const PARAPETS = [{ line: [[1462, 2606], [1438, 2690], [1405, 2806], [1283.6, 3236]], y1: 3.4, width: 1.4 }];

/** What serves the largest berth, on the Moll d'Espanya: the edge its fenders hang on, and the place on the edge where the stair to the ship and the gatehouse stand. */
export const SHIPSIDE = { edge: [[1218.8, 986], [1247.2, 1083]], fenders: 7, stair: [1238.95, 1055] };

/** Long low benches of white concrete that curve over the square south of Hotel W: middle lines [x, z]. */
export const BENCHES = [
  [[1707, 2084], [1698, 2083.4], [1690, 2084]], [[1686, 2085], [1677, 2089], [1668.6, 2095.4]], [[1664.4, 2099.6], [1658, 2108], [1654, 2117], [1652, 2125.6]],
  [[1650.6, 2131], [1651, 2138]],
];

/** Quay faces behind the two ends of the Rambla de Mar, which stands on piles before them. */
export const ABUTMENTS = [[[799.6, 1242.6], [797.1, 1251.6]], [[1010.9, 1367.5], [1024, 1376.6]], [[1024, 1376.6], [1051.4, 1391.6]]];
