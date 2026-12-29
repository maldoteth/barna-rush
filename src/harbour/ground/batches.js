import * as THREE from 'three';
import { aloof } from '../../land.js';
import { grains } from '../../kit.js';

export const near = 0, middle = 1, distant = 2;
const sizes = [144, 280, 512], ranges = [155, 460, 1470];

/** The quay's left is inland. Distances are along the line, then inland, in metres. */
export function axis([x, z], [u, v]) {
  const length = Math.hypot(u - x, v - z), dx = (u - x) / length, dz = (v - z) / length;
  return { length, dx, dz, at: (s, d = 0) => [x + dx * s + dz * d, z + dz * s - dx * d] };
}

export function direction(x, z, bearing) {
  const b = bearing * Math.PI / 180;
  return axis([x, z], [x + Math.sin(b), z - Math.cos(b)]);
}

function writer() {
  const parts = new Map(), color = new THREE.Color();
  function put(shape, x, y, z, dx, dz, length, width, height, paint, rise = 0) {
    if (!parts.has(shape)) parts.set(shape, { matrix: [], rgb: [] });
    const { matrix, rgb } = parts.get(shape);
    matrix.push(-dz * width, 0, dx * width, 0, 0, height, 0, 0, -dx * length, -rise, -dz * length, 0, x, y, z, 1);
    color.setHex(paint);
    rgb.push(color.r, color.g, color.b);
  }
  function along(a) {
    return (s, d, y, length, width, height, paint, shape = 'box', rise = 0) => {
      const [x, z] = a.at(s, d);
      put(shape, x, y, z, a.dx, a.dz, length, width, height, paint, rise);
    };
  }
  return { parts, along };
}

export function batches(scene) {
  const group = new THREE.Group(), tiles = new Map(), active = new Set();
  group.name = 'Harbour ground';
  scene.add(group);
  const solid = aloof(new THREE.MeshStandardMaterial({ roughness: .83 }));
  solid.onBeforeCompile = shader => {
    shader.uniforms.portNoise = grains.tNz;
    shader.vertexShader = 'varying vec3 quayPoint;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      quayPoint = (instanceMatrix * vec4(position, 1.)).xyz;
    `);
    shader.fragmentShader = 'varying vec3 quayPoint; uniform sampler2D portNoise;\n' + shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec2 concrete = quayPoint.xz + quayPoint.y * vec2(.63, .78);
      vec4 weather = texture2D(portNoise, concrete * .065);
      vec4 grit = texture2D(portNoise, concrete * .46);
      float streak = texture2D(portNoise, concrete * vec2(.23, .037)).r;
      diffuseColor.rgb *= .59 + .29 * weather.r + .18 * grit.a + .22 * grit.b + .13 * streak;
    `);
  };
  const lamp = aloof(new THREE.MeshBasicMaterial({ color: 0xffe6ac }));
  const shapes = { box: new THREE.BoxGeometry(), stone: new THREE.DodecahedronGeometry(.56), sheet: new THREE.PlaneGeometry().rotateX(-Math.PI / 2), round: new THREE.CylinderGeometry(.5, .5, 1, 10), taper: new THREE.CylinderGeometry(.27, .5, 1, 8), lamp: new THREE.BoxGeometry() };
  function register(level, [x, z], draw) {
    const size = sizes[level], i = Math.floor(x / size), j = Math.floor(z / size), key = `${level}/${i}/${j}`;
    if (!tiles.has(key)) tiles.set(key, { x: (i + .5) * size, z: (j + .5) * size, level, radius: ranges[level] + .71 * size, draw: [], meshes: [] });
    tiles.get(key).draw.push(draw);
  }
  function build(tile) {
    const batch = writer();
    for (const draw of tile.draw) draw(batch.along);
    for (const [shape, data] of batch.parts) {
      const mesh = new THREE.InstancedMesh(shapes[shape], shape === 'lamp' ? lamp : solid, data.rgb.length / 3);
      mesh.instanceMatrix.array.set(data.matrix);
      mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(data.rgb), 3);
      mesh.receiveShadow = shape !== 'lamp';
      mesh.castShadow = tile.level === distant && shape !== 'lamp';
      mesh.computeBoundingSphere();
      tile.meshes.push(mesh);
      group.add(mesh);
    }
    active.add(tile);
  }
  function remove(tile) {
    for (const mesh of tile.meshes) { group.remove(mesh); mesh.dispose(); }
    tile.meshes.length = 0;
    active.delete(tile);
  }
  let lastX = Infinity, lastZ = Infinity, waiting = [];
  function update({ x, z, night = 0 }) {
    lamp.color.setHex(0xffedc1).multiplyScalar(.62 + 3 * night);
    if (Math.hypot(x - lastX, z - lastZ) > 24) {
      lastX = x; lastZ = z;
      waiting = [];
      for (const t of tiles.values()) {
        const distance = Math.hypot(x - t.x, z - t.z);
        if (active.has(t)) {
          if (distance > t.radius + 100) remove(t);
        } else if (distance <= t.radius) {
          t.priority = distance - .55 * sizes[t.level];
          waiting.push(t);
        }
      }
      waiting.sort((a, b) => b.priority - a.priority);
    }
    if (!waiting.length) return;
    const start = performance.now();
    do { build(waiting.pop()); } while (waiting.length && performance.now() - start < 2);
  }
  function dispose() {
    for (const tile of active) remove(tile);
    for (const shape of Object.values(shapes)) shape.dispose();
    solid.dispose(); lamp.dispose(); scene.remove(group);
  }
  return { register, update, dispose };
}
