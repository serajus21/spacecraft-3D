import { expect, test } from 'vitest';
import { deadZone } from '../src/input/input';
import { FIRST_KEYS, giveKey, readKeys } from '../src/input/keys';
import { readSettings } from '../src/settings';

test('a key may be given to another action, and no action is left without one', () => {
  const free = giveKey(FIRST_KEYS, 'use', 'KeyG');
  expect(free.use).toBe('KeyG');
  const swapped = giveKey(FIRST_KEYS, 'use', 'KeyV');
  expect([swapped.use, swapped.view]).toEqual(['KeyV', 'KeyF']);
  expect(giveKey(FIRST_KEYS, 'use', 'ShiftRight').more).toBe('KeyF');
});
test('Esc, Enter, the arrows and Ctrl cannot be given away', () => {
  for (const code of ['Escape', 'Enter', 'ArrowUp', 'ControlLeft', 'F5', '']) expect(giveKey(FIRST_KEYS, 'use', code)).toBe(FIRST_KEYS);
});
test('unfit keys from the store are refused', () => {
  expect(readKeys({ ...FIRST_KEYS, use: 'KeyW' })).toBe(FIRST_KEYS); // the same key twice
  expect(readKeys({ ahead: 'KeyT' })).toBe(FIRST_KEYS);
  expect(readKeys(giveKey(FIRST_KEYS, 'use', 'KeyG')).use).toBe('KeyG');
});
test('a stick at rest gives nothing, and a full stick gives one', () => {
  expect(deadZone(0.1)).toBe(0);
  expect(deadZone(-1)).toBe(-1);
  expect(deadZone(0.16)).toBeLessThan(0.02);
});
test('settings survive damage', () => {
  const first = readSettings(null);
  expect(readSettings('{broken')).toEqual(first);
  expect(readSettings(JSON.stringify({ textSize: 900, quality: 'Splendid', view: 'Own eyes' })))
    .toEqual({ ...first, view: 'Own eyes' });
  expect(readSettings(JSON.stringify(first))).toEqual(first);
});
