import * as THREE from 'three';
import { CAT } from '../models/index.js';
import { Crowd, compile, materials, sign, uber } from '../kit.js';
import { shed } from '../lean.js';
import { pack } from '../slim.js';
import { mixed } from './boats/club_variety.js';

const asked = new Map();
let worker = null, count = 0;

function hands() {
  if (worker) return worker;
  worker = new Worker(new URL('./yard-worker.js', import.meta.url), { type: 'module' });
  worker.onmessage = ({ data }) => {
    asked.get(data.key)?.(data);
    asked.delete(data.key);
  };
  worker.onerror = event => {
    event.preventDefault?.();
    console.warn(`port: boats are built in the game itself, because their worker stopped: ${event.message}`);
    for (const [key, answer] of asked) answer({ key, no: 'the worker stopped' });
    asked.clear();
    worker = false;
  };
  return worker;
}

/** A picture drawn in the worker as a material of the page. A canvas can be turned over for the graphics card, a bitmap cannot. */
function painted({ sign: recipe, bitmap }) {
  const canvas = Object.assign(document.createElement('canvas'), { width: bitmap.width, height: bitmap.height });
  canvas.getContext('2d').drawImage(bitmap, 0, 0);
  bitmap.close();
  return sign(canvas, recipe);
}

/** One version of a boat, -1 close, 0 near, 1 far: built beside the game, or in it where that cannot be. */
async function built(id, level) {
  const hand = worker !== false && typeof Worker !== 'undefined' && hands();
  const answer = hand ? await new Promise(done => {
    const key = ++count;
    asked.set(key, done);
    hand.postMessage({ key, id, level });
  }) : { no: 'no worker' };
  if (!answer.list) return pack(await compile(CAT[id], level));
  const slots = materials(), signs = answer.pictures.map(painted);
  return {
    id, meta: CAT[id].meta, joints: answer.joints,
    list: answer.list.map(({ joint, slot, tint, picture, recipe, slim, index, at }) => {
      const geo = new THREE.BufferGeometry();
      for (const [name, a] of Object.entries(at)) geo.setAttribute(name, new THREE.BufferAttribute(...a));
      if (index) geo.setIndex(new THREE.BufferAttribute(...index));
      geo.userData.slim = slim;
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
      return { joint, slot, tint, geo, mat: recipe ? mixed(recipe) : slot === 'extra' ? signs[picture] : slot === 'uber' ? uber() : slots[slot] };
    }),
  };
}

const frame = () => new Promise(done => requestAnimationFrame(done)), LOAD = 3e6;
const waiting = [];
let shipping = false;

const weigh = ({ geometry: { attributes, index } }) => [...Object.values(attributes), index].reduce((sum, a) => sum + (a?.array?.byteLength ?? 0), 0);

/** Sends what waits to the graphics card, some three megabytes a frame, before anybody sees it: drawn with no corners, a shape is only uploaded. */
async function send() {
  shipping = true;
  while (waiting.length) {
    const load = [];
    for (let bytes = 0; waiting.length && (!load.length || bytes + weigh(waiting[0].mesh) < LOAD); bytes += weigh(load.at(-1).mesh)) load.push(waiting.shift());
    const before = load.map(({ mesh }) => {
      const { drawRange } = mesh.geometry, was = [drawRange.count, mesh.frustumCulled];
      shed(mesh.geometry);
      drawRange.count = 0;
      Object.assign(mesh, { count: 1, visible: true, frustumCulled: false });
      return was;
    });
    await frame();
    await frame();
    load.forEach(({ mesh, done }, i) => {
      mesh.geometry.drawRange.count = before[i][0];
      Object.assign(mesh, { count: 0, visible: false, frustumCulled: before[i][1] });
      done();
    });
  }
  shipping = false;
}
const ship = crowd => Promise.all(crowd.meshes.map(mesh => new Promise(done => {
  waiting.push({ mesh, done });
  if (!shipping) send();
})));

/** A crowd of one version of a boat, ready to be drawn. */
export async function launch(scene, id, level, most) {
  const crowd = new Crowd(scene, await built(id, level), most);
  await ship(crowd);
  return crowd;
}
