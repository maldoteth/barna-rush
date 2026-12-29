import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { aloof } from '../land.js';
import { joints, loadCar } from '../drive/car-mesh.js';
import { DOORS, Doors } from '../drive/doors.js';
import { TESLAS } from '../drive/teslas.js';
import { finishes } from './finish.js';

function shadow({ data, nx, nz, x, z }, hubs) {
  const pixels = new Uint8Array(4 * nx * nz);
  for (let i = 0; i < data.length; i++) {
    const u = i % nx, v = Math.floor(i / nx), edge = Math.min(u, nx - 1 - u, v, nz - 1 - v);
    let dark = (255 - data[i]) * Math.min(.95, edge / 5);
    for (const { position: wheel } of hubs) {
      const dx = (u + .5) / nx * x - x / 2 - wheel.x, dz = (v + .5) / nz * z - z / 2 - wheel.z;
      dark = Math.max(dark, 255 * Math.exp(-44 * dx * dx - 26 * dz * dz));
    }
    pixels[i * 4 + 3] = dark;
  }
  const map = new THREE.DataTexture(pixels, nx, nz);
  map.flipY = map.needsUpdate = true;
  map.minFilter = map.magFilter = THREE.LinearFilter;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(x, z), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
  aloof(floor.material);
  floor.rotation.x = -Math.PI / 2;
  floor.renderOrder = -2;
  return floor;
}

function assemble(files, materials, eye) {
  const root = new THREE.Group(), J = joints(root, { ...files[1].parts, ...files[0].parts });
  for (const file of files) for (const { name, part, geometry } of file.meshes) {
    if (name === 'shade' || name === 'swept') continue;
    const back = materials[name + '_back'];
    if (back) {
      const inside = new THREE.Mesh(geometry, back);
      inside.renderOrder = -1;
      J[part].add(inside);
    }
    const mesh = new THREE.Mesh(geometry, materials[name] || materials.solid);
    if (name === 'lamp_cover') mesh.renderOrder = 1;
    J[part].add(mesh);
  }
  const floor = shadow(files[0].laid, DOORS.map(k => J['hub_' + k]));
  root.add(floor);
  return {
    root, eye, doors: new Doors(J),
    dispose() {
      root.removeFromParent();
      for (const file of files) for (const { geometry } of file.meshes) geometry.dispose();
      floor.geometry.dispose();
      floor.material.map.dispose();
      floor.material.dispose();
    },
  };
}

