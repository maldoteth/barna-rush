// Apple, the two long fronts beside the corner: tall sheets of glass between plain piers, on Passeig de Gràcia and towards the square.
import { build as whole } from './apple.js';
export const meta = { id: 'apple_side', name: 'Apple', names: [], at: [[41.388051, 2.169484, 47], [41.387835, 2.169357, 154]], width: [15, 34], floors: 2, source: 'as apple.js' };
export const build = (k, detail, o) => whole(k, detail, { ...o, side: true });
