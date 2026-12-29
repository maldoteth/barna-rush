export { COLOURS } from './colours.js';
export const LAMPS = ['day', 'head', 'tail', 'brake', 'turn_l', 'turn_r', 'reverse'];
export const KIND = { plain: 0, disc: 1, tyre: 2, weave: 3, alloy: 4, ribs: 5, pile: 6 };
/**
 * Everything on the car that is not paint and not see-through is one material that looks up its finish by number, so that a hundred parts cost a few draws.
 * c: colour, linear; r: roughness; m: metal; s: strength of the mirror; scan: a surface of src/surfaces.js; bump: how deep it goes; fine: the drawn grain; dust: how much road dust it takes;
 * kind: what else the shader does with it; glow: colour and strength of a lamp; lamp: which one.
 */
export const FINISHES = {
  paint_inner: { c: [.02, .021, .023], r: .5 }, gap: { c: [.0035, .0035, .0035], r: .95, s: .2 }, frit: { c: [.005, .005, .0052], r: .16, s: .8, dust: .3 },
  chrome: { c: [.78, .79, .81], r: .23, m: .72, scan: 'hands', dust: .25 }, satin: { c: [.45, .452, .455], r: .3, m: 1, scan: 'metal', bump: .05, dust: .7 }, steel: { c: [.42, .415, .405], r: .38, m: 1, scan: 'metal', bump: .2, dust: 1 },
  plastic_smooth: { c: [.0125, .0125, .013], r: .34, scan: 'hands', dust: .8 }, plastic_grain: { c: [.0165, .0165, .0162], r: .62, s: .6, scan: 'plastic', bump: .55, fine: .22, dust: 1 }, rubber: { c: [.0105, .0105, .0105], r: .72, s: .5, scan: 'rubber', bump: .3, dust: .7 },
  tyre: { c: [.019, .018, .017], r: .71, s: .4, scan: 'rubber', bump: .4, dust: 1, kind: 'tyre' }, alloy: { c: [.425, .447, .47], r: .245, m: .92, scan: 'metal', bump: .04, dust: .5, kind: 'alloy' }, alloy_dark: { c: [.055, .056, .06], r: .26, m: .75, scan: 'metal', bump: .03, dust: .6, kind: 'alloy' },
  disc: { c: [.5, .49, .48], r: .34, m: .9, kind: 'disc' }, caliper: { c: [.073, .076, .081], r: .38, m: .36, fine: .3, dust: 1 }, liner: { c: [.007, .007, .007], r: .96, s: .2, scan: 'cloth', bump: .5, dust: 1 },
  reflector: { c: [.86, .865, .87], r: .06, m: 1 }, lamp_housing: { c: [.016, .016, .018], r: .3 }, lens_clear: { c: [.3, .3, .31], r: .08, kind: 'ribs' },
  light_day: { c: [.5, .52, .55], r: .2, glow: [2.3, 2.85, 3.25], lamp: 'day' }, light_head: { c: [.085, .097, .12], r: .1, m: .6, glow: [26, 27, 30], lamp: 'head' }, light_tail: { c: [.49, .006, .006], r: .25, glow: [2.4, .012, .008], lamp: 'tail' }, light_brake: { c: [.22, .007, .006], r: .25, glow: [9, .05, .025], lamp: 'brake' },
  light_turn_l: { c: [.34, .26, .2], r: .25, glow: [9, 3.1, .12], lamp: 'turn_l' }, light_turn_r: { c: [.34, .26, .2], r: .25, glow: [9, 3.1, .12], lamp: 'turn_r' }, light_reverse: { c: [.5, .5, .5], r: .2, glow: [5, 4.9, 4.6], lamp: 'reverse' },
  plate: { c: [.74, .74, .72], r: .38, dust: .6 }, plate_text: { c: [.012, .012, .014], r: .4, dust: .4 },
  leather: { c: [.032, .033, .035], r: .5, s: .8, scan: 'leather', bump: .7 }, fabric: { c: [.07, .072, .076], r: .92, s: .3, scan: 'cloth', bump: .9, kind: 'weave' }, headliner: { c: [.36, .355, .34], r: 1, s: .15, scan: 'cloth', bump: .5, kind: 'pile' }, carpet: { c: [.022, .022, .023], r: 1, s: .1, scan: 'cloth', bump: 1.2, kind: 'pile' },
  dash_soft: { c: [.026, .026, .027], r: .6, s: .7, scan: 'leather', bump: .5 }, dash_hard: { c: [.018, .018, .0185], r: .48, s: .7, scan: 'plastic', bump: .4, fine: .1 }, wood: { c: [.19, .115, .062], r: .42, scan: 'wood', bump: .25 },
  screen: { c: [.006, .0065, .007], r: .1 }, mirror: { c: [.0125, .0125, .013], r: .34, dust: .3 }, mirror_glass_l: { c: [.62, .66, .7], r: .02, m: 1 }, mirror_glass_r: { c: [.62, .66, .7], r: .02, m: 1 }, mirror_glass_in: { c: [.5, .53, .56], r: .02, m: 1 },
  caliper_red: { c: [.62, .014, .009], r: .31, m: .26, fine: .3, dust: .75 },
  carbon: { c: [.032, .034, .036], r: .24, m: .38, fine: .1, kind: 'weave' },
  amber: { c: [.7, .103, .002], r: .2, m: .24, kind: 'ribs' },
};
/** The number under which a finish stands in the table is its place in this list; the packed car files hold that number, so add new ones at the end. */
export const FINISH_NAMES = Object.keys(FINISHES);
/** See-through things. through: the share of light that passes; film: how much haze lies on it; mirror: how strongly it mirrors, 1 = one face of plain glass; tint: what it adds of its own. */
export const PANES = {
  glass_clear: { through: .80, film: .7, mirror: 1.7, tint: [.0015, .0025, .0025] }, glass_tinted: { through: .34, film: .7, mirror: 1.7, tint: [.0012, .0018, .0018] }, glass_roof: { through: .16, film: .6, mirror: 1.8, tint: [.0012, .0016, .0018] },
  lamp_cover: { through: .93, film: .15, mirror: 1.5, tint: [.0005, .0007, .001] }, lens_clear: { through: .88, film: .17, mirror: 1.25, tint: [.001, .0012, .0013] },
  lens_red: { through: .5, film: .2, mirror: 1.5, tint: [.045, .0007, .0005], red: true },
};
