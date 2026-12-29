import { expect, test } from 'vitest';
import { median, smoothness } from '../src/measure/figures';

test('an even pace of 20 ms is 50 pictures a second throughout', () => {
  const result = smoothness(Array<number>(100).fill(20));
  expect(result.average).toBeCloseTo(50);
  expect(result.slowest).toBeCloseTo(50);
});

test('a few long gaps show in the slowest figure', () => {
  const result = smoothness([...Array<number>(95).fill(10), ...Array<number>(5).fill(100)]);
  expect(result.average).toBeCloseTo(100_000 / 1450); // 100 pictures in 1450 ms
  expect(result.slowest).toBeCloseTo(10);
});

test('median', () => {
  expect(median([9, 1, 2])).toBe(2);
  expect(median([1, 2, 4, 900])).toBe(3);
});
