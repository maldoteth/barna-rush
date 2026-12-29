// The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_saloon', name: 'Executive saloon', about: 'Spanish plates have not shown the province since 2000. Before that, a B at the front stood for Barcelona.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_saloon', detail, { who: 2 });
