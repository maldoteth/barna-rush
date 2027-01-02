import * as THREE from 'three';

// A small depth field in the neutral head frame, in metres from the eyes.
// Sample the scalp and the outer locks separately. Transparent tips should
// not pull all the neighbouring roots up through the top of a hairstyle.
const cells = 72, step = .0025;
function surface(points, indices) {
  const grid = new Float32Array(cells*cells).fill(Infinity);
  for (let k=0;k<indices.length;k+=3) {
    const i=3*indices[k], j=3*indices[k+1], l=3*indices[k+2];
    const x=points[i], y=points[i+1], z=points[i+2];
    const ux=points[j]-x, uy=points[j+1]-y, uz=points[j+2]-z;
    const vx=points[l]-x, vy=points[l+1]-y, vz=points[l+2]-z;
    const d=ux*vy-uy*vx;
    if (Math.abs(d)<1e-11 || Math.max(y,y+uy,y+vy)<.036) continue;
    const left=Math.max(0,Math.ceil((x+Math.min(0,ux,vx))/step)+cells/2);
    const right=Math.min(cells-1,Math.floor((x+Math.max(0,ux,vx))/step)+cells/2);
    const top=Math.max(0,Math.ceil((y+Math.min(0,uy,vy))/step));
    const end=Math.min(cells-1,Math.floor((y+Math.max(0,uy,vy))/step));
    for (let row=top; row<=end; row++) for(let col=left;col<=right;col++) {
      const a=(col-cells/2)*step-x, b=row*step-y;
      const s=(a*vy-b*vx)/d, t=(b*ux-a*uy)/d;
      if (s<-.0001 || t<-.0001 || s+t>1.0001) continue;
      const q=row*cells+col;
      grid[q]=Math.min(grid[q],z+s*uz+t*vz);
    }
  }
  return (x,y)=>{
    const a=Math.round(x/step)+cells/2, b=Math.round(y/step);
    if (a<1 || a>=cells-1 || b<1 || b>=cells-1) return Infinity;
    // Smooth across the small gaps between the original ribbons.
    let sum=0, count=0;
    for (let j=-1;j<=1;j++) for (let i=-1;i<=1;i++) {
      const value=grid[(b+j)*cells+a+i];
      if (value<.075) { sum+=value; count++; }
    }
    return count ? sum/count : Infinity;
  };
}

