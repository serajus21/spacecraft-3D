import './display/style.css';
import { WORDS } from './data/words';
import { worldNumber } from './data/worlds';
import {
  chooseFocused, moveAlong, refit, setReadings, showPage, vehiclesPage, worldsPage, type Item, type PageName,
} from './display/pages';
import { abandonKeys } from './display/settings-page';
import type { View } from './drawing/camera';
import { Picture } from './drawing/picture';
import type { Action } from './input/keys';
import { Input } from './input/input';
import { change, onChange, settings, TABS } from './settings';
import { FixedSteps, STEP } from './simulation/loop';
import { readSave, writeSave } from './simulation/save';
import { length, sub } from './simulation/vector';
import {
  between, boardOrLeave, newWorld, NO_WISH, step, withinReach, YARD, type World,
} from './simulation/world';
import { keep, recall } from './store';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const body = document.body;
const canvas = $<HTMLCanvasElement>('canvas');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the voyage: the world, its steps, and its saving ---------- */

let world: World = newWorld();
let before = world;
let gaze: [number, number] = [0, 0];
const steps = new FixedSteps();
const save = () => keep('voyage', writeSave(world, new Date()));

function enterWorld(next: World): void {
  world = before = next;
  gaze = [0, 0];
}
try {
  const saved = recall('voyage');
  if (saved) enterWorld(readSave(saved));
} catch (error) {
  console.warn('The last voyage could not be read, and a new one is begun.', error);
}

function saveToFile(): void {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([writeSave(world, new Date())], { type: 'application/json' }));
  link.download = WORDS.voyages.fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  render(WORDS.voyages.saved);
}

function openFile(): void {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = async () => {
    const file = input.files?.[0];
    if (!file) return;
    let said: string = WORDS.voyages.opened;
    try {
      enterWorld(readSave(await file.text()));
      save();
    } catch (error) {
      console.warn(error);
      said = WORDS.voyages.failed;
    }
    if (page === 'voyages') render(said);
  };
  input.click();
}

/* ---------- the picture ---------- */

let picture: Picture | null = null;
try {
  picture = new Picture(canvas, calm);
} catch (error) {
  console.error(error);
}

/* ---------- the pages ---------- */

let page: PageName = 'home';
let trail: PageName[] = [];
let worldPick = worldNumber('Mars');
let vehiclePick = 1;
let tab = 2;
let sure = false;
let trouble: string = WORDS.noGraphics;

const inYard = () => page === 'yard' || trail.includes('yard');
const paused = () => page !== 'yard';

function render(note?: string): void {
  const door = (name: keyof typeof WORDS.doors, choose: () => void): Item => ({ label: WORDS.doors[name], choose });
  const why = [...(world.aboard ? WORDS.yard.why : WORDS.yard.whyFloating), WORDS.yard.honest];
  switch (page) {
    case 'home':
      showPage('home', { title: WORDS.title, why: WORDS.home, menu: [
        door('continue', enterYard), door('voyage', () => go('voyage')), door('worlds', () => go('worlds')),
        door('ship', () => go('ship')), door('vehicles', () => go('vehicles')), door('logbook', () => go('logbook')),
        door('settings', () => go('settings'))],
        ...(picture ? {} : { note: trouble }) });
      break;
    case 'voyages':
      showPage('voyages', { title: WORDS.voyages.name, ...(note ? { note } : {}), menu: [
        { label: WORDS.voyages.where, choose: enterYard },
        { label: sure ? WORDS.voyages.sure : WORDS.voyages.anew, choose: () => {
          if (sure) { enterWorld(newWorld()); enterYard(); } else { sure = true; render(); }
        } },
        { label: WORDS.voyages.toFile, choose: saveToFile },
        { label: WORDS.voyages.fromFile, choose: openFile }] });
      break;
    case 'voyage': showPage('voyage', { title: WORDS.voyage.name, note: WORDS.voyage.note }); break;
    case 'logbook': showPage('logbook', { title: WORDS.logbook.name, note: WORDS.logbook.note }); break;
    case 'worlds':
      showPage('worlds', worldsPage(worldPick, (pick) => { worldPick = pick; picture?.tour.chooseWorld(pick); render(); }));
      break;
    case 'vehicles':
      showPage('vehicles', vehiclesPage(vehiclePick, (pick) => { vehiclePick = pick; picture?.tour.chooseVehicle(pick); render(); }));
      break;
    case 'ship': showPage('ship', { title: WORDS.ship.name, readings: WORDS.ship.readings, why: WORDS.ship.why }); break;
    case 'settings':
      showPage('settings', { title: WORDS.settings.name, tab,
        menu: TABS.map((label, i) => ({ label, chosen: i === tab, choose: () => { tab = i; render(); } })) });
      break;
    case 'pause':
      showPage('pause', { title: WORDS.pause.name, why, readings: readings(world), menu: [
        { label: WORDS.pause.resume, choose: enterYard }, { label: WORDS.pause.voyages, choose: () => go('voyages') },
        { label: WORDS.pause.settings, choose: () => go('settings') }, { label: WORDS.pause.home, choose: () => leaveYard() }] });
      break;
    case 'yard': showPage('yard', { readings: readings(world), why }); break;
  }
  $('#back').hidden = page === 'home' || page === 'yard';
  $('#readings').hidden = !document.querySelector(`#${page} .read`);
  $('#explain').hidden = !document.querySelector(`#${page} .why`);
  refit();
}

