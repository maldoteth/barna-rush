import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mirrors } from './glass.js';
import { opposite } from './opposite.js';
import { places } from './district.js';

const palette = {
  tall:  [0x193a45,0xa35f38,0xc48554,'CUTS   /   SHAVES'],
  gema:  [0x7f414a,0xd78c76,0xeab780,'CUT   /   COLOUR'],
  ring:  [0x153b3e,0x71aa89,0xe2bc63,'RUN CLUB'],
  ferro: [0x28333a,0xc96232,0xc88749,'STRENGTH   /   RECOVERY'],
  fil:   [0x254557,0xb7bfbb,0xbc845c,'EL BORN   /   COLLECTION'],
  drap:  [0x393336,0xbe9063,0xe9be80,'TAILORING'],
  soles: [0x355845,0xca8059,0xcfa45e,'BARCELONA'],
  lens:  [0x234658,0x97b1aa,0xd6ac60,'EYEWEAR'],
  club:  [0x0d423a,0x995531,0xd8b769,'LICENSED CANNABIS COFFEESHOP   /   18+'],
  gel:   [0x266063,0xd28583,0xefd8ac,'GELAT ARTESÀ'],
  hotel: [0x1d303b,0x9e5436,0xe2b971,'RECEPTION'],
};

export function furnish(scene,id,finish,{ night, wet }) {
  const [ink,accent,gold,subtitle] = palette[id];
  const gym = id === 'ring' || id === 'ferro', salon = id === 'gema' || id === 'tall';
  const shop = ['fil','drap','lens','soles'].includes(id);
  const title = places[id][0];
  const barber = id==='tall', lounge = id==='club';
  const solids = [], stops = [], batches = new Map(), textures = [], materials = new Map();
  const tau = Math.PI*2, black = 0x242528, ivory = 0xf3e7d0, walnut = 0x774531, chrome = 0x9ca5a5;
  let seed = 164;
  const rand = () => (seed = 16807*seed%2147483647)/2147483647;
  function paint(w,h,draw) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    draw(canvas.getContext('2d'),w,h);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    textures.push(tex);
    return tex;
  }
  function material(c) {
    if (c.isMaterial) return c;
    if (!materials.has(c)) {
      const metal = c === gold || c === chrome;
      materials.set(c,new T.MeshStandardMaterial({ color:c, metalness:metal ? .52 : .04, roughness:metal ? .27 : .68 }));
    }
    return materials.get(c);
  }
  function add(geo,c,x,y,z,rx=0,ry=0,rz=0) {
    if (geo.index) { const g = geo.toNonIndexed(); geo.dispose(); geo = g; }
    geo.rotateX(rx); geo.rotateZ(rz); geo.rotateY(ry); geo.translate(x,y,z);
    const mat = material(c);
    if (!batches.has(mat)) batches.set(mat,[]);
    batches.get(mat).push(geo);
  }
  const box = (c,x,y,z,w,h,d,r=0,ry=0,rx=0) => add(r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry);
  const tube = (c,x,y,z,r,h,rx=0,rz=0,b=r) => add(new T.CylinderGeometry(r,b,h,20),c,x,y,z,rx,0,rz);
  const egg = (c,x,y,z,w,h,d,rz=0) => add(new T.SphereGeometry(1,14,10).scale(w,h,d),c,x,y,z,0,0,rz);
  const rail = (c,x,y,z,r,l) => tube(c,x,y,z,r,l,0,Math.PI/2);
  const pane = (mat,x,y,z,w,h,ry=0,rx=0) => add(new T.PlaneGeometry(w,h),mat,x,y,z,rx,ry);
  const block = (x,z,w,d) => solids.push([x,z,w,d]);
  const daylight = (1-night)*(1-.68*wet);
  const windowLight = new T.MeshBasicMaterial({
    color:new T.Color(0x526581).lerp(new T.Color(0xe5f2ff),daylight).multiplyScalar(1+daylight*.75),
  });
  const glow = new T.MeshBasicMaterial({ color:0xffe6ae, toneMapped:false });
  const lamp = new T.MeshBasicMaterial({ color:0xfff4db, toneMapped:false });
  const glass = new T.MeshStandardMaterial({color:0xb5ddd9,transparent:true,opacity:.18,roughness:.08,depthWrite:false,side:T.DoubleSide});
  const dark = new T.MeshStandardMaterial({ color:0x15181a, roughness:.36 });
  const timber = paint(512,512,(c,w,h) => {
    c.fillStyle = barber ? '#593a27' : lounge ? '#64402d' : '#795038'; c.fillRect(0,0,w,h);
    for(let i=0;i<1900;i++) {
      const y = rand()*h;
      c.strokeStyle = rand()>.5 ? '#1c100c17' : '#f8c39315';
      c.beginPath(); c.moveTo(0,y);
      c.bezierCurveTo(120,y+rand()*5,360,y-rand()*7,w,y);
      c.stroke();
    }
  });
  const wood = new T.MeshStandardMaterial({map:timber,roughness:.44,bumpMap:timber,bumpScale:.003});
  // Plaster darkens under the beams and picks up warmer light just above the skirting.
  const plaster = paint(512,256,(c,w,h) => {
    const shade = c.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#847365'); shade.addColorStop(.16,'#e7dfd1');
    shade.addColorStop(.45,'#fffaf1'); shade.addColorStop(.79,'#c8af97'); shade.addColorStop(1,'#655749');
    c.fillStyle=shade; c.fillRect(0,0,w,h);
    for(let i=0;i<9600;i++) {
      c.fillStyle=i%2 ? '#f5ebda28' : '#26180e20';
      c.fillRect(rand()*w,rand()*h,1,1);
    }
  });
  const wall = new T.MeshStandardMaterial({map:plaster,roughness:.89,
    color:gym ? 0x7d8c93 : lounge ? 0xccb495 : 0xfff5e6});
  const tile = paint(1024,1024,(c,w,h) => {
    const p = gym ? 128 : 64;
    c.fillStyle = '#382e27'; c.fillRect(0,0,w,h);
    for(let y=0;y<h;y+=p) for(let x=-(y%128)*3;x<w;x+=gym ? p : 512) {
      const g = gym ? 45+rand()*11 : 165+rand()*32;
      c.fillStyle = gym ? 'rgb('+g+','+(g+4)+','+(g+5)+')' : 'rgb('+g+','+(g*.77)+','+(g*.55)+')';
      c.fillRect(x+1,y+1,(gym?p:512)-2,p-2);
    }
    if (barber || lounge || id==='hotel') {
      c.fillStyle = '#605548'; c.fillRect(0,0,w,h);
      const n = 64;
      for(let y=0;y<h;y+=n) for(let x=0;x<w;x+=n) {
        const dark = (x+y)%(2*n)===0;
        c.fillStyle = lounge ? (dark?'#755446':'#805e52') : (dark?'#3a3b3e':'#c6bfac');
        c.fillRect(x+1,y+1,n-2,n-2);
        if (lounge) {
          c.strokeStyle = '#d4ad7e88'; c.lineWidth=2;
          c.strokeRect(x+5,y+5,n-10,n-10);
          c.beginPath(); c.moveTo(x+32,y+6); c.lineTo(x+58,y+32);
          c.lineTo(x+32,y+58); c.lineTo(x+6,y+32); c.closePath(); c.stroke();
        }
      }
    }
    for (let i=0;i<10500;i++) {
      c.fillStyle = rand()>.52 ? '#1c100c17' : '#fff3d523';
      c.fillRect(rand()*w,rand()*h,gym || lounge || barber ? 1.5 : rand()*60,1);
    }
    const fade = c.createRadialGradient(515,475,138,512,512,670);
    fade.addColorStop(0,'#0000'); fade.addColorStop(1,'#130d0bb0'); c.fillStyle=fade; c.fillRect(0,0,w,h);
  });
  const reflection = salon ? mirrors(scene,finish) : null;
  const mirror = shop ? paint(192,400,(c,w,h) => {
    const g = c.createLinearGradient(0,0,w*.7,h);
    for(const [k,col] of [[0,'#51676d'],[.27,'#c7ddd9'],[.285,'#faf4e5'],[.33,'#c5d3d1'],[.54,'#829999'],[.9,'#354f5a'],[1,'#a4a8a2']]) g.addColorStop(k,col);
    c.fillStyle = g; c.fillRect(0,0,w,h);
  }) : null;
  const silver = mirror && new T.MeshStandardMaterial({map:mirror,roughness:.14,metalness:.1});
  function panel(name,line) {
    const map = paint(1024,256,(c,w,h) => {
      c.fillStyle = '#' + ink.toString(16).padStart(6,'0');
      c.fillRect(0,0,w,h);
      c.textAlign = 'center';
      c.fillStyle = '#ffedca';
      c.font = gym ? '900 110px Arial' : 'bold 116px Georgia, serif';
      c.fillText(gym ? name.toUpperCase() : name,512,145,954);
      c.font = 'bold 30px Arial';
      c.fillStyle = '#efd29c';
      c.fillText(line,512,213,926);
    });
    return new T.MeshBasicMaterial({map,toneMapped:false});
  }
  const brand = panel(title,subtitle);
  const floor = new T.MeshStandardMaterial({map:tile,roughness:gym ? .88 : barber ? .31 : .48,
    bumpMap:tile,bumpScale:gym ? .004 : .013});
  pane(floor,0,0,.8,9.6,11.4,0,-Math.PI/2);
  box(ink,0,2.1,-4.76,9.6,4.2,.18);
  box(0xe4d8c9,0,4.12,-.15,9.6,.15,9.6);
  for (const side of [-1,1]) {
    const wx = side*4.77;
    box(wall,wx,2,-.12,.18,4,9.45);
    box(wood,side*4.66,.47,-.15,.07,.94,9.35);
    box(gold,side*4.61,.96,-.15,.06,.025,9.35);
    box(black,side*4.6,.065,-.15,.08,.13,9.35);
    for(let i=0;i<32;i++) box(wood,side*(2.15+i*.079),1.98,-4.63,.045,4,.09);
    for(const z of [-3.65,-1.34,.97,3.28]) {
      box(walnut,wx*.97,2.5,z,.1,3.1,.09);
      box(gym?black:wood,0,3.96,z,9.5,.16,.13);
    }
    // A tall, ribbed daylight panel at the street end of each wall.
    box(black,side*4.62,2.16,2.18,.08,2.35,1.98);
    box(windowLight,side*4.55,2.16,2.18,.035,2.2,1.85);
    for(let i=0;i<10;i++) box(wood,side*4.51,1.17+.216*i,2.18,.12,.038,1.91);
    box(black,side*4.49,2.19,2.18,.09,2.27,.048);
    for(const z of [-2.1,.75,2.8]) {
      tube(black,side*2.15,3.65,z,.012,.79);
      tube(gym ? black : gold,side*2.15,3.24,z,.095,.15,0,0,.235);
      egg(glow,side*2.15,3.155,z,.16,.094,.16);
    }
    box(glow,side*4.33,3.91,-.14,.074,.04,9.32);
  }
  const indoorSign = new T.Group();
  scene.add(indoorSign);
  const plate = new T.Mesh(new T.BoxGeometry(4.13,1.14,.07),material(gold));
  const lettering = new T.Mesh(new T.PlaneGeometry(4.05,1.06),brand);
  plate.position.set(0,2.65,-4.59);
  lettering.position.set(0,2.65,-4.54);
  indoorSign.add(plate,lettering);
  // Brass rail, fluted oak, stone lip and a payment terminal.
  const desk = id==='club' ? -.48 : 0;
  box(wood,desk,.52,-3.18,3.46,1.04,.84,.042);
  for(let i=0;i<32;i++) box(accent,desk-1.67+i*.108,.54,-2.74,.045,.9,.047);
  box(gold,desk,.105,-2.708,3.47,.05,.04);
  box(ivory,desk,1.079,-3.18,3.62,.105,.965,.04);
  box(glow,desk,1.01,-2.719,3.4,.022,.035);
  box(black,desk+.98,1.16,-3.19,.28,.05,.21);
  tube(black,desk+.98,1.26,-3.19,.025,.17);
  box(black,desk+.98,1.402,-3.19,.42,.265,.042,.016,.13,-.14);
  box(0x447975,desk+.98,1.401,-3.164,.37,.224,.018,0,.13,-.14);
  block(desk,-3.18,3.62,.96);
  const destination = salon ? 'chair' : gym ? 'training area' : shop ? 'display' : id==='club' ? 'members’ desk' : 'counter';
  stops.push([desk,-2.29,id==='club' ? 'Members’ desk' : 'Counter']);
  function plant(x,z,size=1) {
    tube(0xb76641,x,.235*size,z,.265*size,.47*size,0,0,.19*size);
    tube(0x3f281b,x,.47*size,z,.246*size,.02);
    for(let i=0;i<12;i++) {
      const a=i*2.4, r=(.14+rand()*.16)*size, h=(.24+rand()*.39)*size;
      const leaf = new T.SphereGeometry(1,8,7).scale(.115*size,h,.042*size);
      add(leaf,[0x234e34,0x487548,0x698640][i%3],x+Math.cos(a)*r,.47*size+h*.74,z-Math.sin(a)*r,0,a,-r/h);
    }
    block(x,z,.58*size,.58*size);
  }
  plant(-3.93,-3.88,1.14); plant(3.92,-3.92,1.34);
  plant(-3.96,3.36,.97); plant(3.85,3.27,1.16);
  // Light falls off under the furniture even on the light city setting.
  const penumbra = paint(128,128,c => {
    const g = c.createRadialGradient(64,64,5,64,64,64);
    g.addColorStop(0,'#1b1009a6'); g.addColorStop(.58,'#29170c58'); g.addColorStop(1,'#29170c00');
    c.fillStyle=g; c.fillRect(0,0,128,128);
  });
  const contact = new T.MeshBasicMaterial({map:penumbra,transparent:true,depthWrite:false,toneMapped:false});
  const shade = (x,z,w,d) => pane(contact,x,.006,z,w,d,0,-Math.PI/2);
  shade(desk,-3.15,5.1,2.4);
  const feet = new T.Mesh(new T.PlaneGeometry(1.13,.91),contact);
  feet.rotation.x = -Math.PI/2;
  scene.add(feet);
  function cabinet(x,z) {
    const side = Math.sign(x);
    box(wood,x,1.34,z,.33,2.68,1.9);
    for(const h of [.31,.85,1.39,1.93,2.47]) {
      box(wood,x-side*.21,h,z,.56,.05,1.91);
      box(glow,x-side*.466,h-.04,z,.028,.018,1.8);
    }
    block(x,z,1,1.98);
    shade(x,z,2.4,3.55);
  }
  function bottles(x,z) {
    cabinet(x,z);
    for(let row=0;row<4;row++) for(let i=0;i<8;i++) {
      const h = .19+rand()*.17, y=.345+row*.54, u=x-Math.sign(x)*.31, v=z-.78+i*.22;
      const col=[accent,ink,ivory,0x74452e,0x406d60][(row*2+i)%5];
      tube(col,u,y+h/2,v,.064,h);
      tube(ivory,u,y+h*.54,v,.065,h*.36);
      tube(i%2?gold:black,u,y+h+.031,v,.045,.064);
    }
  }
  function stool(x,z,color) {
    tube(chrome,x,.04,z,.27,.08);
    tube(black,x,.29,z,.054,.48);
    tube(color,x,.57,z,.29,.12);
    block(x,z,.55,.55);
    shade(x,z,1.2,1.2);
  }
  function chair(x,z) {
    tube(chrome,x,.052,z,.416,.104);
    tube(black,x,.28,z,.091,.45);
    tube(chrome,x,.41,z,.13,.24);
    box(ink,x,.595,z,.79,.19,.72,.084);
    box(accent,x,.628,z,.76,.158,.68,.076);
    box(ink,x,.973,z-.34,.77,.71,.18,.086,0,-.08);
    box(accent,x,.98,z-.237,.67,.53,.075,.037,0,-.08);
    box(ink,x,1.4,z-.37,.47,.21,.17,.074);
    for (const s of [-1,1]) {
      box(chrome,x+s*.42,.712,z,.055,.34,.45,.024);
      box(ink,x+s*.42,.88,z,.14,.088,.64,.04);
      box(chrome,x+s*.278,.39,z+.46,.038,.49,.038,0,0,-.55);
    }
    box(black,x,.24,z+.64,.66,.05,.22,.02);
    block(x,z+.14,1.02,1.23);
    shade(x,z+.13,2.15,2.35);
    stops.push([x-Math.sign(x)*.85,z+.64,id==='tall'?'Barber chair':'Colour chair']);
  }
  if (salon) {
    for(const s of [-1,1]) {
      const x = s*2.75;
      box(wood,x,1.54,-1.51,1.84,3.08,.14);
      box(gold,x,1.96,-1.422,1.46,1.89,.086,.04);
      for(const side of [-1,1]) {
        box(lamp,x+side*.746,1.98,-1.332,.042,1.84,.045);
        for(let i=0;i<5;i++) egg(glow,x+side*.76,1.28+i*.352,-1.305,.047,.047,.047);
      }
      box(ivory,x,1.02,-1.19,1.94,.085,.68,.039);
      box(ink,x,.53,-1.25,1.74,.94,.46);
      for(let j=0;j<4;j++) {
        const y = .2+j*.21;
        box(wood,x,y,-.985,1.64,.195,.065);
        rail(gold,x,y,-.931,.017,.31);
        tube(j%2?accent:ink,x-.68+j*.14,1.17,-1.15,.056,.21);
        tube(gold,x-.68+j*.14,1.291,-1.15,.03,.046);
      }
      block(x,-1.29,1.87,.76);
      chair(x,.05);
      // Upholstery buttons, brass piping and rolled towels.
      for(const row of [0,1]) for(const u of [-1,0,1]) egg(ink,x+u*.205,.92+.194*row,-.178,.022,.022,.014);
      for(const side of [-1,1]) tube(gold,x+side*.35,.706,.05,.009,.59,Math.PI/2);
      for(let i=0;i<3;i++) {
        const xx = x+.39+i*.126;
        tube(ivory,xx,1.135,-1.03,.063,.247,Math.PI/2);
        tube(accent,xx,1.135,-1.03,.065,.045,Math.PI/2);
      }
      bottles(s*4.36,-.25);
      stool(s*3.48,2.18,accent);
    }
    if(id==='tall') for(let i=0;i<13;i++) tube([0xbd4034,ivory,0x253d6c][i%3],-1.23,1.2+i*.043,-3.12,.083,.045);
  }
  if (gym) {
    for(const s of [-1,1]) {
      if (id==='ferro') {
        // A two-station lifting platform occupies the same bay as the running lanes.
        const x=s*2.85;
        box(black,x,.055,.57,2.4,.109,2.18,.032);
        box(wood,x,.116,.57,1.04,.022,2.13);
        for (const a of [-1,1]) {
          const u=x+a*.64;
          box(black,u,1.26,.066,.094,2.4,.118);
          box(black,u,.162,.39,.148,.106,1.44,.023);
          box(chrome,u,1.43,.17,.118,.058,.14);
          for(let k=0;k<11;k++) {
            tube(chrome,u,.45+.161*k,.13,.021,.015,Math.PI/2);
          }
          rail(chrome,u,1.81,.171,.026,.26);
          for(let j=0;j<3;j++) {
            const v=x+a*(.796+j*.094), radius=.237-.024*j;
            rail(j===0 ? black : j===1 ? accent : 0x364853,v,1.509,.18,radius,.089);
            rail(black,v,.42,1.271,radius,.084);
          }
          rail(chrome,x+a*1.078,1.509,.18,.036,.153);
          rail(chrome,x+a*.894,.42,1.271,.03,.69);
          box(black,x+a*.713,.28,1.269,.095,.34,.134);
        }
        rail(black,x,2.388,.068,.04,1.38);
        rail(chrome,x,1.509,.18,.032,2.2);
        for(const z of [.273,1.35]) {
          box(chrome,x,.319,z,.104,.39,.098);
          box(black,x,.18,z,.61,.112,.127,.02);
        }
        box(accent,x,.49,.79,.446,.113,1.547,.05);
        box(ink,x,.538,.79,.454,.095,1.554,.045);
        block(x,.57,2.4,2.18);
        shade(x,.57,3.54,3.65);
        stops.push([x,1.99,'Train']);
      } else for(let j=0;j<2;j++) {
        const x=s*(2.17+j*1.375), z=.57;
        box(black,x,.128,z,1.065,.24,2.18,.065);
        box(0x444b50,x,.248,z,.823,.028,1.94);
        for(let k=0;k<11;k++) box(0x343b3c,x,.266,z-.9+k*.18,.812,.008,.014);
        for(const a of [-1,1]) {
          box(chrome,x+a*.48,.862,z-.68,.053,1.32,.08,0,0,-.13);
          box(black,x+a*.48,1.159,z-.326,.095,.096,.76,.044);
          box(accent,x+a*.492,.25,z,.044,.036,2);
        }
        box(black,x,1.49,z-.76,.93,.49,.115,.04,0,-.31);
        pane(panel('00 : 00','ENDURANCE'),x,1.51,z-.68,.76,.252,0,-.31);
        block(x,z,1.04,2.18);
        shade(x,z,1.9,3.65);
        stops.push([x,1.99,'Train']);
      }
      for(let j=0;j<2;j++) {
        const y=.43+j*.48;
        box(black,s*3.05,y,-2.73,2.12,.09,.43);
        for(let k=0;k<5;k++) {
          const x=s*3.05-.82+k*.41;
          tube(chrome,x,y+.17,-2.73,.038,.48,Math.PI/2);
          for(const d of [-1,1]) tube(black,x,y+.17,-2.73+d*.146,.108+k*.009,.11,Math.PI/2);
        }
      }
      for(const a of [-1,1]) box(chrome,s*3.05+a*.92,.52,-2.73,.08,1.04,.44);
      block(s*3.05,-2.73,2.12,.57);
      stops.push([s*3,-1.99,'Train']);
      for(const a of [-1,1]) box(accent,s*1.05+a*.04,.008,.62,.026,.008,6.45);
      box(black,s*3.32,3.795,-.25,.25,.32,7.64);
      box(lamp,s*3.32,3.62,-.25,.164,.035,7.5);
    }
    for(let i=0;i<9;i++) box(ivory,-.91,.013,-1.68+i*.64,.22,.012,.032);
  }
  if (shop) {
    const colours = [0x395c78,ivory,0xc3573a,0x293f3a,0xc7a273,0x30303a,0x863240];
    for(const dir of [-1,1]) {
      const x = dir*2.83;
      for(const row of [-1,1]) {
        const z = row > 0 ? 1.76 : -1.32;
        block(x,z,2.1,.77);
        shade(x,z,3.5,1.65);
        stops.push([x-.85*dir,z+.78,id==='lens' ? 'Try frames' : id==='soles' ? 'Try shoes' : 'Browse the rail']);
        box(wood,x,.115,z,2.16,.22,.78,.024);
        for(const a of [-1,1]) tube(gold,x+a*.99,1.15,z,.032,2.03);
        rail(gold,x,2.15,z,.032,2.03);
        if(id==='soles' || id==='lens') {
          for(let j=0;j<4;j++) {
            const y=.365+.43*j;
            box(ivory,x,y,z,2.03,.05,.56);
            box(glow,x,y-.044,z+.21,1.99,.022,.03);
            for(let k=0;k<4;k++) {
              const u=x-.72+k*.48, col=colours[(k+j)%7];
              if(id==='soles') {
                box(ivory,u,y+.063,z,.366,.075,.174,.035,.23);
                egg(col,u,y+.13,z,.177,.084,.093);
                box(col,u-.083,y+.171,z,.18,.16,.17,.052);
                for(let l=0;l<3;l++) tube(ivory,u+.02*l,y+.206,z,.007,.13,Math.PI/2);
              } else {
                box(walnut,u,y+.062,z,.35,.082,.182,.029);
                for(const a of [-1,1]) {
                  add(new T.TorusGeometry(.064,.009,7,24),k%2?gold:black,u+a*.069,y+.164,z+.065);
                  tube(black,u+a*.131,y+.182,z,.006,.136,Math.PI/2);
                }
                rail(gold,u,y+.16,z+.064,.007,.026);
              }
            }
          }
        } else {
          for(let k=0;k<7;k++) {
            const u=x-.79+k*.26, col=colours[(k+(row>0?2:0)+(dir>0?3:0))%7];
            const shirt = new T.Shape();
            const pts = [[-.117,0],[-.31,-.08],[-.424,-.36],[-.282,-.417],[-.233,-.23],[-.255,-.86],[.255,-.86],[.233,-.23],[.282,-.417],[.424,-.36],[.31,-.08],[.117,0]];
            shirt.moveTo(...pts[0]);
            for(const xy of pts.slice(1)) shirt.lineTo(...xy);
            shirt.quadraticCurveTo(0,-.17,-.117,0);
            const theta = -dir*1.04;
            add(new T.ExtrudeGeometry(shirt,{depth:.085,bevelThickness:.014,bevelSize:.014,bevelSegments:2}),col,u,1.93,z,0,theta);
            tube(chrome,u,2.106,z,.011,.115);
            for(const a of [-1,1]) tube(walnut,u+a*.055,1.99,z+a*.104*dir,.017,.24,dir*a*.93,-a*.5);
            box(col,u+.064*dir,1.49,z+.036,.055,.69,.031,.009,theta);
          }
        }
      }
      box(gold,dir*4.616,1.47,-2.61,.08,2.52,1.32);
      pane(silver,dir*4.553,1.47,-2.61,1.23,2.42,-dir*Math.PI/2);
      stool(dir*3.2,.19,ink);
    }
  }
  if (id==='club' || id==='hotel' || id==='gel') {
    for(const side of [-1,1]) {
      const x=side*3.71;
      box(wood,x,.235,.42,1.42,.37,4.52,.083);
      box(ink,x+side*.56,.816,.42,.252,1.14,4.62,.12);
      for(let j=0;j<4;j++) {
        const v=-1.24+j*1.11;
        box(accent,x-side*.1,.504,v,1.06,.228,1.084,.108);
        box(accent,x+side*.335,.967,v,.282,.794,1.08,.12);
        box(j%2?ivory:ink,x+side*.16,.91,v+.22,.235,.493,.472,.109,.22,-.13);
      }
      block(x,.42,1.45,4.6);
      for (const z of [-.77,1.49]) {
        tube(gold,side*2.28,.044,z,.312,.08);
        tube(black,side*2.28,.367,z,.048,.66);
        tube(wood,side*2.28,.738,z,.567,.082);
        tube(ivory,side*2.28,.844,z,.079,.13);
        tube(0x355842,side*2.28,.97,z,.091,.13,0,0,.048);
        block(side*2.28,z,1.09,1.09);
        shade(side*2.28,z,1.9,1.88);
        stops.push([side*1.66,z,id==='club' ? 'Members’ lounge' : id==='gel' ? 'Ice cream bar' : 'Reception']);
      }
    }
    if(id==='club') {
      bottles(4.33,-2.61);
      plant(2.07,-3.22,1.46);
      for(let j=0;j<6;j++) {
        const x=desk-1.42+j*.285;
        tube(0x5f7969,x,1.267,-3.26,.108,.26);
        tube(gold,x,1.414,-3.26,.11,.041);
        box(ivory,x,1.268,-3.149,.128,.091,.012);
      }
    }
    if(id==='gel') {
      for(let j=0;j<6;j++) egg([0xffc7ba,0xffe6a3,0x6e3924,0xaec790,0xf4eccf,0xee936d][j],j*.388-1.36,1.132,-3.155,.187,.134,.253);
      box(glass,-.39,1.324,-3.16,2.47,.412,.81);
      for (let j=0;j<7;j++) box(chrome,-1.554+j*.388,1.159,-3.15,.016,.076,.666);
      for (const side of [-1,1]) {
        const x=side*3.13;
        const card = paint(448,560,(c,w,h) => {
          c.fillStyle=side<0?'#ffd4af':'#c3ddd7'; c.fillRect(0,0,w,h);
          c.fillStyle='#174555'; c.font='italic 64px Georgia'; c.textAlign='center';
          c.fillText(side<0?'Maduixa':'Pistatxo',w/2,104);
          c.fillStyle='#b57336'; c.beginPath(); c.moveTo(132,298); c.lineTo(224,512);
          c.lineTo(316,298); c.fill();
          for(let i=0;i<7;i++) {
            c.fillStyle=i%2?'#f4d296':'#d8954c';
            c.fillRect(137+i*11,306+i*24,174-i*22,6);
          }
          for(const [x,y] of [[169,266],[273,266],[224,200]]) {
            const g=c.createRadialGradient(x-22,y-24,4,x,y,69);
            g.addColorStop(0,'#fff6d8'); g.addColorStop(1,side<0?'#de6a68':'#80a069');
            c.fillStyle=g; c.beginPath(); c.arc(x,y,69,0,tau); c.fill();
          }
        });
        box(ivory,x,2.29,-4.47,1.68,2.12,.08);
        pane(new T.MeshStandardMaterial({map:card}),x,2.29,-4.422,1.58,2.02);
      }
    }
    if(id==='hotel') {
      tube(gold,0,1.196,-3.15,.134,.128,0,0,.178);
      egg(gold,0,1.29,-3.15,.053,.044,.053);
      // Luggage cart, key pigeonholes and hand-blown pendant lamps.
      const x=2.83, z=-3.13;
      block(x,z,1.54,.82);
      shade(x,z,2.45,1.77);
      box(gold,x,.224,z,1.51,.072,.77,.033);
      box(accent,x,.271,z,1.42,.054,.7,.027);
      for(const s of [-1,1]) {
        tube(gold,x+s*.68,1.061,z,.036,1.674);
        for(const v of [-.26,.26]) rail(black,x+s*.59,.12,z+v,.111,.094);
      }
      add(new T.TorusGeometry(.68,.036,9,32,Math.PI),gold,x,1.897,z);
      egg(gold,x,2.64,z,.076,.079,.076);
      for(const [dx,dy,color] of [[-.31,.65,0x714632],[.25,.592,ink]]) {
        box(color,x+dx,dy,z,.52,(dy-.299)*2,.402,.055);
        for(const s of [-1,1]) box(gold,x+dx+s*.187,dy,z+.201,.034,(dy-.299)*2,.024);
        rail(black,x+dx,dy*2-.25,z,.023,.218);
      }
      box(wood,-2.945,2.18,-4.455,1.62,1.86,.19);
      for(let i=0;i<5;i++) for(let j=0;j<5;j++) {
        const u=-3.551+.302*i, h=1.496+.342*j;
        box(ink,u,h,-4.343,.274,.305,.047);
        if ((i+2*j)%4) {
          tube(gold,u,h+.006,-4.294,.014,.109);
          egg(gold,u,h-.06,-4.283,.037,.045,.02);
        }
      }
      for(let j=0;j<12;j++) {
        const a=j*tau/12, r=.83+.27*(j%2), h=.33+.135*(j%4);
        const u=Math.sin(a)*r, v=Math.cos(a)*r;
        tube(gold,u,4-h/2,v,.011,h);
        egg(glow,u,3.913-h,v,.107,.166,.107);
      }
    }
  }

  if (barber) {
    const spiral = paint(256,512,(c,w,h) => {
      c.fillStyle = '#fff6db'; c.fillRect(0,0,w,h);
      c.lineWidth = 34;
      for(let j=-4;j<11;j++) {
        c.strokeStyle = j%2 ? '#c72f27' : '#1c3e6c';
        c.beginPath(); c.moveTo(0,j*64); c.lineTo(w,j*64+128); c.stroke();
      }
    });
    const candy = new T.MeshStandardMaterial({map:spiral,roughness:.27});
    for(const s of [-1,1]) {
      tube(candy,s*1.746,2.1,-1.37,.114,1.25);
      for(const h of [1.46,2.74]) tube(chrome,s*1.746,h,-1.37,.143,.106);
      egg(lamp,s*1.746,2.836,-1.37,.128,.126,.128);
    }
  }
  if(lounge) {
    const art = paint(512,704,(c,w,h) => {
      c.fillStyle='#0c332b'; c.fillRect(0,0,w,h);
      c.strokeStyle='#c9a66a'; c.lineWidth=3; c.strokeRect(16,16,w-32,h-32);
      c.beginPath(); c.arc(256,295,184,0,tau); c.stroke();
      c.save(); c.translate(256,365);
      c.strokeStyle='#e3c697'; c.lineWidth=7;
      c.beginPath(); c.moveTo(0,0); c.lineTo(-8,77); c.stroke();
      for(let i=-3;i<=3;i++) {
        c.save(); c.rotate(.58*i);
        const length=242-44*Math.abs(i);
        c.beginPath(); c.moveTo(0,0);
        for(const s of [1,-1]) for(let j=0;j<=22;j++) {
          const t = s===1 ? j/22 : 1-j/22;
          c.lineTo(s*(17+j%2*4)*Math.sin(t*Math.PI),-length*t);
        }
        c.closePath(); c.fillStyle=i%2?'#8faf79':'#daca84'; c.fill(); c.restore();
      }
      c.restore(); c.textAlign='center'; c.fillStyle='#ede1c5';
      c.font='bold 34px Georgia'; c.fillText('CREMA ALTA',256,565);
      c.font='21px Arial'; c.fillText('S A N T   A N T O N I',256,613);
    });
    const poster = new T.MeshStandardMaterial({map:art,roughness:.62});
    for(const s of [-1,1]) {
      box(gold,s*3.1,2.51,-4.473,1.45,1.98,.085);
      pane(poster,s*3.1,2.51,-4.413,1.39,1.92);
    }
  }
  // The door slides out of the camera path as the player crosses the sill.
  const front = new T.Group(), panels=[];
  const doorFrame = new T.MeshStandardMaterial({color:ink,roughness:.43});
  const piece = (parent,geo,mat,x,y,z) => {
    const item = new T.Mesh(geo,mat);
    item.position.set(x,y,z);
    parent.add(item);
    return item;
  };
  for (const s of [-1,1]) {
    const half = new T.Group();
    piece(half,new T.BoxGeometry(1.31,2.8,.038),glass,0,1.4,0);
    for(const a of [-1,1]) {
      piece(half,new T.BoxGeometry(.061,2.85,.074),doorFrame,a*.635,1.419,0);
      piece(half,new T.BoxGeometry(1.3,.09,.078),doorFrame,0,a>0?2.793:.044,0);
    }
    piece(half,new T.CylinderGeometry(.024,.024,.716,16),material(gold),-s*.492,1.13,.098);
    panels.push([half,s]);
    front.add(half);
    // Leave genuine openings behind both panes.
    for (const [x,y,w,h] of [[1.46,1.42,.19,2.84],[4.15,1.42,1.29,2.84],[2.53,.24,1.96,.48],[2.53,2.79,1.96,.1]])
      piece(front,new T.BoxGeometry(w,h,.11),doorFrame,s*x,y,0);
    piece(front,new T.BoxGeometry(1.96,2.29,.032),glass,s*2.53,1.61,.013);
    piece(front,new T.BoxGeometry(2.06,.042,.28),material(gold),s*2.53,.49,-.032);
    for(const y of [1.01,1.09]) piece(front,new T.BoxGeometry(1.96,.022,.038),material(ivory),s*2.53,y,.013);
  }
  piece(front,new T.BoxGeometry(9.6,1.3,.197),doorFrame,0,3.485,0);
  piece(front,new T.PlaneGeometry(3.72,.92),brand,0,3.383,.115);
  const outside = opposite(front,id,daylight,wet);
  front.position.z=4.34;
  scene.add(front);
  box(gold,0,.011,4.32,2.68,.016,.136);
  box(ink,0,.009,3.55,2.52,.017,1.22);
  for(const s of [-1,1]) box(gold,s*1.172,.021,3.55,.026,.008,1.148);

  for (const [mat,items] of batches) {
    const geometry = mergeGeometries(items);
    const mesh = new T.Mesh(geometry,mat);
    mesh.castShadow = !mat.transparent && !mat.isMeshBasicMaterial;
    mesh.receiveShadow = true;
    scene.add(mesh);
    items.forEach(item=>item.dispose());
  }
  const sky = new T.HemisphereLight(gym ? 0xe9f3ff : 0xfff4e3,0xa48e7b,.56+.42*daylight);
  scene.add(sky);
  const sun = new T.DirectionalLight(gym ? 0xffefde : 0xffddb5,.58+daylight*(lounge ? 1.11 : 1.87));
  sun.color.lerp(new T.Color(0xa6c8ff),1-daylight);
  sun.position.set(4.46,3.81,3.59);
  sun.target.position.set(-1.32,.28,-1.62);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-6,right:6,bottom:-5,top:5,near:.12,far:16});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias=.018;
  sun.shadow.bias=-.0002;
  scene.add(sun,sun.target);
  for(const s of [-1,1]) {
    const bulb = new T.PointLight(gym ? 0xd4f3ff : lounge ? 0xffb978 : 0xffd4ae,10.2+night*2.7,6.6,2);
    bulb.position.set(s*(salon ? 2.63 : 2.12),2.977,salon ? -.78 : -1.74);
    scene.add(bulb);
  }
  const fill = new T.PointLight(0xffebcd,5,7,2);
  fill.position.set(-1.35,3.15,2.81);
  scene.add(fill);
  return { solids,stops,front,outside,destination,desk,indoorSign,reflection,
    update(open,z,time,x) {
      feet.position.set(x,.023,z);
      front.visible = z>4.01;
      outside.visible = false;
      for (const [half,s] of panels) half.position.x = s*(.66+open*1.35);
      fill.intensity = 5+night*2.4;
    },
    dispose() {
      const dispose = new Set(textures);
      scene.traverse(m => {
        if (m.isInstancedMesh) dispose.add(m);
        if (m.geometry) dispose.add(m.geometry);
        if (m.material) dispose.add(m.material);
      });
      for(const item of dispose) item.dispose();
      reflection?.dispose();
      sun.shadow.dispose();
      scene.clear();
    },
  };
}
