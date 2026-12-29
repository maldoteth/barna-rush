import { project } from '../city.js';
import { meta as vela } from '../models/hotel_w.js';
import { meta as station } from '../models/torre_sant_sebastia.js';
import { FRAME, toOwn } from './entrance.js';
import { palm } from './beach-front.js';
import { face } from './beach-light.js';

/** A strip of facade. The units on a pane are metres along the wall and above its foot. */
function wall(quad, a, b, low, high, paint, kind = 0) {
  const w = Math.hypot(b[0]-a[0], b[1]-a[1]);
  quad([a[0],low,a[1],0,0],[b[0],low,b[1],w,0],[b[0],high,b[1],w,high-low],[a[0],high,a[1],0,high-low],paint,kind);
}

/** The sail faces the sea, not the house. Use the street landmark's footprint, scan profiles and 98.9 m crown. */
function hotel(kit) {
  const { quad, box } = kit;
  const [wx,wz] = project(...vela.at);
  const site = ([x,z]) => toOwn(wx+x,wz+z);
  const deck = vela.covers[0].map(site);
  const wing = [[-48.2,16.1],[-13.2,20.6],[-11,12],[-24.4,4.6],[-23.2,-5.8],[-8.6,-9.2],[-6.8,-18.8],[-43,-23.6]].map(site);
  for (const [ring,low,high] of [[deck,-.18,5.75],[wing,5.75,27.3]]) {
    for (let i=0; i<ring.length; i++) {
      const a = ring[i], b = ring[(i+1)%ring.length];
      const top = high-(ring===deck ? 1.1 : 1.65);
      wall(quad,a,b,low,top,0x93afbb,ring===deck ? face.arcade : face.glass);
      wall(quad,a,b,top,high,0xd4d5cd);
      const n = Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/5.6);
      for (let j=0; j<n; j++) {
        const x = a[0]+(b[0]-a[0])*j/n, z = a[1]+(b[1]-a[1])*j/n;
        if (ring===deck || !j) box(x,(low+high)/2,z,.49,high-low,.49,0xcbcec9);
      }
      if (ring===deck) {
        quad([a[0],high,a[1]],[b[0],high,b[1]],[117,high,-51],null,0x967459,face.deck);
        wall(quad,a,b,high+1,high+1.075,0xbfbeb2);
        for (let j=0; j<2*n; j++) box(a[0]+(b[0]-a[0])*j/(2*n),high+.51,a[1]+(b[1]-a[1])*j/(2*n),.057,1.02,.057,0x939694);
      }
    }
  }
  poolDeck(kit,site);
  for (const [side,coeff] of [[-1,[-8.688,1.799,5.18,-1.507,1.96]],[1,[14.725,5.751,-5.86,2.123,-1.347]]]) {
    const profile = x => coeff.reduceRight((s,c) => s*x/30+c,0);
    const point = (x,y,offset=0) => {
      const [u,v] = site([x,profile(x)+offset*side]);
      return [u,y,v,x+25,y-5.6];
    };
    const crown = x => 98.9-.00677*Math.max(x+10,0)**2.21;
    const edge = y => 27.5+.19*y-.00154*y*y;
    for (let j=0; j<24; j++) {
      const x = (y,i) => -25+(edge(y)+25)*i/24;
      for (let k=0; k<5; k++) {
        const y = 5.6+13.1*k, h = y+13.1;
        quad(point(x(y,j),y),point(x(y,j+1),y),point(x(h,j+1),h),point(x(h,j),h),0xb6d6e5,face.glass);
      }
      const a = x(71.1,j), b = x(71.1,j+1);
      quad(point(a,71.1),point(b,71.1),point(b,crown(b)),point(a,crown(a)),0xb6d6e5,face.glass);
      quad(point(a,crown(a),.18),point(b,crown(b),.18),point(b,crown(b)-.71,.18),point(a,crown(a)-.71,.18),0xd6e0e0,face.glow);
    }
    for (const [a,b] of [[-25,-24.42],[-24.08,-23.95]]) quad(point(a,5.6,.16),point(b,5.6,.16),point(b,98.9,.16),point(a,98.9,.16),0xe1e0db);
    for (const [x0,y0,x1,y1] of [[-22.95,95.85,-21.2,90.95],[-21.2,90.95,-19.5,95.85],[-19.5,95.85,-17.9,90.95],[-17.9,90.95,-16.1,95.85]]) {
      quad(point(x0-.57,y0,.5),point(x0+.57,y0,.5),point(x1+.57,y1,.5),point(x1-.57,y1,.5),0xf0fbff,face.glow);
    }
  }
  wall(quad,site([-25,-4.78]),site([-25,4]),5.6,98.9,0x8eabb7,face.glass);
  const [x,z] = site([-21,-1]);
  box(x,101.4,z,.15,6.4,.15,0x939594);
}

