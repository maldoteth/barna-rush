import { BoxGeometry, BufferAttribute, CanvasTexture, Color, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry } from 'three';
import { INDEX } from '../hero/rig.js';
import { builds } from './swim-build.js';
import { showerGlass } from './shower-glass.js';

const smooth = t => (t = Math.max(0, Math.min(1, t)), t * t * (3 - 2 * t));

function bathSheet(hero) {
  const { hip, waist } = builds[hero.look.person];
  const cloth = new PlaneGeometry(1, 1, 72, 32);
  const { position, uv } = cloth.attributes, colours = new Float32Array(position.count * 3);
  const ivory = new Color(0xf4ebda), stripe = new Color(0x4e7570);
  const drape = v => Math.sign(v) * Math.abs(v) ** .76;
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i), v = 1 - uv.getY(i);
    const a = u * 7.3 - .4 + .21 * v, crease = Math.sin(13 * a + v * 3) + .54 * Math.sin(21 * a - v);
    const fold = .005 * crease + .016 * smooth((u - .82) * 7);
    const flare = smooth(v * 3.7), tuck = v < .07 ? .006 : 0;
    const w = .16 * waist * (1 - flare) + .224 * hip * flare + fold + tuck;
    const d = .121 + .065 * flare + fold + tuck;
    const y = .063 - .515 * v + .017 * Math.sin(a * 3) * v - .023 * u * u;
    position.setXYZ(i, w * drape(Math.sin(a)), y, -d * drape(Math.cos(a)));
    const band = v === .84375 || v === .90625 || u === 1;
    const shade = .91 + .095 * crease - (v === .09375 ? .13 : 0);
    (band ? stripe : ivory).clone().multiplyScalar(shade).toArray(colours, 3 * i);
  }
  cloth.setAttribute('color', new BufferAttribute(colours, 3));
  cloth.computeVertexNormals();
  const sheet = new Mesh(cloth, new MeshStandardMaterial({ vertexColors: true, roughness: 1, side: DoubleSide }));
  sheet.name = 'Bath towel';
  sheet.visible = false;
  hero.body.bones[INDEX.hips].add(sheet);
  const rest = position.array.slice(), { body } = hero;
  function follow() {
    const local = body.Q('hips').clone().invert();
    const reach = shin => Math.max(.035, -body.P(shin).clone().sub(body.P('hips')).applyQuaternion(local).z);
    const left = reach('shinL'), right = reach('shinR');
    for (let i = 0; i < position.count; i++) {
      const x = rest[3 * i], y = rest[3 * i + 1], z = rest[3 * i + 2];
      const swing = left + (right - left) * smooth(.5 + x * 5);
      const bend = Math.max(0, -y * 2.25) * smooth(.74 - z * 5);
      position.setZ(i, z - bend * (swing + .023));
    }
    position.needsUpdate = true;
    cloth.computeVertexNormals();
  }
  return { sheet, follow };
}

