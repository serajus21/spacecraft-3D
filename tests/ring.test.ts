import { expect, test } from 'vitest';
import { RING_RADIUS, ringAngle, weightWhenRunning } from '../src/simulation/ring';

/**
 * Follows a point round a circle and measures its acceleration from its positions alone:
 * a = (position before - 2 × position now + position after) / h².
 * It never uses the formula a = ω² r, so it is an independent witness to it.
 */
function measuredAcceleration(angleAt: (time: number) => number, now: number): number {
  const h = 0.001; // seconds between glances
  const x = (t: number) => RING_RADIUS * Math.cos(angleAt(t));
  const y = (t: number) => RING_RADIUS * Math.sin(angleAt(t));
  const ax = (x(now - h) - 2 * x(now) + x(now + h)) / h ** 2;
  const ay = (y(now - h) - 2 * y(now) + y(now + h)) / h ** 2;
  return Math.hypot(ax, ay);
}

test('the turning ring gives the weight of Mars', () => {
  for (const now of [1, 7.3, 15, 100]) {
    expect(measuredAcceleration(ringAngle, now)).toBeCloseTo(3.71, 4);
  }
});

test('running with the spin makes you heavier, and against it lighter', () => {
  for (const speed of [3, -3]) {
    const runner = (t: number) => ringAngle(t) + (speed * t) / RING_RADIUS;
    expect(weightWhenRunning(speed)).toBeCloseTo(measuredAcceleration(runner, 5), 4);
  }
  expect(weightWhenRunning(3)).toBeCloseTo(6.65, 2);
  expect(weightWhenRunning(-3)).toBeCloseTo(1.62, 2); // the Moon's gravity
});
