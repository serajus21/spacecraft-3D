import './style.css';
import { WebGLRenderer } from 'three';
import { median, smoothness } from './figures';
import { buildTrial, LOADS, type Trial } from './loads';

/** Chrome alone reports this; the other browsers leave it out. */
declare global {
  interface Performance { memory?: { usedJSHeapSize: number } }
}

interface Result {
  load: string; width: number; height: number;
  average: number; slowest: number;
  /** Milliseconds for one whole picture, waiting until the graphics hardware has finished it. */
  cost: number;
  megabytes: number;
}

const WARM_UP = 1000;
const WATCH = 5000;
const COST_TIME = 1500;

const canvas = document.querySelector('canvas')!;
const words = document.querySelector<HTMLElement>('#words')!;
const line = document.querySelector<HTMLElement>('#line')!;
const dot = line.querySelector('i')!;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const nextFrame = () => new Promise<number>((done) => requestAnimationFrame(done));
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

function say(...parts: (string | Node)[]): void {
  words.replaceChildren(...parts.map((part) => {
    if (typeof part !== 'string') return part;
    const p = document.createElement('p');
    p.textContent = part;
    return p;
  }));
  words.hidden = false;
}

/** Set whenever a run is spoilt by a hidden page or a change of window size; the run is then repeated. */
let spoilt = false;
let lost = false;
document.addEventListener('visibilitychange', () => { spoilt = true; });
addEventListener('resize', () => { spoilt = true; });
canvas.addEventListener('webglcontextlost', () => { lost = true; });

function setSize(renderer: WebGLRenderer, trial: Trial, reduced: boolean): { width: number; height: number } {
  const scale = window.devicePixelRatio;
  const height = reduced ? 720 : Math.round(innerHeight * scale);
  const width = reduced ? Math.round((720 * innerWidth) / innerHeight) : Math.round(innerWidth * scale);
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  trial.camera.aspect = width / height;
  trial.camera.updateProjectionMatrix();
  return { width, height };
}

async function run(renderer: WebGLRenderer, trial: Trial, reduced: boolean, progress: (part: number) => void) {
  const gl = renderer.getContext();
  const pixel = new Uint8Array(4);
  for (;;) {
    spoilt = false;
    const { width, height } = setSize(renderer, trial, reduced);
    const draw = (now: number) => {
      trial.turn(calm ? 0 : now / 1000);
      renderer.render(trial.scene, trial.camera);
    };

    const start = await nextFrame();
    let now = start;
    while (now - start < WARM_UP && !lost) { draw(now); now = await nextFrame(); }

    // Smoothness: the gaps between one picture and the next, as the eye receives them.
    const gaps: number[] = [];
    const watchFrom = now;
    while (now - watchFrom < WATCH && !lost) {
      draw(now);
      const next = await nextFrame();
      gaps.push(Math.max(next - now, 0));
      now = next;
      progress((now - start) / (WARM_UP + WATCH + COST_TIME));
    }

    // Cost: one picture drawn quite alone. Reading one point back forces the hardware to finish first.
    // This adds up the work of the processor and of the graphics hardware, which normally overlap,
    // so it overstates the time between pictures. Judge smoothness by the gaps, not by this.
    const costs: number[] = [];
    const costFrom = now;
    while ((now - costFrom < COST_TIME || costs.length < 3) && !lost) {
      const before = performance.now();
      draw(now);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      costs.push(performance.now() - before);
      now = await nextFrame();
    }
    if (lost) throw new Error('The graphics connection was lost');
    if (!spoilt) return { width, height, cost: median(costs), ...smoothness(gaps) };
    while (document.hidden) await wait(200);
  }
}

/** How often the screen itself is renewed each second, judged while almost nothing is drawn. */
async function screenRate(): Promise<number> {
  const gaps: number[] = [];
  let before = await nextFrame();
  for (let i = 0; i < 60; i++) {
    const now = await nextFrame();
    gaps.push(now - before);
    before = now;
  }
  return 1000 / Math.max(median(gaps), 1);
}

function hardwareName(gl: WebGLRenderingContext | WebGL2RenderingContext): string {
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
}