/** Furniture on the Vela's upper terrace, in the hotel's own coordinates. */
function poolDeck(kit, site) {
  const { box, quad } = kit;
  const put = (x,y,z,w,h,d,paint,kind=0) => {
    const [u,v] = site([x,z]);
    box(u,5.75+y,v,w,h,d,paint,kind,-FRAME.yaw);
  };
  const parasol = (x,z) => {
    const [u,v] = site([x,z]);
    put(x,1.3,z,.065,2.6,.065,0xc5c2b6);
    const rim = i => [u+1.43*Math.cos(i*Math.PI/4),8.1,v+1.43*Math.sin(i*Math.PI/4)];
    for (let i=0; i<8; i++) quad(rim(i),rim(i+1),[u,8.62,v],null,0xf5ebd7,0,i%2 ? .86 : 1);
  };
  const bed = (x,z) => {
    put(x,.19,z,.78,.34,1.84,0xebdfcc);
    put(x,.48,z-.69,.75,.35,.39,0xf9eedc);
  };
  put(-44.3,.085,-64.4,17.8,.17,8.8,0xe5e2d6);
  put(-44.3,.18,-64.4,16.6,.05,7.6,0x36b7bd,face.pool);
  for (let i=0; i<13; i++) {
    const x = -53+i*1.35;
    bed(x,-58.4); bed(x,-70.2);
    if (i%2) parasol(x+.6,-57.6);
  }
  for (let i=0; i<24; i++) {
    const x = -31+i%6*4.9, z = -60+Math.floor(i/6)*7;
    bed(x,z); bed(x+1.1,z);
    if (i%2) parasol(x+.5,z-1.42);
  }
  for (const [a,b,z,color] of [[-62,-40,-71.6,0xe6e0d0],[-36,-20,-70.4,0xeee7d6],[-16,4,-67.4,0xb53f2f]]) {
    put((a+b)/2,2.78,z+1,b-a,.16,4.8,color);
    for (let i=0; i<5; i++) for (const dz of [-1.2,3.2]) put(a+.3+i*(b-a-.6)/4,1.35,z+dz,.086,2.7,.086,0xd3cabc);
  }
  for (const q of [[-57.5,-66],[-55,-59],[-49,-47],[-44.5,-37],[-33,-48],[-22,-34],[-12,-57],[1.5,-44],[-6,-30],[2.5,-60]]) palm(kit,...site(q),1,5.75);
  const pavilion = [[7.6,-66.2],[35.6,-60],[36.6,-19.4],[6.4,-18.6]].map(site);
  for (let i=0; i<4; i++) {
    const a = pavilion[i], b = pavilion[(i+1)%4];
    wall(quad,a,b,5.75,9.5,0xa3bdc6,face.arcade);
    wall(quad,a,b,9.5,10.6,0xd6d2c2);
  }
  quad(...pavilion.map(([x,z]) => [x,10.4,z]),0xab9e84);
  for (let i=0; i<3; i++) put(21,4.72,-55+i*13.8,24,.14,12.4,i===1 ? 0x888856 : 0x9c884d,face.lawn);
}

function breakwater({ box, quad, random }) {
  const bank = [[42,-115],[97,-170],[47,-234],[50,-245],[66,-256],[75,-254],[169,-126]];
  for (let i=1; i<bank.length; i++) {
    const a=bank[i-1], b=bank[i], dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
    wall(quad,a,b,-2,.54,0x968d7e);
    if (i>2) quad([a[0],.54,a[1]],[b[0],.54,b[1]],[97,.54,-170],null,0xafa596);
    for (let j=0; j<len; j+=1.34) {
      const out = random()*3.6;
      box(a[0]+(j*dx+out*dz)/len,-.79+random()*.91,a[1]+(j*dz-out*dx)/len,1.7+random()*1.7,1.3+random()*1.7,2.32,random()<.45 ? 0xb6a691 : 0x8c867d,0,random()*3.14);
    }
  }
  box(66,2.52,-247,.97,5,.97,0xd1d2c8);
  box(66,5.3,-247,1.13,.91,1.13,0xed3c2b,face.glow);
}

