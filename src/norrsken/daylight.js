import * as THREE from 'three';
import { HOUSE } from './skin.js';
import { beach } from './beach.js';

/** The light of each time the game knows (src/sky.js), as the house gets it: the sky on its light maps, its lamps, the sun and where it stands in the frame of the house, the colour of the sky outside. */
export const hours = {
  morning: { day: [1.5, 1.47, 1.46], lamp: 0.95, sun: [4.3, 3.5, 2.7], dir: [0.6, 0.4, -0.7], sky: [0.85, 0.92, 1.05] },
  noon: { day: [1.85, 1.83, 1.8], lamp: 0.9, sun: [2.8, 2.65, 2.46], dir: [0.25, 0.8, -0.55], sky: [0.75, 0.95, 1.25] },
  golden: { day: [1.12, 1.04, 0.98], lamp: 1.08, sun: [5.2, 3.3, 1.6], dir: [0.35, 0.32, 0.88], sky: [0.85, 0.75, 0.75] },
  night: { day: [0.03, 0.035, 0.06], lamp: 1.35, sun: [0, 0, 0], dir: [0, 1, 0], sky: [0.02, 0.03, 0.07] },
};
const mixed = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** One of these lights under a sky of rain, wet from 0 to 1: no sun, less of the sky, all of it grey. */
const under = (q, wet) => {
  const grey = (q.sky[0] + q.sky[1] + q.sky[2]) * 0.26;
  return { day: q.day.map(v => v * (1 - 0.35 * wet)), lamp: q.lamp + 0.12 * wet, sun: q.sun.map(v => v * (1 - wet)), sky: mixed(q.sky, [grey, grey * 1.04, grey * 1.1], wet) };
};

function reflections() {
  const faces = [];
  for (let side = 0; side < 6; side++) {
    const pixels = new Uint8Array(16 * 16 * 4);
    for (let i = 0; i < 256; i++) {
      const x = i % 16,
        y = Math.floor(i / 16);
      const top = side === 2 || (side !== 3 && y < 8);
      const window = top && side % 2 === 1 && x % 4 !== 0;
      pixels.set(window ? [147, 186, 212, 255] : top ? [91, 83, 69, 255] : [46, 37, 32, 255], i * 4);
    }
    faces.push(new THREE.DataTexture(pixels, 16, 16));
  }
  const map = new THREE.CubeTexture(faces);
  map.needsUpdate = true;
  return map;
}

function horizon() {
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { sky: { value: new THREE.Vector3() }, sun: HOUSE.uSun, warmth: HOUSE.uSunC, eye: HOUSE.uEye },
    vertexShader: `varying vec3 d;
      void main(){ d=position; gl_Position=projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * .999999; }`,
    fragmentShader: `varying vec3 d; uniform vec3 sky, sun, warmth, eye;
      float hash(float f){return fract(sin(f*34.7)*4751.534);}
      void main(){
        vec3 q=normalize(d); float a=atan(q.x,-q.z), y=q.y;
        vec3 haze=sky*1.65, c=mix(haze,sky*vec3(.27,.58,1.1),smoothstep(0.,.56,y));
        c+=warmth*pow(max(0.,dot(q,sun)),80.)*.18;
        float ground=max(0.,eye.y+.35), ray=ground/max(.0001,-y);
        if(y<0.) {
          vec2 pos=eye.xz+q.xz*ray;
          float waves=sin(pos.y*2.+sin(pos.x)*.5)*.045+hash(floor(pos.y*2.7))*.06;
          vec3 sea=mix(sky*vec3(.025,.31,.4),sky*vec3(.15,.43,.66),smoothstep(50.,400.,ray));
          c=sea+waves*sky*(1.-smoothstep(60.,160.,ray));
          c=mix(c,haze,.7*(1.-smoothstep(0.,.018,-y)));
          if(pos.y > -66.+sin(pos.x*.03)*5.-.75*max(0.,-pos.x-120.)) { float far=-pos.x-120.; c=mix(sky*vec3(1.06,.76,.44), sky*vec3(.5,.47,.42)*(.9+.2*hash(floor(pos.x*.06)+floor(pos.y*.06)*13.)), smoothstep(0.,30.,far)*smoothstep(-26.,-14.,pos.y+66.+.75*max(0.,far))); }
          if(pos.y > -18.) c=sky*vec3(.59,.51,.42)*(.91+.09*step(.035,fract(pos.x*.45)));
          if(pos.y > 28.) c=sky*vec3(.28,.29,.26);
        }
        float ridge=(.036+.012*sin(a*7.+1.)+.007*sin(a*17.)+.003*sin(a*41.))*smoothstep(-1.12,-1.5,a)*smoothstep(-3.1,-2.5,a);
        if(y>0. && y<ridge) c=mix(haze,sky*vec3(.3,.4,.42),.5);
        if(a>1.24||a<-1.12){
          float t=a*27., id=floor(t), h=.022+hash(id)*.108;
          float base=y+ground/150.;
          if(base<h && base>-.01){
            c=sky*mix(vec3(.32,.33,.32),vec3(.78,.68,.54),hash(id+2.));
            if(fract(t*5.)<.56 && fract(base*67.)<.55){
              c*=.43;
              if(hash(floor(t*5.)+floor(base*67.)*317.)>.82) c+=vec3(.5,.3,.1);
            }
          }
        }
        gl_FragColor=vec4(c,0.);
      }`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(340, 32, 16), material);
}