function table(results: readonly Result[]): HTMLTableElement {
  const sheet = document.createElement('table');
  const rows = [
    ['Load', 'Size', 'Pictures a second', 'In the slowest moments', 'Time, one by one', 'Graphics memory (computed)'],
    ...results.map((r) => [r.load, `${r.width} × ${r.height}`, r.average.toFixed(0), r.slowest.toFixed(0),
      `${r.cost.toFixed(1)} ms`, `${r.megabytes.toFixed(0)} MB`]),
  ];
  rows.forEach((row, i) => {
    const tr = sheet.insertRow();
    for (const text of row) {
      const cell = document.createElement(i === 0 ? 'th' : 'td');
      cell.textContent = text;
      tr.append(cell);
    }
  });
  return sheet;
}

async function copy(text: string, button: HTMLButtonElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    // Some browsers forbid copying from a file on the disk. The words can still be selected by hand.
    getSelection()?.selectAllChildren(words);
    button.textContent = 'Press Ctrl + C';
  }
}

async function measure(): Promise<void> {
  words.hidden = true;
  line.hidden = false;
  try { await document.documentElement.requestFullscreen(); } catch { /* measured in the window instead */ }
  await wait(1200); // let the browser finish entering full screen

  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const gl = renderer.getContext();
  const name = hardwareName(gl);
  const rate = await screenRate();
  // The smaller size is worth a separate run only where the screen has clearly more points.
  const points = innerWidth * innerHeight * devicePixelRatio ** 2;
  const sizes = points > 1.2 * 720 * 720 * (innerWidth / innerHeight) ? [true, false] : [false];

  const results: Result[] = [];
  let trouble = '';
  const steps = LOADS.length * sizes.length;
  try {
    for (const load of LOADS) {
      const trial = buildTrial(renderer, load);
      await renderer.compileAsync(trial.scene, trial.camera);
      for (const reduced of sizes) {
        const done = results.length;
        const figures = await run(renderer, trial, reduced, (part) => {
          dot.style.left = `${((done + Math.min(part, 1)) / steps) * 100}%`;
        });
        results.push({ load: load.name, ...figures, megabytes: trial.graphicsBytes / 1e6 });
      }
      trial.dispose();
    }
  } catch (error) {
    trouble = `The test stopped early: ${error instanceof Error ? error.message : String(error)}.`;
  }

  const heap = performance.memory?.usedJSHeapSize;
  const software = /swiftshader|llvmpipe|softpipe|software/i.test(name);
  const facts = [
    `Graphics: ${name}`,
    `Screen: ${Math.round(innerWidth * devicePixelRatio)} × ${Math.round(innerHeight * devicePixelRatio)} points, `
      + `renewed about ${rate.toFixed(0)} times a second. Largest map: ${renderer.capabilities.maxTextureSize} points. `
      + `Processor threads: ${navigator.hardwareConcurrency}. `
      + `Program memory: ${heap === undefined ? 'not reported by this browser' : `${(heap / 1e6).toFixed(0)} MB`}.`,
  ];
  if (software) facts.push('Warning: the processor is doing the work of the graphics hardware. The browser is not using your graphics hardware at all.');
  if (trouble) facts.push(trouble);

  const text = ['Spacecraft-3D measurement 1', ...facts,
    'load | size | average per second | slowest per second | ms per picture, one by one | graphics MB (computed)',
    ...results.map((r) => [r.load, `${r.width}x${r.height}`, r.average.toFixed(1), r.slowest.toFixed(1),
      r.cost.toFixed(1), r.megabytes.toFixed(0)].join(' | ')),
    navigator.userAgent].join('\n');

  renderer.dispose();
  canvas.hidden = true;
  line.hidden = true;
  const title = document.createElement('h1');
  title.textContent = 'What this computer can draw';
  const button = document.createElement('button');
  button.textContent = 'Copy the results';
  button.onclick = () => void copy(text, button);
  say(title, ...facts, table(results), button);
}

let begun = false;
function begin(event: Event): void {
  // Esc cannot open full screen, and a lone Ctrl, Alt or Shift is not an answer.
  if (begun || (event instanceof KeyboardEvent && ['Escape', 'Control', 'Alt', 'Shift', 'Meta', 'Tab'].includes(event.key))) return;
  begun = true;
  measure().catch((error: unknown) => {
    console.error(error);
    line.hidden = true;
    canvas.hidden = true;
    say('This browser could not start WebGL 2, so nothing could be measured.', String(error));
  });
}
addEventListener('keydown', begin);
addEventListener('click', begin);
