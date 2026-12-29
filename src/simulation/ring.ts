import { RING_GRAVITY, RING_TURNS_PER_MINUTE } from '../data/ship';

/** Turning rate ω, in radians per second. One whole turn is 2π radians. */
export const RING_RATE = (RING_TURNS_PER_MINUTE * 2 * Math.PI) / 60;

/** Radius r at which the wanted weight is felt, in metres. From a = ω² r, so r = a / ω². */
export const RING_RADIUS = RING_GRAVITY / RING_RATE ** 2;

/** Angle through which the ring has turned after `time` seconds, in radians, from 0 to 2π. */
export function ringAngle(time: number): number {
  return (RING_RATE * time) % (2 * Math.PI);
}

/**
 * Weight felt by someone running along the floor, in m/s².
 * `speed` is in m/s along the floor: above zero with the spin, below zero against it.
 *
 * Seen from outside, the runner goes round a circle at v = ω r + speed,
 * and to be held on that circle needs a push of v² / r from the floor.
 */
export function weightWhenRunning(speed: number): number {
  return (RING_RATE * RING_RADIUS + speed) ** 2 / RING_RADIUS;
}
