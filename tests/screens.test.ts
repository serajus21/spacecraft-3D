import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser, type Page } from 'playwright-core';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';

/**
 * These tests open the finished file, play/index.html, in a real browser and use it with real keys.
 * They need Chrome. Run `npm run build` first, for it is the finished file that they judge.
 */
const PLAY = new URL('../play/index.html', import.meta.url);
const OTHER_CHROME = process.env['SPACECRAFT_CHROME'] ?? '/opt/pw-browsers/chromium';
const SHAPES = [[1366, 768], [1024, 768], [2560, 1080], [844, 390], [720, 900]] as const;
const LONG = 90_000;

let browser: Browser;
beforeAll(async () => {
  expect(existsSync(fileURLToPath(PLAY)), 'Run "npm run build" first').toBe(true);
  browser = await chromium.launch(existsSync(OTHER_CHROME) ? { executablePath: OTHER_CHROME } : { channel: 'chrome' });
}, LONG);
afterAll(() => browser?.close());

/** Opens the program. `before` may change settings or spoil the browser on purpose. */
async function open(width: number, height: number, before?: () => void, calm = true, sky = true): Promise<Page> {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: calm ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  page.setDefaultTimeout(20_000);
  page.on('pageerror', (error) => { throw error; });
  // Several pages are open at once, and each would take the mouse from the others.
  await page.addInitScript(() => { Element.prototype.requestPointerLock = async () => {}; });
  if (before) await page.addInitScript(before);
  // Where only words are judged, nothing is drawn, for the test may run without graphics hardware.
  if (!sky) await page.addInitScript(() => { WebGL2RenderingContext.prototype.drawArrays = WebGL2RenderingContext.prototype.drawElements = () => {}; });
  await page.goto(PLAY.href);
  return page;
}

const menu = (page: Page, name: string) =>
  page.locator('section:not(.leaving) .menu button', { hasText: new RegExp(`^${name}$`) }).click();
const here = (page: Page, name: string) => page.waitForSelector(`section#${name}:not(.leaving)`);
const drawn = (page: Page) => page.waitForSelector('canvas.drawn', { timeout: 60_000 });

/** Finds every line of words, and says which leave the screen or lie upon the words of another part. */
const troubles = (page: Page) => page.evaluate(() => {
  const found: string[] = [];
  const lines: { part: Element; words: string; box: DOMRect }[] = [];
  for (const part of document.querySelectorAll('section:not(.leaving) > *, #tools, #back')) {
    const walker = document.createTreeWalker(part, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let node: Node | null = walker.currentNode; node; node = walker.nextNode()) {
      const solid = node instanceof Element && node.matches('button, input');
      if (!solid && !(node instanceof Text && node.data.trim())) continue;
      const range = document.createRange();
      range.selectNode(node);
      const words = node.textContent || (node as Element).id || 'input';
      for (const box of range.getClientRects()) if (box.width > 0) lines.push({ part, words, box });
    }
  }
  if (lines.length === 0 && !document.querySelector('#yard')) found.push('there are no words at all');
  for (const { words, box } of lines) {
    if (box.left < -1 || box.top < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1) found.push(`"${words}" leaves the screen`);
  }
  for (const a of lines) for (const b of lines) {
    if (a.part.compareDocumentPosition(b.part) !== Node.DOCUMENT_POSITION_FOLLOWING) continue;
    const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
    const down = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
    if (across > 2 && down > 2) found.push(`"${a.words}" lies upon "${b.words}"`);
  }
  for (const element of document.querySelectorAll('*')) {
    const { overflowX, overflowY } = getComputedStyle(element);
    if (/auto|scroll/.test(overflowX + overflowY)) found.push(`${element.tagName} may scroll`);
  }
  scrollTo(50, 50);
  if (scrollX || scrollY || document.body.scrollTop) found.push('the page scrolls');
  return found;
});