function open(next: PageName): void {
  abandonKeys();
  sure = false;
  const always = settings().words === 'Always';
  // Pausing keeps whatever words you had called for; every other page begins quietly.
  const samePlace = (page === 'yard' && next === 'pause') || (page === 'pause' && next === 'yard');
  page = next;
  if (!samePlace) { show('readings', always); show('explain', always); }
  $('#dim').classList.toggle('on', next === 'settings');
  if (next === 'home' || next === 'worlds' || next === 'ship' || next === 'vehicles') picture?.tour.show(next);
  render();
  wake();
}
function go(next: PageName): void { trail.push(page); open(next); }
function back(): void {
  if (page === 'home' || page === 'yard') return;
  if (page === 'pause') { enterYard(); return; }
  open(trail.pop() ?? 'home');
}

/** Between the overture and the yard the camera leaps, so the change is made behind a short darkness. */
function behindDark(then: () => void): void {
  const fade = $('#fade');
  fade.style.opacity = '1';
  setTimeout(() => { then(); requestAnimationFrame(() => { fade.style.opacity = '0'; }); }, calm ? 0 : 320);
}

function enterYard(): void {
  if (!picture) { trouble = WORDS.noYard; open('home'); return; }
  // The browser grants the mouse only in answer to a click or a key. If it refuses, a click on the view asks again.
  void Promise.resolve(canvas.requestPointerLock()).catch(() => {});
  const already = inYard();
  const enter = () => { trail = ['home']; input.letGo(); open('yard'); };
  if (already) enter(); else behindDark(enter);
}

function pause(): void {
  if (page !== 'yard') return;
  save();
  trail = ['home', 'yard'];
  open('pause');
  document.exitPointerLock();
}

function leaveYard(): void {
  save();
  behindDark(() => { trail = []; open('home'); });
}

/* ---------- words on call ---------- */

const WORDS_ON = { readings: 'reading', explain: 'explaining' } as const;
function show(what: keyof typeof WORDS_ON, on: boolean): void {
  body.classList.toggle(WORDS_ON[what], on);
  $(`#${what}`).ariaPressed = String(on);
}
const toggle = (what: keyof typeof WORDS_ON) => { if (!$(`#${what}`).hidden) show(what, !body.classList.contains(WORDS_ON[what])); };

