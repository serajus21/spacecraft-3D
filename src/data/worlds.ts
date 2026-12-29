import type { Vec } from '../simulation/vector';

/**
 * How each world looks in the living sky, and what may be said of it.
 * Its map is an invented painting for now; measured maps come in Stage 2.
 * Gravity is explained and sourced in section 5 of the project plan.
 */
export interface WorldLook {
  name: string;
  /** Name of its picture in drawing/sky/maps. */
  map: string;
  /** Colour of the glow of its air, red, green, blue. All zero where there is none. */
  air: Vec;
  /** Direction of its axis upon the screen. */
  axis: Vec;
  brightness: number;
  /** From how far it is shown, in its own radii. */
  distance: number;
  gravity: string;
  goBy: string;
  heading: string;
  words: string;
}

const w = (name: string, air: Vec, axis: Vec, brightness: number, distance: number, gravity: string, goBy: string,
  heading: string, words: string): WorldLook =>
  ({ name, map: name.toLowerCase(), air, axis, brightness, distance, gravity, goBy, heading, words });

export const WORLDS: readonly WorldLook[] = [
  w('Mercury', [0, 0, 0], [0.02, 1, 0], 1.7, 2.75, '3.70', 'Lander, rover', 'Furnace and frost',
    'With almost no air to carry warmth, the day side bakes while the night side freezes.'),
  w('Venus', [0.5, 0.42, 0.26], [-0.05, 1, 0], 1.25, 2.75, '8.87', 'Airship, shielded lander', 'Beautiful and deadly',
    '464 °C at the ground, under 92 times our air pressure. High in the clouds, some 50 km up, it is mild enough for an airship.'),
  w('Earth', [0.26, 0.55, 1], [0.35, 0.92, -0.15], 1.75, 2.75, '9.82', 'Lander', 'Home',
    'The only place we know where one may stand outside without a suit.'),
  w('Moon', [0, 0, 0], [0.05, 1, 0], 2.1, 2.75, '1.62', 'Lander, rover', 'One sixth of your weight',
    'A jump that lifts you 0.45 m at home lifts you 2.7 m here.'),
  w('Mars', [0.62, 0.33, 0.2], [-0.4, 0.9, 0.1], 1.35, 2.75, '3.7', 'Lander, rover, scout', 'A cold desert',
    'Its thin air makes blue sunsets and raises dust storms.'),
  w('Jupiter', [0.34, 0.27, 0.2], [0.05, 1, 0], 1.1, 2.6, '23.1', 'Airship', 'No ground at all',
    'You sink through clouds that only grow thicker. We explore by airship, among canyons of cloud.'),
  w('Europa', [0, 0, 0], [0.02, 1, 0], 1.35, 2.75, '1.31', 'Shielded lander', 'An ocean under ice',
    'Its cracked shell very probably hides a sea. Jupiter’s radiation makes every visit short.'),
  w('Saturn', [0.3, 0.25, 0.16], [-0.28, 0.9, -0.33], 1.15, 5, '9.0', 'Airship', 'A crown of ice',
    'The rings are countless pieces of ice, each on its own orbit.'),
  w('Titan', [0.85, 0.55, 0.2], [-0.3, 0.95, 0], 1.3, 2.75, '1.35', 'Rotorcraft, airship, lander', 'Rain of methane',
    'Thick air and weak gravity: with wings upon your arms, you might fly.'),
  w('Uranus', [0.4, 0.7, 0.8], [0.97, 0.2, 0.1], 1.1, 2.75, '8.7', 'Airship', 'The world on its side',
    'It rolls around the Sun with its axis almost in the plane of its orbit.'),
  w('Neptune', [0.16, 0.36, 0.95], [0.4, 0.9, 0.1], 1.5, 2.75, '11.0', 'Airship', 'The far blue',
    'Sunlight needs about four hours to reach it.'),
  w('Pluto', [0.09, 0.13, 0.2], [-0.6, 0.8, 0], 1.8, 2.75, '0.62', 'Lander', 'A heart of ice',
    'A bright plain of frozen nitrogen, shaped like a heart.'),
  // Seen only beneath the hopper; it is not among the twelve worlds one may choose.
  w('Phobos', [0, 0, 0], [0, 1, 0], 2.4, 2.75, '0.0058', 'Hopper', '', ''),
];

/** How many of them, from the first, may be chosen on the page of worlds. */
export const CHOICE_OF_WORLDS = 12;

export const worldNumber = (name: string): number => WORLDS.findIndex((world) => world.name === name);

/** The vehicle families, in the order in which drawing/sky/vehicles.glsl numbers them. */
export const VEHICLES = [
  { name: 'Lander', above: 'Moon', madeFor: 'Solid ground', heading: 'Down, and home again',
    words: 'Two seats, four legs and an engine that can be throttled. Every visit to solid ground begins and ends with it.' },
  { name: 'Rover', above: 'Mars', madeFor: 'Moon, Mars, larger moons', heading: 'Wheels need weight',
    words: 'They grip only because the world pulls the rover down. It has a sealed cabin, so you may drive without a suit.' },
  { name: 'Rotorcraft', above: 'Titan', madeFor: 'Titan; Mars as a scout', heading: 'Air to push against',
    words: 'On Titan the air is thick and gravity weak, so it can carry you. On Mars the same machine flies only as an unmanned scout.' },
  { name: 'Airship', above: 'Venus', madeFor: 'Venus, Titan, the giants', heading: 'Where there is no ground',
    words: 'It floats where its weight equals the weight of the air it displaces, as a boat does in water.' },
  { name: 'Hopper', above: 'Phobos', madeFor: 'Phobos, asteroids, comets', heading: 'A step becomes a flight',
    words: 'Where gravity is a thousandth of ours, wheels only slip. Small springs and gentle jets carry you instead.' },
] as const;
