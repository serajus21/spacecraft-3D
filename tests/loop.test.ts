import { expect, test } from 'vitest';
import { FixedSteps, STEP } from '../src/simulation/loop';
import { newWorld, NO_WISH, step, type World } from '../src/simulation/world';

test('the physics is the same however unevenly the pictures arrive', () => {
  const wish = { ...NO_WISH, aside: 0.3, more: 1 };
  const play = (gaps: number[]): World => {
    const steps = new FixedSteps();
    let world = newWorld();
    let count = 0;
    for (let i = 0; count < 600; i++) {
      steps.advance(gaps[i % gaps.length]!, () => { if (count++ < 600) world = step(world, wish, true, STEP); });
    }
    return world;
  };
  expect(play([1 / 30])).toEqual(play([1 / 144, 0.05, 1 / 60, 0.003]));
});

test('time never runs backwards, and a long halt is not made up', () => {
  const steps = new FixedSteps();
  let count = 0;
  for (const strange of [-5, NaN, 0]) steps.advance(strange, () => count++);
  expect(count).toBe(0);
  steps.advance(3600, () => count++);
  expect(count).toBeLessThanOrEqual(12);
});
