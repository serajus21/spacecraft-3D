/** The Insaloft Spravel. She is our own invention; these are design choices, not measurements. */

/** How fast the ring turns, in turns per minute. Faster spinning unsettles the inner ear. */
export const RING_TURNS_PER_MINUTE = 4;

/**
 * The weight wanted at the rim, in m/s²: that of Mars.
 * NASA's Mars fact sheet gives 3.73 as the mean and 3.69 at the equator; we take 3.71, between them.
 * https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html
 */
export const RING_GRAVITY = 3.71;
