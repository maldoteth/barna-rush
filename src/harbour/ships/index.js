import { fleet } from './fleet.js';
import { yard, hull, sides } from './yard.js';
import { cruise } from './cruise.js';
import { roro } from './roro.js';
import { cargo, stowage } from './cargo.js';
import { service } from './service.js';

const outfit = { cruise, ferry: roro, car: roro, container: cargo, gas: cargo, tanker: cargo, bulk: cargo, service };
const named = new Set(['msc-world-europa', 'costa-toscana', 'hypatia-de-alejandria', 'msc-sixin']);

function vessel([id, use, length, beam, draught, height, deck, color]) {
  const cleats = sides.flatMap(a => [[a * beam * .36, deck, length * .461], [a * beam * .315, deck, -length * .302]]);
  const fenders = sides.flatMap(a => [-.18, -.03, .14, .31].map(t => [a * beam / 2, deck, t * length]));
  const meta = { id, kind: 'boat', use, hull: { length, beam, draught, height, deck, stern: [0, deck, length / 2], cleats, fenders } };
  if (named.has(id)) meta.vessel = id;
  if (use === 'container') meta.pickup = stowage(length, deck).pickup;
  function build(far = false) {
    const ship = yard(meta, far);
    hull(ship, meta, color);
    outfit[use](ship);
    return ship.finish();
  }
  return [id, { meta, build }];
}

export const catalogue = Object.fromEntries(fleet.map(vessel));
