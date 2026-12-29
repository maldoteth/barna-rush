// Shop coordinates are local to the threshold. Street positions stay in the save.
export function stepInside(room, x, z, dx, dz) {
  const count = Math.max(1, Math.ceil(Math.hypot(dx,dz)/.09));
  function open(u,v) {
    if (u < -4.46 || u > 4.46 || v < -4.31 || v > 6.35) return false;
    if (v > 4.02 && Math.abs(u) > .97) return false;
    return !room.solids.some(([a,b,w,d]) => Math.abs(u-a)<w/2+.24 && Math.abs(v-b)<d/2+.24);
  }
  for (let k=0;k<count;k++) {
    if (open(x+dx/count,z)) x += dx/count;
    if (open(x,z+dz/count)) z += dz/count;
  }
  return {x,z};
}
export function service(room,x,z) {
  let nearest = null, range = 1.86;
  for (const [a,b,name] of room.stops) {
    const d = Math.hypot(x-a,z-b);
    if (d < range) { nearest = name; range = d; }
  }
  return nearest;
}
