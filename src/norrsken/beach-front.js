import { face } from './beach-light.js';

const lawns = [
  [[-93.4,-25.9],[-85.3,-37.2],[-82.1,-37.8],[-75,-32.3],[-79.7,-25.9]],
  [[-75.6,-25.9],[-72.3,-30.4],[-65.7,-25.9]],
  [[-97.4,-7.5],[-90.1,-18],[-61.1,-18],[-68.3,-7.5]],
  [[-65.7,-7.5],[-58.5,-18],[-30.1,-18],[-37.4,-7.5]],
  [[-34.9,-7.5],[-27.6,-18],[-2.4,-18],[-9.5,-7.5]],
  [[-6.9,-7.5],[-.1,-18],[10.7,-18],[3.3,-7.5]],
  [[28,-7.3],[28,-17.9],[89.4,-17.9],[89.4,-7.3]],
];
const fans = `-82.1,-42.2 -84.5,-37.9 -75.2,-37.5 -78,-33.1 -66.9,-31.3 -82.4,-27.3 -69.1,-26.4
-59.4,-24.6 -51.2,-24.8 -43.9,-24.4 -35.3,-24.4 -26.9,-24.5 -19,-24.6 -11.2,-24.7 -3.9,-24.9 5.1,-24.7 13.7,-24.8
-89.1,-16.3 -77.5,-16.2 -65.6,-16.3 -59.4,-16.4 -50.9,-16.3 -43.7,-16.1 -35,-16.3 -26.9,-16.3 -19,-16.4 -11.1,-16.3 -3.4,-16.5 1.4,-16.4 7.8,-16.5
35.5,-16.3 40.6,-16.9 47.8,-16.3 55.1,-16.5 62.6,-16.6 70.7,-16.4 77.1,-15.2 85.8,-16.5
-94,-9.8 -82.7,-8.9 -71.2,-9.5 -59.2,-9.4 -50.9,-9.4 -43.6,-9.5 -26.2,-9.6 -19,-9.6 -11.4,-9.5 -3.4,-9.4 2.4,-9.4
34.8,-9.4 41.2,-9.5 47.9,-9.5 54.5,-9.4 62.3,-9.6 70.6,-9.3 78.1,-9.1 84.7,-7.7
15,-44.4 19.7,-32.1 25,-39.3 29.3,-36.1 29.3,-47.1 34.8,-44.1 -35.4,-36.9 -19.5,-45.5 -18.5,-36.9`;

/** Washingtonia: bare mast, scars of cut stalks, a skirt of straw below the folded fans. */
export function palm({ random, quad }, x, z, size, base = 0) {
  const h = [0,6.6,8.15,10.3][size] + random() * 1.12 - .55;
  const lean = random()*.92-.46, near = x > -23 && z > -26, sides = near ? 9 : 6;
  const stem = (a, y, r) => [x + lean*(y/h)**2 + Math.cos(a)*r, base+y, z + Math.sin(a)*r, a*.21];
  const rings = [[-.18,.35],[.36,.25],[h*.48,.18],[h-1.6,.184],[h-.4,.31],[h+.25,.16]];
  for (let i=0; i<sides; i++) {
    const a = i*Math.PI*2/sides, b = (i+1)*Math.PI*2/sides;
    if (near) quad(stem(a,.039,.35),stem(a,.035,.67),stem(b,.035,.67),stem(b,.039,.35),0x6e563c,face.lawn);
    for (let j=1; j<rings.length; j++) {
      const lo = rings[j-1], hi = rings[j];
      quad(stem(a,...lo),stem(b,...lo),stem(b,...hi),stem(a,...hi), j>3 ? 0x6a4830 : 0x877363,face.trunk,.84+random()*.29);
    }
  }
  const n = near ? 34 : 21;
  for (let i=0; i<n+12; i++) {
    const dead = i>=n, a = i*2.39996 + random()*.3, cs = Math.cos(a), sn = Math.sin(a);
    const t = i/n, tilt = dead ? -1.28 : 1.48-2.42*t, len = dead ? 1.32+random()*1.28 : 1.6+random()*.78;
    const reach = Math.cos(tilt)*len, rise = Math.sin(tilt)*len, bow = dead ? .49 : 2.45;
    const at = (u, w) => {
      const r = .1 + reach*u + bow*.42*u*(1-u);
      return [x+lean+cs*r-sn*w, base+h+rise*u+bow*u*(1-u)-Math.abs(w)*.59, z+sn*r+cs*w, w*1.65, u];
    };
    const shade = .59 + .62*random(), color = dead ? 0x755938 : t < .3 ? 0x889c4c : t < .72 ? 0x536d35 : 0x3e5127;
    const width = dead ? .26 : .48;
    for (const sign of [-1,1]) {
      const w = sign*width;
      quad(at(0,0),at(.68,0),at(.62,w*.61),null,color,face.fan,shade);
      quad(at(.68,0),at(1,0),at(.88,w),at(.62,w*.61),color,face.fan,shade*(1+sign*.23));
    }
  }
}

