import { WORDS } from '../data/words';
import { ACTIONS, FIRST_KEYS, giveKey, isReserved, keyName } from '../input/keys';
import { change, CHOICES, settings, SLIDERS, TABS, type ChoiceName, type Settings, type SliderName } from '../settings';

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, name = '', text = ''): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tag);
  if (name) element.className = name;
  if (text) element.textContent = text;
  return element;
};

function choiceRow(name: ChoiceName): HTMLElement {
  const choice = CHOICES[name];
  const row = make('div', 'later' in choice ? 'row later' : 'row');
  const pick = make('div', 'pick');
  pick.role = 'group';
  pick.ariaLabel = choice.label;
  for (const option of choice.options) {
    const button = make('button', '', option);
    button.ariaPressed = String(settings()[name] === option);
    button.onclick = () => {
      change({ [name]: option } as Partial<Settings>);
      for (const other of pick.children) other.ariaPressed = String(other === button);
    };
    pick.append(button);
  }
  row.append(make('span', '', choice.label), pick);
  return row;
}

function sliderRow(name: SliderName, refit: () => void): HTMLElement {
  const slider = SLIDERS[name];
  const row = make('label', 'later' in slider ? 'row slider later' : 'row slider');
  const input = make('input');
  Object.assign(input, { type: 'range', min: slider.least, max: slider.most, step: slider.step });
  input.value = String(settings()[name]);
  const output = make('output', '', `${input.value}${slider.unit}`);
  input.oninput = () => {
    output.textContent = `${input.value}${slider.unit}`;
    // The size of the text changes only when the slider is let go, or it would move under your finger.
    if (name !== 'textSize') change({ [name]: Number(input.value) });
  };
  input.onchange = () => {
    change({ [name]: Number(input.value) });
    if (name === 'textSize') refit();
  };
  row.append(make('span', '', slider.label), input, output);
  return row;
}

let stopWaiting = () => {};

function keysGrid(again: () => void): HTMLElement {
  const grid = make('div', 'keys');
  for (const action of ACTIONS) {
    const button = make('button');
    const key = make('kbd', '', keyName(settings().keys[action]));
    button.append(make('span', '', WORDS.keys[action]), key);
    button.onclick = () => {
      stopWaiting();
      button.classList.add('waiting');
      key.textContent = WORDS.settings.press;
      const listen = (event: KeyboardEvent) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (event.code !== 'Escape') {
          if (isReserved(event.code)) return; // not a key that may be given; keep waiting
          change({ keys: giveKey(settings().keys, action, event.code) });
        }
        stopWaiting();
        again();
      };
      addEventListener('keydown', listen, true);
      stopWaiting = () => {
        removeEventListener('keydown', listen, true);
        button.classList.remove('waiting');
        key.textContent = keyName(settings().keys[action]);
        stopWaiting = () => {};
      };
    };
    grid.append(button);
  }
  const fixed = (label: string, key: string) => {
    const row = make('div');
    row.append(make('span', '', label), make('kbd', '', key));
    return row;
  };
  const restore = make('button', 'restore', WORDS.settings.restore);
  restore.onclick = () => { change({ keys: FIRST_KEYS }); again(); };
  grid.append(fixed(WORDS.settings.mouse, WORDS.settings.mouseKey), fixed(WORDS.settings.escape, 'Esc'), restore);
  return grid;
}

/** Fills the middle of the settings page with one of its five tabs. */
export function fillPane(pane: HTMLElement, tabNumber: number, refit: () => void): void {
  stopWaiting();
  const tab = TABS[tabNumber] ?? 'Realism';
  if (tab === 'Controls') {
    const again = () => { fillPane(pane, tabNumber, refit); refit(); };
    pane.replaceChildren(keysGrid(again));
    return;
  }
  const names = <T extends object>(from: T) => Object.keys(from) as (keyof T)[];
  const sliders = names(SLIDERS).filter((name) => SLIDERS[name].tab === tab);
  const choices = names(CHOICES).filter((name) => CHOICES[name].tab === tab);
  pane.replaceChildren(...sliders.map((name) => sliderRow(name, refit)), ...choices.map(choiceRow));
  if (pane.querySelector('.later')) pane.append(make('p', '', WORDS.settings.later));
}

/** Leaving the page while a key is awaited must not leave the keyboard deaf. */
export const abandonKeys = (): void => stopWaiting();
