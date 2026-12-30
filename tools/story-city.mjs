// Exercise the compiled game in the same kind of closed frame as the Arcade.
// The built files are served from memory by the browser fixture, never from a network.
import { coverPair, streetPhotos, streetLight, handlebars, pavement, driveThrough, snapshot, greeting } from './story-portraits.mjs';
import { openingStorage } from './story-storage.mjs';
import { chromium } from 'playwright-core';
import { resolve, sep } from 'node:path';
import { existsSync, writeFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';

const root = resolve('dist');
const browser = await chromium.launch({
  channel: 'chrome', headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ viewport: { width: 880, height: 600 }, reducedMotion: 'reduce' });
  page.setDefaultTimeout(90000);
  const errors = [];
  const files = new Map();
  page.on('request', request => {
    const path = new URL(request.url()).pathname;
    if (/^\/data-\w+\/(?:tx-|heads\/.*\.bin$)/.test(path))
      files.set(path,(files.get(path) || 0)+1);
  });
  await page.addInitScript(openingStorage);
  await page.addInitScript(() => {
    const milestones = window.milestones = {};
    window.MARK = name => {
      if (/^(map$|props|street art|stone |pavement|crowd|cloth|rider|lens|cells|preloaded|far city|looked|links |quick|programs|uploads |textures|prepared|submitted|drawn)/.test(name)) {
        milestones[name] = Math.round(performance.now());
        window.storageStage(name);
      }
    };
  });
  page.on('pageerror', e => { errors.push(e.message); console.error(e.message.slice(0, 240)); });
  page.on('console', m => { if ((m.type() === 'error' || m.text().includes('Shopkeeper unavailable')) && errors.length < 6) console.log(m.text().slice(0, 200)); });
  const shell = `<!doctype html><style>*{margin:0;border:0}</style><script>
    addEventListener('message', e => {
      if (e.data.source !== 'barca') return;
      if (e.data.type === 'load') e.source.postMessage({ source: 'arcade-save', data: null }, '*');
      if (e.data.type === 'save') {
        document.body.dataset.saved = String(e.data.data.length);
        for (const [, v] of JSON.parse(e.data.data)) {
          try {
            const story = JSON.parse(v)?.play?.story;
            if (story) document.body.dataset.focus = story.focus || '';
          } catch { /* Other keys can be plain text. */ }
        }
      }
    });
  </script><iframe width="880" height="600" sandbox="allow-scripts allow-pointer-lock" src="https://barca.test/index.html?light"></iframe>`;
  let interrupt = true;
  const entryAttempts = [], surfaces = new Map();
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'arcade.test') return route.fulfill({ contentType: 'text/html', body: shell });
    if (url.hostname === 'barca.test' && /^\/assets\/app-[\w-]+\.js$/.test(url.pathname)) {
      const retried = url.searchParams.get('retry') === '1';
      entryAttempts.push([interrupt,retried]);
      // First visit is offline throughout. On manual recovery the new
      // visit drops only the first entry request and one stone file.
      if (interrupt || !retried) return route.abort('internetdisconnected');
    }
    const stone = url.pathname.match(/^\/data-\w+\/stone\/(\d+-[01])\.webp$/);
    if (stone) {
      const key = stone[1], count = 1+(surfaces.get(key)||0);
      surfaces.set(key,count);
      if (key==='9-1' && count===1) return route.fulfill({status:503,headers:{'Access-Control-Allow-Origin':'*'}});
    }
    const path = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (url.hostname !== 'barca.test' || !path.startsWith(root + sep) || !existsSync(path)) return route.abort();
    return route.fulfill({ path, headers: { 'Access-Control-Allow-Origin': '*' } });
  });
  await page.goto('https://arcade.test/', { waitUntil: 'domcontentloaded' });
  const world = await page.waitForEvent('framenavigated', {
    predicate: f => f.url().startsWith('https://barca.test/'), timeout: 5000,
  }).catch(() => page.frames().find(f => f.url().startsWith('https://barca.test/')));
  assert.ok(world);
  const retry = world.getByRole('button', { name:'Restart in Light mode' });
  await retry.waitFor({ timeout: 25000 });
  assert.match(await world.locator('.city-stop').innerText(), /Check your connection/);
  assert.deepEqual(entryAttempts,[[true,false],[true,true]]);
  interrupt = false;
  await Promise.all([world.waitForURL(/recover=1/, {waitUntil:'domcontentloaded'}), retry.click()]);
  console.log('Requested a manual restart after the offline visit.');
  await world.waitForFunction(() => document.querySelector('.err') || window.LDN && document.querySelector('.missions:not(.off) .story-entry'), null, { timeout: 275000 });
  const failure = await world.locator('.err').allTextContents();
  assert.deepEqual(failure, []);
  assert.deepEqual(entryAttempts.slice(2),[[false,false],[false,true]]);
  assert.equal(surfaces.size,20);
  assert.equal(surfaces.get('9-1'),2);
  assert.equal([...surfaces.values()].reduce((a,b)=>a+b),21);
  console.log('Recovered the entry and one broken pavement download. Loaded all 20 street maps.');
  const opening = await world.evaluate(() => {
    const { sky, waiting, renderer, traffic, cells, finish } = window.LDN;
    const people = traffic.people.crowd;
    const { horizon, treeViews } = window.LDN.scene.userData;
    const dims = t => [t.image.width,t.image.height];
    const gl = renderer.getContext(), state = renderer.state, fb = gl.createFramebuffer();
    const trees = [];
    try {
      state.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
      for (const t of treeViews.maps) {
        const handle = renderer.properties.get(t).__webglTexture;
        const w=t.image.width>>4, h=t.image.height>>4;
        gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,handle,4);
        if(gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
          throw Error('Tree atlas mip is missing');
        const pixels = new Uint8Array(w*h*4);
        gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        trees.push([...dims(t),pixels.reduce((n,k,i)=>n+(i%4===3 && k>0),0)]);
      }
    } finally {
      state.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
      gl.deleteFramebuffer(fb);
    }
    return { trees, views:treeViews.views, kinds:treeViews.kinds,
      horizon:horizon.done, maps:Object.fromEntries(Object.entries(horizon.tex).map(([k,t])=>[k,dims(t)])),
      sun:horizon.srt.width, visible:sky.dome.visible && sky.dome.material.visible,
      queued:waiting.has(sky.dome.material), remaining:waiting.size,
      crowdReady:people.material.visible && !waiting.has(people.material) && !waiting.has(people.under.material),
      peak:cells.stats.peak, opening:cells.stats.opening, shared:finish.air === finish.mir,
      milestones:window.milestones, cast:people.bodies.length,
      depth:people.tex.map(t=>t.image.depth), atlas:people.atlas, slots:people.wardrobe.capacity,
      crowdBytes:people.tex.reduce((n,t)=>n+t.image.width*t.image.height*t.image.depth*4,0),
      cpuCopies:people.tex.filter(t=>t.image.data!=null).length,
      uploads:people.maps.map(m=>[m.ready,m.bytes,m.queue.length]),
      streetSize:window.LDN.roadMaps.map(t=>[t.image.width,t.image.height,t.image.depth]),
      portraitBytes:Math.max(...people.bodies.map(b=>b.portrait?.a.byteLength || 0)),
      outfits:people.bodies.filter(b=>b.a === null && b.x === null && b.expand).length,
      crowdPixels:people.tex.map(t=>t.image.width),
      startupMs:Math.round(performance.now()), lost:renderer.getContext().isContextLost() };
  });
  console.log('Opening sky',JSON.stringify(opening));
  const storage = await world.evaluate(()=>window.requestedStorage);
  console.log('WebGL storage in MiB', JSON.stringify(storage));
  assert.ok(storage.peak>0 && storage.totals.Texture>0 && storage.totals.Buffer>0);
  assert.ok(opening.horizon);
  assert.equal(opening.sun,2048);
  assert.deepEqual(opening.maps,{fine:[2560,2652],road:[5120,5300],coarse:[2048,1892],light:[2048,1892]});
  assert.equal(opening.views,9*opening.kinds);
  assert.equal(opening.trees.length,2);
  for (const [w,h,n] of opening.trees) {
    assert.deepEqual([w,h],[2048,1920]);
    assert.ok(n>200,'Empty tree atlas');
  }
  console.log('Opening surfaces and heads',files.size,'duplicates',[...files].filter(([,n])=>n>1));
  assert.ok(files.size>1);
  assert.deepEqual([...files].filter(([,n])=>n>1),[]);
  assert.equal(opening.cast,29);
  assert.deepEqual(opening.crowdPixels,[1024,1024]);
  assert.equal(opening.outfits,opening.cast);
  assert.equal(opening.slots,32);
  assert.equal(opening.portraitBytes,1024*1024*4);
  assert.deepEqual(opening.atlas,{tiles:16,close:4,faces:20,depth:26});
  assert.deepEqual(opening.depth,[26,26]);
  assert.equal(opening.crowdBytes,208*1024*1024);
  assert.equal(opening.cpuCopies,0);
  assert.deepEqual(opening.uploads,Array(2).fill([true,53*1024*1024,0]));
  assert.deepEqual(opening.streetSize,[[1024,1024,10],[1024,1024,10]]);
  const times = opening.milestones;
  assert.ok(times['stone files 10']>=times.map);
  assert.ok(times['stone storage']>=times['stone files 10']);
  for (const n of [2,4,6,8,10]) assert.ok(times['stone pair '+n]>=times['stone storage']);
  assert.ok(times.pavement>=times['stone pair 10'] && times.pavement>=times['street art']);
  assert.ok(opening.milestones.cloth>=opening.milestones.crowd);
  assert.ok(times.lens>=times.rider && times.lens<=times.looked);
  const groups = Object.keys(times).join('\n').match(/links (\d+) objects in (\d+) batches/);
  assert.ok(groups && +groups[1]>+groups[2] && +groups[2]>3);
  assert.ok(times['links 25%']>=times.looked && times['links 50%']>=times['links 25%']);
  assert.ok(times['links 75%']>=times['links 50%'] && times.programs>=times['links 75%']);
  assert.ok(times.textures>=times.programs && times.prepared>=times.textures);
  assert.ok(times.drawn>=times.submitted && times.submitted>=times.prepared);
  assert.ok(opening.visible && opening.crowdReady && !opening.queued && !opening.lost);
  assert.ok(opening.peak > 0 && opening.peak <= 2 && opening.opening > 0 && opening.opening <= 4 && opening.shared);
  console.log('The compiled light city rendered its mission panel.');
  await world.locator('.barca-story[open]').waitFor();
  console.log('The first desktop session opened One-way ticket automatically.');
  const pick = name => world.getByRole('button', { name }).click();
  await world.locator('.barca-story[open] header img').evaluate(img => img.decode());
  const paint = () => world.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
  await paint();
  await snapshot(page, 'Arrival');
  await handlebars(world);
  await world.evaluate(() => window.LDN.A.when('noon'));
  await pick(/Start as Karl/);
  await pick(/Find Hostal Duna/);
  await world.locator('.barca-story').waitFor({state:'hidden',timeout:145000});
  assert.equal(await world.evaluate(() => window.LDN.bike.hero.look.person),'m12');
  const start = await world.evaluate(async () => {
    const { walk, play, streets } = window.LDN;
    const target = play.missions.story.street.target;
    for (let i = 0; i < 12; i++) {
      const yaw = i * Math.PI / 6;
      const point = d => ({ x: target.x - Math.sin(yaw) * d, z: target.z + Math.cos(yaw) * d });
      if ([1, 1.5, 2, 2.5, 3, 3.5, 4].some(d =>
        streets.resolve(point(d), .42) || streets.bumpPosts(point(d), .42))) continue;
      const p = point(4);
      await walk.set(p.x, p.z, yaw);
      return p;
    }
  });
  assert.ok(start);
  await world.waitForFunction(() => window.LDN.play.missions.available() && window.LDN.play.mode() === 'foot');
  await world.evaluate(() => window.LDN.walk.canvas.focus());
  await page.keyboard.down('KeyW');
  let movement;
  try {
    // Advance the game's own simulation while the real key is down. On CPU
    // rendering a single painted frame may take several seconds.
    movement = await world.evaluate(({ x, z }) => {
      const { K, walk, play, step } = window.LDN;
      const held = !!K.go;
      step(1);
      const p = walk.foot.pos;
      const result = { held, metres: Math.hypot(p.x - x, p.z - z), mode: play.mode(),
        state: play.missions.story.street.status, speed: walk.foot.v };
      // Keep other simulation frames out of the gap between the last stride and keyup.
      window.LDN.hold(true);
      return result;
    }, start);
  } finally {
    await page.keyboard.up('KeyW');
    await world.evaluate(() => window.LDN.hold(false));
  }
  console.log('Walk to the door', movement);
  assert.ok(movement.held && movement.metres > .6);
  assert.equal(movement.mode, 'foot');
  assert.equal(movement.state, '');
  const atDoor = await world.evaluate(() => {
    const { walk, play, step } = window.LDN;
    const m = play.missions;
    step(.38);
    const ask = walk.foot.ask.open;
    // A passing stranger can start an unrelated conversation. Dismiss that prompt before checking in.
    if (ask) { walk.foot.ask.close(); step(.2); }
    walk.canvas.focus();
    return { available:m.available(), busy:walk.busy(), mode:play.mode(), ask:!!ask,
      prompt:!!walk.foot.ask.open, away:!!walk.foot.away, hidden:m.panel.classList.contains('off'),
      dialog:m.story.dialog.open, direction:m.story.street.status, left:play.left, jobs:!!play.game.job,
      day:play.day.on, chase:!!play.drive.chase.state, race:!!play.drive.races.state, taxi:!!play.drive.taxi.on,
      runs:!!play.runs.now, snatch:!!play.snatch?.run.on };
  });
  console.log('Hostel doorstep',atDoor);
  if (!atDoor.available || atDoor.direction) {
    await snapshot(page,'Doorstep');
    await world.waitForFunction(() => window.LDN.play.missions.available() && !window.LDN.play.missions.story.street.status,null,{timeout:150000});
  }
  await page.keyboard.press('Digit0');
  const checkIn = await world.evaluate(() => {
    const m = window.LDN.play.missions;
    return { available: m.available(), open: m.story.dialog.open, mode: window.LDN.play.mode(),
      intro: m.story.s.intro, title: m.story.dialog.querySelector('h2')?.textContent,
      status: m.story.street.step && m.story.street.status, target: document.activeElement.tagName };
  });
  console.log('Journal after 0', checkIn);
  assert.ok(checkIn.open && checkIn.intro === 3);
  await pick(/Crema Alta/);
  await pick(/Take the job/);
  await page.keyboard.press('Escape');
  await world.waitForFunction(() => window.LDN.play.saved.story?.focus === 'crema' &&
    window.LDN.gps.blips.get('story-contact')?.label === 'Eli');
  await page.waitForFunction(() => document.body.dataset.focus === 'crema' && Number(document.body.dataset.saved) > 0);
  assert.ok(Number(await page.locator('body').getAttribute('data-saved')) < 200000);
  const journal = world.locator('.missions > button[aria-expanded]');
  await world.locator('#ui.story-hud .missions:not(.off)').waitFor();
  assert.equal(await journal.getAttribute('aria-expanded'),'false');
  await journal.click();
  assert.ok(await world.locator('.missions ol').isVisible());
  await journal.click();
  assert.ok(!await world.locator('.missions ol').isVisible());
  await snapshot(page, 'Barcelona');
  await streetLight(world);
  await pavement(world);
  const reopen = async () => {
    const button = world.locator('.story-entry');
    if (await button.isVisible() && !await button.evaluate(b => b.parentElement.inert || b.parentElement.classList.contains('off'))) {
      await button.click();
    } else {
      await world.evaluate(() => window.LDN.walk.canvas.focus());
      await page.keyboard.press('Digit0');
    }
  };
  const Karl = await streetPhotos(page, world, 'Karl', 'm12');
  await world.waitForFunction(() => window.LDN.play.missions.available());
  await reopen();
  await pick(/Switch to Jinny/);
  await page.keyboard.press('Escape');
  await world.waitForFunction(() => window.LDN.play.saved.story.actor === 1 && !window.LDN.play.missions.story.dialog.open);
  const Jinny = await streetPhotos(page, world, 'Jinny', 'fp2');
  await world.waitForFunction(() => window.LDN.play.missions.available());
  await reopen();
  await pick(/Shops & training/);
  await paint();
  await snapshot(page, 'Shops');
  await pick(/Gema Studio/);
  await world.waitForFunction(() => window.LDN.play.missions.story.street.step?.shop === 'gema');
  const entrance = await world.evaluate(async () => {
    const { walk, play } = window.LDN;
    const street = play.missions.story.street;
    const target = street.target;
    await walk.set(target.x,target.z,0);
    walk.foot.land(null,walk.foot.pos.x,walk.foot.pos.z,undefined,0);
    walk.foot.stand();
    street.frontage();
    return { ground:play.streets.surface(target.x,target.z), sign:street.board?.id };
  });
  console.log('Gema Studio entrance', entrance);
  await world.waitForFunction(() => window.LDN.play.missions.story.street.board?.id === 'gema',null,{timeout:65000});
  const board = await world.evaluate(() => {
    const { play, finish, camera, scene, sky, renderer } = window.LDN;
    const root = play.missions.story.street.board.root, p = root.position;
    const a = root.rotation.y + .14, lens = camera.clone();
    lens.fov = 34;
    lens.near = 1.77;
    lens.position.set(p.x + Math.sin(a)*2.65,p.y+1.12,p.z + Math.cos(a)*2.65);
    lens.lookAt(p.x,p.y+.64,p.z);
    lens.updateProjectionMatrix();
    lens.updateMatrixWorld();
    finish.blank = true;
    finish.render(scene,lens,sky.exposure);
    finish.blank = true;
    return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1];
  });
  writeFileSync('story-views/Sign.jpg',Buffer.from(board,'base64'));
  await world.waitForFunction(() => window.LDN.play.missions.available() && !window.LDN.play.missions.story.street.status);
  await reopen();
  // Deliver real keyboard events, then advance the game clock deterministically on software WebGL.
  async function moveInside(key,goal) {
    await page.keyboard.down(key);
    const result = await world.evaluate(({key,goal}) => {
      const room = window.LDN.play.missions.story.room;
      if (!room?.held.has(key)) throw Error('Room missed ' + key);
      for (let i=0;i<180 && !room.closed;i++) {
        if (goal==='inside' && room.z<=2.4 || goal==='side' && room.x<=-.8 || goal==='use' && room.near) break;
        room.move(1/30);
      }
      room.held.clear();
      if (!room.closed) { room.move(.025); room.render(); }
      return { crossed:!!room.crossed, closed:!!room.closed, service:room.near, z:room.z };
    },{key,goal});
    await page.keyboard.up(key);
    return result;
  }
  async function walkIn(id,photo,title) {
    await world.locator('.story-interior[data-place="'+id+'"]').waitFor({timeout:50000});
    const staff = await world.evaluate(async () => {
      const room = window.LDN.play.missions.story.room;
      await room.welcome;
      window.LDN.walk.canvas.focus();
      return room.staff?.root.parent === room.scene;
    });
    assert.ok(staff,'Missing shopkeeper at '+title);
    const inside = await moveInside('KeyW','inside');
    assert.ok(inside.crossed && inside.z < 2.5 && !inside.closed,JSON.stringify(inside));
    await paint();
    await paint();
    await snapshot(page,photo);
    if (['tall','gema'].includes(id)) {
      const view = await world.evaluate(() => {
        const { play, finish, renderer } = window.LDN;
        return { reflections:play.missions.story.room.room.reflection.frames,
          width:finish.inner.x,height:finish.inner.y,calls:renderer.info.render.calls };
      });
      console.log('Mirrors',title,JSON.stringify(view));
      assert.ok(view.reflections>=2 && view.width >= 880 && view.height >= 600);
    }
    if (id === 'club') await greeting(page,world);
    if (!['club','gel','hotel'].includes(id)) await moveInside('KeyA','side');
    const at = await moveInside('KeyW','use');
    assert.ok(at.service,JSON.stringify(at));
    await page.keyboard.press('KeyE');
    await world.locator('dialog h2').filter({hasText:title}).waitFor();
    await world.locator('dialog .counter-photo canvas').waitFor();
    if (['gema','club'].includes(id)) { await paint(); await snapshot(page,photo+'-desk'); }
    console.log('Entered',title,'and used',at.service);
  }
  await walkIn('gema','Gema-Studio','Gema Studio');
  await pick(/Copper/);
  await world.locator('dialog .story-mirror[data-ready]').waitFor();
  await paint();
  await snapshot(page, 'Salon');
  await pick(/Rotate right/);
  await pick(/Change mirror zoom/);
  await paint();
  await snapshot(page,'Fitting');
  await pick(/Try something else/);
  await world.waitForFunction(() => window.LDN.play.wardrobe.role.dye === 0);
  await pick(/Copper/);
  await world.locator('dialog .story-mirror[data-ready]').waitFor();
  await pick(/Buy & wear/);
  const salon = await world.evaluate(async () => {
    const { play, bike, renderer } = window.LDN;
    await play.wardrobe.done;
    const gl = renderer.getContext();
    const problems = renderer.info.programs.filter(p => p.program && !gl.getProgramParameter(p.program, gl.LINK_STATUS)).map(p => p.name);
    const s = play.missions.story.s;
    return { euros:s.euros, copper:s.closets[1].worn.dye, tint:bike.hero.face.h.parts.skin.material.uniforms.uDye.value.x, problems };
  });
  console.log('Salon',salon);
  assert.deepEqual(salon,{ euros:9, copper:'copper', tint:1.45, problems:[] });
  const before = await world.evaluate(() => {
    const {x,z} = window.LDN.walk.foot.pos;
    return {x,z};
  });
  await page.keyboard.press('Escape');
  await world.locator('.story-interior[data-place="gema"]').waitFor();
  assert.ok((await moveInside('KeyS','exit')).closed);
  const after = await world.evaluate(() => {
    const {walk,play} = window.LDN, {x,z} = walk.foot.pos;
    return {x,z,shop:play.missions.story.s.shop, room:!!play.missions.story.room };
  });
  assert.equal(after.shop,null);
  assert.ok(!after.room && Math.hypot(after.x-before.x,after.z-before.z)<.1);
  // Reuse the loaded pavement for the other thresholds. Each room uses its real geometry and controls.
  await world.evaluate(() => window.LDN.play.missions.story.board());
  for (const [id,photo,title] of [
    ['fil','Clothes','Fil de Nit'],['ring','Gym','Club Llevant'],['tall','Barbers','Tall Barbers'],
    ['club','Crema-Alta','Crema Alta'],['soles','Shoes','Dos Passos'],
    ['drap','Tailor','Drap Atelier'],['lens','Optics','Llum Òptica'],['ferro','Ferro','Ferro Yard'],
    ['gel','Gelat','Lluna Gelat'],['hotel','Claror','Hotel Claror'],
  ]) {
    await world.evaluate(id => {
      const street = window.LDN.play.missions.story.street;
      const {x,z} = street.pos;
      street.doors.set(id,{x,z});
    },id);
    await pick(/Shops & training/);
    if (['club','drap','lens','ferro','gel','hotel'].includes(id)) await pick(/More places/);
    await pick(title);
    await walkIn(id,photo,title);
    await pick(/Notebook/);
  }
  // Start far from the first address. Place the player on the actual first
  // street, then leave the controls to the running game for the complete hold.
  await pick(/City runs/);
  await snapshot(page,'Dispatch');
  await pick(/Old town.*€8/);
  await snapshot(page,'Route');
  await pick(/Start run/);
  await world.waitForFunction(()=>window.LDN.play.missions.story.meter?.armed);
  const oldCash = await world.evaluate(async () => {
    const {walk,play} = window.LDN, b=play.missions.story;
    const {x,z}=b.street.target, before=b.s.euros;
    await walk.set(x,z,0);
    walk.foot.land(null,x,z,undefined,0);
    walk.foot.stand();
    return before;
  });
  await world.waitForFunction(()=>window.LDN.play.missions.story.s.courier.run?.index===1,null,{timeout:160000});
  const firstDrop = await world.evaluate(()=>{
    const b=window.LDN.play.missions.story;
    return { euros:b.s.euros, clean:b.s.courier.run.clean, next:b.street.step.id };
  });
  console.log('City delivery',JSON.stringify(firstDrop));
  assert.deepEqual(firstDrop,{euros:oldCash+12,clean:1,next:'soles'});
  // Let the browser present the account and street changes together.
  await world.locator('.story-entry').filter({hasText:'Dos Passos'}).waitFor();
  await paint();
  await snapshot(page,'Delivery');
  await reopen();
  await pick(/Pause run/);
  await world.locator('.barca-story[open]').waitFor();
  await driveThrough(page, world);
  assert.deepEqual(await world.evaluate(() => {
    const {renderer} = window.LDN, gl = renderer.getContext();
    return renderer.info.programs.filter(p => p.program && !gl.getProgramParameter(p.program, gl.LINK_STATUS)).map(p=>p.name);
  }),[]);
  assert.deepEqual(errors, []);
  console.log('Verified the actual story button, walking keys, journal shortcut, hotel check-in, first contact, map and save bridge.');
  await world.evaluate(() => {
    window.LDN.hold(true);
    window.LDN.renderer.getContext().getExtension('WEBGL_lose_context').loseContext();
  });
  await retry.waitFor({ timeout:45000 });
  assert.match(await world.locator('.city-stop').innerText(), /graphics connection/);
  assert.equal(await world.locator('.city-stop').count(),1);
  console.log('Lost graphics context offered a restart without reloading.');
  // The cover check builds a separate page. Free the city compositor first.
  await page.close();
  await coverPair(browser, { Karl, Jinny });
  console.log('Checked both story outfits on the street and on the game cover.');
} finally { await browser.close(); }