describe('no screen ever scrolls or spills over', () => {
  for (const [width, height] of SHAPES) for (const text of [100, 200]) {
    test.concurrent(`${width} × ${height}, text at ${text}%`, async () => {
      const page = await open(width, height, text === 100
        ? () => localStorage.setItem('spacecraft-3d.settings', JSON.stringify({ words: 'Always', fullScreen: 'Off' }))
        : () => localStorage.setItem('spacecraft-3d.settings', JSON.stringify({ words: 'Always', fullScreen: 'Off', textSize: 200 })), true, false);
      const found: string[] = [];
      const look = async (name: string) => found.push(...(await troubles(page)).map((trouble) => `${name}: ${trouble}`));
      await look('threshold');
      await page.keyboard.press('Space');
      await look('home');
      for (const door of ['Voyage', 'Worlds', 'Ship', 'Vehicles', 'Logbook']) {
        await menu(page, door);
        await here(page, door.toLowerCase());
        await look(door);
        await page.keyboard.press('Escape');
        await here(page, 'home');
      }
      await menu(page, 'Worlds');
      for (const world of ['Venus', 'Earth', 'Titan']) { await menu(page, world); await look(world); }
      await page.keyboard.press('Escape');
      await menu(page, 'Settings');
      for (const tab of ['Realism', 'Sound', 'Picture', 'Controls', 'Comfort']) { await menu(page, tab); await look(tab); }
      await page.keyboard.press('Escape');
      await menu(page, 'Continue');
      await here(page, 'yard');
      await look('yard');
      await page.keyboard.press('KeyF');
      await look('floating');
      await page.keyboard.press('KeyP');
      await here(page, 'pause');
      await look('pause');
      await menu(page, 'Saves');
      await menu(page, 'Begin anew');
      await look('saves');
      expect(found).toEqual([]);
      await page.context().close();
    }, LONG);
  }
});

const speed = async (page: Page) => parseFloat((await page.locator('#yard .read span').nth(3).textContent()) ?? '');

describe('the program obeys', () => {
  test.concurrent('every door is on the first screen, and words come only when called', async () => {
    const page = await open(800, 450);
    await page.keyboard.press('Space');
    expect(await page.locator('.menu button').allTextContents())
      .toEqual(['Continue', 'Voyage', 'Worlds', 'Ship', 'Vehicles', 'Logbook', 'Settings']);
    await menu(page, 'Worlds');
    await here(page, 'worlds');
    const read = page.locator('#worlds .read'), why = page.locator('#worlds .why');
    expect([await read.isVisible(), await why.isVisible()]).toEqual([false, false]);
    await page.keyboard.press('Tab');
    await page.keyboard.press('KeyH');
    expect([await read.isVisible(), await why.isVisible()]).toEqual([true, true]);
    await page.keyboard.press('Tab');
    expect(await read.isVisible()).toBe(false);
    await page.keyboard.press('ArrowRight');
    expect(await page.locator('#worlds h1').textContent()).toBe('Jupiter');
    await page.context().close();
  }, LONG);

  test.concurrent('the cube obeys the keys, a changed key is remembered, and the voyage survives a reload', async () => {
    const page = await open(640, 360);
    await page.keyboard.press('Space');
    await menu(page, 'Settings');
    await menu(page, 'Controls');
    await page.locator('.keys button', { hasText: 'More engine' }).click();
    await page.keyboard.press('KeyG');
    await page.keyboard.press('Escape');
    await page.reload();
    await page.keyboard.press('Space');
    await menu(page, 'Continue');
    await here(page, 'yard');
    expect(await speed(page)).toBe(0);
    await page.keyboard.down('KeyG');
    await page.waitForFunction(() => parseFloat(document.querySelectorAll('#yard .read span')[3]?.textContent ?? '') > 3);
    await page.keyboard.up('KeyG');
    await page.keyboard.press('KeyP');
    await here(page, 'pause');
    const at = await page.locator('#pause .read').textContent();
    await page.waitForTimeout(400);
    expect(await page.locator('#pause .read').textContent()).toBe(at); // paused is paused
    await page.reload();
    await page.keyboard.press('Space');
    await menu(page, 'Continue');
    await here(page, 'yard');
    expect(await speed(page)).toBeGreaterThan(3);
    await page.keyboard.down('Space');
    await page.waitForFunction(() => document.querySelectorAll('#yard .read span')[3]?.textContent === '0.0 m/s');
    await page.context().close();
  }, LONG);

  test.concurrent('a voyage goes into a file and comes back; a foreign file is refused', async () => {
    const page = await open(640, 360);
    await page.keyboard.press('Space');
    await page.locator('.menu button').first().focus();
    await page.keyboard.press('ArrowDown');
    await here(page, 'voyages');
    const [download] = await Promise.all([page.waitForEvent('download'), menu(page, 'Save to a file')]);
    const saved = await readFile(await download.path(), 'utf8');
    expect(JSON.parse(saved).kind).toBe('spacecraft-3d save');
    const give = async (text: string) => {
      const [chooser] = await Promise.all([page.waitForEvent('filechooser'), menu(page, 'Open a file')]);
      await chooser.setFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from(text) });
    };
    await give('{"some":"thing else"}');
    await page.waitForSelector('text=That file could not be opened.');
    await give(saved.replace('"aboard": "cube"', '"aboard": "sled"'));
    await page.waitForSelector('text=Opened.');
    await menu(page, 'Where you left off');
    await here(page, 'yard');
    expect(await page.locator('#yard .read').textContent()).toContain('On the sled');
    await page.context().close();
  }, LONG);
});

