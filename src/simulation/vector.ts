/** Directions, places and attitudes in 64-bit numbers. Nothing here changes what it is given. */

/** Three numbers along x, y and z. Places are in metres. */
export type Vec = readonly [x: number, y: number, z: number];

/** An attitude: a turn by angle θ about the unit axis (x, y, z), kept as (axis × sin θ/2, cos θ/2). */
export type Turn = readonly [x: number, y: number, z: number, w: number];

export const ZERO: Vec = [0, 0, 0];
export const LEVEL: Turn = [0, 0, 0, 1];

export const add = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k];
export const length = (a: Vec): number => Math.hypot(a[0], a[1], a[2]);
export const cross = (a: Vec, b: Vec): Vec =>
  [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Shortens a to at most `most`, keeping its direction. */
export function limit(a: Vec, most: number): Vec {
  const size = length(a);
  return size > most ? scale(a, most / size) : a;
}

/** First b, then a. */
export const after = (a: Turn, b: Turn): Turn => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];

/** Rounding errors slowly lengthen or shorten a turn. This brings it back to length one. */
export function tidy(t: Turn): Turn {
  const size = Math.hypot(t[0], t[1], t[2], t[3]);
  return [t[0] / size, t[1] / size, t[2] / size, t[3] / size];
}

/** The turn whose axis and angle (its length, in radians) are given by one vector. */
export function turnBy(rotation: Vec): Turn {
  const angle = length(rotation);
  if (angle < 1e-12) return LEVEL;
  const k = Math.sin(angle / 2) / angle;
  return [rotation[0] * k, rotation[1] * k, rotation[2] * k, Math.cos(angle / 2)];
}

/** Turns a direction from the body's own frame into the frame of the solar system. */
export function rotate(t: Turn, v: Vec): Vec {
  const axis: Vec = [t[0], t[1], t[2]];
  const twice = scale(cross(axis, v), 2);
  return add(add(v, scale(twice, t[3])), cross(axis, twice));
}

export const mix = (a: Vec, b: Vec, k: number): Vec => add(a, scale(sub(b, a), k));

/** An attitude between two that lie close together. */
export function mixTurn(a: Turn, b: Turn, k: number): Turn {
  // t and -t are the same attitude; choose the nearer of the two.
  const near = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  const m = (i: 0 | 1 | 2 | 3) => a[i] + (b[i] * near - a[i]) * k;
  return tidy([m(0), m(1), m(2), m(3)]);
}
