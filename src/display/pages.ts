import { WORDS } from '../data/words';
import { CHOICE_OF_WORLDS, VEHICLES, WORLDS } from '../data/worlds';
import { fit } from './fit';
import { fillPane } from './settings-page';

/** Every page is made of the same few parts, laid straight upon the sky. None of them can scroll. */
export type PageName = 'home' | 'voyages' | 'voyage' | 'worlds' | 'ship' | 'vehicles' | 'logbook' | 'settings' | 'pause' | 'yard';

export interface Item { label: string; choose(): void; chosen?: boolean }
export interface Page {
  title?: string;
  menu?: Item[];
  /** Many words in the line at the foot, set closer together. */
  many?: boolean;
  /** One plain sentence in the middle. */
  note?: string;
  /** Pairs of name and value, shown only when asked for. */
  readings?: readonly (readonly [string, string])[];
  /** A heading and its paragraphs, shown only when asked for. */
  why?: readonly string[];
  /** The tab, on the settings page. */
  tab?: number;
}

const main = document.querySelector('main')!;
const spread = (text: string, tag = 'p') => {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
};
const part = (name: string, ...children: Node[]) => {
  const element = document.createElement('div');
  element.className = name;
  element.append(...children);
  return element;
};

let section: HTMLElement | null = null;

/** Shows a page. If it is the page already on the screen, only its contents change. */
export function showPage(name: PageName, page: Page): void {
  const same = section?.id === name;
  const focused = same ? [...section!.querySelectorAll('.menu button')].indexOf(document.activeElement!) : -1;
  if (!same) {
    const old = section;
    if (old) {
      old.id = '';
      old.inert = true;
      old.classList.add('leaving');
      setTimeout(() => old.remove(), 450);
    }
    section = document.createElement('section');
    section.id = name;
    main.append(section);
  }

  const parts: Node[] = [part('side'), part('veil')];
  if (page.title) {
    const title = spread(page.title, 'h1');
    title.className = 'name';
    // The first screen's name glides from the threshold to the top, so the same element must remain.
    parts.push(same ? section!.querySelector('.name') ?? title : title);
    (parts.at(-1) as HTMLElement).textContent = page.title;
  }
  if (page.note) parts.push(part('note', spread(page.note)));
  if (page.readings) parts.push(part('read', ...page.readings.flatMap((pair) => pair.map((text) => spread(text, 'span')))));
  if (page.why) parts.push(part('why', ...page.why.map((text, i) => spread(text, i ? 'p' : 'h2'))));
  if (page.tab !== undefined) {
    const pane = part('pane');
    fillPane(pane, page.tab, () => fit(section!));
    parts.push(pane);
  }
  if (page.menu) {
    const menu = document.createElement('nav');
    menu.className = page.many ? 'menu many' : 'menu';
    for (const item of page.menu) {
      const button = document.createElement('button');
      button.textContent = item.label;
      if (item.chosen !== undefined) button.setAttribute('aria-pressed', String(item.chosen));
      button.onclick = () => item.choose();
      menu.append(button);
    }
    parts.push(menu);
  }
  section!.replaceChildren(...parts);
  fit(section!);
  if (focused >= 0) section!.querySelectorAll<HTMLElement>('.menu button')[focused]?.focus();
}

/** Changes only the figures, many times a second, without rebuilding the page. */
export function setReadings(values: readonly string[]): void {
  section?.querySelectorAll('.read span:nth-child(even)').forEach((element, i) => {
    const value = values[i];
    if (value !== undefined && element.textContent !== value) element.textContent = value;
  });
}

export const refit = (): void => { if (section) fit(section); };

/** Moves along the line of words, as the arrows and the gamepad do. */
export function moveAlong(by: 1 | -1): void {
  const buttons = [...(section?.querySelectorAll<HTMLButtonElement>('.menu button') ?? [])];
  if (!buttons.length) return;
  let at = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (at < 0) at = buttons.findIndex((button) => button.getAttribute('aria-pressed') === 'true');
  const next = at < 0 ? 0 : (at + by + buttons.length) % buttons.length;
  const chooses = buttons[next]!.hasAttribute('aria-pressed');
  buttons[next]!.focus();
  if (chooses) buttons[next]!.click();
}

export function chooseFocused(): void {
  const active = document.activeElement;
  if (active instanceof HTMLButtonElement) active.click();
  else moveAlong(1);
}

/* ---------- the pages that look the same whatever the state of the voyage ---------- */

export function worldsPage(pick: number, choose: (pick: number) => void): Page {
  const world = WORLDS[pick]!;
  return {
    title: world.name === 'Moon' ? 'The Moon' : world.name,
    many: true,
    menu: WORLDS.slice(0, CHOICE_OF_WORLDS).map((w, i) => ({ label: w.name, chosen: i === pick, choose: () => choose(i) })),
    readings: [['Gravity', `${world.gravity} m/s²`], ['You go by', world.goBy]],
    why: [world.heading, world.words, WORDS.worldsNote],
  };
}

export function vehiclesPage(pick: number, choose: (pick: number) => void): Page {
  const vehicle = VEHICLES[pick]!;
  return {
    title: vehicle.name,
    menu: VEHICLES.map((v, i) => ({ label: v.name, chosen: i === pick, choose: () => choose(i) })),
    readings: [['Made for', vehicle.madeFor]],
    why: [vehicle.heading, vehicle.words, WORDS.worldsNote],
  };
}