const whole = (x: number) => Math.round(x).toLocaleString('en');
function readings(w: World): [string, string][] {
  const y = WORDS.yard;
  const me = w.bodies[w.aboard ?? 'you'];
  const away = length(sub(me.place, YARD));
  return [
    [y.you, w.aboard ? y.in[w.aboard] : y.floating],
    [y.speed, `${length(me.velocity).toFixed(1)} m/s`],
    [y.ring, away < 10_000 ? `${whole(away)} m` : `${whole(away / 1000)} km`],
    [y.engine, me.engine > 0 && w.aboard ? `${whole(me.engine * 100)}%` : y.off],
    [y.sun, `${whole(length(me.place) / 1000)} km`],
  ];
}

/* ---------- input ---------- */

function act(action: Action): void {
  if (action === 'pause') pause();
  else if (action === 'readings' || action === 'explain') toggle(action);
  else if (action === 'view') change({ view: settings().view === 'Own eyes' ? 'Watching yourself' : 'Own eyes' });
  else if (action === 'use') {
    const next = boardOrLeave(world);
    if (next === world) return;
    world = before = next;
    gaze = [0, 0];
    render(); // the explanation differs within a craft and without
  }
}

const input = new Input(() => settings().keys, {
  action: act,
  menu(move) {
    if (body.classList.contains('gate')) cross();
    else if (move === 'back') back();
    else if (move === 'choose') chooseFocused();
    else moveAlong(move === 'left' ? -1 : 1);
    wake();
  },
  steering: () => page === 'yard',
});

document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) pause(); });
canvas.addEventListener('click', () => { if (page === 'yard') void Promise.resolve(canvas.requestPointerLock()).catch(() => {}); });

addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.altKey || event.metaKey) return;
  if (event.defaultPrevented) return; // already obeyed as a control, and one press must not count twice
  const { keys } = settings();
  const slider = event.target instanceof HTMLInputElement;
  if (event.key === 'Escape') { event.preventDefault(); if (page === 'yard') pause(); else back(); }
  else if (page === 'yard') return; // the keys steer
  else if (event.key === 'ArrowDown' && page === 'home' && document.activeElement?.textContent === WORDS.doors.continue) {
    event.preventDefault();
    go('voyages');
  } else if (event.key.startsWith('Arrow') && !slider) {
    event.preventDefault();
    moveAlong(event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1);
  } else if (event.code === keys.readings && !event.shiftKey && page !== 'settings' && !$('#readings').hidden) {
    event.preventDefault();
    toggle('readings');
  } else if (event.code === keys.explain) toggle('explain');
  else if (event.code === keys.pause && page === 'pause') enterYard();
});

// A long press on "Continue" opens the list of voyages.
let press = 0;
addEventListener('pointerdown', (event) => {
  const onContinue = page === 'home' && event.target instanceof HTMLButtonElement && event.target.textContent === WORDS.doors.continue;
  if (!onContinue || body.classList.contains('gate')) return;
  press = window.setTimeout(() => {
    addEventListener('click', (click) => { click.preventDefault(); click.stopPropagation(); }, { capture: true, once: true });
    go('voyages');
  }, 600);
});
for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => clearTimeout(press));

for (const name of ['back', 'readings', 'explain'] as const) {
  const button = $(`#${name}`);
  button.title = button.ariaLabel = WORDS.tools[name];
  button.onclick = () => { if (name === 'back') back(); else toggle(name); };
}

/* ---------- full screen ---------- */

const full = $('#full');
full.title = full.ariaLabel = WORDS.tools.fullScreen;
full.hidden = !document.fullscreenEnabled;

/** Chrome lets a program in full screen ask for the Esc key; elsewhere Esc leaves full screen, and P pauses. */
interface KeyboardWithLock { lock?(codes: string[]): Promise<void> }
async function fillScreen(): Promise<void> {
  if (!document.fullscreenEnabled || document.fullscreenElement) return;
  try {
    await document.documentElement.requestFullscreen();
    await (navigator as { keyboard?: KeyboardWithLock }).keyboard?.lock?.(['Escape']);
  } catch { /* the browser declined; the window is filled instead */ }
}
full.onclick = () => { if (document.fullscreenElement) void document.exitFullscreen(); else void fillScreen(); };

