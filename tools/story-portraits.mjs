// Capture the real player's wardrobe, the cover selector and the compiled street.
// This runs only inside the browser check. No extra work in the game.
import { strict as assert } from 'node:assert';
import { build } from 'vite';
import { resolve, sep } from 'node:path';
import { existsSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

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
  await page.screenshot({...jpeg('Karl-and-Jinny'),timeout:90000});
  await page.close();
}

// Same pavement and lens, using the shipping day clock, rain, city and player.
// SwiftShader readback times include the GPU fence. They are not a desktop FPS estimate.
export async function streetLight(world) {
  const prior = await world.evaluate(() => {
    const { hold, walk, step, camera, sky, ui, play } = window.LDN;
    hold(true);
    const prev = { view:walk.foot.view, clock:ui.saved.clock, rain:ui.saved.rain, key:sky.key };
    walk.foot.view = true;
    step(.4);
    camera.updateMatrixWorld();
    return { ...prev, street:play.mode() };
  });
  const samples = [];
  try {
    assert.equal(prior.street,'foot');
    for (const [label,hour,rain] of [['Midday','noon',0],['Evening','golden',0],['Night','night',0],['Rain','night',1]]) {
      const result = await world.evaluate(({hour,rain}) => {
        const { renderer:r, finish, camera, scene, sky, step, ui, play } = window.LDN;
        ui.saved.rain = rain;
        play.day.choose(hour);
        play.day.look(true);
        sky.set(hour,rain);
        step(.33);
        const lens = camera.clone();
        lens.rotation.x += .096;
        lens.updateMatrixWorld();
        const gl = r.getContext(), pixel = new Uint8Array(4);
        finish.blank = finish.fresh = true;
        finish.render(scene,lens,sky.exposure);
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        // Compare feature cost on this runner, with the same assets and
        // motion frozen. Exclude first-frame shader compilation from both.
        let withoutBounceMs=null;
        if(hour==='noon' || rain) {
          finish.indirect=false;
          try {
            const start=performance.now();
            finish.render(scene,lens,sky.exposure);
            gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
            withoutBounceMs=Math.round(performance.now()-start);
          } finally { finish.indirect=true; }
        }
        r.info.reset();
        const t = performance.now();
        finish.render(scene,lens,sky.exposure);
        gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
        const ms = Math.round(performance.now()-t);
        return { ms, withoutBounceMs, calls:r.info.render.calls, triangles:r.info.render.triangles,
          people:window.LDN.traffic.people.p.length, crowdDraws:window.LDN.traffic.people.crowd.main.n,
          bounceMs:finish.lightBudget.ms, ground:finish.contactKind, bounce:finish.mJoin.uniforms.indirectOn.value, taps:finish.mBounce.uniforms.taps.value,
          programs:r.info.programs.length, waiting:window.LDN.waiting.size, wet:sky.wet, fabric:window.LDN.traffic.people.crowd.moisture.value,
          drops:sky.rain.visible && sky.rain.material.visible && !window.LDN.waiting.has(sky.rain.material),
          reflection:finish.mJoin.uniforms.gloss.value, sky:sky.dome.material.visible && sky.dome.visible, lost:gl.isContextLost(),
          photo:r.domElement.toDataURL('image/jpeg',.965).split(',')[1] };
      },{hour,rain});
      const { photo, ...stats } = result;
      const frame = Buffer.from(photo,'base64');
      writeFileSync(jpeg('Gran-Via-'+label).path,frame);
      const { data } = await sharp(frame).resize(1,1,{ fit:'fill' }).removeAlpha().raw().toBuffer({resolveWithObject:true});
      const mean = Array.from(data);
      console.log('Gran Via',label,JSON.stringify({ ...stats,mean }));
      assert.ok(stats.sky && !stats.lost && stats.calls && stats.triangles);
      assert.equal(stats.wet,rain);
      assert.equal(stats.ground,1);
      assert.equal(stats.bounce,1);
      assert.ok(stats.taps>=4 && stats.taps<=16 && !(stats.taps%2));
      if (rain) {
        assert.ok(stats.drops && stats.reflection,'Rain and pavement reflections must both render');
        assert.ok(stats.fabric>0 && stats.fabric<=1);
      }
      samples.push(mean);
    }
    assert.ok(samples[0].some((value,i) => Math.abs(value-samples[2][i])>14),'Day and night should look different');
  } finally {
    await world.evaluate(({ view, rain, clock, key }) => {
      const { hold, walk, step, play, sky, ui, finish } = window.LDN;
      try {
        walk.foot.view = view;
        ui.saved.rain = rain;
        play.day.choose(clock);
        play.day.look(true);
        sky.set(key,+rain);
        step(.25);
        finish.blank = finish.fresh = true;
      } finally { hold(false); }
    },prior);
  }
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
    const origin = await world.evaluate(() => {
      const { hold, walk, step, finish, camera } = window.LDN;
      finish.resize(1056,720,0,880,600);
      hold(true);
      walk.foot.view = true;
      step(.75);
      const { x,z } = walk.foot.pos;
      return { x,z, yaw:walk.foot.yaw, near:camera.near, far:camera.far };
    });
    for (const portrait of [false, true]) {
      const frame = await world.evaluate(portrait => {
        const { bike, walk, camera, scene, finish, sky, renderer } = window.LDN;
        const hero = bike.hero;
        hero.eyes(false);
        hero.show(true);
        const p = hero.root.position, a = walk.foot.yaw + (portrait ? .14 : -.24);
        const dist = portrait ? 1.3 : 3.5;
        const face = hero.face.h.middle();
        camera.position.set(p.x + Math.sin(a) * dist, portrait ? face.y : p.y + 1.05, p.z - Math.cos(a) * dist);
        camera.near = dist - (portrait ? .41 : .67);
        camera.fov = portrait ? 28 : 35;
        camera.userData.studio = true;
        camera.updateProjectionMatrix();
        if (portrait) camera.lookAt(face.x,face.y-.057,face.z);
        else camera.lookAt(p.x,p.y+.89,p.z);
        camera.updateMatrixWorld();
        renderer.info.reset();
        finish.blank = true;
        finish.render(scene, camera, sky.exposure);
        if (portrait) finish.render(scene, camera, sky.exposure);
        delete camera.userData.studio;
        return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1];
      }, portrait);
      const pixels = Buffer.from(frame,'base64');
      writeFileSync(jpeg(name + (portrait ? '-close' : '-street')).path,pixels);
      if (portrait && name === 'Karl') {
        // With the fixed 880 by 600 lens, a bright copper seam used to
        // run across the hairline. Ignore isolated highlights and count
        // only columns containing at least two warm, bright samples.
        const width=88, height=28;
        const strip = await sharp(pixels).extract({left:384,top:172,width,height})
          .removeAlpha().raw().toBuffer();
        let columns=0;
        for (let x=0;x<width;x++) {
          let count=0;
          for (let y=0;y<height;y++) {
            const i=(y*width+x)*3;
            if (strip[i]>136 && strip[i]-strip[i+1]>55 && strip[i+1]-strip[i+2]>10) count++;
          }
          if (count>=2) columns++;
        }
        console.log('Karl hairline',columns,'of',width,'columns with warm highlights');
        assert.ok(columns<width*.20,'Bright line across the hairline');
      }
    }
    const maps = await world.evaluate(() => {
      const {renderer,bike} = window.LDN;
      const {paper} = bike.hero.face.h;
      return paper.targets.map(target=>{
        const {width,height} = target;
        const pixels = new Uint8Array(4 * width * height);
        renderer.readRenderTargetPixels(target,0,0,width,height,pixels);
        let textured = 0;
        for(let i=0;i<pixels.length;i+=4)
          if (pixels[i+2] > 4 && pixels[i+2] < 248 &&
              (Math.abs(pixels[i]-128)>5 || Math.abs(pixels[i+1]-128)>5)) textured++;
        return [width,height,textured];
      });
    });
    console.log(name,'skin maps',JSON.stringify(maps));
    assert.deepEqual(maps.map(m=>m.slice(0,2)),[[2048,2048],[1024,1024]]);
    assert.ok(maps.every(m=>m[2]>500));
    // Hold motion and exposure fixed. Compare two composites of exactly
    // the same buffers before temporal filtering or JPEG encoding.
    const light = await world.evaluate(() => {
      const { bike, renderer:r, finish:f } = window.LDN;
      const gl=r.getContext(), previous=r.getRenderTarget(), pass=f.mJoin;
      const enabled=pass.uniforms.indirectOn.value;
      const { width,height }=f.out;
      const a=new Uint8Array(width*height*4), b=new Uint8Array(a.length);
      const read=(flag,buffer)=>{
        f.draw(pass,f.out,{indirectOn:flag});
        r.readRenderTargetPixels(f.out,0,0,width,height,buffer);
      };
      try {
        // Motion blur can reuse the raw buffer after composition.
        f.draw(f.mBounce,f.a);
        read(0,a);
        read(1,b);
      } finally {
        pass.uniforms.indirectOn.value=enabled;
        r.setRenderTarget(previous);
      }
      let brighter=0,darker=0,delta=0;
      for(let i=0;i<a.length;i+=4) {
        const d=b[i]+b[i+1]+b[i+2]-a[i]-a[i+1]-a[i+2];
        if(d>0) brighter++;
        if(d<0) darker++;
        delta+=Math.abs(d);
      }
      const {skin,hair}=bike.hero.face.h.parts;
      const field=skin.geometry.getAttribute('aGroom');
      let roots=0,depth=0;
      if(field) for(let i=0;i<field.array.length;i+=4) {
        if(field.array[i]>0) roots++;
        if(field.array[i+1]>0) depth++;
      }
      const linked=r.info.programs.filter(p=>p.program && gl.getProgramParameter(p.program,gl.LINK_STATUS));
      const groomShaders=linked.filter(p=>gl.getAttribLocation(p.program,'aGroom')>=0).length;
      const linkErrors = [];
      for (const part of [skin,hair]) {
        if (!part) continue;
        const program = r.properties.get(part.material).currentProgram?.program;
        if (!program || gl.getProgramParameter(program,gl.LINK_STATUS)) continue;
        const shaders = gl.getAttachedShaders(program) || [];
        linkErrors.push({
          part:part === skin ? 'skin' : 'hair',
          program:gl.getProgramInfoLog(program),
          shaders:shaders.map(shader=>gl.getShaderInfoLog(shader)).filter(Boolean)
        });
      }
      return { webgl2:gl instanceof WebGL2RenderingContext,enabled,brighter,darker,delta,linkErrors,
        cards:!!hair,roots,depth,groomShaders,normalized:field?.normalized, lost:gl.isContextLost() };
    });
    console.log(name,'light',JSON.stringify(light));
    assert.ok(light.webgl2 && light.enabled && light.delta>100 && !light.lost);
    assert.deepEqual(light.linkErrors,[]);
    if(name==='Jinny') assert.ok(light.cards);
    if(light.cards) assert.ok(light.roots && light.depth && light.groomShaders && light.normalized);
    const eyes = await world.evaluate(() => {
      const { bike, camera, scene, finish, sky, renderer:r } = window.LDN;
      const h=bike.hero.face.h, gl=r.getContext();
      const programs=h.eyes.balls.map(b=>r.properties.get(b.material).currentProgram?.program);
      const linked=programs.every(p=>p && gl.getProgramParameter(p,gl.LINK_STATUS) &&
        gl.getUniformLocation(p,'uDaylight')!==null);
      // A closer view of the same expression with the real street light.
      const lens=camera.clone(), face=h.middle();
      lens.fov=8;
      lens.lookAt(face.x,face.y,face.z);
      lens.updateProjectionMatrix();
      lens.updateMatrixWorld();
      lens.userData.studio=true;
      const curls=bike.hero.face.coils, original=curls?.onBeforeRender;
      let draws=0;
      if(curls) curls.onBeforeRender=()=>draws++;
      finish.blank=true;
      try { finish.render(scene,lens,sky.exposure); }
      finally { if(curls) curls.onBeforeRender=original; }
      const photo=r.domElement.toDataURL('image/jpeg',.97).split(',')[1];
      const program=curls && r.properties.get(curls.material).currentProgram?.program;
      const crown=curls && {
        draws, vertices:curls.geometry.attributes.position.count,
        triangles:curls.geometry.index.count/3,
        linked:!!program && gl.getProgramParameter(program,gl.LINK_STATUS) &&
          gl.getAttribLocation(program,'aCoil')>=0,
        rig:curls.skeleton===h.parts.hair.skeleton,
        shared:curls.material===h.parts.hair.material
      };
      const saved=h.aim;
      function separation(d) {
        const point=face.clone().set(0,0,-d).applyMatrix4(h.skull.matrixWorld);
        h.look(point).tick();
        const turns=h.eyes.balls.map(b=>{
          const front=face.clone().set(0,0,-1).applyQuaternion(b.quaternion);
          return -Math.sign(b.position.x)*front.x;
        });
        return Math.min(...turns);
      }
      try {
        return {photo,linked,crown,near:separation(.8),far:separation(4),
          daylight:h.eyes.balls[0].material.uniforms.uDaylight.value};
      } finally {
        h.look(...(saved || [null])).tick();
        finish.blank=true;
      }
    });
    const {photo:eyePhoto,...fixation}=eyes;
    writeFileSync(jpeg(name+'-eyes').path,Buffer.from(eyePhoto,'base64'));
    console.log(name,'eye focus',JSON.stringify(fixation));
    assert.ok(eyes.linked && eyes.near>eyes.far*3 && eyes.far>0);
    assert.ok(eyes.daylight>0 && eyes.daylight<=1);
    if (name==='Jinny') {
      assert.ok(eyes.crown?.draws>0 && eyes.crown.linked && eyes.crown.rig && eyes.crown.shared);
      assert.ok(eyes.crown.vertices>5000 && eyes.crown.vertices<65535);
      // Keep the lens, pose and lighting fixed while separating the
      // scanned head, the original hair cards and the fitted curls.
      for (const view of ['curls', 'side']) {
        const layers=await world.evaluate(view=>{
          const { bike, walk, camera, scene, finish, sky, renderer:r }=window.LDN;
          const { h, coils }=bike.hero.face, cards=h.parts.hair;
          const face=h.middle(), lens=camera.clone();
          if (view==='side') {
            const p=bike.hero.root.position, a=walk.foot.yaw-.92;
            lens.position.set(p.x+1.3*Math.sin(a),face.y+.045,p.z-1.3*Math.cos(a));
            lens.fov=20;
            lens.lookAt(face.x,face.y+.005,face.z);
          } else {
            lens.fov=8;
            lens.lookAt(face.x,face.y+.077,face.z);
          }
          lens.updateProjectionMatrix();
          lens.updateMatrixWorld();
          lens.userData.studio=true;
          const capture=()=>{
            finish.blank=true;
            finish.render(scene,lens,sky.exposure);
            return r.domElement.toDataURL('image/jpeg',.97).split(',')[1];
          };
          const showCards=cards.visible, showCoils=coils.visible;
          try {
            const full=capture();
            coils.visible=false;
            const backing=capture();
            cards.visible=false;
            return { full, backing, scalp:capture() };
          } finally {
            cards.visible=showCards;
            coils.visible=showCoils;
            finish.blank=true;
          }
        },view);
        for (const [layer,data] of Object.entries(layers)) {
          const suffix=layer==='full' ? '' : '-'+layer;
          writeFileSync(jpeg('Jinny-'+view+suffix).path,Buffer.from(data,'base64'));
        }
      }
    }
    console.log(name, 'street and close-up captured');
    const frames = [];
    for (let i=0;i<8;i++) {
      const frame = await world.evaluate(first => {
        const { bike, walk, step, camera, scene, finish, sky, renderer, K } = window.LDN;
        if (first) {
          renderer.setSize(440,300,false);
          finish.resize(440,300,0,440,300);
        }
        K.go = true;
        try { step(first ? .56 : .1); }
        finally { K.go = false; }
        const p = bike.hero.root.position, a = walk.foot.yaw - .92;
        camera.position.set(p.x + Math.sin(a)*3.65, p.y + 1.04, p.z - Math.cos(a)*3.65);
        camera.near = 2.93;
        camera.far = 65;
        camera.fov = 34;
        camera.updateProjectionMatrix();
        camera.lookAt(p.x,p.y+.91,p.z);
        camera.updateMatrixWorld();
        finish.blank = true;
        finish.render(scene,camera,sky.exposure);
        return { image: renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1], speed: walk.foot.v };
      }, i === 0);
      if (i === 0) console.log(name, 'walk speed',frame.speed);
      frames.push(await sharp(Buffer.from(frame.image,'base64')).resize(440,300).removeAlpha().raw().toBuffer());
    }
    const raw = { width:440, height:300*frames.length, channels:3, pageHeight:300 };
    await sharp(Buffer.concat(frames),{ raw }).webp({ loop:0, quality:88, delay:frames.map(() => 100) }).toFile('story-views/'+name+'-walk.webp');
    const meta = await sharp('story-views/'+name+'-walk.webp').metadata();
    assert.equal(meta.pages,8);
    await world.evaluate(({x,z,yaw,near,far}) => {
      const { renderer,finish,camera,walk,step } = window.LDN;
      camera.near = near;
      camera.far = far;
      camera.updateProjectionMatrix();
      renderer.setSize(880,600,false);
      finish.resize(616,420,0,880,600);
      walk.foot.land(null,x,z,undefined,yaw);
      step(.25);
    },origin);
    console.log(name, 'movement captured');
  } finally {
    await hidden.evaluate(node => node.remove());
    await world.evaluate(() => window.LDN.hold(false));
  }
  return look.outfit;
}

