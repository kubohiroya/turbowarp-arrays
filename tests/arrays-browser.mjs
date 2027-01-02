// The blocks in the VM and the renderer of TurboWarp Plus Editor, in a headless browser.
// BROWSER=firefox or BROWSER=webkit (the engine of Safari) tests another one than Chromium.
import assert from 'node:assert/strict';
import console from 'node:console';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import process from 'node:process';
import {after, before, describe, test} from 'node:test';
import {fileURLToPath, URL} from 'node:url';
import {build} from 'esbuild';
import * as playwright from 'playwright';
import {serveEditorRuntime} from '@kubohiroya/turbowarp-plus-editor-test-runtime';

// Firefox for Linux has WebGL only with a display, so the CI gives it a virtual one and sets VIRTUAL_DISPLAY.
const {BROWSER = 'chromium', CHROMIUM, VIRTUAL_DISPLAY} = process.env;
const root = new URL('../', import.meta.url);
const sample = [...await readFile(new URL('samples/photo-negative.sb3', root))];
let server, browser, dir;

async function open(run) {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const lab = (name, ...args) => page.evaluate(([key, rest]) => globalThis.lab[key](...rest), [name, args]);
  try {
    await page.goto(server.url);
    await page.evaluate(() => globalThis.setup());
    await lab('load', sample, false);
    await run(lab, page);
    assert.deepEqual(errors, []);
  } finally {
    await page.close();
  }
}
/** Two flat halves: green on the left, where the upper part is transparent, and purple on the right. */
async function halves(lab) {
  const row = (top) => Array.from({length: 40}, (_, x) => x < 20 ? [0, 200, 0, top ? 0 : 255] : [200, 0, 200, 255]);
  return lab('run', 'fromJson', {NUMBERS: JSON.stringify(Array.from({length: 40}, (_, y) => row(y < 20))), TYPE: 'color'});
}
const near = (seen, wanted, most = 2) => seen.forEach((colour, at) => colour.forEach((value, i) =>
  assert.ok(Math.abs(value - wanted[at][i]) <= most, `${JSON.stringify(seen)} is not ${JSON.stringify(wanted)}`)));
const GREEN = [0, 200, 0], PURPLE = [200, 0, 200], WHITE = [255, 255, 255];

before(async () => {
  const made = await build({bundle: true, write: false, format: 'iife', absWorkingDir: fileURLToPath(root),
    entryPoints: [fileURLToPath(new URL('fixtures/page.ts', import.meta.url))]});
  dir = await mkdtemp(join(tmpdir(), 'arrays-blocks-'));
  await writeFile(join(dir, 'page.js'), made.outputFiles[0].text);
  server = await serveEditorRuntime({script: join(dir, 'page.js')});
  assert.ok(['chromium', 'firefox', 'webkit'].includes(BROWSER), `There is no browser ${BROWSER}.`);
  browser = await playwright[BROWSER].launch({
    headless: !VIRTUAL_DISPLAY,
    ...(BROWSER === 'chromium' ? {executablePath: CHROMIUM} : {})
  });
  console.log(BROWSER, browser.version());
});
after(async () => {
  await browser?.close();
  await server?.close();
  if (dir) await rm(dir, {recursive: true, force: true});
});

