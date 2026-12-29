import { hall } from './_hall.js';

export const meta = {
  id: 'estacio_nord', name: 'Estació del Nord',
  about: 'The trains have gone. In 1992 the old station hosted the Olympic table tennis matches.',
  kind: 'landmark', at: [41.394, 2.1828],
  covers: [[[-74.85, 32.57], [-57.41, 14.94], [-63.1, 9.31], [7.59, -62.12], [16.55, -53.26], [47.5, -84.54], [82.61, -49.79], [52.3, -19.15], [66.94, -4.66], [-4.03, 67.06], [-7.52, 63.61], [-24.96, 81.24], [-36.97, 69.35], [-32.26, 64.59], [-57.49, 39.62], [-62.56, 44.73]]],
};

export const build = hall(meta.id);
