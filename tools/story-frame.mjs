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
  let mode = 'foot';
  const play = {
    saved: JSON.parse(localStorage.getItem('city') || '{}'), mode: () => mode, bike: { pos, v: 0, yaw: 0 },
    ui: { root: document.body, save() { localStorage.setItem('city', JSON.stringify(play.saved)); }, toast() {} },
    walk: { gps: () => gps, foot: { pos, yaw: 0 }, canvas: document.querySelector('canvas'), unlock() {} },
    wardrobe: { costume(person) { document.body.dataset.role = person?.person || ''; } },
    drive: { taxi: {}, body: { speed: 0, yaw: 0 } }, game: {}, streets: { nearest: () => null }, sound: { found() {} },
    A: { release() {}, sleep(on) { document.body.dataset.paused = String(on); } }, K: {},
  };
  const identity = { elements:[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1] };
  play.camera = { projectionMatrix:identity,matrixWorldInverse:identity };
  play.drive.races = play.drive.chase = play.runs = play.walk.foot.ask = {};
  play.traffic = { people:{} };
  const story = new BarcaBook.Story(play, button);
  document.querySelector('#deliver').onclick = () => {
    mode = story.step.required || 'ride';
    const target = story.street.target;
    Object.assign(pos,target);
    pos.x += 29;
    play.bike.v = play.walk.foot.v = play.drive.body.speed = 6;
    story.frame(.05,true);
    pos.x = target.x;
    play.bike.v = play.walk.foot.v = play.drive.body.speed = 0;
    for(let i=0;i<15;i++) story.frame(.05,true);
  };
  button.onclick = () => story.open();
  document.querySelector('#arrive').onclick = () => {
    mode = story.step.mode || 'foot';
    Object.assign(pos, story.street.target);
    story.open();
  };
  document.querySelector('#exit').onclick = () => self.ARCADE.exit();
  story.restore().then(() => { button.disabled = false; });
}
const game = '<!doctype html><meta charset="utf-8"><style>' + css + '</style>' +
  '<canvas></canvas><button disabled id="journal">Story<span><b></b><small></small></span></button>' +
  '<button id="deliver">Deliver</button><button id="arrive">Arrive</button><button id="exit">Exit</button>' +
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
  const errors = [];
  page.on('pageerror', e => { errors.push(e.message); console.error(e.message); });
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
  await page.keyboard.press('Numpad0');
  await frame.locator('dialog').waitFor({ state: 'hidden' });
  await frame.locator('#exit').click();
  await page.locator('iframe').waitFor({ state: 'detached' });
  await page.reload();
  await frame.locator('#journal').filter({ hasText: /Jinny.*€38/ }).waitFor();
  await arrive();
  await press(/long table/);
  await press(/Back to the notebook/);
  const title = await frame.locator('dialog header').innerText();
  assert.ok(title.includes('€48'), title);
  await press(/Postcards for two/);
  await press(/Barceloneta beach/);
  await press(/All postcards/);
  await press(/Notebook/);
  await press(/Crema Alta/);
  await press(/Take the job/);
  for (const [first, second] of [
    [/night window/, /Rotate it/],
    [/Measure the counter/, /Put the reps/],
    [/guarantee your wage/, /Present the hillside/],
    [/original customers/, /Open the first flight/],
  ]) {
    await close();
    await arrive();
    await press(first);
    await close();
    await arrive();
    await press(second);
    if (await frame.locator('dialog h2').innerText() === 'Flight CA 001') break;
    await press(/Next chapter/);
    await press(/Take the job/);
  }
  assert.match(await frame.locator('dialog section p').innerText(), /Crema Air takes off/);
  await press(/Back to the notebook/);
  await press(/Mesa Nueve/);
  await press(/Take the job/);
  await close();
  await arrive();
  await press(/garden table/);
  await close();
  await arrive();
  await press(/street level/);
  const ticket = frame.locator('.story-ticket li');
  await ticket.first().waitFor();
  const dishes = await ticket.allTextContents();
  assert.equal(dishes.length, 3);
  await press(/Turn the ticket/);
  await press(dishes[1]);
  await press(/Turn the ticket/);
  for (const dish of dishes) await press(dish);
  await press(/Back to the notebook/);
  await press(/Shops & training/);
  await press(/Tall Barbers/);
  await arrive();
  await press(/Tapered sides/);
  await press(/Try something else/);
  await press(/Tapered sides/);
  await press(/Buy & wear/);
  await press(/My wardrobe/);
  await press(/Haircut/);
  await press(/Original/);
  await press(/Tapered sides/);
  await press(/Back to the shop/);
  await press(/Leave Tall/);
  await frame.locator('#journal').click();
  await press(/Notebook/);
  await press(/Shops & training/);
  await press(/Club Llevant/);
  await arrive();
  await press(/Endurance/);
  await frame.locator('.training-rail i').evaluate(line => new Promise(resolve => {
    let count = 0, ready = true;
    const train = line.closest('.story-choices').querySelector('button');
    function next() {
      const centre = Math.abs(parseFloat(line.style.left) - 50);
      if (centre > 36) ready = true;
      if (ready && centre < 8) {
        train.click();
        count++;
        ready = false;
      }
      if (count < 3) requestAnimationFrame(next);
      else resolve();
    }
    requestAnimationFrame(next);
  }), undefined, { timeout:8000 });
  assert.match(await frame.locator('dialog section p').innerText(),/Longer sprints for Jinny/);
  await press(/Buy the business/);
  assert.match(await frame.locator('dialog section p').innerText(),/Earn €24/);
  await press(/Back to Club/);
  await press(/Notebook/);
  await press(/Home & free roam/);
  await press(/Move to The Raval flat/);
  await press(/Move to The roof/);
  assert.match(await frame.locator('dialog h2').innerText(), /Gràcia/);
  await press(/Explore as my own character/);
  assert.equal(await frame.locator('body').getAttribute('data-paused'), 'false');
  assert.equal(await frame.locator('body').getAttribute('data-role'), '');
  await frame.locator('#journal').click();
  await press(/Resume as/);
  await press(/City runs/);
  await press(/Old town.*€8/);
  await press(/Start run/);
  await frame.locator('#deliver').click();
  await frame.locator('#journal').filter({hasText:/Stop 2.*Dos Passos/}).waitFor();
  await frame.locator('#exit').click();
  await page.locator('iframe').waitFor({state:'detached'});
  await page.reload();
  await frame.locator('#journal').filter({hasText:/Stop 2.*Dos Passos/}).waitFor();
  await frame.locator('#deliver').click();
  await frame.locator('#deliver').click();
  await press(/Express ·/);
  await frame.locator('#deliver').click();
  assert.match(await frame.locator('dialog h2').innerText(),/Express delivered/);
  await press(/Choose another route/);
  await press(/Courier gear/);
  await press(/Route book/);
  assert.match(await frame.locator('dialog section').innerText(),/Fitted/);
  await press(/City runs/);
  await press(/Old town.*€8/);
  await press(/Run in reverse/);
  await frame.locator('#journal').filter({hasText:/Stop 1.*Fil de Nit/}).waitFor();
  await frame.locator('#journal').click();
  await press(/Pause run/);
  await press(/City runs/);
  await press(/Resume Old town/);
  await frame.locator('#journal').filter({hasText:/Stop 1.*Fil de Nit/}).waitFor();
  console.log('Verified delivery, save and reload, express, route book, reverse order, pause and resume.');
  assert.deepEqual(errors, []);
  console.log('Passed arrival, switching, retry, exit, reload, all five Crema chapters, the airline ending, table service, a haircut, a gym session, property pricing, both home upgrades and free roam.');
} finally { await browser.close(); }
