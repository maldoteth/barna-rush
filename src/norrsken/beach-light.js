import * as THREE from 'three';
import { R } from '../road/map.js';
import { W, SWASH } from '../road/water.js';
import { noiseTexture } from '../textures.js';
import { HOUSE } from './skin.js';

export const face = { shore: 1, lawn: 2, deck: 3, trunk: 4, fan: 5, glass: 6, windows: 7, glow: 8, sail: 9, walker: 10, arcade: 11, pool: 12 };

const vertexShader = `
attribute vec3 surface;
uniform float uTime;
varying vec3 p, tint;
varying vec2 uvM;
flat varying int kind;
void main() {
  p = position;
  tint = color;
  uvM = surface.yz;
  kind = int(surface.x);
  bool shadow = projectionMatrix[2][3] == 0.;
  if (kind == ${face.fan}) {
    float sway = .045 * uvM.y * uvM.y * sin(1.7*uTime + p.x + p.z);
    p.xz += vec2(sway, sway*.6);
  } else if (kind == ${face.sail}) {
    p.y += .14 * sin(uTime*1.1 + uvM.x);
    p.x += .026 * (p.y+1.7) * cos(uTime*.86 + uvM.x);
  } else if (kind == ${face.walker}) {
    float a = uTime*.047 + uvM.x;
    p.x += sin(a)*23. + uvM.y * sin(uTime*5.6 + uvM.x)*cos(a);
    p.y += .026*abs(sin(uTime*5.6 + uvM.x));
  }
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);
  if (!shadow) gl_Position.z = min(gl_Position.z, gl_Position.w*.999995);
  else if (kind == ${face.walker}) gl_Position = vec4(2.,2.,2.,1.);
}`;

