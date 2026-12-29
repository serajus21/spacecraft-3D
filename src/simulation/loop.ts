/** One step of the physics, in seconds. Always the same, on every computer. */
export const STEP = 1 / 120;

/** After a long halt, no more than this much time is made up, in seconds. */
const MOST = 0.1;

/**
 * Turns the uneven time between pictures into even steps of physics.
 * What is left over, a part of one step, is returned for the drawing to smooth between two steps.
 */
export class FixedSteps {
  private waiting = 0;

  /** `elapsed` is real time in seconds since the last call. Returns 0 to 1: how far into the next step we are. */
  advance(elapsed: number, step: () => void): number {
    // Never below zero, never "not a number", whatever the browser's clock says.
    this.waiting += elapsed > 0 ? Math.min(elapsed, MOST) : 0;
    while (this.waiting >= STEP) {
      step();
      this.waiting -= STEP;
    }
    return this.waiting / STEP;
  }
}
