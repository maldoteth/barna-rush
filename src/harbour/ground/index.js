import { batches } from './batches.js';
import { quays } from './quays.js';
import { railways } from './rail.js';
import { breakwater } from './escullera.js';
import { yards } from './yards.js';
import { viaducts } from './viaducts.js';

export function createGround({ scene, layout, streets }) {
  const { register, update, dispose } = batches(scene);
  quays(register, layout);
  railways(register, layout);
  breakwater(register);
  yards(register, layout, streets);
  viaducts(register, streets);
  return { update, dispose };
}
