// Map buildings left out by number, because drawing them makes walls flicker or stand twice.
// The Cadastre's pieces never overlap, and landmarks name what they replace by outline (`covers`).
// 48603 is the breakwater building of Marina Vela, which src/port/quay/ builds; 48607 and 48604 are the square beside Hotel W and what stands on it, drawn a storey too high.
export const HIDDEN = [48603, 48604, 48607];
