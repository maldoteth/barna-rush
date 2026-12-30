import * as THREE from 'three';
import { bakeStrandLight } from '../vendor/humanoit/strand-light.js';

// Sample each lock in the neutral head pose. The library stores metres from
// the eyes. Move the centre to Humanoit's scalp only for the light integral.
// Distributing area prevents densely triangulated curls going black.
const N = 32, plane = N*N, scale = 68;
export function groomField(rest, triangles) {
  const data = new Float32Array(N*plane);
  const x0 = N/2, y0 = N/2, z0 = N/2 - .085*scale;
  function scatter(x,y,z,mass) {
    if (!(x>=1 && x<N-2 && y>=1 && y<N-2 && z>=1 && z<N-2)) return;
    const i = (x|0) + N*(y|0) + plane*(z|0);
    x %= 1; y %= 1; z %= 1;
    for (let k=0;k<8;k++) {
      const w = (k&1 ? x : 1-x)*(k&2 ? y : 1-y)*(k&4 ? z : 1-z);
      data[i+(k&1)+N*((k>>1)&1)+plane*(k>>2)] += mass*w;
    }
  }
  for (let i=0;i<triangles.length;i+=3) {
    const a=3*triangles[i], b=3*triangles[i+1], c=3*triangles[i+2];
    const x=rest[a]*scale+x0, y=rest[a+1]*scale+y0, z=rest[a+2]*scale+z0;
    const u=(rest[b]-rest[a])*scale, v=(rest[b+1]-rest[a+1])*scale, w=(rest[b+2]-rest[a+2])*scale;
    const p=(rest[c]-rest[a])*scale, q=(rest[c+1]-rest[a+1])*scale, r=(rest[c+2]-rest[a+2])*scale;
    const area=.5*Math.hypot(v*r-w*q,w*p-u*r,u*q-v*p);
    if (!area) continue;
    const count=Math.min(32,Math.ceil(area*3));
    for (let j=0;j<count;j++) {
      const f=Math.sqrt((j+.5)/count), s=f*((j*.618034+.5)%1), t=f-s;
      scatter(x+u*s+p*t,y+v*s+q*t,z+w*s+r*t,.18*area/count);
    }
  }
  // Limit the influence of many transparent sheets stacked on the same spot.
  for (let i=0;i<data.length;i++) data[i] /= 1+.68*data[i];
  const field=bakeStrandLight({data,w:N,h:N,l:N,scale,ox:-x0/scale,oy:1.61-y0/scale,oz:.01-N/(2*scale)});
  const bytes=new Uint8Array(rest.length/3*4);
  for (let a=0,b=0;a<rest.length;a+=3,b+=4) {
    let x=rest[a]*scale+x0, y=rest[a+1]*scale+y0+.3, z=rest[a+2]*scale+z0;
    bytes[b+2]=bytes[b+3]=128;
    if (!(x>=0 && x<N-1 && y>=0 && y<N-1 && z>=0 && z<N-1)) continue;
    const i=(x|0)+N*(y|0)+plane*(z|0);
    x%=1; y%=1; z%=1;
    let mass=0, depth=0, dx=0, dz=0;
    for (let k=0;k<8;k++) {
      const j=4*(i+(k&1)+N*((k>>1)&1)+plane*(k>>2));
      const w=(k&1 ? x : 1-x)*(k&2 ? y : 1-y)*(k&4 ? z : 1-z);
      mass+=field[j]*w; depth+=field[j+1]*w; dx+=field[j+2]*w; dz+=field[j+3]*w;
    }
    bytes[b]=Math.round(mass); bytes[b+1]=Math.round(depth);
    bytes[b+2]=Math.round(dx); bytes[b+3]=Math.round(dz);
  }
  return bytes;
}

// Keep coverage, the original hair dye, scattering and strand anisotropy.
// A denser root sees less sky. Looser edges catch a narrow transmitted light.
function receive(m, cards) {
  const prior=m.onBeforeCompile, key=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>key+'-groom1';
  m.onBeforeCompile=shader=>{
    prior(shader);
    shader.vertexShader=`attribute vec4 aGroom; varying vec4 vGroom;
      #ifdef CROWN_ROOTS
      varying vec3 vCrown;
      #endif
    `+shader.vertexShader.replace('#include <project_vertex>',`
      vGroom = aGroom;
      #ifdef CROWN_ROOTS
      vCrown = position;
      #endif
      #include <project_vertex>`);
    const lighting = cards ? `
      float edge = min(1., length(vGroom.ba - vec2(.502))*2.);
      float rim = 1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);
      outgoingLight *= 1. - .32*vGroom.g - .18*vGroom.r + .29*edge*rim*(1.-vGroom.g);
    ` : `
      float contact = clamp(.64*vGroom.r + .83*vGroom.g,0.,1.);
      outgoingLight *= vec3(1.) - contact*vec3(.31,.36,.4);
    `;
    shader.fragmentShader='varying vec4 vGroom;\n'+shader.fragmentShader
      .replace('#include <opaque_fragment>', '{'+lighting+'}\n#include <opaque_fragment>');
  };
}

export function shadeLocks(h) {
  const {hair,skin}=h.parts;
  if (!hair) return;
  const bytes=groomField(h.rest,hair.geometry.index.array);
  const field=new THREE.BufferAttribute(bytes,4,true);
  for (const geometry of [h.near,h.far,hair.geometry]) geometry.setAttribute('aGroom',field);
  receive(hair.material,true);
  receive(skin.material,false);
}