function fika({ box, quad, random }) {
  box(35.3,-.08,-2.25,22.6,.2,4.3,0x875f42,face.deck);
  for (const [a,b] of [[24,29.2],[33.6,46.6]]) {
    box((a+b)/2,.26,-4.35,b-a,.52,.42,0x896448);
    for (let x=a+.12; x<b; x+=.13) {
      const y = .69+random()*.25, z = -4.35+random()*.31-.15;
      for (let k=0; k<6; k++) {
        const t=k*2.4, u=Math.cos(t)*.18, v=Math.sin(t)*.18;
        quad([x,.5,z],[x+u-v*.54,y-.13,z+v+u*.54],[x+u*1.26,y,z+v*1.26],[x+u+v*.54,y-.13,z+v-u*.54],k%2 ? 0x507336 : 0x6d8b42,0,.62+random()*.53);
      }
    }
  }
  const iron = 0x322f2c;
  for (const [i,x] of [26.1,28.1,35,37.6,40.2,42.8,45.4].entries()) {
    box(x,1.26,-2.3,.056,2.52,.056,iron);
    box(x,2.52,-2.3,2.5,.05,2.5,0xe6e0d2);
    for (const z of [-1.05,-3.55]) box(x,2.43,z,2.52,.16,.03,0xdcd5c5);
    for (let j=0; j<14; j++) {
      const edge = (k,y) => [x+.42*Math.cos(k*Math.PI/7),y,-2.3+.42*Math.sin(k*Math.PI/7)];
      quad(edge(j,.76),edge(j+1,.76),[x,.76,-2.3],null,iron);
      quad(edge(j,.76),edge(j+1,.76),edge(j+1,.724),edge(j,.724),iron);
    }
    for (let j=0; j<4; j++) {
      const angle = j*Math.PI/2+.6+i, c = Math.cos(angle), s = Math.sin(angle);
      const chair = (u,y,v,w,h,d,paint) => box(x+u*c-v*s,y,-2.3+u*s+v*c,w,h,d,paint,0,angle);
      chair(.82,.47,0,.42,.035,.42,0x674d37);
      for (const y of [.57,.7,.83]) chair(1.03,y,0,.038,.105,.42,0x715642);
      for (const v of [-.18,.18]) {
        chair(.64,.24,v,.028,.45,.028,iron);
        chair(1.01,.46,v,.028,.87,.028,iron);
      }
    }
  }
}

