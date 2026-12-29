// Capture the real player's wardrobe, the cover selector and the compiled street.
// This runs only inside the browser check. No extra work in the game.
import { strict as assert } from 'node:assert';
import { build } from 'vite';
import { resolve, sep } from 'node:path';
import { existsSync } from 'node:fs';

const jpeg = name => ({ path: 'story-views/' + name + '.jpg', type: 'jpeg', quality: 94 });

export async function coverPair(browser, people) {
  const bundle = await build({
    configFile: false, publicDir: false, logLevel: 'error',
    build: { write: false, lib: { entry: 'src/cover/person.js', name: 'BarcaCover', formats: ['iife'] } },
  });
  const js = (Array.isArray(bundle) ? bundle[0] : bundle).output.find(item => item.type === 'chunk').code;
  const page = await browser.newPage({ viewport: { width: 1444, height: 900 } });
  const root = resolve('dist/cover');
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname !== 'barca.test') return route.abort();
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: `<!doctype html>
      <style>
        body { margin:0; display:flex; gap:4px; background:#14191c; color:white; font: bold 22px Arial,sans-serif }
        section { position:relative; overflow:hidden; width:720px; height:900px }
        canvas, img { position:absolute; width:1728px; height:972px; left:-676px; top:-54px }
        header { position:absolute; left:0; top:0; padding:32px; width:100%; height:152px; background:linear-gradient(#0b1015af,transparent) }
        b { font-size:50px; letter-spacing:-2px } small { display:block; font-size:14px; letter-spacing:3px; margin-bottom:5px }
      </style><body>` });
    if (!url.pathname.startsWith('/cover/')) return route.abort();
    const path = resolve(root, url.pathname.slice(7));
    return path.startsWith(root + sep) && existsSync(path) ? route.fulfill({ path }) : route.abort();
  });
  await page.goto('https://barca.test/');
  await page.addScriptTag({ content: js });
  await page.evaluate(async people => {
    for (const [name, outfit] of Object.entries(people)) {
      const section = document.createElement('section');
      section.innerHTML = '<img src="./cover/bike.webp"><canvas></canvas><header><small>BARCA</small><b></b></header>';
      section.querySelector('b').textContent = name;
      document.body.append(section);
      const canvas = section.querySelector('canvas');
      await section.querySelector('img').decode();
      await BarcaCover.dressCover(canvas, 'bike', outfit, 'bicing');
      if (canvas.width !== 1920 || canvas.style.opacity !== '1') throw Error('Missing cover outfit for ' + name);
    }
  }, people);
  await page.screenshot(jpeg('Karl-and-Jinny'));
  await page.close();
}

export async function streetPhotos(page, world, name, id) {
  const look = await world.evaluate(async () => {
    const { play, bike } = window.LDN;
    await play.wardrobe.done;
    return { person: bike.hero.look.person, outfit: play.wardrobe.role };
  });
  assert.equal(look.person, id);
  assert.equal(look.outfit.person, id);
  const hidden = await world.addStyleTag({ content: '#ui, .story-pin { visibility: hidden !important }' });
  try {
    await world.evaluate(() => {
      const { hold, walk, step } = window.LDN;
      hold(true);
      walk.foot.view = true;
      step(.75);
    });
    for (const portrait of [false, true]) {
      await world.evaluate(portrait => {
        const { bike, walk, camera, scene, finish, sky, renderer } = window.LDN;
        const hero = bike.hero;
        hero.eyes(false);
        hero.show(true);
        const p = hero.root.position, a = walk.foot.yaw + (portrait ? .28 : -.24);
        const dist = portrait ? 1.55 : 3.5;
        camera.position.set(p.x + Math.sin(a) * dist, p.y + (portrait ? 1.58 : 1.05), p.z - Math.cos(a) * dist);
        camera.fov = portrait ? 28 : 35;
        camera.updateProjectionMatrix();
        camera.lookAt(p.x, p.y + (portrait ? 1.45 : .89), p.z);
        camera.updateMatrixWorld();
        renderer.info.reset();
        finish.render(scene, camera, sky.exposure);
      }, portrait);
      await page.screenshot(jpeg(name + (portrait ? '-close' : '-street')));
    }
  } finally {
    await hidden.evaluate(node => node.remove());
    await world.evaluate(() => window.LDN.hold(false));
  }
  return look.outfit;
}

export const snapshot = (page, name) => page.screenshot(jpeg(name));
