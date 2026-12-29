import { expect, test } from 'vitest';
import { ASTRONOMICAL_UNIT } from '../src/data/solar-system';
import { STEP } from '../src/simulation/loop';
import { add, length, rotate, scale, sub, type Vec } from '../src/simulation/vector';
import { boardOrLeave, newWorld, NO_WISH, step, withinReach, type Wish, type World } from '../src/simulation/world';

const run = (world: World, wish: Partial<Wish>, seconds: number, coPilot = true): World => {
  for (let i = 0; i < Math.round(seconds / STEP); i++) world = step(world, { ...NO_WISH, ...wish }, coPilot, STEP);
  return world;
};
const change = (world: World, name: 'cube' | 'sled' | 'you', what: object): World =>
  ({ ...world, bodies: { ...world.bodies, [name]: { ...world.bodies[name], ...what } } });
const close = (a: Vec, b: Vec, digits: number) => a.forEach((x, i) => expect(x).toBeCloseTo(b[i]!, digits));

test('left alone, a craft keeps its speed for ever', () => {
  const start = change(newWorld(), 'cube', { velocity: [3, -1, 2] });
  const end = run(start, {}, 60);
  expect(end.bodies.cube.velocity).toEqual([3, -1, 2]);
  close(sub(end.bodies.cube.place, start.bodies.cube.place), [180, -60, 120], 3);
});

test('even a drift of 1 mm/s is kept, 150 million km from the Sun', () => {
  const start = change(newWorld(), 'cube', { velocity: [0.001, 0, 0] });
  const way = sub(run(start, {}, 60).bodies.cube.place, start.bodies.cube.place);
  close(way, [0.06, 0, 0], 4); // half a tenth of a millimetre
});

test('a steady engine gives v = a t and x = ½ a t²', () => {
  const start = change(newWorld(), 'cube', { engine: 1 });
  const end = run(start, {}, 10);
  expect(length(end.bodies.cube.velocity)).toBeCloseTo(4 * 10, 6);
  expect(length(sub(end.bodies.cube.place, start.bodies.cube.place))).toBeCloseTo(0.5 * 4 * 10 ** 2, 3);
});

test('the keys turn the nose the way the design says', () => {
  const nose = (wish: Partial<Wish>) => rotate(run(newWorld(), wish, 0.5).bodies.cube.attitude, [0, 0, -1]);
  expect(nose({ ahead: 1 })[1]).toBeLessThan(-0.05); // W: down
  expect(nose({ ahead: -1 })[1]).toBeGreaterThan(0.05); // S: up
  expect(nose({ aside: -1 })[0]).toBeLessThan(-0.05); // A: left
  expect(nose({ aside: 1 })[0]).toBeGreaterThan(0.05); // D: right
  const right = rotate(run(newWorld(), { roll: 1 }, 0.5).bodies.cube.attitude, [1, 0, 0]);
  expect(right[1]).toBeLessThan(-0.05); // E: the right side dips
});

test('the co-pilot stops a turn when you let go; without him it goes on', () => {
  const turning = run(newWorld(), { aside: 1 }, 1);
  expect(length(run(turning, {}, 2).bodies.cube.spin)).toBe(0);
  expect(run(turning, {}, 2, false).bodies.cube.spin).toEqual(turning.bodies.cube.spin);
});

test('holding steady brings a craft wholly to rest', () => {
  const start = change(newWorld(), 'cube', { velocity: [10, 5, -3], spin: [0.2, 0.5, 0], engine: 1 });
  const { cube } = run(start, { steady: true }, 10).bodies;
  expect(length(cube.velocity)).toBeLessThan(1e-9);
  expect(length(cube.spin)).toBeLessThan(1e-9);
  expect(cube.engine).toBe(0);
});

test('you step out at the speed of the craft and of its spin', () => {
  const start = change(newWorld(), 'cube', { velocity: [0, 0, -50], spin: [0, 0.4, 0] });
  const out = boardOrLeave(start);
  expect(out.aboard).toBeNull();
  close(out.bodies.you.velocity, [0, 0, -50 - 0.4 * 5], 9); // ω × r = (0, 0.4, 0) × (5, 0, 0) = (0, 0, -2)
  // From a craft that does not spin, you then float beside her as if both were still.
  const calm = boardOrLeave(change(newWorld(), 'cube', { velocity: [0, 0, -50] }));
  const gap = (w: World) => sub(w.bodies.you.place, w.bodies.cube.place);
  close(gap(run(calm, {}, 60)), gap(calm), 4);
});

test('boarding keeps the total momentum', () => {
  let world = boardOrLeave(newWorld());
  world = change(world, 'you', { velocity: [-2, 0, 0] });
  const momentum = (w: World) => (w.aboard
    ? scale(w.bodies.cube.velocity, w.bodies.cube.mass + w.bodies.you.mass)
    : add(scale(w.bodies.cube.velocity, w.bodies.cube.mass), scale(w.bodies.you.velocity, w.bodies.you.mass)));
  const inside = boardOrLeave(world);
  expect(inside.aboard).toBe('cube');
  close(momentum(inside), momentum(world), 9);
});

test('you may leave one craft and enter another in one unbroken world', () => {
  let world = boardOrLeave(newWorld());
  const place = (w: World) => w.bodies.you.place;
  expect(length(place(world))).toBeGreaterThan(0.99 * ASTRONOMICAL_UNIT); // one true place, measured from the Sun
  world = change(world, 'you', {}); // floating: face the sled, and push off towards it
  for (let i = 0; i < 60 / STEP && withinReach(world) !== 'sled'; i++) {
    const way = sub(world.bodies.sled.place, place(world));
    const before = place(world);
    world = change(world, 'you', { velocity: scale(way, 2 / length(way)) });
    world = step(world, NO_WISH, true, STEP);
    expect(length(sub(place(world), before))).toBeLessThan(0.1); // no leap from one step to the next
  }
  world = boardOrLeave(world);
  expect(world.aboard).toBe('sled');
  expect(length(sub(run(world, { more: 1 }, 2).bodies.sled.place, world.bodies.sled.place))).toBeGreaterThan(0.5);
  expect(boardOrLeave(world).aboard).toBeNull();
});
