// Temporary Lambert materials differ in colour, but most have exactly
// the same shader. Pass all their objects to the renderer, preserving
// every material binding and limiting each job to a single variant.
export function openingLinks(urgent, standIns, kind) {
  const seen = new Set(urgent);
  const batches = [...seen].map(o=>[o]), groups = new Map(), bindings = new Set();
  for (const o of standIns) {
    if (seen.has(o)) continue;
    const m = o.material, shape = kind(o);
    const binding = m.uuid+'|'+shape;
    if (bindings.has(binding)) continue;
    bindings.add(binding);
    const floor = m.defines && 'LAND_EACH' in m.defines;
    const key = [shape,m.side,!!m.vertexColors,!!floor].join('|');
    let batch = groups.get(key);
    if (!batch || batch.length>=24) {
      batch = [];
      batches.push(batch);
      groups.set(key,batch);
    }
    batch.push(o);
  }
  return batches;
}
