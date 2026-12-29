import { build as scooter } from './moto_scooter.js';
export const meta = {
  id: 'moto_guardia', name: 'Guàrdia Urbana motorbike',
  about: 'The city police ride motorbikes, because a car does not fit through the old town.',
  kind: 'vehicle', demo: { siren: 1, roll: .5, brake: 0 },
};
/** The scooter of moto_scooter.js with an officer on it, the city's colours and four blue lamps. */
export const build = (k, detail) => scooter(k, detail, { police: true });
