import {Easing, interpolate} from 'remotion';
export const INK = '#2b2320', PAPER = '#f4f0e5', CARD = '#fcfaf3', RED = '#c9583f', TEAL = '#3f9f92', GOLD = '#e8b93f';
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** 0→1 between frames a and b, eased in/out */
export const ez = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
export const lin = (f: number, a: number, b: number) => clamp01((f - a) / (b - a));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const pop = (f: number, a: number, d = 9) => {
  const t = clamp01((f - a) / d);
  return t === 0 ? 0 : 1 + 1.9 * Math.pow(t - 1, 3) + 0.9 * Math.pow(t - 1, 2);
};
/** Piecewise keyframes; `eased` applies in/out easing to every segment */
export const keys = (f: number, ks: number[][], col = 1, eased = true): number => {
  if (f <= ks[0][0]) return ks[0][col];
  for (let i = 1; i < ks.length; i++) {
    if (f <= ks[i][0]) {
      const t = lin(f, ks[i - 1][0], ks[i][0]);
      const e = eased ? (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2) : t;
      return mix(ks[i - 1][col], ks[i][col], e);
    }
  }
  return ks[ks.length - 1][col];
};
/** Timeline seconds → world x */
export const tx = (s: number) => 89 + 72 * s;

/** frame, zoom, offsetX, offsetY — measured from the reference */
const CAM = [
  [0, 1, 0, 0], [62, 1, 0, 0], [75, 1.1, 4, -64], [160, 1.1, 4, -64], [180, 1.276, -4, -168], [230, 1.276, -4, -168],
  [250, 1.18, -2, -80], [255, 1.18, -2, -80], [271, 1.257, 14, -83], [366, 1.257, 14, -83], [381, 1.325, -155, -76],
  [463, 1.325, -155, -76], [480, 1.374, -495, -8], [598, 1.374, -495, -8], [611, 1.057, -52, -49], [702, 1.057, -52, -49],
  [716, 1.274, -367, 9], [747, 1.274, -367, 9], [772, 1.42, -539, -3], [781, 1.42, -539, -3], [798, 1, 0, 0], [900, 1, 0, 0],
];
export const camera = (f: number) => ({z: keys(f, CAM, 1), ox: keys(f, CAM, 2), oy: keys(f, CAM, 3)});

/** Playhead position in timeline seconds */
const PH = [
  [0, 0], [150, 0], [172, 4.38], [204, 4.38], [207, 4.21], [214, 4.21], [217, 4.05], [224, 3.88], [282, 3.88], [282.5, 1.7], [303, 3], [321, 3], [321.5, 4.8],
  [336, 5.5], [340, 6.2], [347, 7.5], [354, 7.93], [368, 7.93], [369, 5.4], [462, 7.4], [466, 7.7], [480, 8.3], [544, 10.2], [544.5, 7.7],
  [614, 10.1], [614.5, 7.65], [660, 9.1], [664, 9.1], [667, 7.5], [675, 7.5], [679, 8.2], [682, 8.2], [686, 9], [692, 9.2], [697, 10.4], [900, 10.4],
];
export const playhead = (f: number) => keys(f, PH, 1, false);
export const isPlaying = (f: number) =>
  (f > 150 && f < 176) || (f > 282 && f < 303) || (f > 321 && f < 354) || (f > 372 && f < 660);