// Drive out of the same neighbourhood after the final shop. Use the actual
// controls and the normal chase camera. Capture from the game's canvas.
export async function driveThrough(page, world) {
  await page.keyboard.press('Escape');
  await world.locator('.barca-story').waitFor({state:'hidden'});
  await world.waitForFunction(() => window.LDN.play.missions.available() && !window.LDN.walk.busy());
  await world.evaluate(() => window.LDN.walk.canvas.focus());
  await page.keyboard.press('KeyN');
  await world.waitForFunction(() => window.LDN.drive.on);
  const car = await world.evaluate(() => {
    const { drive, step, hold } = window.LDN;
    step(1.3);
    hold(true);
    return { x:drive.body.x,z:drive.body.z };
  });
  const frames = [];
  let distance = 0;
  try {
    await page.keyboard.down('KeyW');
    for (let i=0;i<9;i++) {
      const result = await world.evaluate(({ i, car }) => {
        const { drive, step, finish, camera, renderer, K, sky, scene, play } = window.LDN;
        if (i===1) {
          renderer.setSize(440,300,false);
          finish.resize(440,300,0,440,300);
        }
        step(i===0 ? .36 : .1);
        camera.updateMatrixWorld();
        finish.blank = true;
        renderer.info.reset();
        finish.render(scene,camera,sky.exposure);
        return { driving:drive.on, mode:play.mode(), ground:finish.contactKind, gas:!!K.go, calls:renderer.info.render.calls,
          distance:Math.hypot(drive.body.x-car.x,drive.body.z-car.z),
          photo:renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1] };
      },{i,car});
      const { photo,...stats } = result;
      if (i===0 || i===8) console.log('Car',JSON.stringify(stats));
      const data = Buffer.from(photo,'base64');
      if (i===0) writeFileSync(jpeg('Drive').path,data);
      else frames.push(await sharp(data).resize(440,300).removeAlpha().raw().toBuffer());
      distance = result.distance;
      assert.equal(result.ground,2);
      assert.ok(result.driving && result.mode==='drive' && result.gas && result.calls,JSON.stringify(stats));
    }
  } finally {
    await page.keyboard.up('KeyW');
    await world.evaluate(() => {
      const { renderer,finish } = window.LDN;
      renderer.setSize(880,600,false);
      finish.resize(616,420,0,880,600);
    });
  }
  // Brake in the rain at the same spot. Read the actual chase camera,
  // glass state and car inputs before releasing the held simulation.
  await page.keyboard.down('KeyS');
  try {
    const { photo,...night }=await world.evaluate(()=>{
      const { renderer,finish,drive,K,ui,sky,play,step,scene,camera,waiting }=window.LDN;
      const prior={rain:ui.saved.rain,clock:ui.saved.clock,key:sky.key};
      try {
        ui.saved.rain=1;
        play.day.choose('night');
        play.day.look(true);
        sky.set('night',1);
        step(.14);
        camera.updateMatrixWorld();
        finish.blank=finish.fresh=true;
        finish.render(scene,camera,sky.exposure);
        const car=drive.tesla;
        const panes=car.own ? Object.values(car.own.materials.panes) : [car.glass].filter(Boolean);
        const paint=car.own ? car.own.materials.paint : car.coat;
        return { braking:!!K.brake && !!drive.brake, wet:sky.wet, detail:!!car.own,
          glass:panes.some(m=>m.visible && !waiting.has(m)),
          paint:paint.visible && !waiting.has(paint),
          road:finish.contactKind, reflection:finish.mJoin.uniforms.gloss.value,
          photo:renderer.domElement.toDataURL('image/jpeg',.965).split(',')[1] };
      } finally {
        ui.saved.rain=prior.rain;
        play.day.choose(prior.clock);
        play.day.look(true);
        sky.set(prior.key,+prior.rain);
        finish.blank=finish.fresh=true;
      }
    });
    writeFileSync(jpeg('Drive-rain').path,Buffer.from(photo,'base64'));
    console.log('Rain braking',JSON.stringify(night));
    assert.ok(night.braking && night.wet && night.glass && night.paint && night.road===2 && night.reflection);
  } finally {
    await page.keyboard.up('KeyS');
    await world.evaluate(()=>window.LDN.hold(false));
  }
  assert.ok(distance>.1,'The car must move with the accelerator down');
  const raw = { width:440,height:300*frames.length,channels:3,pageHeight:300 };
  await sharp(Buffer.concat(frames),{raw}).webp({loop:0,quality:90,delay:frames.map(()=>100)}).toFile('story-views/Drive.webp');
  const meta = await sharp('story-views/Drive.webp').metadata();
  assert.equal(meta.pages,8);
}

