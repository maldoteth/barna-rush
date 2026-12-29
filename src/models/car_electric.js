// The body comes from tools/cars/cars.mjs.
import { car } from './_car.js';
export const meta = { id: 'car_electric', name: 'Electric car', about: 'In Spain a round blue sticker with a 0 on the windscreen marks a vehicle without exhaust fumes.', kind: 'vehicle', demo: { roll: .3 } };
export const build = (k, detail) => car(k, 'car_electric', detail, { who: 0 });
