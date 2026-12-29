// Drive the real journal in an opaque frame with deterministic street positions.
// The city build runs separately. This fixture needs no WebGL, server or network access.
import { build } from 'vite';
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const bundle = await build({
  configFile: false, publicDir: false, logLevel: 'error',
  build: { write: false, minify: false, lib: { entry: 'src/story/index.js', name: 'BarcaBook', formats: ['iife'] } },
});
const files = (Array.isArray(bundle) ? bundle[0] : bundle).output;
const js = files.find(item => item.type === 'chunk').code;
const css = files.find(item => item.fileName.endsWith('.css')).source;
const boot = readFileSync('src/arcade/boot.js', 'utf8');

function city() {
  const pos = { x: 0, z: 0 }, button = document.querySelector('#journal');
  const gps = { add() {}, remove() {}, set(g) { this.target = g; }, clear() { this.target = null; } };
  const play = {
    saved: JSON.parse(localStorage.getItem('city') || '{}'), mode: () => 'foot',
    ui: { root: document.body, save() { localStorage.setItem('city', JSON.stringify(play.saved)); }, toast() {} },
    walk: { gps: () => gps, foot: { pos, yaw: 0 }, canvas: document.querySelector('canvas'), unlock() {} },
    wardrobe: { costume(person) { document.body.dataset.role = person?.person || ''; } },
    drive: { taxi: {} }, game: {}, streets: { nearest: () => null }, sound: { found() {} },
    A: { release() {}, sleep(on) { document.body.dataset.paused = String(on); } }, K: {},
  };
  const story = new BarcaBook.Story(play, button);
  button.onclick = () => story.open();
  document.querySelector('#arrive').onclick = () => {
    Object.assign(pos, story.street.target);
    story.open();
  };
  document.querySelector('#exit').onclick = () => self.ARCADE.exit();
  story.restore().then(() => { button.disabled = false; });
}
const game = '<!doctype html><meta charset="utf-8"><style>' + css + '</style>' +
  '<canvas></canvas><button disabled id="journal">Story<span><b></b><small></small></span></button>' +
  '<button id="arrive">Arrive</button><button id="exit">Exit</button>' +
  '<script>' + boot + '\n' + js.replaceAll('</script', '<\\/script') + '\nself.BOOT.then(' + city.toString() + ')</script>';
const host = `<!doctype html><script>
  window.addEventListener('message', e => {
    if (e.data.source !== 'barca') return;
    if (e.data.type === 'save') localStorage.setItem('checkpoint', e.data.data);
    if (e.data.type === 'load') e.source.postMessage({ source: 'arcade-save', data: localStorage.getItem('checkpoint') }, '*');
    if (e.data.type === 'exit') document.querySelector('iframe').remove();
  });
</script><iframe width="940" height="700" sandbox="allow-scripts" src="/city"></iframe>`;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1100, height: 800 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(6000);
  page.on('pageerror', e => console.error(e.message));
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'barca.test' || !['/', '/city'].includes(url.pathname)) return route.abort();
    return route.fulfill({ contentType: 'text/html; charset=utf-8', body: url.pathname === '/' ? host : game });
  });
  const frame = page.frameLocator('iframe');
  const press = name => frame.getByRole('button', { name }).click();
  const arrive = () => frame.locator('#arrive').click();
  const close = () => page.keyboard.press('Escape');
  await page.goto('https://barca.test/');
  await frame.locator('#journal').click();
  await press(/Start as Karl/);
  await press(/Switch to Jinny/);
  assert.equal(await frame.locator('body').getAttribute('data-role'), 'fp2');
  await press(/Find Hostal Duna/);
  await arrive();
  await press(/Crema Alta/);
  await press(/Take the job/);
  await close();
  await arrive();
  await press(/whole story/);
  await press(/Talk again/);
  await press(/One signature/);
  await close();
  await frame.locator('#exit').click();
  await page.locator('iframe').waitFor({ state: 'detached' });
  await page.reload();
  await frame.locator('#journal').filter({ hasText: /Jinny.*€38/ }).waitFor();
  await arrive();
  await press(/long table/);
  await press(/Back to the notebook/);
  const title = await frame.locator('dialog header').innerText();
  assert.ok(title.includes('€48'), title);
  await press(/Home & free roam/);
  await press(/Explore as my own character/);
  assert.equal(await frame.locator('body').getAttribute('data-paused'), 'false');
  assert.equal(await frame.locator('body').getAttribute('data-role'), '');
  console.log('Passed arrival, switching, first job, retry, exit, reload, second sale and free roam.');
} finally { await browser.close(); }
