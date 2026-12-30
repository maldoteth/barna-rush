// Near surfaces and road edges stay at their native resolution. Only
// the distant landscape, sun and billboard trees follow this scale.
export function distanceMaps(light) {
  return light
    ? { coarse:2048, sun:2048, tree:128, step:2 }
    : { coarse:4096, sun:4096, tree:256, step:1 };
}

// The worker has already used the exact coverage for placing trees,
// rails and bridges. Send the first mip of the remaining channels.
// Allocate the output separately so transferring it releases the big
// raster here instead of queueing the whole source on the main thread.
export function firstMip(bytes, w, h, rows=h/2) {
  if (rows<h/2 || (w & 1) || (h & 1) || bytes.length !== w*h*4) throw RangeError('Wrong horizon grid');
  const row = w*4, out = new Uint8Array(w*2*rows);
  let dst = 0;
  for (let y=0; y<h; y+=2) {
    for (let x=0, i=y*row; x<w; x+=2, i+=8) {
      // Red lives in the separate full resolution road map.
      for (let c=1; c<4; c++) {
        const k = i+c;
        out[dst+c] = (bytes[k]+bytes[k+4]+bytes[k+row]+bytes[k+row+4]+2)>>2;
      }
      dst+=4;
    }
  }
  // Match the four-row alignment of the packed maps. Repeat the
  // final row so the edge also filters correctly at smaller scales.
  const stride = 2*w;
  for (; dst<out.length; dst+=stride) out.copyWithin(dst,dst-stride,dst);
  return out;
}
