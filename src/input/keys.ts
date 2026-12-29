/** What a key may mean. One key keeps one meaning, whether you float or fly. */
export const ACTIONS = ['ahead', 'back', 'left', 'right', 'rollLeft', 'rollRight', 'more', 'less', 'steady', 'use',
  'view', 'readings', 'explain', 'pause'] as const;
export type Action = (typeof ACTIONS)[number];

/** Which key does what. A key is named by its place on the keyboard, so that other layouts keep the same shape. */
export type Keys = Readonly<Record<Action, string>>;

export const FIRST_KEYS: Keys = {
  ahead: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', rollLeft: 'KeyQ', rollRight: 'KeyE', more: 'Shift',
  less: 'KeyC', steady: 'Space', use: 'KeyF', view: 'KeyV', readings: 'Tab', explain: 'KeyH', pause: 'KeyP',
};

/** The two Shift keys count as one. */
export const placeOf = (code: string): string => (code.startsWith('Shift') ? 'Shift' : code);

/**
 * Keys that may not be given away: Esc always pauses, the arrows and Enter always move through the menus,
 * and the browser or the system keeps the others for itself.
 */
export const isReserved = (code: string): boolean =>
  code === '' || code === 'Unidentified' || /^(Escape|Enter|NumpadEnter|Arrow|Control|Alt|Meta|OS|ContextMenu|F\d)/.test(code);

/** Gives `code` to an action. If another action had that key, the two exchange keys, so that none is left without. */
export function giveKey(keys: Keys, action: Action, code: string): Keys {
  const place = placeOf(code);
  if (isReserved(place)) return keys;
  const holder = ACTIONS.find((other) => keys[other] === place);
  return { ...keys, ...(holder ? { [holder]: keys[action] } : {}), [action]: place };
}

/** Reads keys from a store, trusting nothing: whatever is unfit falls back to the first keys. */
export function readKeys(x: unknown): Keys {
  if (typeof x !== 'object' || x === null) return FIRST_KEYS;
  const found = x as Record<string, unknown>;
  const codes = ACTIONS.map((action) => found[action]);
  const fit = codes.every((code) => typeof code === 'string' && !isReserved(code)) && new Set(codes).size === ACTIONS.length;
  return fit ? (Object.fromEntries(ACTIONS.map((action, i) => [action, codes[i]])) as Keys) : FIRST_KEYS;
}

/** What is written upon the key, as far as we can tell. */
export function keyName(code: string): string {
  return code.replace(/^(Key|Digit)/, '').replace(/^Numpad(.+)/, 'Pad $1').replace(/([a-z])([A-Z])/g, '$1 $2');
}
