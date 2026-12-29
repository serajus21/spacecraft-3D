import { NO_WISH, type Wish } from '../simulation/world';
import { placeOf, type Action, type Keys } from './keys';

/** Actions that happen once at each press. The others last as long as the key is held. */
const ONCE: readonly Action[] = ['use', 'view', 'readings', 'explain', 'pause'];

/** The buttons of a standard gamepad that act at once, by number. */
const PAD_ONCE: Readonly<Record<number, Action>> = { 2: 'use', 3: 'view', 8: 'readings', 9: 'pause', 10: 'explain' };
export type MenuMove = 'left' | 'right' | 'choose' | 'back';
const PAD_MENU: Readonly<Record<number, MenuMove>> = { 0: 'choose', 1: 'back', 12: 'left', 13: 'right', 14: 'left', 15: 'right' };

const MOUSE = 0.0022; // radians of turning for each point the mouse moves
const SETTLING = 150; // milliseconds
const STICK = 1.8; // radians a second at full tilt

/** A stick at rest never reads exactly nought. Small values are ignored, and the rest begins smoothly from nought. */
export function deadZone(x: number, dead = 0.15): number {
  return Math.abs(x) <= dead ? 0 : (Math.sign(x) * (Math.min(1, Math.abs(x)) - dead)) / (1 - dead);
}

/** Turns keyboard, mouse and gamepad into one wish. */
export class Input {
  private readonly held = new Set<string>();
  private look: [number, number] = [0, 0];
  private captured = Infinity; // when the mouse was captured, by the browser's clock
  private pressed = new Set<number>(); // gamepad buttons down at the last picture

  constructor(private readonly keys: () => Keys, private readonly on: {
    action(action: Action): void;
    menu(move: MenuMove): void;
    /** Whether the keys now steer, or belong to a page. */
    steering(): boolean;
  }) {
    addEventListener('keydown', (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      const place = placeOf(event.code);
      const action = (Object.entries(keys()) as [Action, string][]).find(([, code]) => code === place)?.[0];
      if (!action || !on.steering()) return;
      event.preventDefault();
      if (!event.repeat && ONCE.includes(action)) on.action(action);
      this.held.add(place);
    });
    addEventListener('keyup', (event) => this.held.delete(placeOf(event.code)));
    // A key let go while the window is away is never reported. Without this it would seem held for ever.
    addEventListener('blur', () => this.letGo());
    // As it captures the pointer, the browser carries it to the middle of the window, and reports that leap
    // as if your hand had made it. The mouse is therefore heeded only a moment after the capture.
    document.addEventListener('pointerlockchange', () => {
      this.captured = document.pointerLockElement ? performance.now() : Infinity;
    });
    document.addEventListener('mousemove', (event) => {
      if (performance.now() - this.captured < SETTLING || this.captured === Infinity) return;
      this.look[0] -= event.movementX * MOUSE;
      this.look[1] -= event.movementY * MOUSE;
    });
  }

  letGo(): void {
    this.held.clear();
    this.look = [0, 0];
  }

  /** Reads everything once for one picture. `gap` is the time since the last, in seconds. */
  read(gap: number): Wish {
    const keys = this.keys();
    const down = (action: Action) => (this.held.has(keys[action]) ? 1 : 0);
    const pad = this.readPad();
    const both = (a: number, b: number) => Math.min(1, Math.max(-1, a + b));
    const time = Math.min(Math.max(gap, 0) || 0, 0.1);
    const look: [number, number] = [
      this.look[0] - pad.lookAside * STICK * time, this.look[1] - pad.lookDown * STICK * time];
    this.look = [0, 0];
    if (!this.on.steering()) return NO_WISH;
    return {
      ahead: both(down('ahead') - down('back'), pad.ahead),
      aside: both(down('right') - down('left'), pad.aside),
      roll: both(down('rollRight') - down('rollLeft'), pad.roll),
      more: both(down('more'), pad.more),
      less: both(down('less'), pad.less),
      steady: down('steady') === 1 || pad.steady,
      look,
    };
  }

  private readPad() {
    const pad = navigator.getGamepads?.().find((p) => p?.connected && p.mapping === 'standard');
    const axis = (i: number) => deadZone(pad?.axes[i] ?? 0);
    const button = (i: number) => pad?.buttons[i]?.value ?? 0;
    const now = new Set<number>();
    pad?.buttons.forEach((b, i) => { if (b.pressed) now.add(i); });
    for (const i of now) {
      if (this.pressed.has(i)) continue;
      const action = PAD_ONCE[i], move = PAD_MENU[i];
      if (this.on.steering()) { if (action) this.on.action(action); }
      else if (move) this.on.menu(move);
      else if (action === 'pause') this.on.menu('back');
    }
    this.pressed = now;
    return {
      aside: axis(0), ahead: -axis(1), lookAside: axis(2), lookDown: axis(3),
      roll: button(5) - button(4), more: button(7), less: button(6), steady: button(0) > 0.5,
    };
  }
}
