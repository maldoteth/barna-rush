import { GROUND } from './plan.js';

/** How a picture of the inside is developed: src/light/finish.js. key: how bright the eye wants the whole; open: how far deep shade is opened, here always and not as the street has it. */
const DEVELOPED = { con: 1.2, sat: 1.06, cool: 0, warm: 0.02, bloom: 0.06, key: 0.52, open: 1 };
const { cycle, shala, zendo, gym } = GROUND.studio;
const oblong = b => (x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1,
  round = c => (x, z) => Math.hypot(x - c.x, z - c.z) < c.r;
/** Storeys and rooms that are darker or stronger in colour than the rest; the first that fits counts. */
const MOODS = [
  { id: 0, in: oblong(cycle), look: { key: 0.15, con: 1.5, sat: 1.35, bloom: 0.09, open: 0.4 } },
  { id: 0, in: round(shala), look: { key: 0.36, con: 1.4, sat: 1.1 } },
  { id: 0, in: round(zendo), look: { key: 0.44, con: 1.3 } },
  { id: 0, in: oblong(gym), look: { key: 0.54, con: 1.45, sat: 1.14 } },
  { id: -1, in: (x, z) => x < 36.5 && z < 8.3, look: { key: 0.24, con: 1.45, sat: 1.35, bloom: 0.09, open: 0.6 } },
  { id: -1, in: (x, z) => x < 45.6 && z > 16.6, look: { key: 0.46, con: 1.35, sat: 1.12 } },
  { id: -1, in: () => true, look: { key: 0.26, con: 1.5, sat: 1.22, bloom: 0.09, open: 0.6 } },
];
/** What LOOK is while the eye is at x, z of a storey. */
export const mood = (id, x, z) => ({ ...DEVELOPED, ...MOODS.find(m => m.id === id && m.in(x, z))?.look });