export class Daylight {
  constructor(house) {
    this.house = house;
    this.sky = horizon();
    this.beach = beach(this.sky.material.uniforms.sky);
    house.group.add(this.beach);
    this.depth = new THREE.WebGLRenderTarget(2048, 2048, { depthTexture: new THREE.DepthTexture(2048, 2048, THREE.FloatType) });
    HOUSE.tRoom.value = reflections();
    HOUSE.uGlow.value = 1.1;
  }

  /** A static shadow map in local metres for the sun of an hour. Draw only the building, before the player or the sky is added. */
  sun(renderer, hour) {
    const { group } = this.house,
      home = group.parent;
    const scene = new THREE.Scene(),
      camera = new THREE.OrthographicCamera(-60, 60, 60, -60, 1, 260);
    const prev = renderer.getRenderTarget(),
      local = group.matrix.clone(),
      hidden = [],
      shown = [];
    const dir = HOUSE.uSun.value.fromArray(hours[hour].dir).normalize();
    camera.position.set(50, 5, 14).addScaledVector(dir, 120);
    camera.lookAt(50, 5, 14);
    camera.updateMatrixWorld();
    HOUSE.uShade.value
      .makeTranslation(0.5, 0.5, 0.5)
      .multiply(new THREE.Matrix4().makeScale(0.5, 0.5, 0.5))
      .multiply(camera.projectionMatrix)
      .multiply(camera.matrixWorldInverse);
    group.position.set(0, 0, 0);
    group.rotation.set(0, 0, 0);
    scene.add(group);
    group.traverse(o => {
      if (!o.visible) {
        shown.push(o);
        o.visible = true;
      }
      if (o.name === 'glass') {
        o.visible = false;
        hidden.push(o);
      }
    });
    HOUSE.uShadeOn.value = 0;
    HOUSE.tShade.value = null;
    try {
      renderer.setRenderTarget(this.depth);
      renderer.clear();
      renderer.render(scene, camera);
    } finally {
      renderer.setRenderTarget(prev);
      for (const o of hidden) o.visible = true;
      for (const o of shown) o.visible = false;
      group.removeFromParent();
      home?.add(group);
      local.decompose(group.position, group.quaternion, group.scale);
      group.updateMatrixWorld(true);
    }
    HOUSE.tShade.value = this.depth.depthTexture;
  }

  /** The light of an hour at once. */
  set(eye, hour, wet = 0) {
    this.now = under(hours[hour], wet);
    this.hour = hour;
    this.veil = 1;
    this.show(eye);
  }
  /** The same as time goes by: colours glide; the sun sinks, takes its new place while it is dark, and rises again, so its shadows never jump. */
  turn(renderer, eye, hour, wet, dt) {
    const goal = under(hours[hour], wet),
      k = 1 - Math.exp(-dt * 2.6);
    this.now ??= goal;
    this.now = { day: mixed(this.now.day, goal.day, k), lamp: this.now.lamp + (goal.lamp - this.now.lamp) * k, sun: mixed(this.now.sun, goal.sun, k), sky: mixed(this.now.sky, goal.sky, k) };
    const moved = this.hour !== hour;
    this.veil = Math.max(0, Math.min(1, (this.veil ?? 1) + dt * (moved ? -2.2 : 1.5)));
    if (moved && !this.veil) {
      this.sun(renderer, hour);
      this.hour = hour;
    }
    this.show(eye);
  }
  show(eye) {
    const q = this.now;
    HOUSE.uEye.value.copy(eye);
    this.sky.position.copy(eye);
    this.beach.visible = eye.y > 0 && eye.z < 27.5;
    HOUSE.uDay.value.fromArray(q.day);
    HOUSE.uLamp.value = q.lamp;
    HOUSE.uRoom.value = 0.1 + 0.48 * q.day[1];
    HOUSE.uSunC.value.fromArray(q.sun).multiplyScalar(this.veil);
    HOUSE.uShadeOn.value = q.sun[0] * this.veil > 0.002 ? 1 : 0;
    this.sky.material.uniforms.sky.value.fromArray(q.sky);
  }
}
