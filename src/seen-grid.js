export const BLOCK = 512, TILE = 8, SPAN = 512, FINE = 2, NEAR = 256, WIDE = 128, WORLD = 1024, GROUP = 8;
export const OUT = 1600, CLOSE = NEAR * FINE / 2 - TILE;
export const REACHES = [.5, 1], OPEN = reach => .4 + reach * .4;
export const SECTORS = 32;
export const STRIDE = 1.6, MOST = 7;
