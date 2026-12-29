import { ASTRONOMICAL_UNIT, EARTH_RADIUS } from '../data/solar-system';
import {
  add, after, cross, length, LEVEL, limit, mix, mixTurn, rotate, scale, sub, tidy, turnBy, ZERO,
  type Turn, type Vec,
} from './vector';

/**
 * One continuous world. The Sun stands at the origin, and every thing has one true place, in metres from it.
 * There is no other list, level or scene: to leave a craft is only to be moved a few metres.
 *
 * For now this is a training yard. Earth stands still and nothing pulls: gravity and orbits come in Stages 2 and 4,
 * collisions in Stage 3. What is true already is motion itself: nothing slows down unless something pushes it.
 */
export type CraftName = 'cube' | 'sled';
export type BodyName = CraftName | 'you';

export interface Body {
  place: Vec;
  /**
   * What `place` was too coarse to hold, in metres. So far from the Sun, neighbouring 64-bit numbers lie
   * 0.03 mm apart; without this a drift slower than about 2 mm/s would be rounded away at every step.
   */
  remainder: Vec;
  /** Metres per second. */
  velocity: Vec;
  attitude: Turn;
  /** Direction is the axis of spin, length is the rate, in radians per second. */
  spin: Vec;
  /** Kilograms. */
  mass: number;
  /** 0 is off, 1 is full. */
  engine: number;
}

export interface World {
  /** Seconds since the yard was opened. */
  time: number;
  bodies: Readonly<Record<BodyName, Body>>;
  /** The craft you sit in, or null when you float free. */
  aboard: CraftName | null;
}

export const CRAFT: readonly CraftName[] = ['cube', 'sled'];

/** Earth, for the present, simply stands one astronomical unit from the Sun. Its true path comes in Stage 2. */
export const EARTH_PLACE: Vec = [0.6 * ASTRONOMICAL_UNIT, 0, -0.8 * ASTRONOMICAL_UNIT];

/** The ring, about which the yard is laid out. It is at rest here: every speed you read is measured against it. */
export const YARD: Vec = add(EARTH_PLACE, scale([-0.5, 0.35, 1.45], EARTH_RADIUS));

/* These are our own design choices for the yard, not measurements. */
const FULL_ENGINE = 4; // m/s²
const STEADY_PUSH = 3; // m/s², the small thrusters that bring a craft to rest
const TURNING = 0.9; // rad/s², how hard the thrusters turn a craft
const FASTEST_TURN = 1; // rad/s
const SUIT_PUSH = 1; // m/s²
const SUIT_STRONGER = 3; // times as strong
const SUIT_ROLL = 0.9; // rad/s
export const REACH = 7; // metres from which a craft may be boarded

/** What you ask for. Each number runs from -1 to 1, or from 0 to 1 where only one direction makes sense. */
export interface Wish {
  ahead: number;
  aside: number;
  roll: number;
  more: number;
  less: number;
  steady: boolean;
  /** How far the mouse or stick has turned your gaze since the last step, in radians: [left, up]. */
  look: readonly [number, number];
}

export const NO_WISH: Wish = { ahead: 0, aside: 0, roll: 0, more: 0, less: 0, steady: false, look: [0, 0] };

export function newWorld(): World {
  const body = (offset: Vec, mass: number): Body =>
    ({ place: add(YARD, offset), remainder: ZERO, velocity: ZERO, attitude: LEVEL, spin: ZERO, mass, engine: 0 });
  return {
    time: 0,
    aboard: 'cube',
    bodies: {
      cube: body([0, 0, 70], 3000),
      sled: body([16, -2, 52], 1200),
      you: body([0, 0, 70], 180),
    },
  };
}

/** Moves a body for `h` seconds under a constant push. Exact, not approximate, while the push does not change. */
function drift(body: Body, push: Vec, h: number): Body {
  // x = x₀ + v t + ½ a t², together with what the last step could not hold
  const way = add(add(scale(body.velocity, h), scale(push, (h * h) / 2)), body.remainder);
  const place = add(body.place, way);
  return {
    ...body,
    place,
    remainder: sub(way, sub(place, body.place)),
    velocity: add(body.velocity, scale(push, h)),
    // A body equally heavy in every direction keeps its spin unchanged when left alone. We treat both craft so.
    attitude: tidy(after(turnBy(scale(body.spin, h)), body.attitude)),
  };
}

/** The push that brings a velocity to nothing, as fast as `most` allows but never beyond. */
const towardsRest = (velocity: Vec, most: number, h: number): Vec => limit(scale(velocity, -1 / h), most);