describe('array blocks', {concurrency: 4}, () => {
  for (const compiled of [false, true]) {
    test(`the sample shows the negative of its costume (${compiled ? 'compiled' : 'interpreted'})`, () => open(async (lab, page) => {
      await lab('load', sample, compiled);
      await lab('flag');
      assert.ok((await lab('compiled')).every((value) => value === compiled));
      await page.waitForFunction(() => globalThis.lab.variable('status') === 'done', null, {timeout: 8000});
      const [first, last] = [await lab('variable', 'mean before'), await lab('variable', 'mean after')];
      assert.ok(first > 50 && first < 250);
      assert.ok(Math.abs(first + last - 255) < 1e-9);
      assert.equal(await lab('variable', 'sum of 1 to 100'), 5050);
      // The same places in both pictures: sky, grass and sun.
      const places = [[-90, 60], [60, -60], [55, 40]];
      const before = await lab('colours', ...places.map(([x, y]) => [x - 118, y]));
      near(before, [[143, 211, 255], [95, 174, 87], [255, 217, 74]]);
      near(await lab('colours', ...places.map(([x, y]) => [x + 118, y])), before.map((colour) => colour.map((value) => 255 - value)));
      const saved = await lab('save');
      assert.deepEqual(saved.targets.map(({costumes}) => costumes.length), [1, 1, 1]);
      const old = await lab('variable', 'picture');
      await lab('stop');
      near(await lab('colours', ...places.map(([x, y]) => [x + 118, y])), before);
      assert.equal(await lab('info', old), undefined);
    }));
  }

  test('a picture follows the sprite, touches with its colours, and goes with the costume', () => open(async (lab) => {
    const before = await lab('skins');
    const PICTURE = await halves(lab);
    await lab('change', 'Negative', 'setVisible', false);
    await lab('change', 'Photo', 'setXY', -118, 0);
    await lab('run', 'wear', {PICTURE});
    const corners = [[-10, 10], [-10, -10], [10, 10], [10, -10]];
    near(await lab('colours', ...corners.map(([x, y]) => [x - 118, y])), [WHITE, GREEN, PURPLE, PURPLE]);
    // Changing the array later does not change what is shown, also not for what it touches.
    await lab('run', 'apply', {ARRAY: PICTURE, OPERATION: 'multiply', VALUE: 0});
    await lab('change', 'Photo', 'setSize', 200);
    near(await lab('colours', ...corners.map(([x, y]) => [2 * x - 118, 2 * y])), [WHITE, GREEN, PURPLE, PURPLE]);
    await lab('change', 'Photo', 'setRotationStyle', 'left-right');
    await lab('change', 'Photo', 'setDirection', -90);
    near(await lab('colours', ...corners.map(([x, y]) => [2 * x - 118, 2 * y])), [PURPLE, PURPLE, WHITE, GREEN]);
    await lab('change', 'Photo', 'setDirection', 90);
    await lab('change', 'Photo', 'setSize', 100);

    const dot = await lab('run', 'filled', {ROWS: 4, COLUMNS: 16, TYPE: 'color', VALUE: 255});
    await lab('run', 'reshape', {ARRAY: dot, ROWS: 4, COLUMNS: 4});
    await lab('change', 'Negative', 'setVisible', true);
    await lab('run', 'wear', {PICTURE: dot}, 'Negative');
    for (const [[x, y], touches] of [[corners[0], false], [corners[1], true], [corners[2], true]]) {
      await lab('change', 'Negative', 'setXY', x - 118, y);
      assert.equal(await lab('touching', 'Negative', 'Photo'), touches);
    }
    await lab('change', 'Negative', 'setXY', 118, 0);
    await lab('stamp', 'Photo');
    await lab('change', 'Photo', 'setXY', -118, 100);
    near(await lab('colours', [-128, -10], [-108, 10]), [GREEN, PURPLE]);

    assert.equal(await lab('clone', 'Photo'), false, 'a clone begins with the costume');
    await lab('change', 'Photo', 'setCostume', 0);
    await lab('run', 'wear', {PICTURE: dot}, 'Negative');
    await lab('stop');
    // The pen skin of this test is the only one more.
    assert.equal(await lab('skins'), before + 1);
  }));

  test('a costume can be redrawn and a project loaded while a picture is worn', () => open(async (lab) => {
    const before = await lab('skins');
    await lab('run', 'wear', {PICTURE: await halves(lab)});
    await lab('run', 'show', {PICTURE: await halves(lab), TOP: 0});
    await lab('redraw', 'Photo', '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="#ff0000"/></svg>');
    near(await lab('colours', [-108, 10]), [PURPLE]);
    await lab('stop');
    near(await lab('colours', [-118, 0]), [[255, 0, 0]]);
    const PICTURE = await halves(lab);
    await lab('run', 'wear', {PICTURE});
    await lab('load', sample, false);
    near(await lab('colours', [-208, 60]), [[143, 211, 255]]);
    assert.equal(await lab('info', PICTURE), undefined);
    assert.equal(await lab('skins'), before);
  }));

  test('parts of a picture appear behind the sprites', () => open(async (lab) => {
    const part = async (rows, colour) => lab('run', 'fromJson', {NUMBERS: JSON.stringify(Array.from({length: rows}, () => Array.from({length: 48}, () => [...colour, 255]))), TYPE: 'color'});
    await lab('run', 'show', {PICTURE: await part(3, GREEN), TOP: 0});
    await lab('run', 'show', {PICTURE: await part(3, PURPLE), TOP: 33});
    // 48 pixels for 480 units: the rows 0 to 2 and 33 to 35 are the upper and lower 30 units.
    near(await lab('colours', [0, 165], [0, 140], [0, -165], [-208, 60]), [GREEN, [245, 247, 250], PURPLE, [143, 211, 255]]);
    await lab('stop');
    near(await lab('colours', [0, 165]), [[245, 247, 250]]);
  }));

  test('a picture behind the sprites follows the size of the stage', () => open(async (lab) => {
    const BACKDROP = [245, 247, 250];
    const before = await lab('skins');
    for (const name of ['Photo', 'Negative']) await lab('change', name, 'setVisible', false);
    // 48 x 40 pixels: on a stage of 480 x 360 the rows 36 to 39 are below the lower edge.
    const rows = Array.from({length: 40}, (_, y) => Array.from({length: 48}, () => [...y < 3 ? GREEN : y < 36 ? PURPLE : [0, 0, 200], 255]));
    await lab('run', 'show', {PICTURE: await lab('run', 'fromJson', {NUMBERS: JSON.stringify(rows), TYPE: 'color'}), TOP: 0});
    near(await lab('colours', [-235, 165], [235, 145], [0, -175]), [GREEN, PURPLE, PURPLE]);
    // Wider: 640 / 48 units for each row, so row 3 begins 40 units below the top.
    await lab('resize', 640, 360);
    near(await lab('colours', [-315, 175], [315, 145], [315, 135], [0, -175]), [GREEN, GREEN, PURPLE, PURPLE]);
    // Higher: the rows that were below the edge come into view, and nothing is shown below the last.
    await lab('resize', 480, 480);
    near(await lab('colours', [-235, 235], [235, 205], [0, -115], [0, -125], [0, -155], [0, -165]), [GREEN, PURPLE, PURPLE, [0, 0, 200], [0, 0, 200], BACKDROP]);
    // Parts that come after a change join those from before.
    const part = await lab('run', 'fromJson', {NUMBERS: JSON.stringify(rows.slice(0, 2)), TYPE: 'color'});
    await lab('run', 'show', {PICTURE: part, TOP: 46});
    near(await lab('colours', [0, 235], [0, -165], [0, -235]), [GREEN, BACKDROP, GREEN]);
    await lab('resize', 480, 360);
    near(await lab('colours', [-235, 165], [235, 145], [0, -175]), [GREEN, PURPLE, PURPLE]);
    await lab('stop');
    assert.equal(await lab('skins'), before);
    await lab('resize', 640, 360);
    near(await lab('colours', [0, 175]), [BACKDROP]);
  }));

  test('costumes are read in the asked size, and not after a stop', () => open(async (lab, page) => {
    const PICTURE = await lab('run', 'costume', {COSTUME: 'photo', WIDTH: 400});
    assert.deepEqual((await lab('info', PICTURE)).shape, [300, 400, 4]);
    const at = async (X, Y) => Promise.all(['red', 'green', 'blue', 'opacity'].map((CHANNEL) => lab('run', 'pixel', {PICTURE, X, Y, CHANNEL})));
    near([await at(310, 70), await at(10, 290)], [[255, 217, 74, 255], [95, 174, 87, 255]], 0);
    const late = await page.evaluate(async () => {
      const made = globalThis.lab.run('costume', {COSTUME: 'photo', WIDTH: 400});
      globalThis.lab.stop();
      return made;
    });
    assert.equal(late, '');
  }));

  test('a million numbers do not hold the project up', () => open(async (lab) => {
    const times = await lab('speed');
    console.log(Object.entries(times).map(([name, time]) => `${name}: ${time.toFixed(1)} ms`).join(', '));
    // Far above what was measured, as other programs run at the same time.
    for (const [name, time] of Object.entries(times)) assert.ok(time < 500, `${name} took ${time} ms`);
  }));
});
