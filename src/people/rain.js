// A passing shower darkens material quickly. Keep some water in
// the fibres after the road dries, independent of the frame rate.
export function moisture(water, rain, seconds) {
  const target = Math.min(1,Math.max(0,rain));
  if (water == null) return target;
  const time = target > water ? 1.8 : 24;
  const next = target+(water-target)*Math.exp(-Math.max(0,seconds)/time);
  return Math.abs(next-target)<.0001 ? target : next;
}