/** The average brightness of the screen, from 0 to 255, read by the browser itself. */
async function brightness(page: Page): Promise<number> {
  const shot = (await page.screenshot({ timeout: 60_000 })).toString('base64');
  return page.evaluate(async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = new OffscreenCanvas(64, 36), pen = canvas.getContext('2d')!;
    pen.drawImage(image, 0, 0, 64, 36);
    const { data: points } = pen.getImageData(0, 0, 64, 36);
    let sum = 0;
    for (let i = 0; i < points.length; i += 4) sum += (points[i]! + points[i + 1]! + points[i + 2]!) / 3;
    return sum / (points.length / 4);
  }, shot);
}

describe('never dark, never stuck', () => {
  test.concurrent('a picture is there before anything is drawn, and without WebGL 2 it remains, with a plain word', async () => {
    const page = await open(640, 360, () => { HTMLCanvasElement.prototype.getContext = () => null; });
    expect(await brightness(page)).toBeGreaterThan(8);
    await page.keyboard.press('Space');
    await page.waitForSelector('text=could not start WebGL 2');
    await menu(page, 'Continue');
    await page.waitForSelector('text=try another browser');
    await page.context().close();
  }, LONG);

  test.concurrent('a clock that runs backwards does no harm', async () => {
    const page = await open(480, 270, () => {
      const ask = requestAnimationFrame.bind(window);
      let n = 0;
      window.requestAnimationFrame = (then) => ask((now) => then(n++ % 3 ? now : now - 5000));
    }, false);
    await drawn(page);
    await page.waitForTimeout(1500);
    expect(await brightness(page)).toBeGreaterThan(8);
    await page.context().close();
  }, LONG);

  test.concurrent('when the graphics connection is lost, the picture returns, and then the view', async () => {
    const page = await open(480, 270);
    await drawn(page);
    await page.evaluate(() => {
      const lose = document.querySelector('canvas')!.getContext('webgl2')!.getExtension('WEBGL_lose_context')!;
      Object.assign(window, { lose });
      lose.loseContext();
    });
    await page.waitForSelector('canvas:not(.drawn)');
    expect(await brightness(page)).toBeGreaterThan(8);
    await page.evaluate(() => (window as unknown as { lose: WEBGL_lose_context }).lose.restoreContext());
    await drawn(page);
    expect(await brightness(page)).toBeGreaterThan(8);
    await page.context().close();
  }, LONG);

  test.concurrent('hurried page-changing leaves one page, in good order', async () => {
    const page = await open(640, 360);
    await page.keyboard.press('Space');
    await page.evaluate(() => {
      const press = (code: string, key = code) => dispatchEvent(new KeyboardEvent('keydown', { code, key, bubbles: true }));
      for (let i = 0; i < 120; i++) {
        const buttons = document.querySelectorAll<HTMLElement>('section:not(.leaving) .menu button');
        if (i % 3 === 2 || !buttons.length) press('Escape');
        else buttons[(i * 7) % buttons.length]?.click();
      }
    });
    await page.waitForTimeout(900);
    for (let i = 0; i < 6 && !(await page.locator('section#home').count()); i++) {
      if (await page.locator('section#pause').count()) await menu(page, 'First screen');
      else await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }
    expect(await page.locator('section').count()).toBe(1);
    expect(await troubles(page)).toEqual([]);
    expect(await page.locator('#fade').evaluate((fade) => getComputedStyle(fade).opacity)).toBe('0');
    await page.context().close();
  }, LONG);
});