function flyCraft(craft: Body, wish: Wish, coPilot: boolean, h: number): Body {
  const engine = wish.steady ? 0 : Math.min(1, Math.max(0, craft.engine + (wish.more - wish.less) * 0.6 * h));
  const turning = wish.ahead !== 0 || wish.aside !== 0 || wish.roll !== 0;

  // Nose down, left, up, right. The craft's own axes: x to the right, y up, and the nose along -z.
  const asked = rotate(craft.attitude, [-wish.ahead, -wish.aside, -wish.roll]);
  let spin = craft.spin;
  if (wish.steady || (coPilot && !turning)) spin = add(spin, scale(towardsRest(spin, TURNING, h), h));
  else spin = limit(add(spin, scale(asked, TURNING * h)), Math.max(FASTEST_TURN, length(spin)));

  const push = wish.steady
    ? towardsRest(craft.velocity, STEADY_PUSH, h)
    : rotate(craft.attitude, [0, 0, -FULL_ENGINE * engine]);
  return drift({ ...craft, engine, spin }, push, h);
}

function floatFree(you: Body, wish: Wish, h: number): Body {
  const strength = SUIT_PUSH * (wish.more > 0 ? 1 + (SUIT_STRONGER - 1) * wish.more : 1);
  const asked = limit([wish.aside, -wish.less, -wish.ahead], 1);
  const push = wish.steady
    ? towardsRest(you.velocity, SUIT_PUSH * SUIT_STRONGER, h)
    : scale(rotate(you.attitude, asked), strength);
  // The suit's own gyroscopes turn you to face where you look.
  const gaze = turnBy([wish.look[1], wish.look[0], -wish.roll * SUIT_ROLL * h]);
  return drift({ ...you, attitude: after(you.attitude, gaze) }, push, h);
}

/** One step of the whole world. The world given is left as it was. */
export function step(world: World, wish: Wish, coPilot: boolean, h: number): World {
  const move = (name: CraftName): Body => {
    const craft = world.bodies[name];
    if (world.aboard === name) return flyCraft(craft, wish, coPilot, h);
    return drift(craft, rotate(craft.attitude, [0, 0, -FULL_ENGINE * craft.engine]), h);
  };
  const cube = move('cube');
  const sled = move('sled');
  const seat = world.aboard === 'cube' ? cube : world.aboard === 'sled' ? sled : null;
  const { you } = world.bodies;
  return {
    time: world.time + h,
    aboard: world.aboard,
    bodies: {
      cube, sled,
      you: seat
        ? { ...you, place: seat.place, remainder: seat.remainder, velocity: seat.velocity, attitude: seat.attitude, spin: seat.spin }
        : floatFree(you, wish, h),
    },
  };
}

/** The craft you could board from where you float, if any. */
export function withinReach(world: World): CraftName | null {
  if (world.aboard) return null;
  const away = (name: CraftName) => length(sub(world.bodies[name].place, world.bodies.you.place));
  const nearest = CRAFT.reduce((a, b) => (away(a) <= away(b) ? a : b));
  return away(nearest) <= REACH ? nearest : null;
}

/** Leaves the craft you are in, or boards the one within reach. Otherwise nothing happens. */
export function boardOrLeave(world: World): World {
  if (world.aboard) {
    const craft = world.bodies[world.aboard];
    const arm = rotate(craft.attitude, [5, 0, 0]);
    return {
      ...world,
      aboard: null,
      bodies: {
        ...world.bodies,
        // The engine is shut down, so that the craft does not sail away without you.
        [world.aboard]: { ...craft, engine: 0 },
        you: {
          ...world.bodies.you,
          place: add(craft.place, arm),
          remainder: craft.remainder,
          // You keep the speed you had: that of the craft, and that of its spin at the hatch, v + ω × r.
          velocity: add(craft.velocity, cross(craft.spin, arm)),
          attitude: craft.attitude,
          spin: ZERO,
        },
      },
    };
  }
  const name = withinReach(world);
  if (!name) return world;
  const { you, [name]: craft } = world.bodies;
  // Momentum is never lost: two that join go on together at (m₁ v₁ + m₂ v₂) / (m₁ + m₂).
  const velocity = scale(
    add(scale(craft.velocity, craft.mass), scale(you.velocity, you.mass)), 1 / (craft.mass + you.mass));
  return {
    ...world,
    aboard: name,
    bodies: {
      ...world.bodies,
      [name]: { ...craft, velocity },
      you: { ...you, place: craft.place, remainder: craft.remainder, velocity, attitude: craft.attitude, spin: craft.spin },
    },
  };
}

/** The state between two steps, for drawing: k = 0 gives the earlier, 1 the later. */
export function between(before: World, now: World, k: number): World {
  const body = (name: BodyName): Body => {
    const a = before.bodies[name], b = now.bodies[name];
    return { ...b, place: mix(a.place, b.place, k), attitude: mixTurn(a.attitude, b.attitude, k) };
  };
  return {
    time: before.time + (now.time - before.time) * k,
    aboard: now.aboard,
    bodies: { cube: body('cube'), sled: body('sled'), you: body('you') },
  };
}