// Follow a real walk up to the counter with the game lens turned around.
// The shop controls, movement, expression and local lights stay live.
export async function greeting(page,world) {
  const frames = [];
  await world.evaluate(() => {
    const room = window.LDN.play.missions.story.room;
    room.pause();
    room.hud.hidden = false;
    window.LDN.walk.canvas.focus();
  });
  await page.keyboard.down('KeyW');
  await page.keyboard.down('KeyQ');
  let caught = false, smile = 0;
  try {
    for (let i=0; i<16; i++) {
      const pose = await world.evaluate(i => {
        const { play } = window.LDN, room = play.missions.story.room;
        if (!room.held.has('KeyW')) throw Error('Missing approach key');
        for (let n=0;n<3;n++) room.move(1/30);
        if (!room.held.has('KeyQ')) throw Error('Missing reverse view key');
        const street = room.room.outside;
        let drawn = false;
        const before = street.onBeforeRender;
        street.onBeforeRender = () => { drawn = true; };
        try { room.render(); }
        finally { street.onBeforeRender = before; }
        if (!drawn || room.hero.cam !== room.reverse || street.visible)
          throw Error('Reverse camera lost the opposite pavement');
        return {
          image:room.r.domElement.toDataURL('image/jpeg',.965).split(',')[1],
          looking:room.attention.who === room.staff.root.position,
          greet:room.attention.greet, z:room.z
        };
      },i);
      if (i===10) writeFileSync(jpeg('At-the-counter').path,Buffer.from(pose.image,'base64'));
      caught ||= pose.looking;
      smile = Math.max(smile,pose.greet);
      frames.push(await sharp(Buffer.from(pose.image,'base64')).resize(660,450).removeAlpha().raw().toBuffer());
    }
  } finally {
    await page.keyboard.up('KeyQ');
    await page.keyboard.up('KeyW');
    await world.evaluate(() => {
      const room = window.LDN.play.missions.story.room;
      room.finish.blank = true;
      room.render();
      if (room.hero.cam !== room.cam || room.room.outside.visible) throw Error('Camera did not return');
      room.resume();
    });
  }
  console.log('Counter greeting', JSON.stringify({caught,smile}));
  assert.ok(caught && smile>.72);
  const raw={width:660,height:450*frames.length,channels:3,pageHeight:450};
  await sharp(Buffer.concat(frames),{raw}).webp({loop:0,quality:91,delay:frames.map(()=>100)}).toFile('story-views/Greeting.webp');
  const meta=await sharp('story-views/Greeting.webp').metadata();
  assert.equal(meta.pages,frames.length);
}

