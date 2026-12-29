const RAD = Math.PI / 180;

/** Unit vectors on the map (x east, z south) of a bearing in degrees: where the bow points, and what lies to starboard. */
export const heading = bearing => {
  const s = Math.sin(bearing * RAD), c = Math.cos(bearing * RAD);
  return { ahead: [s, -c], right: [c, s] };
};

/** Metres of water between the stern and the quay: a big yacht keeps clear of the wall and bridges the gap with its gangway. */
const gapOf = length => length >= 40 ? 3.2 : length >= 24 ? 2.2 : length >= 13 ? 1.4 : .8;
/** Thickness of the fenders between a boat and the wall it lies along: a ship needs far bigger ones than a sloop. */
const fenderOf = length => length >= 60 ? 1.15 : length >= 30 ? .6 : .32;

/**
 * Where a boat lies at a berth of berths.json. `length` and `beam` are those of the boat in metres. A berth with `bowIn` holds a
 * boat that points at the pontoon, although the bearing of the berth always leads away from it.
 * @returns {{x: number, z: number, bearing: number, out: number}} the middle of the boat, and how far it is from the edge when it lies across it
 */
export function lie(berth, length, beam) {
  const { ahead, right } = heading(berth.bearing);
  if (berth.mooring === 'free') return { x: berth.x, z: berth.z, bearing: berth.bearing, out: 0 };
  if (berth.mooring === 'alongside') {
    const away = (berth.side === 'starboard' ? -1 : 1) * (beam / 2 + fenderOf(length));
    return { x: berth.x + right[0] * away, z: berth.z + right[1] * away, bearing: berth.bearing, out: 0 };
  }
  const out = Math.max(fenderOf(0), berth.gap ?? gapOf(length)) + length / 2;
  return { x: berth.x + ahead[0] * out, z: berth.z + ahead[1] * out, bearing: (berth.bearing + (berth.bowIn ? 180 : 0)) % 360, out };
}

/** A point of the boat (starboard, up, aft) on the map while it lies still. */
export function aboard(boat, [x, y, z], water) {
  const { ahead, right } = heading(boat.bearing), s = boat.scale ?? 1;
  return [boat.x + (right[0] * x - ahead[0] * z) * s, water + y * s, boat.z + (right[1] * x - ahead[1] * z) * s];
}

/**
 * The ropes of a moored boat: each from a cleat aboard to a point ashore, or to one under water, where the Mediterranean way
 * of mooring keeps the bow with a ground line.
 * @param boat an entry of placements.json
 * @param hull `meta.hull` of its model
 * @returns {{cleat: number[], to: number[], slack: number}[]}
 */
export function ropes(boat, hull, water) {
  const { ahead, right } = heading(boat.bearing), s = boat.scale ?? 1, edge = boat.edge, deck = boat.deck + .12;
  if (boat.mooring === 'free') return [];
  const cleats = hull.cleats, end = Math.max(...cleats.map(c => c[2])), front = Math.min(...cleats.map(c => c[2]));
  const aft = cleats.filter(c => c[2] > end - .8), bow = cleats.filter(c => c[2] < front + .8);
  if (boat.mooring === 'alongside') {
    const touch = boat.side === 'starboard' ? 1 : -1;
    const quay = z => [edge[0] - ahead[0] * z + right[0] * touch * .4, deck, edge[1] - ahead[1] * z + right[1] * touch * .4];
    const near = list => list.reduce((a, b) => a[0] * touch > b[0] * touch ? a : b);
    const stern = near(aft), stem = near(bow), reach = Math.min(6, hull.length * s * .22);
    return [
      { cleat: stem, to: quay(stem[2] * s - reach), slack: .25 },
      { cleat: stern, to: quay(stern[2] * s + reach), slack: .25 },
      { cleat: stem, to: quay(stem[2] * s + reach * 1.8), slack: .2 },
      { cleat: stern, to: quay(stern[2] * s - reach * 1.8), slack: .2 },
    ];
  }
  const lines = [], out = boat.bowIn ? -1 : 1, [held, free] = boat.bowIn ? [bow, aft] : [aft, bow];
  const ashore = (along, back = .35) => [edge[0] + right[0] * along - ahead[0] * back * out, deck, edge[1] + right[1] * along - ahead[1] * back * out];
  for (const cleat of held) {
    const side = Math.sign(cleat[0]) || 1, spread = Math.abs(cleat[0]) * s;
    lines.push({ cleat, to: ashore(side * (spread + .7)), slack: .22 });
    if (hull.length * s > 24) lines.push({ cleat, to: ashore(-side * spread * .45), slack: .3 });
  }
  for (const cleat of free) {
    const reach = 3 + hull.length * s * .22, start = aboard(boat, cleat, water);
    lines.push({ cleat, to: [start[0] + ahead[0] * reach * out + right[0] * Math.sign(cleat[0]) * .8, water - 1.2, start[2] + ahead[1] * reach * out + right[1] * Math.sign(cleat[0]) * .8], slack: .12 });
  }
  return lines;
}

/** Metres that a gangway reaches in over the edge of the quay. It rests on the edge itself, so it must clear it there. */
const ASHORE = .3;

/** The gangway of a boat that lies with its stern to the quay: from its stern to a step ashore. Null for small boats, for those that lie another way, and where it would be as steep as a ladder. */
export function gangway(boat, hull, water) {
  const s = boat.scale ?? 1;
  if (boat.mooring === 'alongside' || boat.mooring === 'free' || boat.bowIn || hull.length * s < 11.5) return null;
  const { ahead, right } = heading(boat.bearing), across = hull.stern[0] * s;
  const [x, y, z] = aboard(boat, hull.stern, water), rest = boat.deck + .07;
  const foot = [boat.edge[0] + right[0] * across - ahead[0] * ASHORE, boat.edge[1] + right[1] * across - ahead[1] * ASHORE], span = Math.hypot(foot[0] - x, foot[1] - z);
  const to = [foot[0], rest + Math.max(0, rest - y) * ASHORE / Math.max(.5, span - ASHORE), foot[1]];
  if (Math.abs(to[1] - y) > .6 * span) return null;
  return {
    from: hull.stern,
    to,
    wide: hull.length * s > 38 ? 1.7 : hull.length * s > 22 ? 1.3 : .95,
  };
}