/** Dimensions in house metres. The two moving doors fill openings left by the room bake. */
export function changingFixtures(level, rooms, hero) {
  const root = new Group(), cube = new BoxGeometry(), wrap = bathSheet(hero);
  const materials = new Set();
  const finish = color => {
    const m = new MeshStandardMaterial({ color, roughness: .69 });
    materials.add(m);
    return m;
  };
  const white = finish(0xebeae2), metal = finish(0x61584b), wood = finish(0xa8593f);
  const plane = new PlaneGeometry();
  function picture(draw, opacity) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    draw(canvas.getContext('2d'));
    const map = new CanvasTexture(canvas);
    const material = new MeshBasicMaterial({ map, opacity, transparent: true, depthWrite: false });
    materials.add(map);
    materials.add(material);
    return material;
  }
  function box(parent, mat, x, y, z, w, h, d) {
    const mesh = new Mesh(cube, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  const hinges = {};
  for (const [name, room] of Object.entries(rooms)) {
    const locker = new Group(), glass = new Group();
    const woodDoor = room.locker.leaf, glassDoor = room.shower.leaf;
    locker.position.set(woodDoor.x, (woodDoor.y[0] + woodDoor.y[1]) / 2, woodDoor.hinge);
    glass.position.set(glassDoor.hinge, level.info.y, glassDoor.z);
    box(locker, wood, 0, 0, -.2, .029, 1.07, .392);
    box(locker, metal, -.024, -.28, -.34, .028, .14, .019);
    const number = new Mesh(plane, picture(ctx => {
      ctx.fillStyle = '#fff4df';
      ctx.font = 'bold 61px sans-serif';
      ctx.fillText(name === 'women' ? '116' : '216', 6, 90);
    }, .93));
    number.position.set(-.018, .443, -.311);
    number.scale.setScalar(.112);
    number.rotation.y = -Math.PI / 2;
    locker.add(number);
    const frost = showerGlass(hero);
    const pane = new Mesh(plane, frost.material);
    pane.rotation.y = Math.PI;
    pane.scale.set(.798, 2, 1);
    pane.position.set(-.4, 1.1, -.01);
    glass.add(pane);
    box(glass, metal, -.4, 1.1, 0, .796, 1.998, .016);
    box(glass, metal, -.72, 1.07, -.069, .023, .294, .026);
    for (const y of [.94, 1.20]) box(glass, metal, -.72, y, -.035, .022, .022, .064);
    for (const y of [.34, 1.94]) box(glass, metal, -.027, y, -.018, .054, .081, .03);
    root.add(locker, glass);
    hinges[name] = { locker, glass, frost };
  }
  const mat = new Matrix4();
  const mist = new InstancedMesh(plane, picture(ctx => {
    const cloud = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    cloud.addColorStop(0, '#f5ffff');
    cloud.addColorStop(.52, '#edf8ff66');
    cloud.addColorStop(1, '#e0edee00');
    ctx.fillStyle = cloud;
    ctx.fillRect(0, 0, 128, 128);
  }, .12), 36);
  mist.name = 'Shower steam';
  mist.frustumCulled = false;
  mist.visible = false;
  root.add(mist);
  level.group.add(root);
  const towel = new Group();
  const roll = box(towel, white, 0, 0, 0, .18, .083, .105);
  roll.rotation.z = .3;
  box(towel, white, .025, -.097, 0, .128, .22, .066).rotation.z = .17;
  towel.visible = false;
  hero.body.bones[INDEX.handR].add(towel);

  function run(room, t, state = { door: 0 }) {
    const { stand, leaf } = rooms[room].shower;
    const { glass, frost } = hinges[room];
    wrap.sheet.visible = state.travel != null;
    if (wrap.sheet.visible && !state.shadow) wrap.follow();
    glass.rotation.y = 1.48 * state.door;
    frost.draw(t, state);
    mist.visible = state.steam > 0;
    if (!mist.visible) return;
    mist.position.set(stand[0], level.info.y, leaf.z - .09);
    mist.material.opacity = .094 * state.steam;
    for (let i = 0; i < mist.count; i++) {
      const u = (i * .618 + t * (.32 + .035 * (i % 7))) % 1, a = 2.4 * i + t * 1.14;
      const size = (.39 + .86 * u) * Math.sin(Math.PI * u);
      const side = i % 4, drift = .19 * Math.sin(a) + .27 * Math.sin(i + t) * u;
      const x = side < 2 ? .27 * Math.cos(i * 3.7) + .32 * u : (side === 2 ? -.38 : .38) + .09 * u;
      const y = side < 2 ? 1.97 + .57 * u : .35 + .82 * Math.sin(i * 2.7) + 1.79 * u;
      mat.makeScale(-size, size * (1 + .34 * Math.sin(a)), -1).setPosition(x + drift, y, -.38 * u);
      mist.setMatrixAt(i, mat);
    }
    mist.instanceMatrix.needsUpdate = true;
  }
  function open(room, door, amount) {
    hinges[room][door].rotation.y = smooth(amount) * 1.52;
  }
  function dispose() {
    root.removeFromParent();
    towel.removeFromParent();
    wrap.sheet.removeFromParent();
    for (const { frost } of Object.values(hinges)) frost.dispose();
    for (const disposable of [cube, plane, ...materials, mist, wrap.sheet.geometry, wrap.sheet.material]) disposable.dispose();
  }
  return { root, towel, run, open, dispose };
}
