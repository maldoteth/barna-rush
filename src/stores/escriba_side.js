// Escribà on the Rambla, the side on Carrer de la Petxina: the same mosaic front, the corner on its left.
import { build as whole } from './escriba.js';
export const meta = { id: 'escriba_side', name: 'Escribà', names: [], at: [[41.381570, 2.172627, 330]], width: [5.4, 6.6], floors: 1, source: 'as escriba.js' };
export const build = (k, detail, o) => whole(k, detail, { ...o, side: true });
