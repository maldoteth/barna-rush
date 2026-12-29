// The pigeon's state, read by everybody in src/pigeon and written by flight.js. Other parts talk through the bus (src/play/bus.js):
//   sent by the flight:   pigeon {on}   takeoff {what}   landed {what, ref}   feathers {x, y, z, n}   crash {v}   flap {k}   peck {x, y, z, what, ref}
//   sent by the mischief: eat {food, from}   drop {x, y, z}   splat {on, points}   snatch {person}
import * as THREE from 'three';
import { on, emit } from '../play/bus.js';
export { on, emit };

/** pos is the middle of the body, metres; vel metres a second; yaw a compass bearing, pitch up and roll to the right are positive, radians. */
export const bird = {
  on: false, pos: new THREE.Vector3(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, roll: 0, speed: 0,
  mode: 'perch', // 'air' | 'ground' (walks) | 'perch' (sits on something small) | 'hit' (tumbles after a crash)
  sight: null,
  belly: 50, // 0..100; the mischief fills it and empties it
  what: '', ref: null, // what it stands on, and the person, car or thing itself
  over: 1, // metres of air below the feet
  view: 0, // 0 behind, 1 its own eyes, 2 round about
  heavy: 0, // 0..1 a full belly makes it slower to climb; the mischief may set it
  t: 0, // seconds as a pigeon
};
export const FEET = .105; // the body's middle stands this far above what the feet are on

/** Keys held down while one is the pigeon, by their code, and what a pad or a finger does: x -1..1 to the right, y -1..1 up. */
export const held = {}, stick = { x: 0, y: 0, flap: false, dive: false, brake: false };
const taps = new Map();
/** fn() at each press of the key with this code (KeyE, Space ...) while one is the pigeon. Give true back and nobody after you hears it. */
export function tap(code, fn) { if (!taps.has(code)) taps.set(code, []); taps.get(code).push(fn); return () => taps.set(code, taps.get(code).filter(f => f !== fn)); }
export function press(code) { for (const fn of taps.get(code) || []) if (fn() === true) return; }

/** Other parts of the pigeon's life. A part: { load(o)?, update(dt, t)?, draw(dt)?, turn(on)? }; o is what index.js was given, plus world, camera and model. */
export const parts = [];
export const join = part => { parts.push(part); return part; };