const fragmentShader = `
uniform highp sampler2D tShade;
uniform sampler2D tN, tWave;
uniform mat4 uShade;
uniform vec3 uEye, uDay, uSun, uSunC, sky;
uniform float uTime, uShadeOn, uWet;
varying vec3 p, tint;
varying vec2 uvM;
flat varying int kind;
${SWASH}
float hash(vec2 xy) {
  vec3 q = fract(xy.xyx * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float sunAt(vec3 n) {
  if (uShadeOn < .5) return 1.;
  vec3 q = (uShade * vec4(p + n*.055,1.)).xyz;
  float edge = max(abs(q.x-.5),abs(q.y-.5));
  if (edge > .495 || q.z < 0. || q.z > 1.) return 1.;
  vec2 texel = q.xy * vec2(textureSize(tShade,0)) - .5;
  ivec2 base = ivec2(floor(texel));
  vec2 f = fract(texel);
  float s = 0.;
  for (int j=0; j<2; j++) for (int i=0; i<2; i++) {
    float k = (i==0 ? 1.-f.x : f.x) * (j==0 ? 1.-f.y : f.y);
    s += k * step(q.z-.0008,texelFetch(tShade,base+ivec2(i,j),0).r);
  }
  return mix(s,1.,smoothstep(.42,.495,edge));
}
float lines(float u, float width) {
  float px = max(.0001,fwidth(u));
  return (1.-smoothstep(width-px*.5,width+px*.5,abs(fract(u+.5)-.5))) * (1.-smoothstep(.45,1.1,px));
}
vec3 sea(vec2 w, float depth, vec3 view, float range, vec3 air) {
  vec2 slow = vec2(.003,.006)*uTime;
  float lod = clamp(log2(range*.009),.6,6.);
  vec2 wind = textureLod(tN,w/218.-slow*.13,lod).rg;
  vec2 fine = textureLod(tN,w/13.+slow,lod+1.).rg;
  vec2 wave = textureLod(tWave,w/39.-slow,lod+.7).xy-.5;
  wave += (textureLod(tWave,w.yx/17.+slow.yx*1.5,lod+1.).yx-.5)*.84;
  wave += (textureLod(tWave,w/6.5-slow*1.8,lod+1.6).xy-.5)*.59;
  float near = 1.-smoothstep(320.,1300.,range);
  float chop = smoothstep(.3,.72,wind.r*.7+fine.g*.3);
  float shoal = 1.-smoothstep(11.,65.,depth+(wind.g-.5)*19.);
  float swell = cos(dot(w,vec2(.065,.24))-uTime*.91+wind.g*12.+fine.x*5.);
  float phase = sqrt(max(depth+3.,.1))*3.95+uTime*1.03+wind.r*7.+fine.x*.65;
  float curl = cos(phase);
  vec2 slope = wave * (.8+.6*chop+uWet*.19);
  slope.y += mix(swell*.026+(fine.y-.5)*.32,sin(phase)*.14,shoal);
  vec3 n = normalize(vec3(slope.x,1.,slope.y));
  float grazing = clamp(dot(view,n),0.,1.);
  float flash = pow(max(0.,dot(reflect(-view,n),uSun)),140.);
  vec3 deep = mix(vec3(.006,.044,.083),vec3(.012,.092,.146),wind.g);
  deep = mix(deep,vec3(.016,.175,.184),shoal);
  deep = mix(deep,vec3(.165,.214,.153),1.-smoothstep(0.,10.,depth));
  vec3 skyLight = air * mix(vec3(.21,.43,.70),vec3(.65,.77,.91),1.-grazing);
  vec3 c = deep*(uDay*.72+uSunC*.22) + skyLight*(.055+.29*pow(1.-grazing,5.))*(.55+.6*chop);
  c = mix(air*vec3(.061,.167,.282),c,near);
  float silver = smoothstep(.62,.77,fine.x*.62+wind.g*.38+wave.y*.8);
  c += uSunC * (flash*3.+silver*.21) * near;
  if (depth < 28.) {
    float run = depth + swash(w);
    float lace = textureLod(tN,w/5.2+slow*2.,lod+1.).r*.6 + textureLod(tN,w/2.1-slow,lod+1.5).g*.4;
    float breaking = smoothstep(.45,.94,curl) * (1.-smoothstep(7.,20.,depth+(fine.y-.5)*11.));
    breaking *= smoothstep(.27,.58,wind.g*.55+fine.x*.45);
    float foam = max(breaking*smoothstep(.35,.62,lace+.12*breaking), (1.-smoothstep(.25,2.4,run))*smoothstep(.24,.57,lace));
    foam = max(foam,(1.-smoothstep(1.,9.,run))*smoothstep(.5,.68,lace)*.66);
    c = mix(c,(uDay*.59+uSunC*.27)*vec3(.76,.84,.83),min(1.,foam*1.4));
  }
  return mix(c,air,.33*smoothstep(900.,6300.,range));
}
vec3 ground(vec2 w, vec2 noise, vec2 grit, float night, vec3 view, vec3 air) {
  float d = uvM.y;
  if (d < 4. && d < swash(w)) return sea(w,-d,view,length(p-uEye),air);
  float edge = -35. - max(0.,-56.-w.x)*.69 - max(0.,w.x-10.)*1.35;
  float sun = sunAt(vec3(0.,1.,0.));
  vec3 light = uDay*.59 + uSunC*(uSun.y*.56*sun);
  if (w.y < edge || d < 22.) {
    float damp = 1.-smoothstep(3.,7.,d+(noise.g-.5)*3.);
    float rake = lines(d*2.9+noise.x, .1)*(1.-damp);
    vec3 sand = mix(vec3(.32,.242,.159),vec3(.53,.44,.30),noise.r*.65+grit.x*.35);
    sand *= (1.-.08*rake) * (1.-.48*damp) * (1.-.31*uWet);
    return sand*light + air*damp*.055;
  }
  vec2 tile = w*vec2(.82,1.65);
  tile.x += .5*mod(floor(tile.y),2.);
  float joint = max(lines(tile.x,.009),lines(tile.y,.017));
  float border = 1.-smoothstep(.05,.13,abs(w.y+7.4));
  vec3 slab = mix(vec3(.34,.32,.294),vec3(.235,.245,.242),step(-7.4,w.y)*step(w.y,-4.5));
  slab *= (.76+.15*hash(floor(tile))+.18*grit.y+.11*noise.x-.32*joint-.35*border);
  vec2 lamp = vec2(mod(w.x+4.,16.)-8.,w.y+20.1);
  light += vec3(1.,.61,.3)*night*.62*exp(-dot(lamp,lamp)*.054);
  return slab*light*(1.-uWet*.37) + air*uWet*.18*pow(1.-view.y,4.);
}
vec3 windows(vec3 view, vec3 normal, vec3 air, float night) {
  bool vela = kind != ${face.windows};
  vec2 bay = uvM / (vela ? vec2(1.43,3.54) : vec2(3.2,3.15));
  vec2 cell = floor(bay);
  float room = hash(cell);
  float frame = max(lines(bay.x,.025),lines(bay.y,.034));
  vec3 r = reflect(-view,normal);
  float elevation = r.y + .025*(room-.5);
  float skyline = smoothstep(.22,.74,r.z) * (.05+.07*hash(vec2(floor(r.x*26.),0.)));
  float farSky = smoothstep(-.012,.015,elevation-skyline);
  vec3 mirror = mix(air*vec3(.065,.19,.228),air*vec3(.61,.76,.82),farSky);
  mirror *= 1.-.64*smoothstep(.0,.68,elevation);
  mirror *= (.48+.36*room+.25*abs(r.x));
  vec3 c = mirror*tint;
  if (vela) {
    if (kind == ${face.arcade}) {
      float distanceToRow = (-16.4-p.z)/max(r.z,.01);
      vec3 tree = p + distanceToRow*r;
      float dx = mod(tree.x-31.4,7.3)-3.65;
      float crown = length(vec2(dx,tree.y-7.9));
      float leaf = texture2D(tN,tree.xy/2.).r;
      if (tree.x>31. && tree.x<89. && (crown<1.4+leaf || (abs(dx)<.2 && tree.y<8.))) c *= vec3(.28,.39,.27);
      vec2 back = uvM+vec2(r.x,r.y)*3.;
      float inside = .36+.42*hash(floor(back*vec2(.5,.8)));
      c = c*.68 + inside*vec3(.13,.092,.057)*(uDay+.42)*(.3+.7*step(.45,fract(back.x*.57)));
      c *= 1.-.56*smoothstep(3.9,4.6,uvM.y);
    } else {
      float blind = step(.67,room)*step(fract(bay.y),.46+.33*hash(cell+4.));
      c = mix(c,uDay*vec3(.23,.26,.27),.37*blind);
      c *= 1.-.38*lines(bay.y-.17,.13);
    }
    c = mix(c,uDay*vec3(.32,.36,.38),frame*.68);
  } else {
    float pane = (1.-lines(bay.x,.22))*(1.-lines(bay.y,.20));
    c = mix(tint*(uDay*.48+uSunC*.36*max(0.,dot(normal,uSun))),c*.6,pane);
    room *= pane;
  }
  return c + vec3(1.,.61,.26)*night*step(.74,room)*(1.-frame)*(.22+.6*hash(cell.yx+42.));
}
void main() {
  vec3 normal = normalize(cross(dFdx(p),dFdy(p)));
  vec3 view = normalize(uEye-p);
  float range = length(uEye-p);
  float night = 1.-smoothstep(.04,.64,uDay.g);
  vec3 air = sky*1.65;
  vec3 c = tint;
  if (kind == ${face.shore}) {
    vec2 noise = texture2D(tN,p.xz/48.).rg;
    vec2 grit = texture2D(tN,p.xz/1.7).rg;
    c = ground(p.xz,noise,grit,night,view,air);
  } else if (kind == ${face.glass} || kind == ${face.windows} || kind == ${face.arcade}) {
    c = windows(view,normal,air,night);
  } else if (kind == ${face.pool}) {
    vec2 wave = texture2D(tWave,p.xz/7.+uTime*.009).xy-.5;
    c = (c*.72+vec3(.03,.16,.22))*(uDay+vec3(0.,.26,.36))*(.85+wave.x+wave.y);
  } else {
    float nl = max(dot(normal,uSun),0.);
    if (kind == ${face.fan}) {
      float blade = uvM.x * 8. / max(.26,uvM.y);
      float leaf = hash(vec2(floor(blade),0.));
      float gap = abs(fract(blade)-.5);
      float cut = 1.-smoothstep(.48,1.3,fwidth(blade));
      float tip = .99-.19*abs(uvM.x)-.13*leaf-.26*smoothstep(.22,.5,gap)*cut;
      if (uvM.y > tip) discard;
      c *= .44+.61*uvM.y+.17*leaf+.21*cos(blade*6.283)*cut;
      nl = .22+.66*abs(dot(normal,uSun));
    } else if (kind == ${face.trunk}) {
      vec2 n = texture2D(tN,vec2(uvM.x,p.y)*.65).rg;
      float scar = p.y*4.4+.13*sin(uvM.x*31.)+n.x*1.45;
      c *= (.33+.95*n.y+.21*fract(scar)-.34*lines(scar,.086));
    } else if (kind == ${face.lawn}) {
      float dry = smoothstep(.38,.7,texture2D(tN,p.xz/14.).r);
      c *= (.24+.8*texture2D(tN,p.xz/5.).g+.49*texture2D(tN,p.xz/.73).r)*mix(vec3(.74,1.,.85),vec3(1.35,1.14,.91),dry);
    } else if (kind == ${face.deck}) {
      float v = p.z/.145;
      c *= (.83+.22*hash(vec2(floor(v),1.))+.16*texture2D(tN,p.xz*vec2(.14,2.)).r-.66*lines(v,.044));
    }
    float sun = nl > 0. ? sunAt(normal) : 0.;
    c *= uDay*(.43+.17*normal.y) + uSunC*(sun*nl*.62);
    if (kind == ${face.glow}) c += tint*night*3.;
  }
  float fog = 1.-exp2(-max(0.,range-24.)*(.00088+.0013*uWet));
  if (kind == ${face.shore} && uvM.y < 0.) fog *= .13;
  gl_FragColor = vec4(mix(c,air,fog),1.);
}`;

/** Borrow the street's maps. The house viewer runs without a road or sea. */
export function beachLight(sky = HOUSE.uDay) {
  const noise = R.tN.value || noiseTexture();
  const material = new THREE.ShaderMaterial({
    vertexColors: true, side: THREE.DoubleSide, vertexShader, fragmentShader,
    uniforms: { ...HOUSE, sky, uWet: R.uWet, tN: { value: noise }, tWave: { value: W.tWave.value || noise } },
  });
  if (!R.tN.value) material.addEventListener('dispose', () => noise.dispose());
  return material;
}
