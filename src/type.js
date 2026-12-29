export const SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';

/** Sets the canvas font and tracking in em. Returns the fitted size in pixels, keeping the letters at their natural width. */
export function fitText(g, text, size, width, weight = 700, tracking = 0) {
  const set = px => {
    g.font = `${weight} ${px}px ${SANS}`;
    g.letterSpacing = `${tracking * px}px`;
  };
  set(size);
  const measured = g.measureText(text).width;
  if (measured <= width) return size;
  const fitted = size * width / measured;
  set(fitted);
  return fitted;
}