export function showroom(stage) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }), canvas = renderer.domElement;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(36, 1, .012, 50), controls = new OrbitControls(camera, canvas), finish = finishes();
  controls.enablePan = false;
  controls.enableDamping = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.dampingFactor = .15;
  canvas.tabIndex = 0;
  const panel = document.createElement('div');
  panel.className = 'inspection';
  panel.innerHTML = `<h2 aria-live="polite"></h2><p></p><div class="tools">
    <button class="pill cabin">Look inside</button>
    <div class="doors" role="group" aria-label="Doors">Doors</div>
    <button class="pill reset" title="Reset view and close doors"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10a8.3 8.3 0 1 1 1.8 7M4 4v6h6"/></svg>Reset</button>
  </div>`;
  const heading = panel.querySelector('h2'), stats = panel.querySelector('p'), cabin = panel.querySelector('.cabin'), doors = panel.querySelector('.doors');
  const hint = document.createElement('span');
  hint.className = 'gesture';
  stage.append(canvas, hint, panel);
  let car, selected, inside = false, frame = 0, last;
  const render = time => {
    frame = 0;
    const moving = car.doors.step(THREE.MathUtils.clamp((time - last) / 1000, 0, .1));
    last = time;
    controls.update();
    renderer.render(scene, camera);
    if (moving) draw();
  };
  function draw() {
    if (!selected || !car || frame) return;
    frame = requestAnimationFrame(render);
  }
  const buttons = DOORS.map(key => {
    const button = document.createElement('button');
    button.textContent = key.toUpperCase();
    button.title = (key[0] === 'f' ? 'Front' : 'Rear') + (key[1] === 'l' ? ' left' : ' right') + ' door';
    button.setAttribute('aria-label', button.title);
    button.onclick = () => {
      car.doors.toggle(key);
      button.setAttribute('aria-pressed', car.doors.open(key));
      last = performance.now();
      draw();
    };
    doors.append(button);
    return button;
  });
  const fit = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || !selected || !car) return;
    renderer.setDrawingBufferSize(w, h, Math.min(2, Math.max(1.25, devicePixelRatio)));
    camera.aspect = w / h;
    camera.fov = inside ? Math.min(90, 112 / camera.aspect) : THREE.MathUtils.radToDeg(2 * Math.atan(Math.max(.183, .346 / camera.aspect)));
    camera.updateProjectionMatrix();
    draw();
  };
  const view = (inCar, reset = false) => {
    if (inCar) controls.saveState();
    inside = inCar;
    stage.classList.toggle('inside', inside);
    finish.inside(inside);
    cabin.textContent = inside ? 'Look outside' : 'Look inside';
    hint.textContent = inside ? 'Drag to look around' : 'Drag to rotate · Scroll or pinch to zoom';
    canvas.setAttribute('aria-label', `${heading.textContent}. ${hint.textContent}. Use the arrow keys to turn.`);
    const distance = selected.spec.hl * 3.25;
    controls.rotateSpeed = inside ? -.38 : .68;
    controls.enableZoom = !inside;
    controls.maxPolarAngle = inside ? Math.PI - .08 : Math.PI / 2 + .03;
    controls.minDistance = inside ? .01 : .5;
    controls.maxDistance = inside ? .01 : distance * 1.9;
    controls.reset();
    if (inside) {
      controls.target.copy(car.eye);
      camera.position.copy(car.eye).add(new THREE.Vector3(-.003, .0028, .009));
    } else if (reset) {
      controls.target.set(.105, car.eye.y * .58, -.12);
      camera.position.set(-.77, .19, -.63).setLength(distance).add(controls.target);
      car.doors.close();
      buttons.forEach(b => b.setAttribute('aria-pressed', false));
    }
    controls.update();
    fit();
  };
  cabin.onclick = () => view(!inside);
  panel.querySelector('.reset').onclick = () => view(false, true);
  canvas.onkeydown = e => {
    const turn = .24;
    switch (e.key) {
      case 'ArrowLeft': controls.rotateLeft(turn); break;
      case 'ArrowRight': controls.rotateLeft(-turn); break;
      case 'ArrowUp': controls.rotateUp(turn); break;
      case 'ArrowDown': controls.rotateUp(-turn); break;
      case '+': case '=': controls.dollyIn(.84); break;
      case '-': controls.dollyOut(.84); break;
      case 'Home': view(false, true); break;
      default: return;
    }
    e.preventDefault();
  };
  controls.addEventListener('change', draw);
  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  const hide = () => {
    selected = null;
    cancelAnimationFrame(frame);
    frame = 0;
  };
  return {
    load(id) { return loadCar(id, true); },
    show(id, files) {
      selected = TESLAS[id];
      const { name, mph60, spec } = selected;
      heading.textContent = name;
      stats.textContent = `0–60 mph in ${mph60} s  ·  ${Math.round(spec.top * 3.6)} km/h  ·  ${spec.mass.toLocaleString('en-GB')} kg`;
      car?.dispose();
      car = assemble(files, finish.materials, new THREE.Vector3(...selected.eye));
      scene.add(car.root);
      last = performance.now();
      view(false, true);
    },
    paint(i) { finish.paint(i); draw(); },
    hide,
    dispose() {
      hide();
      resize.disconnect();
      controls.dispose();
      car?.dispose();
      finish.dispose();
      renderer.dispose();
    },
  };
}
