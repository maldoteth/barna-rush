// Hosted Chrome only. Count storage requests until the opening frame.
// Excludes driver overhead, shader memory and the browser compositor.
// Track allocation and deletion by handle without retaining resources.
export function openingStorage() {
  const P = WebGL2RenderingContext.prototype, originals = new Map();
  let active = 0, stage = 'cover', peak = 0, bytes = 0;
  const bound = new Map(), sizes = new WeakMap(), totals = {}, large = {}, timeline = {};
  const unit = 1024*1024, mb = size => Math.round(size/unit);
  const bytesPerPixel = new Map();
  for (const [size,formats] of [
    [1,'R8 R8UI R8I STENCIL_INDEX8'], [2,'RG8 R16F R16UI DEPTH_COMPONENT16 RG8UI RGB565 RGBA4'],
    [4,'RGB8 SRGB8 SRGB8_ALPHA8 RGBA8 RGBA8UI R32F R32UI RG16F RG16UI DEPTH_COMPONENT24 DEPTH_COMPONENT32F DEPTH24_STENCIL8'],
    [8,'RGBA16F RGBA16UI RG32F RG32UI DEPTH32F_STENCIL8'], [16,'RGBA32F RGBA32UI']
  ]) for (const key of formats.split(' ')) bytesPerPixel.set(P[key],size);
  const watch = (key,fn) => {
    const original = P[key];
    originals.set(key,original);
    P[key] = function(...args) {
      const result = original.apply(this,args);
      fn(...args);
      return result;
    };
  };
  function reserve(handle,kind,n,desc) {
    if (!handle || !Number.isFinite(n)) return;
    const prev = sizes.get(handle) || 0;
    totals[kind] = (totals[kind]||0)+n-prev;
    bytes+=n-prev;
    peak=Math.max(peak,bytes);
    sizes.set(handle,n);
    if (n>=16*unit) {
      const key = [stage,kind,desc,mb(n)].join(' ');
      large[key]=(large[key]||0)+1;
    }
  }
  watch('activeTexture',n=>{active=n-P.TEXTURE0;});
  watch('bindTexture',(t,h)=>bound.set(active*65536+t,h));
  watch('bindRenderbuffer',(t,h)=>bound.set(t,h));
  watch('bindBuffer',(t,h)=>bound.set(t,h));
  for (const k of ['Texture','Buffer','Renderbuffer'])
    watch('delete'+k,h=>reserve(h,k,0));
  const storage = (target,levels,format,w,h,d=1)=>{
    const name=w+'x'+h+'x'+d+'@'+format;
    let px=0;
    for (let i=0; i<levels; i++) {
      px+=w*h*d;
      w=Math.max(1,w>>1); h=Math.max(1,h>>1);
      if (target===P.TEXTURE_3D) d=Math.max(1,d>>1);
    }
    reserve(bound.get(active*65536+target),'Texture',px*(bytesPerPixel.get(format)||4)*(target===P.TEXTURE_CUBE_MAP?6:1),name);
  };
  watch('texStorage2D',storage);
  watch('texStorage3D',storage);
  watch('bufferData',(t,data)=>reserve(bound.get(t),'Buffer',typeof data==='number'?data:data?.byteLength,t));
  const render = (t,s,f,w,h)=>reserve(bound.get(t),'Renderbuffer',w*h*Math.max(1,s)*(bytesPerPixel.get(f)||4),w+'x'+h);
  watch('renderbufferStorageMultisample',render);
  watch('renderbufferStorage',(t,f,w,h)=>render(t,1,f,w,h));
  window.storageStage = name => {
    stage=name;
    timeline[name]=mb(bytes);
    if (name!=='drawn') return;
    for (const [key,fn] of originals) P[key]=fn;
    bound.clear();
    window.requestedStorage = { timeline, peak:mb(peak), totals:Object.fromEntries(
      Object.entries(totals).map(([k,n])=>[k,mb(n)])), large };
  };
}
