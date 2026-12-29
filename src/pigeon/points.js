// What a hit is worth, and why. Plain numbers: tools/mischief-check.mjs reads them.
/** on: [points, words]. A child is never here, and neither is anybody with a pushchair: SPARED people are not targets. */
export const WORTH = {
  head: [100, 'On the head'], hat: [50, 'On the hat'], shoulder: [40, 'On the shoulder'], bald: [250, 'Bald and bright'], icecream: [300, 'Extra topping'], phone: [150, 'Wrong number'], food: [120, 'Seasoned'], coffee: [150, 'Cafè amb llet'], umbrella: [20, 'They saw you coming'], camera: [200, 'Portrait of the artist'],
  taxi: [200, 'Taxi! Wash the windscreen'], windscreen: [80, 'On the windscreen'], roof: [15, 'On the roof'], thief: [500, 'Justícia divina'], selfie: [400, 'Smile!'], wedding: [400, 'Visca els nuvis!'], police: [300, 'Contempt of cop'], rider: [1000, 'Your own rider!'], colom: [2000, 'Colom sobre Colom'], statue: [150, 'Everyone’s a critic'], cat: [120, 'Nine lives, one bath'], table: [30, 'Table for one'], gull: [200, 'Air to air'],
};
const SPARE = new Set(['teen']);
export const spared = p => SPARE.has(p.id) || p.has.includes('pushchair') || p.has.includes('pushchairL');
/** o: { on, high (metres fallen), speed (of the bird), moving (target's metres a second), row (hits since you last sat down, this one included), blind (no ring to help) }. */
export function worth({ on, high = 0, speed = 0, moving = 0, row = 1, blind = false }) {
  const [base, words] = WORTH[on] || [0, '']; const k = 1 + Math.min(1, Math.max(0, high - 6) / 50) + Math.min(.5, Math.max(0, speed - 9) / 30) + (moving > .4 ? Math.min(.6, .15 + moving / 20) : 0), chain = Math.min(4, 1 + (row - 1) * .25);
  return { points: Math.round(base * k * chain * (blind ? 1.5 : 1) / 5) * 5, base, words, chain, k: +k.toFixed(2) };
}
