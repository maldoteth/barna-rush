import * as THREE from 'three';

const footprints = {
  taskchair: [[0, 0, .51, .51, .37]],
  meetchair: [[0, 0, .48, .48, .31]],
  desk: [[0, 0, .83, 1.03, .29]],
  deskone: [[0, 0, .84, .57, .25]],
  meetround: [[0, 0, .69, .69, .42]],
  meettable: [[0, 0, 2.12, .91, .3]],
  laptop: [[0, .015, .255, .19, .48]],
  monitor: [[0, -.13, .235, .2, .4], [-.036, .205, .29, .137, .35]],
  flask: [[0, 0, .086, .086, .52]],
  succulent: [[0, 0, .115, .115, .52]],
  mug: [[0, 0, .075, .075, .45]],
  notebook: [[0, 0, .13, .165, .5]],
  linelamp: [[0, 0, .17, .17, .36]],
  ficus: [[0, 0, .59, .59, .45]],
  dracaena: [[0, 0, .54, .54, .45]],
  fern: [[0, 0, .47, .47, .4]],
};

/** A single soft shadow pass per office, independent of the baked light and the sun. */
export function contacts(things) {
  const positions = [], falloff = [], indices = [];
  for (const [name, shapes] of Object.entries(footprints)) {
    for (const [x, y, z, yaw, sx, , sz] of things[name] ?? []) {
      const c = Math.cos(yaw), s = Math.sin(yaw);
      for (const [dx, dz, w, d, opacity] of shapes) {
        const i = positions.length / 3;
        for (const [u, v] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) {
          const a = sx * (dx + w * u), b = sz * (dz + d * v);
          positions.push(x + c * a - s * b, y + .001, z + s * a + c * b);
          falloff.push(u, v, opacity);
        }
        indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('falloff', new THREE.Float32BufferAttribute(falloff, 3));
  g.setIndex(indices);
  const material = new THREE.ShaderMaterial({
    vertexShader: `attribute vec3 falloff; varying vec3 v;
      void main(){ v = falloff; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 v;
      void main(){ float k = max(0., 1. - dot(v.xy, v.xy)); gl_FragColor = vec4(.008, .005, .003, v.z * k * k); }`,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  material.landKind = 3;
  const mesh = new THREE.Mesh(g, material);
  mesh.name = 'Desk shadows';
  return mesh;
}
