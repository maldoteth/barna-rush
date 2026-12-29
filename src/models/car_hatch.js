// The commonest car in town. The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_hatch', name: 'Family hatchback', about: 'Real Spanish number plates have no vowels, so that they never spell a word. The plates in this game all have one.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_hatch', detail, { who: 0 });
