import { expect, test } from 'vitest';
import { STEP } from '../src/simulation/loop';
import { readSave, writeSave } from '../src/simulation/save';
import { newWorld, NO_WISH, step } from '../src/simulation/world';

let world = newWorld();
for (let i = 0; i < 500; i++) world = step(world, { ...NO_WISH, more: 1, aside: 0.4, roll: -0.2 }, true, STEP);
const saved = writeSave(world, new Date(0));

test('a save returns the world to the last digit', () => {
  const back = readSave(saved);
  expect(back.bodies.cube.place).toEqual(world.bodies.cube.place);
  expect(back.aboard).toBe('cube');
  expect(back.time).toBe(world.time);
  back.bodies.cube.attitude.forEach((x, i) => expect(x).toBeCloseTo(world.bodies.cube.attitude[i]!, 14));
});

test('a damaged or foreign file is refused, never half accepted', () => {
  const spoil = (from: string | RegExp, to: string) => () => readSave(saved.replace(from, to));
  expect(() => readSave('{"a":1}')).toThrow('not a Spacecraft-3D save');
  expect(() => readSave(saved.slice(0, -20))).toThrow();
  expect(spoil('"version": 1', '"version": 99')).toThrow('another version');
  expect(spoil(/"time": [\d.]+/, '"time": null')).toThrow('number');
  expect(spoil('"aboard": "cube"', '"aboard": "whale"')).toThrow('unknown');
  expect(spoil(/"attitude": \[[^\]]*\]/, '"attitude": [0,0,0,0]')).toThrow('number');
});
