/** From one parasol to the next, in metres. */
export const STEP = 3.7;
const KERB = 0.12,
  /** From the pole of a parasol to the middle of each of its two tables. */
  BESIDE = 1.04,
  MODULE = 1.2;
/** Chance that hangs on two numbers, 0 to 1; the same in the game and in tools. */
const hash = (a, b) => {
  const h = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return h - Math.floor(h);
};

/**
 * The furniture of one terrace in metres of the world: { kind, x, y, z, yaw, color, lit }.
 * A strip stands with its open side towards its front (yaw) and is `long` across and `deep`. A terrace with `parasols` has them exactly there instead, [x, z] each; `tables` stand in the open.
 */
export function setOut({ at, yaw, long, deep, parasols, tables = [], canopy = 'parasol', scale, table = 'taula', canvas, linen, screens = true, y = KERB }) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    items = [],
    put = (kind, u, v, more = {}, turn = 0) => items.push({ kind, x: at[0] + u * c - v * s, y, z: at[1] + u * s + v * c, yaw: yaw + turn, ...more }),
    chance = (u, v, seed) => hash(Math.round((at[0] + u) * 3) + seed, Math.round((at[1] + v) * 3)),
    beneath = (u, v, spread = BESIDE) => {
      for (const side of [-1, 1]) if (chance(u + side, v, 1) > 0.05) put(table, u + side * spread, v + (chance(u, v + side, 2) - 0.5) * 0.16, { color: linen }, (chance(u + side, v, 3) - 0.5) * 0.07);
    };
  if (parasols) {
    const local = ([x, z]) => [(x - at[0]) * c + (z - at[1]) * s, -(x - at[0]) * s + (z - at[1]) * c];
    tables.forEach((p, i) => put(table, ...local(p), { color: linen }, (chance(...local(p), 3) - 0.5) * 0.3 + (i % 2 ? Math.PI / 2 : 0)));
    parasols.forEach((p, i) => {
      const [u, v] = local(p),
        wide = canopy === 'parasol_gran' && !scale;
      put(canopy, u, v, { color: canvas, scale, lit: wide || i % 2 === 0 }, (chance(u, v, 4) - 0.5) * 0.1);
      if (wide) for (const [du, dv] of [[-1.15, -1.15], [1.15, -1.15], [-1.15, 1.15], [1.15, 1.15]]) put(table, u + du, v + dv, { color: linen }, (chance(u + du, v + dv, 3) - 0.5) * 0.3);
      else if (scale) put(table, u, v + 0.95, { color: linen }, (chance(u, v, 3) - 0.5) * 0.3);
      else beneath(u, v);
    });
    return items;
  }
  const across = Math.max(1, Math.round(long / STEP)),
    rows = Math.max(1, Math.floor((deep + 0.4) / STEP)),
    half = [(across * STEP) / 2, (rows * STEP) / 2];
  for (let i = 0; i < across; i++)
    for (let j = 0; j < rows; j++) {
      const u = (i - (across - 1) / 2) * STEP,
        v = (j - (rows - 1) / 2) * STEP;
      put(canopy, u, v, { color: canvas, scale, lit: true }, (chance(u, v, 4) - 0.5) * 0.03);
      beneath(u, v);
    }
  if (screens) {
    const n = Math.round((half[0] * 2) / MODULE),
      m = Math.max(1, Math.floor((half[1] * 2 - 0.9) / MODULE));
    for (let i = 0; i < n; i++) put('mampara', (i - (n - 1) / 2) * MODULE, half[1] + 0.12, {}, Math.PI);
    for (const side of [-1, 1]) for (let i = 0; i < m; i++) put('mampara', side * (half[0] + 0.12), half[1] - (i + 0.5) * MODULE, {}, side * -Math.PI / 2 + Math.PI);
  }
  for (const side of [-1, 1]) put('olivera', side * (half[0] - 0.1), -half[1] - 0.25, { scale: 0.92 + chance(side, 0, 5) * 0.2 }, chance(side, 0, 6) * 6);
  const door = chance(0, 0, 7) < 0.5 ? -1 : 1;
  put('carta', door * (half[0] - 1.3), -half[1] - 0.5);
  if (across > 2) put('servei', -door * (half[0] - 1.5), -half[1] - 0.15, {}, Math.PI);
  return items;
}
