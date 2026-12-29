// The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_small', name: 'City car', about: 'The blocks of the Eixample repeat every 133 metres: at 30 km/h a car meets a crossing every 16 seconds.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_small', detail, { who: 3 });
