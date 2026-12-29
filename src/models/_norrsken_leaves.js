/** A clump of leaves over a lump of radius r and height h that stands at [x, y, z]: n small blades that all look outwards, two triangles each. tones: colours to choose from, each leaf a little lighter or darker. */
export function clump(k, [x, y, z], r, h, n, size, tones) {
  const { THREE, hash } = k,
    position = new Float32Array(n * 18),
    normal = new Float32Array(n * 18),
    color = new Float32Array(n * 18),
    uv = new Float32Array(n * 12),
    tone = new THREE.Color(),
    N = new THREE.Vector3(),
    U = new THREE.Vector3(),
    V = new THREE.Vector3(),
    up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + x,
      t = 1 - ((i + 0.5) / n) * 1.12,
      out = Math.sqrt(Math.max(0, 1 - t * t)),
      turn = hash(i, Math.round(x * 9 + z * 5)),
      mid = [x + Math.cos(a) * out * r, y + h * (0.5 + t * 0.5), z + Math.sin(a) * out * r];
    N.set(Math.cos(a) * out + (turn - 0.5) * 0.8, 0.35 + t, Math.sin(a) * out + (0.5 - turn) * 0.8).normalize();
    U.crossVectors(up, N).normalize().applyAxisAngle(N, turn * 6.28).multiplyScalar((size * (1 + turn)) / 2);
    V.crossVectors(N, U).setLength(size * 0.32);
    tone.set(tones[Math.floor(hash(i, 7) * tones.length)]).multiplyScalar((0.55 + 0.6 * turn) * (0.6 + 0.4 * Math.max(0, t + 0.4)));
    [
      [-1, -0.2],
      [0.1, -1],
      [1, 0],
      [-1, -0.2],
      [1, 0],
      [0, 1],
    ].forEach(([u, v], j) => {
      const o = (i * 6 + j) * 3;
      position[o] = mid[0] + U.x * u + V.x * v;
      position[o + 1] = mid[1] + U.y * u + V.y * v;
      position[o + 2] = mid[2] + U.z * u + V.z * v;
      N.toArray(normal, o);
      tone.toArray(color, o);
    });
  }
  const g = new THREE.BufferGeometry();
  for (const [name, a, w] of [
    ['position', position, 3],
    ['normal', normal, 3],
    ['color', color, 3],
    ['uv', uv, 2],
  ])
    g.setAttribute(name, new THREE.BufferAttribute(a, w));
  return g;
}
