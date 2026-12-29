/** All art that tools/art makes and src/art/library.js loads, by the folders of public/data/art. No three.js, so that the tools can read it too. */

/** models/<kit>.glb: the models in each kit, by name. */
export const KITS = {
  course: ['ramp', 'ledge', 'steps'],
  props: ['barretina', 'bag', 'phone'],
  food: ['crumbs', 'chips', 'churro', 'croissant', 'seeds', 'curry', 'paella', 'icecreamCherry', 'icecreamCoffee', 'icecreamMint', 'sandwich', 'crisps', 'pizza', 'churros'],
};

/** Triangles that one model of a kit may have at most. */
export const BUDGET = { course: 5000, props: 4000, food: 6000 };

/** textures/<name>/<map>.webp. from: the scan at ambientCG or Poly Haven, both CC0; metres: what one tile covers; maps: colour, normal (y up), orm (red shade, green roughness, blue metal), relief (red and green the normal, blue the height); size: dots along an edge; tone: the mean colour that the scan is brought to; pale: how much of its own colours is left. A model names its surface by its material; one without maps is plain. */
export const SURFACES = {
  'tread-plate': { from: 'DiamondPlate001', metres: .8, size: 512, tone: 0x868a8d, pale: .8, maps: ['colour', 'normal', 'orm'], metalness: 1, roughness: 1 },
  granite: { from: 'Granite005B', metres: 1, size: 512, tone: 0xa7a298, pale: .55, maps: ['colour', 'normal', 'orm'], metalness: 0, roughness: 1 },
  terrazzo: { matsynth: 'st_terrazzo_004', metres: 1.2, size: 512, tone: 0xbfb9ad, pale: .7, maps: ['colour'], metalness: 0, roughness: .55 },
  'grey-granite': { matsynth: 'cgbc_granite_008_large', metres: .75, size: 512, tone: 0x777777, pale: .5, maps: ['colour'], metalness: 0, roughness: .46 },
  'cast-concrete': { matsynth: 'acg_concrete_014', metres: 1.6, size: 512, tone: 0xaaa79f, pale: .6, maps: ['colour', 'normal', 'orm'], metalness: 0, roughness: 1 },
  'deck-plate': { matsynth: 'acg_diamond_plate_008_b', metres: .8, size: 512, tone: 0x797e82, pale: .75, maps: ['colour', 'normal', 'orm'], metalness: 1, roughness: 1 },
  'sand-trodden': { from: 'Ground054', metres: 3.5, size: 1024, tone: 0xc9b38e, pale: .85, maps: ['colour', 'relief'], metalness: 0, roughness: 1 },
  'sand-grain': { from: 'Ground079S', metres: 1.1, size: 1024, tone: 0xbfa57c, pale: .9, maps: ['colour', 'relief'], metalness: 0, roughness: 1 },
  wool: { maps: [], metalness: 0, roughness: .95, bothSides: true },
  'bare-steel': { maps: [], metalness: .8, roughness: .35 },
  painted: { maps: [], metalness: 0, roughness: .7 },
};

/** sprites/<name>.webp: cols x rows pictures, the first one at the top left. */
export const SHEETS = {
  smoke: { cols: 4, rows: 6, size: 128, colour: false },
  shards: { cols: 8, rows: 5, size: 64, colour: false },
  feathers: { cols: 4, rows: 1, size: 128, colour: true },
};
