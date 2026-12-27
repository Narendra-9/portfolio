// One landscape, four times of day. Every number here is blended when the time changes,
// so the sun travels, the moon rises and colours shift instead of cutting between pictures.
const skies = {
  morning: {
    high: [.155, .215, .275], middle: [.36, .42, .45], warm: [.78, .56, .42], ember: [.96, .69, .45], cloud: [.8, .7, .62], forest: [.051, .063, .059], wash: [.335, .264, .218],
    sunX: .22, sunY: .47, glow: .5, disc: 1, sunSize: .042, moonY: .1, stars: 0, veil: .62, cumulus: 0, shade: 0, lamps: 0,
    flock: 1, soaring: 0, meteors: 0,
  },
  afternoon: {
    high: [.13, .34, .55], middle: [.25, .47, .63], warm: [.6, .73, .76], ember: [1, .9, .7], cloud: [.99, .98, .95], forest: [.09, .17, .09], wash: [.12, .288, .322],
    sunX: .31, sunY: .8, glow: .12, disc: 0, sunSize: .03, moonY: .1, stars: 0, veil: 0, cumulus: 1, shade: .3, lamps: 0,
    flock: 0, soaring: 1, meteors: 0,
  },
  evening: {
    high: [.115, .105, .2], middle: [.36, .25, .36], warm: [.79, .40, .31], ember: [1, .52, .28], cloud: [.75, .42, .42], forest: [.05, .046, .06], wash: [.37, .228, .318],
    sunX: .23, sunY: .435, glow: .6, disc: 1, sunSize: .05, moonY: .1, stars: .22, veil: .8, cumulus: 0, shade: .1, lamps: .8,
    flock: .85, soaring: 0, meteors: 0,
  },
  night: {
    high: [.03, .042, .066], middle: [.06, .09, .132], warm: [.15, .18, .235], ember: [.19, .18, .19], cloud: [.1, .12, .16], forest: [.04, .05, .055], wash: [.185, .248, .385],
    sunX: .2, sunY: .37, glow: .2, disc: 0, sunSize: .05, moonY: .8, stars: 1, veil: .3, cumulus: 0, shade: 0, lamps: 1,
    flock: 0, soaring: 0, meteors: 1,
  },
};

// High suns and moons hang lower on upright screens, below the words
export const LOWER = .31;
// and further in from the edge, so the words beneath them fit
export const INSET = .21;

const colours = ['high', 'middle', 'warm', 'ember', 'cloud', 'forest', 'wash'];
const amounts = ['sunX', 'sunY', 'glow', 'disc', 'sunSize', 'moonY', 'stars', 'veil', 'cumulus', 'shade', 'lamps'];
const life = ['flock', 'soaring', 'meteors'];

export const COLOUR_COUNT = colours.length * 3;
export const AMOUNT_COUNT = amounts.length;
export const lifeAt = Object.fromEntries(life.map((name, i) => [name, COLOUR_COUNT + AMOUNT_COUNT + i]));

const packed = Object.fromEntries(Object.entries(skies).map(([name, sky]) => [
  name,
  Float32Array.from([...colours.flatMap((key) => sky[key]), ...amounts.map((key) => sky[key]), ...life.map((key) => sky[key])]),
]));
/** Where the sun or moon rests, as fractions of the scene. tallX and tallY are for upright screens. */
export function bodyAt(name) {
  const { sunX, sunY, sunSize, moonY, stars, cumulus } = skies[name];
  if (stars > .5) return { x: .77, tallX: .5 + INSET, y: 1 - moonY, tallY: 1 - moonY + LOWER, size: .0345 };
  return { x: .5 + sunX, tallX: .5 + Math.min(sunX, INSET), y: 1 - sunY, tallY: 1 - sunY + LOWER * cumulus, size: sunSize };
}
export const packSky = (name) => packed[name];
