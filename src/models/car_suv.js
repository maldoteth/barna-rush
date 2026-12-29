// The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_suv', name: 'Big family 4x4', about: 'Most streets of the Eixample are one-way, and the direction changes from one street to the next.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_suv', detail, { who: 1 });
