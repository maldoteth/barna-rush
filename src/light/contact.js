import * as THREE from 'three';
import { INDEX } from '../hero/rig.js';

// The camera cannot see underneath a shoe or a chassis. Estimate missing
// skylight on road surfaces from the pose before perspective projection.
// All coordinates here are in flat street space, before the land height.
const vec = () => ({ value:new THREE.Vector4() });
export const contactUniforms = {
  groundActor:vec(), groundShape:vec(), groundFront:vec(), groundBack:vec(), groundLoad:vec(),
};
const { groundActor:actor, groundShape:shape, groundFront:front, groundBack:back, groundLoad:load }=contactUniforms;
const temp=new THREE.Vector3();

function joint(hero,index) {
  temp.set(0,0,0);
  for (let bone=hero.body.bones[index];bone;bone=bone.parent) {
    temp.multiply(bone.scale).applyQuaternion(bone.quaternion).add(bone.position);
    if (bone===hero.root) break;
  }
  return temp;
}
function sole(hero,ankle,toe,target) {
  const a=joint(hero,ankle);
  const x=a.x, z=a.z, y=a.y-.096;
  const tip=joint(hero,toe);
  target.set(x,z,tip.x,tip.z);
  return Math.max(0,Math.min(y,tip.y-.034)-hero.root.position.y);
}
export function groundContact(mode,hero,foot,drive) {
  actor.value.w=0;
  if (mode==='drive' && drive?.on && drive.body?.wheels) {
    const c=drive.body, [fl,fr,bl,br]=c.wheels;
    actor.value.set(c.x,c.z,c.ride.y,2);
    shape.value.set(c.fx,c.fz,c.hl,c.hw);
    front.value.set(fl.a,fl.b,fr.a,fr.b);
    back.value.set(bl.a,bl.b,br.a,br.b);
    load.value.set(fl.load,fr.load,bl.load,br.load);
  } else if (mode==='foot' && hero?.body?.bones && foot && !foot.away && !foot.car) {
    const p=hero.root.position;
    actor.value.set(p.x,p.z,p.y,1);
    const l=sole(hero,INDEX.footL,INDEX.toeL,front.value);
    const r=sole(hero,INDEX.footR,INDEX.toeR,back.value);
    load.value.set(l,r,Math.min(1,Math.max(0,foot.air||0)*6),0);
  }
  return actor.value.w;
}

export const CONTACT=`
uniform vec4 groundActor, groundShape, groundFront, groundBack, groundLoad;
float soleShade(vec2 p, vec4 line, float h) {
  vec2 ab=line.zw-line.xy;
  vec2 d=p-line.xy-ab*clamp(dot(p-line.xy,ab)/max(.001,dot(ab,ab)),-.26,1.39);
  float r=dot(d,d);
  return (.46*exp(-r*205.)+.28*exp(-r*51.))*exp(-h*12.);
}
float groundShade(vec3 point) {
  if(groundActor.w<.5) return 1.;
  vec2 d=point.xz-groundActor.xy;
  float r=dot(d,d);
  float height=abs(point.y-groundActor.z);
  if(r>24. || height>1.3) return 1.;
  if(groundActor.w<1.5) {
    if(r>2.) return 1.;
    float feet=max(soleShade(point.xz,groundFront,groundLoad.x),soleShade(point.xz,groundBack,groundLoad.y));
    return 1.-min(.82,feet+.18*exp(-r*4.8))*(1.-groundLoad.z)*(1.-smoothstep(.15,.55,height));
  }
  vec2 u=groundShape.xy;
  vec2 p=vec2(dot(d,u),dot(d,vec2(-u.y,u.x)));
  vec2 gap=max(abs(p)-groundShape.zw+vec2(.26,.17),vec2(0.));
  vec4 a=p.xyxy-groundFront, b=p.xyxy-groundBack;
  vec4 patches=vec4(dot(a.xy,a.xy),dot(a.zw,a.zw),dot(b.xy,b.xy),dot(b.zw,b.zw));
  vec4 weight=clamp(groundLoad,0.,1.);
  float tyres=dot(weight,exp(-patches*22.));
  float chassis=exp(-dot(gap,gap)*1.95)*min(1.,dot(weight,vec4(.55)));
  return 1.-min(.87,.64*chassis+.32*tyres)*(1.-smoothstep(.34,1.3,height));
}`;