/* ---------- the threshold ---------- */

$('#enter').textContent = WORDS.begin;
function cross(): void {
  if (!body.classList.contains('gate')) return;
  body.classList.remove('gate');
  if (settings().fullScreen === 'On') void fillScreen();
  refit();
  wake();
}
for (const type of ['keydown', 'click'] as const) {
  addEventListener(type, (event) => {
    if (!body.classList.contains('gate')) return;
    if (event instanceof KeyboardEvent && /^(Shift|Control|Alt|Meta|Escape|F\d+)$/.test(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    cross();
  }, true);
}

/* ---------- at rest, everything dissolves ---------- */

let rest = 0;
function wake(): void {
  body.classList.remove('idle');
  clearTimeout(rest);
  if (body.classList.contains('gate') || page === 'settings') return;
  rest = window.setTimeout(() => body.classList.add('idle'), page === 'yard' ? 4000 : 12_000);
}
for (const type of ['pointermove', 'pointerdown', 'keydown']) {
  // While you fly, neither the keys nor the captured mouse bring the icons back.
  addEventListener(type, () => { if (page !== 'yard' || (type !== 'keydown' && !document.pointerLockElement)) wake(); });
}

/* ---------- the beating heart ---------- */

function apply(): void {
  const s = settings();
  picture?.setQuality(s.quality);
  canvas.style.filter = s.brightness === 100 ? '' : `brightness(${s.brightness}%)`;
}
onChange(apply);
apply();

let last: number | undefined; // the browser's clock at the last picture, in milliseconds
let nextSave = 0;

function frame(now: number): void {
  // Never below zero, whatever the clock says.
  const gap = Math.max(now - (last ?? now), 0) / 1000 || 0;
  last = now;
  const wish = input.read(gap);
  const view: View = settings().view === 'Own eyes' ? 'eyes' : 'behind';

  if (!paused()) {
    let look = wish.look;
    if (world.aboard) { // within a craft you turn your head, not the craft
      gaze = [gaze[0] + look[0], Math.min(1.45, Math.max(-1.45, gaze[1] + look[1]))];
      look = [0, 0];
    }
    lookWaiting = [lookWaiting[0] + look[0], lookWaiting[1] + look[1]];
    part = steps.advance(gap, () => {
      before = world;
      world = step(world, { ...wish, look: lookWaiting }, settings().helm === 'Co-pilot', STEP);
      lookWaiting = NO_WISH.look;
    });
    if (now > nextSave) { save(); nextSave = now + 20_000; }
  }

  const seen = between(before, world, part);
  if (inYard()) {
    picture?.draw(gap, { world: seen, view, gaze, width: settings().viewWidth });
    setReadings(page === 'yard' || page === 'pause' ? readings(seen).map(([, value]) => value) : []);
  } else picture?.draw(gap, null);
  showSpot(seen);
}
let lookWaiting = NO_WISH.look; // turned by the mouse, but not yet taken up by a step
let part = 1;

const spot = $('#spot');
function showSpot(seen: World): void {
  const near = page === 'yard' ? withinReach(seen) : null;
  const at = near && picture?.onScreen(seen.bodies[near].place);
  spot.hidden = !at;
  if (at) spot.style.transform = `translate(${(at[0] * innerWidth).toFixed(1)}px, ${(at[1] * innerHeight).toFixed(1)}px)`;
  $('#dot').hidden = page !== 'yard' || settings().dot === 'Off';
}

function beat(now: number): void {
  try {
    frame(now);
  } finally { // whatever goes wrong in one picture, the next is still asked for
    // For those who ask their system for less motion, the overture stands still and is renewed only now and then.
    if (calm && !inYard()) setTimeout(() => requestAnimationFrame(beat), 250);
    else requestAnimationFrame(beat);
  }
}

addEventListener('resize', () => { picture?.resize(); refit(); });
void document.fonts.ready.then(refit);
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
addEventListener('pagehide', () => { if (inYard()) save(); });

open('home');
requestAnimationFrame(beat);
