import { FIRST_KEYS, readKeys, type Keys } from './input/keys';
import { keep, recall } from './store';

/** Every choice in the five tabs. `later` names the stage in which it begins to have an effect. */
interface Choice { tab: Tab; label: string; options: readonly string[]; first: string; later?: number }
interface Slider { tab: Tab; label: string; least: number; most: number; step: number; unit: string; first: number; later?: number }

export const TABS = ['Realism', 'Sound', 'Picture', 'Controls', 'Comfort'] as const;
export type Tab = (typeof TABS)[number];

export const CHOICES = {
  danger: { tab: 'Realism', label: 'Danger', options: ['Peaceful', 'Honest', 'Demanding'], first: 'Peaceful', later: 10 },
  // The design's third choice, Passenger, joins them in Stage 4, when the ship can fly herself.
  helm: { tab: 'Realism', label: 'Help at the helm', options: ['Co-pilot', 'Pilot'], first: 'Co-pilot' },
  suit: { tab: 'Realism', label: 'Suit', options: ['True limits', 'Indestructible (fiction)'], first: 'True limits', later: 6 },
  vacuum: { tab: 'Sound', label: 'Where there is no air', options: ['True silence', 'Softened', 'Cinema (fiction)'], first: 'True silence', later: 7 },
  quality: { tab: 'Picture', label: 'Quality', options: ['Low', 'Medium', 'High'], first: 'High' },
  words: { tab: 'Picture', label: 'Words on screen', options: ['Only when asked', 'Always'], first: 'Only when asked' },
  view: { tab: 'Picture', label: 'View', options: ['Own eyes', 'Watching yourself'], first: 'Watching yourself' },
  fullScreen: { tab: 'Picture', label: 'Full screen at start', options: ['On', 'Off'], first: 'On' },
  captions: { tab: 'Comfort', label: 'Captions', options: ['On', 'Off'], first: 'On', later: 7 },
  dot: { tab: 'Comfort', label: 'Steady dot at centre', options: ['On', 'Off'], first: 'Off' },
  turningStars: { tab: 'Comfort', label: 'Turning stars in windows', options: ['Show', 'Hide'], first: 'Show', later: 3 },
  loud: { tab: 'Comfort', label: 'Sudden loud sounds', options: ['Softened', 'As they are'], first: 'Softened', later: 7 },
} as const satisfies Record<string, Choice>;

const volume = (label: string, first: number) =>
  ({ tab: 'Sound', label, least: 0, most: 100, step: 5, unit: '%', first, later: 7 }) as const;

export const SLIDERS = {
  everything: volume('Everything', 80),
  music: volume('Music', 45),
  ship: volume('Ship and surroundings', 70),
  breath: volume('Suit and breath', 55),
  voices: volume('Voices and alarms', 90),
  brightness: { tab: 'Picture', label: 'Brightness', least: 60, most: 160, step: 5, unit: '%', first: 100 },
  textSize: { tab: 'Comfort', label: 'Text size', least: 100, most: 200, step: 10, unit: '%', first: 100 },
  viewWidth: { tab: 'Comfort', label: 'Width of view', least: 60, most: 100, step: 5, unit: '°', first: 85 },
} as const satisfies Record<string, Slider>;

export type ChoiceName = keyof typeof CHOICES;
export type SliderName = keyof typeof SLIDERS;

export type Settings =
  { [K in ChoiceName]: (typeof CHOICES)[K]['options'][number] } & { [K in SliderName]: number } & { keys: Keys };

/** Reads settings from a store, trusting nothing. Whatever is missing or unfit takes its first value. */
export function readSettings(text: string | null): Settings {
  let found: Record<string, unknown> = {};
  try {
    const x: unknown = JSON.parse(text ?? '{}');
    if (typeof x === 'object' && x !== null) found = x as Record<string, unknown>;
  } catch { /* damaged: begin afresh */ }
  const settings: Record<string, unknown> = { keys: readKeys(found['keys'] ?? FIRST_KEYS) };
  for (const [name, choice] of Object.entries<Choice>(CHOICES)) {
    const value = found[name];
    settings[name] = typeof value === 'string' && choice.options.includes(value) ? value : choice.first;
  }
  for (const [name, slider] of Object.entries<Slider>(SLIDERS)) {
    const value = found[name];
    settings[name] = typeof value === 'number' && value >= slider.least && value <= slider.most ? value : slider.first;
  }
  return settings as Settings;
}

let current = readSettings(recall('settings'));
const listeners: ((settings: Settings) => void)[] = [];

export const settings = (): Settings => current;

export function change(what: Partial<Settings>): void {
  current = { ...current, ...what };
  keep('settings', JSON.stringify(current));
  for (const listener of listeners) listener(current);
}

export const onChange = (listener: (settings: Settings) => void): void => { listeners.push(listener); };
