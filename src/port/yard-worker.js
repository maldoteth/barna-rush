/** Builds boats beside the game: { id, level } comes in, numbers ready for the graphics card go out. Lettering goes back as pictures. */
self.document ??= { createElement: () => Object.assign(new OffscreenCanvas(1, 1), { style: {} }), createElementNS: () => new OffscreenCanvas(1, 1) };
self.window ??= self;

const tools = Promise.all([import('../models/index.js'), import('../kit.js'), import('../slim.js')]);
let turn = Promise.resolve();
self.addEventListener('message', ({ data }) => {
  turn = turn.then(() => build(data)).catch(error => postMessage({ key: data.key, no: String(error?.message ?? error) }));
});

async function build({ key, id, level }) {
  const [{ CAT }, { compile }, { pack }] = await tools;
  const boat = pack(await compile(CAT[id], level)), pictures = [], signs = [], send = new Set();
  if (boat.animate) return postMessage({ key, no: 'it moves by itself' });
  const numbers = a => {
    const array = a.array.byteLength === a.array.buffer.byteLength ? a.array : a.array.slice();
    send.add(array.buffer);
    return [array, a.itemSize, a.normalized];
  };
  const list = boat.list.map(({ joint, slot, geo, mat, tint }) => {
    let picture;
    const recipe = mat.userData.recipe;
    if (slot === 'extra' && !recipe) {
      if (!mat.userData.sign) throw new Error(`a material of its own: ${mat.name || mat.type}`);
      picture = signs.indexOf(mat);
      if (picture < 0) {
        picture = signs.push(mat) - 1;
        pictures.push({ sign: mat.userData.sign, bitmap: mat.map.image.transferToImageBitmap() });
      }
    }
    return { joint, slot, tint, picture, recipe, slim: geo.userData.slim, index: geo.index && numbers(geo.index), at: Object.fromEntries(Object.entries(geo.attributes).map(([name, a]) => [name, numbers(a)])) };
  });
  postMessage({ key, list, pictures, joints: boat.joints }, [...send, ...pictures.map(p => p.bitmap)]);
}
