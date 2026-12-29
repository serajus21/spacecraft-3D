import { settings } from '../settings';

const root = document.documentElement;

/** The solid parts of a page. None may leave the screen, and none may lie upon another. */
export const PARTS = '.name, .note, .read, .why, .pane, .menu, #tools, #back';

/** Says what is wrong with the page as it stands, or nothing if all is well. */
export function faults(): string[] {
  const parts = [...document.querySelectorAll<HTMLElement>(PARTS)]
    .filter((part) => !part.closest('.leaving') && part.offsetWidth > 0);
  const found: string[] = [];
  const box = (part: HTMLElement) => {
    if (part.id) return part.getBoundingClientRect(); // the corner icons are buttons to their very edge
    // The pane and the name are wider or taller than their words; what counts is where the words are.
    const range = document.createRange();
    range.selectNodeContents(part);
    return range.getBoundingClientRect();
  };
  const boxes = parts.map((part) => ({ name: part.id || part.className, box: box(part) }));
  for (const { name, box: b } of boxes) {
    if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) found.push(`${name} leaves the screen`);
  }
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
    const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
    const down = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
    if (across > 1 && down > 1) found.push(`${a.name} lies upon ${b.name}`);
  }));
  for (const element of [root, document.body]) {
    if (element.scrollWidth > innerWidth || element.scrollHeight > innerHeight) found.push('the page could scroll');
  }
  return found;
}

/** Gives the text the size asked for in the settings, or as much of it as this screen can hold. */
export function fit(section: HTMLElement): void {
  if (!section.isConnected || document.body.classList.contains('gate')) {
    root.style.setProperty('--t', '1');
    return;
  }
  for (let size = settings().textSize / 100; size > 0.5; size *= 0.94) {
    root.style.setProperty('--t', size.toFixed(3));
    if (faults().length === 0) return;
  }
}