export const snapshot = (page, name) => page.screenshot(jpeg(name));

// Move the lens to a pedestrian who is already walking this street.
// Keep the original clothes, lighting and rig. The close page must be
// requested by the live crowd draw and bound before the photo is taken.
export async function pavement(world) {
  const view = await world.evaluate(async () => {
    const {hold,traffic,camera,renderer,finish,scene,bike,clock,sky} = window.LDN;
    const people = traffic.people, c = people.crowd, lens = camera.clone();
    const p = people.p.find(q=>q.body.portrait && !q.sit && !q.gone) ||
      people.p.find(q=>!q.sit && !q.gone);
    if (!p) throw Error('Empty street');
    const before = people.cam, damp = c.moisture.value;
    hold(true);
    try {
      const yaw = p.yaw + .19, y = p.y+p.scale*1.35;
      lens.position.set(p.x+Math.sin(yaw)*2.65,y+.09,p.z-Math.cos(yaw)*2.65);
      lens.fov = 32;
      lens.near = 1.94;
      lens.lookAt(p.x,y,p.z);
      lens.updateProjectionMatrix();
      lens.updateMatrixWorld();
      lens.userData.studio = true;
      people.cam = lens;
      let layer = 0, frames = 0, outfit;
      const start = performance.now();
      do {
        people.draw(0,bike.pos,clock);
        frames++;
        // Read the same row as the vertex shader. Calling layer() here
        // would mark the test subject as wanted even if the game did not.
        layer = c.placedLayer(p.row);
        outfit = c.wardrobe.ready.get(p.outfit)?.body ?? p.body;
        if (layer < 0 && c.close.slots.has(outfit)) break;
        // A software draw can occupy the compositor for seconds. Let the
        // outstanding decode complete, then advance to the next pose.
        await c.clothReady;
        if (!c.close.pending) await new Promise(resolve=>setTimeout(resolve,80));
      } while (frames<4 || performance.now()-start < 24000);
      // Hold weather, pose and lighting steady. Vary just the water
      // retained by the clothing and hair after a shower.
      const capture = water => {
        c.moisture.value = water;
        finish.blank = finish.fresh = true;
        finish.render(scene,lens,sky.exposure);
        return renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1];
      };
      const photo = capture(0), soaked = capture(1);
      // Read the actual array layers. Checking only the uniform indices
      // would miss a blank upload or an incomplete mip chain.
      const gl=renderer.getContext(), state=renderer.state, fb=gl.createFramebuffer();
      const raw = await outfit.expand();
      function read(texture,index,level) {
        const handle = renderer.properties.get(texture).__webglTexture;
        const size = texture.image.width>>level;
        const bytes = new Uint8Array(size*size*4);
        state.bindFramebuffer(gl.READ_FRAMEBUFFER,fb);
        gl.framebufferTextureLayer(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,handle,level,index);
        if (gl.checkFramebufferStatus(gl.READ_FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
          throw Error('Incomplete street texture at level '+level);
        gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
        state.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
        return bytes;
      }
      const filled = bytes => bytes.some(n=>n>0);
      let scans, stone, tile;
      try {
        scans = c.tex.map((tex,i)=>{
          const index = -layer-1;
          const base = read(tex,index,0);
          let changed=0;
          for (let k=0;k<base.length;k++) if (base[k]!==raw[i][k]) changed++;
          return [changed,filled(read(tex,index,4)),filled(read(tex,index,9))];
        });
        stone = window.LDN.roadMaps.map(tex=>[0,4,9].every(i=>filled(read(tex,i,5))));
        // The last three quarters are deliberately unused. Change only
        // the bottom right and verify both that tile and its neighbour.
        const patch=new Uint8Array(512*512*4).fill(93), last=c.atlas.tiles-1;
        const before=read(c.tex[1],last,9);
        c.maps[1].write(patch,last,512,512,512);
        const after=read(c.tex[1],last,9);
        tile=after.slice(12).every(n=>n===93) && before.slice(0,12).every((n,i)=>n===after[i]);
      } finally {
        state.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
        gl.deleteFramebuffer(fb);
      }
      return { photo, soaked, scans, stone, tile, id:p.body.id, outfit:outfit.id, lod:p.lod, uploads:c.close.uploads,
        frames, distance:p.d, ready:c.streetReady, wanted:c.close.want.size, bad:c.close.bad.size,
        bound:c.close.slots.get(outfit) === -layer-c.atlas.tiles-1,
        resident:c.close.slots.size, layer, draws:c.main.n, contacts:c.under.count,
        lost:renderer.getContext().isContextLost() };
    } finally {
      people.cam = before;
      c.moisture.value = damp;
      people.draw(0,bike.pos,clock);
      finish.blank = true;
      hold(false);
    }
  });
  const {photo,soaked,...metrics} = view;
  writeFileSync(jpeg('Pavement').path,Buffer.from(photo,'base64'));
  writeFileSync(jpeg('Pavement-damp').path,Buffer.from(soaked,'base64'));
  const subject = async data => {
    const crop = await sharp(Buffer.from(data,'base64')).extract({left:384,top:172,width:112,height:320})
      .greyscale().raw().toBuffer();
    return crop.reduce((sum,n)=>sum+n,0)/crop.length;
  };
  metrics.dry=await subject(photo);
  metrics.damp=await subject(soaked);
  console.log('Close pedestrian',JSON.stringify(metrics));
  assert.ok(metrics.draws && metrics.contacts && !metrics.lost);
  assert.ok(metrics.ready && metrics.uploads && metrics.resident<=4 && metrics.bound);
  assert.equal(metrics.lod,0);
  assert.ok(metrics.layer>=-20 && metrics.layer<=-17);
  assert.deepEqual(metrics.scans,[[0,true,true],[0,true,true]]);
  assert.ok(metrics.tile && metrics.stone.every(Boolean));
}

// The story has paused the opening ride. Draw the same lens again while
// the background queue is still busy. Count real colour draws, since a
// loaded mesh can be hidden or waiting for its material.
export async function handlebars(world) {
  const shot = await world.evaluate(()=>{
    const { renderer:r, scene, camera, sky, bike, finish, waiting } = window.LDN;
    const gl = r.getContext(), original = r.renderBufferDirect;
    const parts = new Set([bike.hands,bike.arms,...bike.m.meshes]);
    const drawn = new Set(), pending = [], errors = [];
    for (const mesh of parts) {
      const m = mesh.material;
      if (!m.visible || waiting.has(m) || m.isMeshLambertMaterial) pending.push(m.name || m.type);
    }
    r.renderBufferDirect = function(cam,world,geo,mat,mesh,group) {
      const before = r.info.render.calls;
      original.call(r,cam,world,geo,mat,mesh,group);
      if (cam!==camera || !parts.has(mesh) || mat!==mesh.material || before===r.info.render.calls) return;
      drawn.add(mat.name);
      const program = r.properties.get(mat).currentProgram?.program;
      if (!program || !gl.getProgramParameter(program,gl.LINK_STATUS)) {
        errors.push([mat.name,program && gl.getProgramInfoLog(program)?.slice(0,200)]);
      }
    };
    try {
      finish.render(scene,camera,sky.exposure);
      const photo = r.domElement.toDataURL('image/jpeg',.97).split(',')[1];
      return { photo, drawn:[...drawn], pending, errors, remaining:waiting.size,
        bike:bike.brand, detail:bike.both.indexOf(bike.m), rider:bike.view, level:finish.level,
        linked:[finish.mZ,finish.mJoin,finish.mSteady,finish.mBounce,finish.mEnd].map(
          m=>r.properties.get(m).programs?.size), lost:gl.isContextLost() };
    } finally { r.renderBufferDirect=original; }
  });
  const {photo,...proof} = shot;
  writeFileSync(jpeg('Handlebars').path,Buffer.from(photo,'base64'));
  console.log('First ride', JSON.stringify(proof));
  assert.deepEqual(proof.pending,[]);
  assert.deepEqual(proof.errors,[]);
  assert.ok(!proof.lost && proof.rider===0 && proof.detail===1 && proof.level===0);
  for (const name of ['herHands','sleeve','paint','rubber'])
    assert.ok(proof.drawn.includes(name),'Missing '+name+' on first ride');
  assert.deepEqual(proof.linked,[1,1,1,1,1]);
}
