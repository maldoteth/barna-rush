import * as THREE from 'three';
import { FACE } from './chunks.js';
import { VIEW, GRAIN, v, v4 } from './pass.js';

// One local bounce in camera space. Read the actual HDR frame before exposure,
// using the same sample locations as the depth prepass. A negative delta is
// contact shade. The fourth channel is metric depth for the joint upsample.
export function indirect() {
  return new THREE.RawShaderMaterial({
    name:'Barca indirect light', glslVersion:THREE.GLSL3, depthTest:false, depthWrite:false,
    uniforms:{ tC:v(null), tF:v(null), tZ:v(null), P:v4(), taps:v(8), shade:v(1), tick:v(0) },
    vertexShader:`
      precision highp float;
      in vec3 position;
      void main() { gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`
      precision highp float;
      precision highp int;
      uniform highp sampler2D tC, tF, tZ;
      uniform int taps;
      uniform float shade, tick;
      layout(location=0) out vec4 bounce;
      ${VIEW}
      ${FACE}
      ${GRAIN}
      void main() {
        ivec2 pixel=ivec2(gl_FragCoord.xy), size=textureSize(tZ,0);
        float z=texelFetch(tZ,pixel,0).r;
        bounce=vec4(0.,0.,0.,min(z,65000.));
        if (z>=36. || z<=.001) return;
        vec4 mat=texelFetch(tF,pixel*2,0);
        if (mat.b<=0. || mat.b>1.) return;
        vec2 inv=1./vec2(textureSize(tC,0));
        vec3 p=vp((vec2(pixel)*2.+.5)*inv,z), n=unocta(mat.rg);
        float radius=clamp(z*.145,.085,1.35);
        float extent=clamp(radius*float(size.y)/max(.001,2.*z*P.y),2.,69.);
        float seed=grain(gl_FragCoord.xy,tick);
        float angle=6.2831853*seed;
        vec2 dir=vec2(cos(angle),sin(angle));
        vec3 light=vec3(0.);
        float occ=0.;
        for(int i=0;i<16;i++) {
          if(i>=taps) break;
          float d=(float(i)+.35+.3*seed)/float(taps);
          ivec2 q=pixel+ivec2(round(dir*(1.+d*d*extent)));
          dir=mat2(-.737369,.67549,-.67549,-.737369)*dir;
          if(any(lessThan(q,ivec2(0))) || any(greaterThanEqual(q,size))) continue;
          float zz=texelFetch(tZ,q,0).r;
          if(abs(zz-z)>=radius || zz<=0.) continue;
          vec3 delta=vp((vec2(q)*2.+.5)*inv,zz)-p;
          float ds=max(dot(delta,delta),1e-8);
          vec3 toward=delta*inversesqrt(ds);
          float reach=max(0.,1.-ds/(radius*radius));
          float facing=max(0.,dot(n,toward)-.115);
          if(facing*reach<=0.) continue;
          vec4 other=texelFetch(tF,q*2,0);
          if(other.b<=0. || other.b>1.) continue;
          float form=facing*reach;
          occ+=form;
          float back=max(0.,dot(unocta(other.rg),-toward));
          vec3 incoming=clamp(texelFetch(tC,q*2,0).rgb,vec3(0.),vec3(6.));
          light+=incoming*back*form;
        }
        vec3 surface=clamp(texelFetch(tC,pixel*2,0).rgb,vec3(0.),vec3(10.));
        float energy=max(.045,dot(surface,vec3(.21,.72,.07)));
        vec3 reflectance=clamp(surface/energy,vec3(.08),vec3(1.45));
        float diffuse=smoothstep(.04,.5,mat.b);
        vec3 spill=min(.62*light/float(taps),vec3(.024+.23*energy))*reflectance;
        vec3 shadow=surface*min(.43,shade*occ/float(taps));
        bounce.rgb=(spill*diffuse-shadow)*(1.-smoothstep(22.,36.,z));
      }`,
  });
}

// Discard taps across depth jumps. Leave the receiving surface unchanged
// when all four taps miss so silhouettes cannot bleed into the background.
export const resolveLight=`
  uniform highp sampler2D tBounce;
  uniform float indirectOn;
  vec3 gatherBounce(vec2 uv, float depth) {
    float z=2.*nf.x*nf.y/(nf.y+nf.x-(depth*2.-1.)*(nf.y-nf.x));
    if(z>=36.) return vec3(0.);
    vec2 sampleAt=uv*res-.25;
    vec2 f=fract(sampleAt);
    ivec2 base=ivec2(floor(sampleAt)), limit=textureSize(tBounce,0)-ivec2(1);
    vec3 sum=vec3(0.);
    float weight=0.;
    for(int i=0;i<4;i++) {
      ivec2 o=ivec2(i&1,i>>1);
      vec4 b=texelFetch(tBounce,clamp(base+o,ivec2(0),limit),0);
      vec2 bilinear=mix(1.-f,f,vec2(o));
      float k=bilinear.x*bilinear.y*max(0.,1.-abs(b.w-z)/(.012+.026*z));
      sum+=b.rgb*k;
      weight+=k;
    }
    return sum/max(.12,weight);
  }`;
