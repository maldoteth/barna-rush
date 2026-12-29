// The airport bus: bus() from tmb_bus.js in sky blue, with its name as a film over the windows.
import { bus } from './tmb_bus.js';
export const meta = {
  id: 'aerobus', name: 'Airport bus',
  about: 'The light blue buses leave Plaça de Catalunya for the airport every few minutes: A1 for terminal 1, A2 for terminal 2.',
  kind: 'vehicle', demo: { speed: 1, brake: 0 },
};
const SKY = 0x4aa5cf, DEEP = 0x2b7fae;
const art = (c, k) => {
  c.fillStyle = 'rgba(236,241,243,1)'; for (const y of [0]) { c.beginPath(); c.moveTo(20, 470); c.quadraticCurveTo(60, 300, 190, 250); c.quadraticCurveTo(300, 40, 560, 60); c.lineTo(1700, 60); c.quadraticCurveTo(1960, 60, 2000, 260); c.lineTo(2030, 470); c.closePath(); c.fill(); }
  c.fillStyle = '#23456f'; c.font = `700 330px ${k.FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Aerobús', 1080, 262, 1560); c.font = `600 58px ${k.FONT}`; c.fillText('Barcelona – Aeroport', 1080, 436, 900);
};
export const spec = { key: 'aerobus', L: 12, axles: [-3.28, 2.62], doors: [[-5.42, -4.12], [-.72, .58]], top: 3.06, led: '#ffb13d', lines: [['A1', 'Aeroport T1'], ['A2', 'Aeroport T2'], ['A1', 'Pl. Catalunya'], ['A2', 'Pl. Catalunya']], roof: 0xd5dfe2, podHex: 0x4aa5cf, pods: [[-2.4, 3.2, .24], [2.2, 2.4, .2]], art, sides: [['right', .85, 5.3, 1.12, 2.3, [0, 0, 2048, 512]], ['left', -2.6, 2.4, 1.0, 2.32, [0, 0, 2048, 512]]], skin: (z, y, part, face) => part === 'post' ? (face === 'back' ? SKY : 0x0c0d0f) : part === 'low' && face === 'side' && y < .5 ? DEEP : SKY };
export const build = (k, detail) => bus(k, detail, spec);
