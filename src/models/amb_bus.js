// The yellow bus of the towns round Barcelona, by day and as Nitbus by night: everything comes from bus() in tmb_bus.js.
import { bus } from './tmb_bus.js';
export const meta = {
  id: 'amb_bus', name: 'Metropolitan bus',
  about: 'Yellow buses link Barcelona with the towns around it, and after midnight they carry the night lines, whose numbers begin with an N.',
  kind: 'vehicle', demo: { speed: 1, brake: 0 },
};
const YELLOW = 0xeebc00, GREY = 0x55595c, BLACK = 0x0c0d0f, LINES = [['L95', 'Barcelona'], ['N17', 'Aeroport T1'], ['B24', 'Barcelona'], ['N6', 'Roquetes']];
export const spec = { key: 'amb-bus', L: 12, axles: [-3.28, 2.62], doors: [[-5.42, -4.12], [-.72, .58], [3.62, 4.82]], lines: LINES, roof: 0xd9d8d0, podHex: 0xdedcd2, skin: (z, y, part, face) => part === 'post' ? (face === 'back' ? YELLOW : BLACK) : part === 'low' && face === 'side' && y < .5 ? GREY : YELLOW, seams: [-4.4, 5.1], pods: [[-2.6, 2.6, .26], [1.6, 2.9, .3]] };
export const build = (k, detail) => bus(k, detail, spec);