function tower({ quad, box }) {
  const [x,z] = toOwn(...project(...station.at));
  const corner = (y,i) => {
    const half = 6.7-1.75*(y/59.2)**.8;
    return [x+half*[-1,1,1,-1][i%4],y,z+half*[-1,-1,1,1][i%4]];
  };
  const girder = (a,b,w) => quad([a[0]-w,a[1],a[2]+w],[a[0]+w,a[1],a[2]-w],[b[0]+w,b[1],b[2]-w],[b[0]-w,b[1],b[2]+w],0x45484b);
  for (let j=0; j<7; j++) {
    const lo=j*8.46, hi=lo+8.46;
    for (let i=0; i<4; i++) {
      const a=corner(lo,i), b=corner(lo,i+1), c=corner(hi,i+1), d=corner(hi,i);
      girder(a,d,.42); girder(a,c,.185); girder(b,d,.185);
      quad(c,d,[d[0],hi-.45,d[2]],[c[0],hi-.45,c[2]],0x535960);
    }
  }
  for (const [low,high,r,paint] of [[59,61,8,0x676863],[61,67,6.8,0xdfd7bd],[67,68,8,0xb7afa4],[68,72,6.5,0x415564],[72,75,7.1,0xd4d1c9],[75,76,8,0x545e64],[76,78,3.5,0xd3cfc5]]) {
    box(x,(low+high)/2,z,r*2,high-low,r*2,paint);
  }
  for (const side of [-1,1]) for (let j=-6; j<=6; j+=2) box(x+side*6.6,70,z+j,.28,4,.28,0xdedbc8);
  for (let j=0; j<14; j++) {
    const cable = (i,h) => [x-i*14,65-28*(i/14)*(1-i/14)+22*i/14+h,z+i*44.5];
    quad(cable(j,0),cable(j,.22),cable(j+1,.22),cable(j+1,0),0x474b4d);
  }
  box(x-21,63,z+67,3,3.5,4,0xb5291d);
  box(x-21,63.4,z+67,3.1,1.56,4.1,0x314752);
}

/** The beach clubs below the cable car, then the turn of Barceloneta towards Port Olímpic. */
function skyline({ quad, box, random }) {
  const tones = [0xead8b9,0xc0ad9a,0xe8e5da,0xc5957c,0xafb3b0];
  const block = (x,z,h,w,d) => {
    const paint = tones[Math.floor(random()*tones.length)];
    wall(quad,[x,z],[x+w,z],-.18,h,paint,face.windows);
    wall(quad,[x+w,z],[x+w,z+d],-.18,h,paint,face.windows);
    box(x+w/2,h,z+d/2,w+.62,.83,d+.62,0xccc6b5);
    box(x+w*.6,h+1.4,z+d/2,w*.33,3,d*.4,0xa69680);
  };
  for (const [x,z,w,h] of [[-236,-47,80,14],[-307,-80,64,15],[-354,-115,42,19],[-420,-179,68,17]]) block(x,z,h,w,29);
  for (const [x,z] of [[-194,-96],[-248,-134]]) {
    box(x,.42,z,63,.91,30,0xd3c8b3,0,.61);
    box(x,.96,z,50,.19,24,0x3caaad,face.pool,.61);
    for (let j=-4; j<=4; j++) box(x-1.72*j,1.08,z+2.46*j,50,.06,.17,0xe9e5cd,0,.61);
    box(x-7,1.91,z+13,60,2,2,0xbcad93,0,.61);
  }
  for (let i=0; i<49; i++) {
    const x = -93-9.4*i, z = -44-6.57*i-.31*Math.max(0,-x-310), h = 6+random()*5;
    const at = (u,y) => [x+u*.58,y,z-u*.82];
    quad(at(-.21,0),at(.21,0),at(.21,h),at(-.21,h),0x6a5741);
    for (let j=0; j<9; j++) {
      const a = j*2.39, u = Math.cos(a)*2.65, v = Math.sin(a)*2.33;
      quad(at(0,h),at(u*.66-.51,h+.94+v*.78),at(u,h+v),at(u*.66+.51,h+.94+v*.78),j%2 ? 0x475632 : 0x64713a);
    }
  }
  for (let row=0; row<2; row++) {
    for (let x=-410; x>-1530;) {
      const w=12+random()*28, z=(x+410)*1.12-203+row*94;
      block(x,z,10+random()*(row ? 32 : 19),w,30);
      x -= w;
    }
  }
  for (const [x,z] of [[-1426,-1462],[-1469,-1592]]) {
    wall(quad,[x,z-21],[x,z+21],0,154,0x8faab5,face.glass);
    wall(quad,[x,z-21],[x-39,z-21],0,154,0xb9c6c6,face.windows);
    box(x-20,154,z,42,3,45,0xd1d2cc);
    for (let side of [-1,1]) box(x,77,z+side*21,2.5,154,2.5,0xd5d5cd);
  }
}

export function harbour(kit) {
  hotel(kit);
  breakwater(kit);
  tower(kit);
  skyline(kit);
}
