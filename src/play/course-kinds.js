/** The measures of what src/play/course.js sets down, in metres. The ride goes by these numbers alone; tools/art builds the models to fit them, and tools/art/check.mjs compares the two.
 *  L: length, W: width, P: height profile along the length, [metres from the middle, height] from the way in to the way out. rail: its long edges can be ground. */
export const KINDS = {
  ramp: { L: 2.6, W: 1.5, P: [[-1.3, .01], [1.1, .62], [1.3, .62]] },
  ledge: { L: 3.8, W: .5, P: [[-1.9, .44], [1.9, .44]], rail: 1 },
  steps: { L: 5.4, W: 3.4, P: [[-2.7, .01], [-.5, .66], [1.6, .66], [1.6, .5], [1.95, .5], [1.95, .33], [2.3, .33], [2.3, .16], [2.7, .16]] },
};
/** Height of a profile at s metres from the middle, or null beside it. */
export const heightOf = (P, s) => { if (s < P[0][0] || s > P.at(-1)[0]) return null; for (let i = 1; i < P.length; i++) if (s <= P[i][0]) { const [a, h] = P[i - 1], [b, k] = P[i]; return b - a < 1e-4 ? k : h + (k - h) * (s - a) / (b - a); } return null; };
