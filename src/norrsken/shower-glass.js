import { CanvasTexture, LinearFilter, MeshBasicMaterial, SRGBColorSpace } from 'three';

function sheet(width) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = width * 2.5;
  return canvas.getContext('2d');
}

function condensation() {
  const ctx = sheet(240);
  let seed = 576;
  const random = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  for (let i = 0; i < 2450; i++) {
    const x = random() * 240, y = random() * 600, r = .3 + 1.4 * random() ** 3;
    ctx.fillStyle = '#29404433';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 1.34, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = '#ffffff88';
    ctx.fillRect(x - .5 * r, y + .3 * r, r, r * .8);
  }
  return ctx.canvas;
}

/** Project only broad shapes from the rider's moving joints onto an opaque pane. Never sample the scene behind it. */
function silhouette(ctx, hero, lift, hang) {
  const { body } = hero, height = hero.root.scale.y;
  const joint = name => {
    const { x, y } = body.P(name);
    return [x, y];
  };
  function stroke(width, a, b) {
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.stroke();
  }
  ctx.clearRect(0, 0, 96, 240);
  ctx.save();
  ctx.translate(48, 252);
  ctx.scale(113, -113 * height);
  ctx.lineCap = 'round';
  ctx.strokeStyle = ctx.fillStyle = '#283738';
  const hip = joint('hips'), neck = joint('neck'), [x, y] = joint('head');
  const shoulders = [neck[0], neck[1] - .07];
  stroke(.31, hip, shoulders);
  stroke(.122, shoulders, [x, y + .03]);
  ctx.beginPath();
  ctx.ellipse(x, y + .065, .105, .135, 0, 0, 2 * Math.PI);
  ctx.fill();
  if (['sf2', 'f02', 'f12'].includes(hero.look.person)) stroke(.085, [x + .072, y + .072], [x + .145, y - .103]);
  for (const s of ['L', 'R']) {
    const arm = joint('arm' + s), fore = joint('fore' + s), hand = joint('hand' + s);
    stroke(.146, shoulders, arm);
    stroke(.108, arm, fore);
    stroke(.078, fore, hand);
    stroke(.078, hand, joint('middle1' + s));
    stroke(.189, joint('thigh' + s), joint('shin' + s));
    stroke(.108, joint('shin' + s), joint('foot' + s));
  }
  if (lift > 0) {
    const left = joint('handL'), right = joint('handR');
    const held = [right[0] * (1 - hang) + .326 * hang, right[1] * (1 - hang) + 1.54 * hang];
    const fold = [left[0] * (1 - hang) + .331 * hang, left[1] * (1 - hang) + 1.26 * hang];
    ctx.lineWidth = .039;
    ctx.beginPath();
    ctx.moveTo(...fold);
    ctx.quadraticCurveTo((held[0] + fold[0]) * .5, held[1] - .076, ...held);
    ctx.stroke();
    stroke(.083, [held[0] - .04, held[1] - .096], [held[0] - .016, held[1] - .168]);
    stroke(.079, [fold[0] + .048 * (1 - hang), fold[1] - .08], [fold[0] + .07 * (1 - hang), fold[1] - .036]);
  }
  ctx.restore();
}

export function showerGlass(hero) {
  const ctx = sheet(240), shadow = sheet(96), drops = condensation();
  const map = new CanvasTexture(ctx.canvas);
  map.colorSpace = SRGBColorSpace;
  map.generateMipmaps = false;
  map.minFilter = LinearFilter;
  const material = new MeshBasicMaterial({ map });
  const light = ctx.createLinearGradient(0, 0, 0, 600);
  for (const [at, colour] of [[0, '#e1cfae'], [.24, '#acb9b1'], [.7, '#879d9c'], [1, '#475859']]) light.addColorStop(at, colour);
  const edge = ctx.createLinearGradient(0, 0, 240, 0);
  for (const [at, colour] of [[0, '#21393999'], [.06, '#34434917'], [.42, '#fff3d41c'], [.79, '#efffff08'], [1, '#27343770']]) edge.addColorStop(at, colour);
  const fog = ctx.createLinearGradient(0, 0, 0, 600);
  fog.addColorStop(0, '#efffff00');
  fog.addColorStop(.38, '#efffff11');
  fog.addColorStop(.68, '#bfcecbcc');
  fog.addColorStop(1, '#7b9294e0');
  let frame;
  function draw(t, state) {
    const next = state.shadow ? Math.floor(t * 30) : -1;
    if (frame === next) return;
    frame = next;
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 240, 600);
    if (state.shadow) {
      silhouette(shadow, hero, state.lift, state.hang);
      ctx.save();
      ctx.globalAlpha = .79 * state.shadow;
      ctx.filter = 'blur(6px)';
      ctx.drawImage(shadow.canvas, 0, 0, 240, 600);
      ctx.restore();
      ctx.globalAlpha = state.shadow;
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, 240, 600);
      ctx.globalAlpha = state.water;
      ctx.fillStyle = '#e7f6f866';
      for (let i = 0; i < 72; i++) {
        const x = 119 + 86 * Math.sin(i * 2.4), y = (i * 13.41 + t * 560) % 303;
        ctx.fillRect(x, y, .9, 6 + i % 14);
      }
      ctx.globalAlpha = state.shadow;
      ctx.drawImage(drops, 0, 0);
      ctx.fillStyle = '#efffff55';
      for (let i = 0; i < 30; i++) {
        const x = 4 + (i * 93.7) % 232, y = (i * 177 + t * (i % 5 + 2) * 13) % 630;
        ctx.fillRect(x, y, 1, 26);
        ctx.fillRect(x - .5, y + 26, 2, 4);
      }
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, 240, 600);
    map.needsUpdate = true;
  }
  draw(0, {});
  return { material, draw, dispose() { map.dispose(); material.dispose(); } };
}
