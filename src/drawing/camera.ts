import { EARTH_DAY, EARTH_RADIUS } from '../data/solar-system';
import { worldNumber } from '../data/worlds';
import { add, after, length, rotate, scale, sub, turnBy, type Turn, type Vec } from '../simulation/vector';
import { EARTH_PLACE, type World } from '../simulation/world';
import type { SkyView } from './sky/sky';

export type View = 'eyes' | 'behind';

export interface Eye {
  /** True place in the solar system, in metres. */
  place: Vec;
  attitude: Turn;
}

/** Where the picture is taken from. `gaze` is how far you look aside from straight ahead: [left, up], in radians. */
export function eyeOf(world: World, view: View, gaze: readonly [number, number]): Eye {
  const body = world.bodies[world.aboard ?? 'you'];
  const attitude = after(after(body.attitude, turnBy([0, gaze[0], 0])), turnBy([gaze[1], 0, 0]));
  if (view === 'behind') {
    const back: Vec = world.aboard ? [0, 4.8, 16] : [0, 0.9, 5];
    return { place: add(body.place, rotate(attitude, back)), attitude };
  }
  // In a craft your eyes are at the window in its nose; afloat they are your own.
  const seat: Vec = world.aboard === 'cube' ? [0, 0.3, -2.3] : world.aboard === 'sled' ? [0, 1.75, 0.1] : [0, 0.62, -0.2];
  return { place: add(body.place, rotate(body.attitude, seat)), attitude };
}

/** The sky as it truly stands about the eye: Earth and the Sun where the simulation has them. */
export function skyFrom(eye: Eye, lens: number, time: number, ringTurn: number): SkyView {
  // The program of the sky counts z forwards, the simulation counts it backwards. One sign is changed.
  const flip = (v: Vec): Vec => [v[0], v[1], -v[2]];
  const right = flip(rotate(eye.attitude, [1, 0, 0]));
  const up = flip(rotate(eye.attitude, [0, 1, 0]));
  const ahead = flip(rotate(eye.attitude, [0, 0, -1]));
  return {
    world: worldNumber('Earth'),
    centre: flip(scale(sub(EARTH_PLACE, eye.place), 1 / EARTH_RADIUS)),
    sun: flip(scale(eye.place, -1 / length(eye.place))), // the Sun is the origin
    pitch: [...right, ...up, ...ahead],
    yaw: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    lens,
    fade: 1,
    worldTurn: 2.6 + (2 * Math.PI * time) / EARTH_DAY,
    model: 'ship', modelPlace: rotateBehind(ahead), modelTurn: 0, modelTilt: 0,
    ringTurn, time,
  };
}

/** The sky's own model of the ship is not wanted here, so it is kept behind the eye. */
const rotateBehind = (ahead: Vec): Vec => scale(ahead, -500);
