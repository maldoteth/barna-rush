import { hall } from './_hall.js';

export const meta = {
  id: 'mercat_concepcio', name: 'Mercat de la Concepció',
  about: 'Three iron halls stand side by side. The middle one is wide enough to fit both the others inside it.',
  kind: 'landmark', at: [41.39583, 2.16861],
  covers: [[[-23.64, -53.91], [50.81, 20.28], [23.91, 47.26], [-50.53, -26.92]]],
};

export const build = hall(meta.id);
