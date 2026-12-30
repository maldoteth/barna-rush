// A stack of material maps whose pixels live only on the graphics card.
// Three owns the texture and its lifetime. WebGL2 takes a rectangle at a
// time, so empty wardrobe space never needs a second copy in system RAM.
import * as THREE from 'three';

export class TexturePages {
  constructor(side, depth, colour, repeat=false) {
    const t = this.texture = new THREE.DataArrayTexture(null,side,side,depth);
    t.source.dataReady = false;
    t.generateMipmaps = true;
    t.mipmapsAutoUpdate = false;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.anisotropy = repeat ? 8 : 4;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (colour) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    this.queue = [];
    this.patches = 0;
    this.bytes = 0;
  }

  open(renderer, packed=false) {
    this.renderer = renderer;
    const t = this.texture;
    renderer.initTexture(t);
    const gl = renderer.getContext();
    this.handle = renderer.properties.get(t).__webglTexture;
    if (!this.handle) throw Error('Could not allocate street texture');
    this.lastLevel = Math.log2(t.image.width) - (packed ? 1 : 0);
    if (packed) {
      // The final 1x1 mip of a tiled page would mix four different outfits.
      this.bind();
      gl.texParameteri(gl.TEXTURE_2D_ARRAY,gl.TEXTURE_MAX_LEVEL,this.lastLevel);
      renderer.state.unbindTexture();
    }
    for (const tile of this.queue) {
      this.write(...tile);
      tile[0] = null;
    }
    this.queue.length = 0;
  }

  bind() {
    const r = this.renderer, gl = r.getContext(), state = r.state;
    state.activeTexture(gl.TEXTURE0);
    state.bindTexture(gl.TEXTURE_2D_ARRAY,this.handle,gl.TEXTURE0);
    state.pixelStorei(gl.UNPACK_ALIGNMENT,1);
    state.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    state.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    state.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  }

  write(data,layer,x=0,y=0,size=this.texture.image.width) {
    const {width,depth} = this.texture.image;
    if (layer<0 || layer>=depth || x<0 || y<0 || x+size>width || y+size>width ||
        (ArrayBuffer.isView(data) ? data.byteLength!==size*size*4 :
          data.width!==size || data.height!==size)) throw RangeError('Unexpected street tile');
    if (!this.handle) {
      this.queue.push([data,layer,x,y,size]);
      return;
    }
    const r = this.renderer, gl = r.getContext();
    if (this.ready) return this.replace(data,layer,x,y,size);
    this.bind();
    try {
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,x,y,layer,size,size,1,gl.RGBA,gl.UNSIGNED_BYTE,data);
      this.bytes += size*size*4;
    } finally { r.state.unbindTexture(); }
  }

  finish() {
    const gl = this.renderer.getContext();
    this.bind();
    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    this.renderer.state.unbindTexture();
    this.ready = true;
  }

  // A new coat needs its own mip chain. Make just that chain in a temporary
  // 2D texture, then copy it into the array without touching its neighbours.
  // Both ends have the same encoding, including linear relief channels.
  replace(data,layer,x,y,size) {
    const r = this.renderer, gl = r.getContext(), state = r.state;
    const old = r.getRenderTarget(), face = r.getActiveCubeFace(), mip = r.getActiveMipmapLevel();
    const sheet = gl.createTexture(), read = gl.createFramebuffer();
    const levels = Math.log2(size)+1, colour = this.texture.colorSpace===THREE.SRGBColorSpace;
    this.bind();
    try {
      state.bindTexture(gl.TEXTURE_2D,sheet,gl.TEXTURE0);
      gl.texStorage2D(gl.TEXTURE_2D,levels,colour ? gl.SRGB8_ALPHA8 : gl.RGBA8,size,size);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,data);
      gl.generateMipmap(gl.TEXTURE_2D);
      state.unbindTexture();
      this.bind();
      state.bindFramebuffer(gl.READ_FRAMEBUFFER,read);
      for (let level=0;level<levels && level<=this.lastLevel;level++) {
        const edge = size>>level;
        gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,sheet,level);
        gl.copyTexSubImage3D(gl.TEXTURE_2D_ARRAY,level,x>>level,y>>level,layer,0,0,edge,edge);
      }
      this.patches++;
    } finally {
      state.unbindTexture();
      state.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
      gl.deleteFramebuffer(read);
      gl.deleteTexture(sheet);
      if (old) r.setRenderTarget(old,face,mip);
    }
  }
}
