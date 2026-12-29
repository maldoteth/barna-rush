import { pailebot } from '../port/boats/pailebot.js';

const L = 47, B = 8.5;
export const meta = {
  id: 'santa_eulalia', name: 'Pailebot Santa Eulàlia', vessel: 'santa-eulalia',
  about: 'Launched at Torrevieja in 1918 to carry cargo under sail; the Maritime Museum saved her, and on Saturdays she still puts to sea.',
  kind: 'boat', hull: { length: L, beam: B, draught: 4.05, height: 31, deck: 1.85, stern: [0, 2.92, 20.42], cleats: [[-2.72, 2.92, 18.16], [2.72, 2.92, 18.16], [-1.39, 3.56, -12.93], [1.39, 3.56, -12.93]], fenders: [[-3.79, 2.82, 14.72], [3.79, 2.82, 14.72], [-4.3, 2.75, 5.08], [4.3, 2.75, 5.08], [-4.02, 2.98, -4.55], [4.02, 2.98, -4.55]] },
};
export const build = (k, detail) => pailebot(detail);
