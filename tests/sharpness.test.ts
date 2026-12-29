import { expect, test } from 'vitest';
import { Sharpness } from '../src/drawing/sharpness';

const after = (gaps: number[], from = new Sharpness()) => { gaps.forEach((g) => from.update(g)); return from; };
const many = (gap: number, n: number) => Array<number>(n).fill(gap);

test('it reaches full size when pictures come at 60 a second', () => {
  expect(after(many(1 / 60, 400)).scale).toBe(1);
});
test('it sinks to its floor, and no further, when they come at 20 a second', () => {
  expect(after(many(1 / 20, 1000)).scale).toBe(0.3);
});
test('one late picture, or a mad clock, changes nothing', () => {
  const full = after(many(1 / 60, 400));
  expect(after([0.4, -3, NaN, ...many(1 / 60, 100)], full).scale).toBe(1);
});