// Short spring-shaped locks follow the crown. Each guide has a broad core,
// finer strands wound around the core and an independent loose end.
export function curlGeometry(rest, skull, cards) {
  // Front rays miss the locks curving behind the temples. Fit each side
  // in profile, then turn its ribbons back into the same neutral frame.
  const centre=.116;
  function profile(side) {
    if (!side) return [surface(rest,skull),surface(rest,cards)];
    const points=new Float32Array(rest.length);
    for (let i=0;i<points.length;i+=3) {
      points[i]=side*(rest[i+2]-centre);
      points[i+1]=rest[i+1];
      points[i+2]=-side*rest[i];
    }
    return [surface(points,skull),surface(points,cards)];
  }
  const frontCount=186, perSide=60;
  const n=32, guides=frontCount+2*perSide, fibres=3;
  let [scalp,outer]=profile(0);
  const total=guides*fibres*2*(n+1);
  const p=new Float32Array(total*3), normal=new Int8Array(total*3);
  const strand=new Uint8Array(total*3), uv=new Uint16Array(total*2);
  const weight=new Uint8Array(total*4), loose=new Uint8Array(total);
  const index=new Uint16Array(guides*fibres*n*6), groom=new Uint8Array(total*4);
  let seed=39127, v=0, ix=0;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tau=2*Math.PI;
  const path=new Float32Array((n+1)*3);
  for (let k=0;k<guides;k++) {
    const side=k<frontCount ? 0 : k<frontCount+perSide ? -1 : 1;
    if (k===frontCount || k===frontCount+perSide) [scalp,outer]=profile(side);
    const x=(rand()-.5)*(side ? .124 : k<56 || k>=156 ? .06 : .147);
    const y=side ? .057+rand()*.069 : .076+rand()*.056-.021*Math.abs(x)/.073;
    const limit=side ? .033 : .014;
    const z=scalp(x,y), cover=outer(x,y);
    if (!Number.isFinite(Math.min(z,cover))) continue;
    const front=Number.isFinite(z) ? Math.min(z,Math.max(z-limit,cover)) : cover;
    if (side && (!Number.isFinite(cover) || front>-.024)) continue;
    const twist=(rand()<.5?-1:1)*tau*(.51+rand()*1.16);
    const phase=tau*rand(), radius=.0018+.0049*rand(), hue=rand();
    const dx=(side ? side*.012 : x*.23)+(rand()-.5)*.027;
    const dy=(side ? -1 : 1)*(.009+rand()*.019);
    const lean=rand()-.5, density=.55+.45*rand();
    // Follow the underlying surface along the guide, never along each
    // individual fibre. The curl keeps its cross section over a seam.
    const depths=new Float32Array(n+1);
    let current=front;
    for(let i=0;i<=n;i++) {
      const t=i/n, a=x+dx*t, b=y+dy*t;
      const skin=scalp(a,b), tip=outer(a,b);
      const next=Number.isFinite(skin) ? Math.min(skin,Math.max(skin-limit,tip)) : tip;
      if (Number.isFinite(next)) current+=Math.max(-.0013,Math.min(.0013,(next-current)*.45));
      depths[i]=current;
    }
    for (let f=0;f<fibres;f++) {
      const w=f===0 ? .00029 : .000068+rand()*.000098;
      const tint=Math.round(255*Math.min(1,hue*.72+rand()*.28));
      const fly=f===fibres-1, shift=(rand()-.5)*(fly ? 1.18:.55);
      const r=radius*(.78+.41*rand()), off=(rand()-.5)*(fly ? .005:.0015);
      for(let i=0;i<=n;i++) {
        const t=i/n, a=phase+twist*t+shift*t+.58*Math.sin(t*tau+phase)+.18*Math.sin(t*13.+shift);
        const radiusAt=r*(.61+.3*Math.sin(t*5.5+phase)+.16*Math.sin(t*12.+shift));
        const u=Math.cos(a)*radiusAt, m=Math.sin(a)*radiusAt;
        const lift=.0063*Math.sin(Math.PI*t)+.0007*t;
        path[3*i]=x+dx*t+u+off*t;
        path[3*i+1]=y+dy*t+m*(.42+.31*hue)+u*lean;
        path[3*i+2]=depths[i]+.0035-lift+m*.6-u*.22+off*.55;
      }
      for(let i=0;i<=n;i++) {
        const t=i/n, a=Math.max(0,i-1)*3, b=Math.min(n,i+1)*3;
        const tx=path[b]-path[a], ty=path[b+1]-path[a+1];
        const scale=w*density*(.08+.92*Math.min(1,(1-t)*4.3))/Math.max(.00001,Math.hypot(tx,ty));
        const X=path[3*i], Y=path[3*i+1], Z=path[3*i+2];
        const headX=side ? -side*Z : X, headZ=side ? centre+side*X : Z;
        const norm=127/Math.max(.0001,Math.hypot(headX,Y-.022,headZ-.078));
        for(const edge of [-1,1]) {
          const j=3*v;
          const offset=ty*scale*edge;
          p[j]=side ? headX : X-offset;
          p[j+1]=Y+tx*scale*edge;
          p[j+2]=headZ-side*offset;
          normal[j]=headX*norm; normal[j+1]=(Y-.022)*norm; normal[j+2]=(headZ-.078)*norm;
          uv[2*v]=edge<0 ? 0 : 65535; uv[2*v+1]=Math.round(t*65535);
          strand[j]=255; strand[j+1]=tint; strand[j+2]=f===0?255:0;
          weight[4*v]=255;
          loose[v]=Math.round((fly?142:92)*t*t);
          groom[4*v]=Math.round(140*(1-t)); groom[4*v+1]=Math.round(111*(1-t));
          groom[4*v+2]=groom[4*v+3]=128;
          v++;
        }
        if(i) {
          index[ix++]=v-4; index[ix++]=v-3; index[ix++]=v-2;
          index[ix++]=v-2; index[ix++]=v-3; index[ix++]=v-1;
        }
      }
    }
  }
  if (!v) return null;
  const g=new THREE.BufferGeometry();
  for(const [name,array,width] of [
    ['position',p,3],['normal',normal,3],['uv',uv,2],['aCoil',strand,3],
    ['loose',loose,1],['aGroom',groom,4],['skinIndex',new Uint8Array(v*4),4],['skinWeight',weight,4],
  ]) g.setAttribute(name,new THREE.BufferAttribute(array.subarray(0,v*width),width,
    name!=='position' && name!=='skinIndex'));
  g.setIndex(new THREE.BufferAttribute(index.subarray(0,ix),1));
  return g;
}

// Use the same program and skinning as the rest of the hair. The new
// fibres bring their own cross section and tangent instead of sampling
// the stretched colour and direction on the old hair sheets.
export function crown(h) {
  const hair=h.parts.hair;
  if (h.id!=='fp2' || !hair) return;
  const g=curlGeometry(h.rest,h.near.index.array,hair.geometry.index.array);
  if (!g) return;
  const m=hair.material;
  hair.geometry.setAttribute('aCoil',new THREE.BufferAttribute(new Uint8Array(h.rest.length),3,true));
  m.defines = {...m.defines, CROWN_FIBRES:1, CROWN_ROOTS:1};
  const skin=h.parts.skin.material;
  skin.defines = {...skin.defines, CROWN_ROOTS:1};
  const q=new THREE.SkinnedMesh(g,m);
  q.name='head-curls';
  q.castShadow=false;
  q.receiveShadow=hair.receiveShadow;
  q.frustumCulled=false;
  return q;
}
