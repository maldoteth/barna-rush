import { createGround } from './ground/index.js';
import { createTerminals } from './terminals/index.js';
import { crossings } from './crossings.js';
import { passage } from './passage.js';
import { shipping } from './shipping.js';
import { createFreight } from './freight/index.js';
import { signals } from './signals.js';

/** Build the detached scene in stages. Install street walls and controls only on the last step. */
export function* createPort(context) {
  const voyage = context.voyage ?? passage(context.placements.find(q => q.berth === 'wtc-sud'));
  const terminals = yield* createTerminals(context);
  const ships = yield* shipping(context);
  const ground = createGround(context);
  const gates = crossings(context.streets);
  const freight = createFreight(context);
  const sound = signals(context);
  function update(frame) {
    const departure = frame.departure = voyage(frame.seconds);
    frame.bridge = departure.bridge;
    ground.update(frame);
    ships.update(frame);
    terminals.update(departure.elapsed < 0 && !departure.away ? { ...frame, departure: null } : frame);
    freight.update(frame);
    gates.update(departure.closed, freight.gates);
    sound(frame);
  }
  function dispose() {
    gates.dispose();
    freight.dispose();
    ships.dispose();
    terminals.dispose();
    ground.dispose();
  }
  return { update, dispose, voyage, freight };
}
