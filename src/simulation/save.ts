import { tidy, type Turn, type Vec } from './vector';
import { CRAFT, newWorld, type Body, type BodyName, type World } from './world';

/** Raised whenever the shape of a saved file changes, so that old files are recognised. */
const VERSION = 1;
const KIND = 'spacecraft-3d save';

export function writeSave(world: World, savedAt: Date): string {
  return JSON.stringify({ kind: KIND, version: VERSION, savedAt: savedAt.toISOString(), world }, null, 1);
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null;

function numbers(x: unknown, count: number): number[] {
  if (!Array.isArray(x) || x.length !== count || !x.every(Number.isFinite)) throw new Error('A number is missing');
  return x as number[];
}

function number(x: unknown): number {
  if (typeof x !== 'number' || !Number.isFinite(x)) throw new Error('A number is missing');
  return x;
}

function readBody(x: unknown, mass: number): Body {
  if (!isObject(x)) throw new Error('A body is missing');
  const attitude = tidy(numbers(x['attitude'], 4) as unknown as Turn);
  numbers(attitude, 4); // an attitude of length zero cannot be tidied
  return {
    place: numbers(x['place'], 3) as unknown as Vec,
    remainder: numbers(x['remainder'], 3) as unknown as Vec,
    velocity: numbers(x['velocity'], 3) as unknown as Vec,
    attitude,
    spin: numbers(x['spin'], 3) as unknown as Vec,
    mass, // the mass belongs to the design of the craft, not to the voyage
    engine: Math.min(1, Math.max(0, number(x['engine']))),
  };
}

/** Reads a save, trusting nothing in it. Throws an Error if it is damaged or is something else. */
export function readSave(text: string): World {
  const file: unknown = JSON.parse(text);
  if (!isObject(file) || file['kind'] !== KIND) throw new Error('This is not a Spacecraft-3D save');
  if (file['version'] !== VERSION) throw new Error('This save belongs to another version');
  const { world } = file;
  if (!isObject(world) || !isObject(world['bodies'])) throw new Error('The world is missing');
  const fresh = newWorld().bodies;
  const bodies = world['bodies'];
  const body = (name: BodyName) => readBody(bodies[name], fresh[name].mass);
  const aboard = world['aboard'] === null ? null : CRAFT.find((name) => name === world['aboard']);
  if (aboard === undefined) throw new Error('The craft you sit in is unknown');
  return { time: number(world['time']), aboard, bodies: { cube: body('cube'), sled: body('sled'), you: body('you') } };
}
