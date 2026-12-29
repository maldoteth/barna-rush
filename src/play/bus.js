// What happens in the street, told to whoever wants to know. The street (react, honk, thieves) and the points talk only through here.
// The street sends:  shout {id, when, lang, who, text, x, z}   honk {kind, why, long, x, z}   theft {what, x, z}   thiefdown {wheelie, v, x, z}   thiefgone {how, x, z}
//                    pigeons {n, kind, x, z}   nearmiss {what, d, x, z}   redlight {x, z}   walkzone {on}   innocent {x, z}
// The points send:   finger {x, z}   trick {name}   fall {}   combo {n}
// x, z are game metres, d is metres; what is 'person' or 'car'; a horn's kind is small, big, taxi, bus or scooter, its why held, cut, red, near, queue or finger;
// a flock's kind is pigeon or parakeet; how is far, time or metro; v is your speed in metres a second.
const ears = new Map();

/** Calls fn(data) at every event of this name. Gives back a function that stops it. */
export function on(name, fn) {
  if (!ears.has(name)) ears.set(name, new Set());
  ears.get(name).add(fn);
  return () => ears.get(name).delete(fn);
}

/** Tells everybody at once, before it returns. One listener that throws does not keep the others from hearing it. */
export function emit(name, data = {}) {
  for (const fn of [...(ears.get(name) || [])]) {
    try { fn(data); } catch (e) { console.error('bus', name, e); }
  }
}