function beachLife({ box, random, quad }) {
  const cloth = [0xd5523e,0x3f95a0,0xf5ebce,0xe49634,0x3e6990,0xe8cda3];
  for (let i=0; i<48; i++) {
    const x = -123 + random()*153, z = -54 - random()*23 + Math.min(0,x+60)*.55;
    const paint = cloth[i%cloth.length];
    box(x,.004,z,1.05,.027,1.96,paint,0,random()*.8-.4);
    if (i%3) continue;
    box(x-.8,.9,z-.12,.056,2.16,.056,0xad8764);
    const rim = j => [x-.8+Math.cos(j*Math.PI/5)*1.46,1.67,z-.12+Math.sin(j*Math.PI/5)*1.46];
    for (let j=0; j<10; j++) quad(rim(j),rim(j+1),[x-.8,2.16,z-.12],null,j%2 ? paint : 0xf6ebd0);
  }
  for (const x of [-14,-62]) {
    for (const side of [-1,1]) box(x+side*4,1.18,-53,.084,2.7,.084,0xd69a29);
    for (const y of [1.32,2.4]) box(x,y,-53,8,.068,.035,0xf4e4b7);
    for (let j=1; j<6; j++) box(x,1.32+.18*j,-53,8,.018,.018,0x625754);
  }
  for (const x of [-5,44]) {
    const z = x<0 ? -35 : -83;
    const count = x < 0 ? 84 : 41;
    for (let i=0; i<count; i++) box(x,.017,z-i*.32,2.37,.065,.30, i%3===0 ? 0xbc9876 : 0xcaab89);
  }
  const hut = (x,y,z,w,h,d,paint) => box(x-41,y,z-55,w,h,d,paint);
  for (const x of [-1.1,1.1]) for (const z of [-1.1,1.1]) hut(x,1,z,.16,2.6,.16,0xece9df);
  hut(0,2.18,0,4,.28,3.8,0xdae2dc);
  hut(0,2.86,0,2.6,1.12,2.58,0xf9eddc);
  hut(0,3.92,0,2.58,1.06,2.56,0x325768);
  hut(0,4.51,0,3.4,.22,3.4,0xf5efdb);
  hut(0,2.84,1.302,.25,.89,.036,0xcb3220);
  hut(0,2.84,1.303,.88,.25,.04,0xcb3220);
  hut(-1.6,4.24,0,.06,4.6,.06,0xddd8cd);
  hut(-.9,6.03,0,1.39,.76,.045,0x379967);
  for (let j=0; j<9; j++) hut(2+j*.25,2.12-j*.25,0,.26,.1,.76,0xe4d6be);
  for (let i=0; i<29; i++) {
    const x = random()*80-61, z = i%2 ? -23.2+random()*1.7 : -29-random()*2, phase = i*2.4;
    const skin = i%3 ? 0xbd805f : 0x885538, shirt = cloth[i%cloth.length];
    const at = (u,y,k=0) => [x+u,y-.01,z,phase,k];
    const strip = (a,b,y,h,top,base,paint) => quad(at(a,y,base),at(b,y,base),at(b,y+h,top),at(a,y+h,top),paint,face.walker);
    strip(-.11,.11,1.45,.24,0,0,skin);
    strip(-.13,.13,1.63,.1,0,0,0x342820);
    strip(-.19,.19,.79,.68,0,0,shirt);
    for (const s of [-1,1]) {
      strip(s*.16,s*.24,.87,.54,0,-s*.2,skin);
      strip(s*.018,s*.152,.52,.32,0,s*.12,0x35404a);
      strip(s*.023,s*.13,.066,.46,s*.12,s*.28,skin);
      strip(s*.01,s*.16,0,.083,s*.28,s*.28,0x393133);
    }
  }
}

export function promenade(kit) {
  const { quad, box } = kit;
  for (const ring of lawns) {
    const top = ring.map(([x,z]) => [x,.024,z]);
    for (let j=2; j<ring.length; j++) quad(top[0],top[j-1],top[j],null,0x798448,face.lawn);
  }
  for (const [i,pair] of fans.split(/\s+/).entries()) {
    const [x,z] = pair.split(',').map(Number);
    palm(kit,x,z,i>6 && i<17 ? 3 : i%4===1 ? 1 : 2);
  }
  for (const [a,b] of [[-60,-47],[-43,-31],[-27,-15],[-11,1],[5,17]]) {
    box((a+b)/2,.23,-26.65,b-a,.46,.5,0xb7ae9e);
    box((a+b)/2,.47,-26.65,b-a+.06,.06,.58,0xcac2b2);
  }
  for (let x=-92; x<=88; x+=16) {
    box(x,2.92,-20.1,.105,6.2,.105,0x4a4b49);
    box(x,.32,-20.1,.19,1,.19,0x525252);
    box(x,5.98,-20.33,.16,.09,.63,0x353639);
    box(x,5.92,-20.51,.14,.042,.32,0xffdc92,face.glow);
    if (x>15 && x<35) continue;
    for (const u of [1.4,3.4]) box(x+u,.21,-19.2,.18,.44,.55,0x978e7e);
    for (let j=0; j<5; j++) box(x+2.4,.47,-19.4+j*.1,2.57,.087,.089,0x996c49);
    box(x-1,.42,-19.24,.49,.86,.49,0x536257);
    box(x-1,.76,-19.24,.51,.14,.51,0x292f2d);
  }
  fika(kit);
  beachLife(kit);
}
