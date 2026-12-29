// The articulated bus: everything comes from bus() in tmb_bus.js.
import { bus, LINES, cityPaint, cityArt, citySides } from './tmb_bus.js';
export const meta = {
  id: 'tmb_bus_long', name: 'Articulated city bus',
  about: 'Eighteen metres in two halves with a bellows between them: the busiest lines of Barcelona need the room.',
  kind: 'vehicle', demo: { speed: 1, brake: 0 },
};
export const spec = { key: 'tmb-bus-long', L: 18, axles: [-6.28, -.4, 5.62], twin: [1], fold: [1.05, 2.25], doors: [[-8.42, -7.12], [-3.9, -2.6], [3.0, 4.3], [6.62, 7.82]], lines: LINES.slice(0, 4).concat(LINES.slice(7)), sides: citySides(-5.6, -1.2, 9), art: cityArt('3514'), skin: cityPaint(9), pods: [[-5.4, 2.6, .28], [-1.6, 2.0, .24], [5.4, 3.2, .3]], hatches: [-3.2, 3.0, 8] };
export const build = (k, detail) => bus(k, detail, spec);
