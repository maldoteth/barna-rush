import * as T from 'three';

// A shallow street set seen through the glazing and in the salon mirrors.
// Local Z starts at the sill. Recessed windows, ironwork and an awning give
// independent parallax without opening a second copy of the playable city.
export function opposite(front, id, daylight, wet) {
  const turn = [...id].reduce((n,c)=>n+c.charCodeAt(0),0);
  let seed = turn+21;
  const rand = () => (seed=seed*16807%2147483647)/2147483647;
  const blocks = [], dummy = new T.Object3D();
  const ambient = new T.Color(0x302f50).lerp(new T.Color(0xfff6df),daylight);
  const wall = [0xe3bd91,0xdfd5c6,0xc68058,0xb7bdac];
  const shutter = [0x29443c,0x39464d,0x5b3931];
  function add(x,y,z,w,h,d,c,lit=1,angle=0) {
    dummy.position.set(x,y,z);
    dummy.rotation.set(angle,0,0);
    dummy.scale.set(w,h,d);
    dummy.updateMatrix();
    const tint = new T.Color(c);
    if (lit>=0) tint.multiply(ambient).multiplyScalar(lit);
    else tint.multiplyScalar(-lit);
    blocks.push([dummy.matrix.clone(),tint]);
  }
  const iron = 0x232b2c, stone = 0xf3dec0;
  add(0,-.091,1.08,33,.16,2.2,0xb9a999,.9-.4*wet);
  add(0,-.23,4.52,33,.18,4.8,0x454947,.75-.34*wet);
  add(0,-.092,7.53,33,.16,1.72,0xb69b87);
  for (let x=-12;x<=12;x+=1.75) {
    add(x,.36,1.82,.095,.77,.095,iron,.65);
    add(x,.66,1.82,.1,.055,.1,stone);
    add(x,-.008,.96,.012,.007,1.92,0x72685a);
  }
  for (let i=-5;i<=5;i++) {
    const x = i*3.2+(turn%5-2)*.48;
    const stucco = wall[(turn+Math.floor((i+5)/3))%4];
    const wood = shutter[(turn+i+6)%3];
    add(x,3.8,8.48,3.2,8,.35,stucco,1.2);
    add(x,1.61,8.215,2.92,3.25,.18,stone,.68);
    add(x,1.5,8.06,2.58,2.97,.2,wood,.5);
    add(x,1.57,7.948,2.29,2.57,.04,0x294350,.55);
    for (let j=-1;j<=1;j++) {
      add(x+j*.76,1.75,7.917,.706,1.96,.028,0xd18d56,-(.12+.26*rand()+.32*(1-daylight)));
      add(x+j*.76,2.64,7.89,.47,.036,.03,0xffddb4,-(1.3+.64*rand()));
      for (let row=0; row<3; row++) {
        const y=.82+row*.43;
        add(x+j*.76,y,7.867,.69,.031,.06,iron);
        for (let k=0;k<4;k++) {
          const h=.12+.23*rand();
          add(x+j*.76+(k-1.5)*.148,y+h/2,7.842,.106,h,.08,rand()>.42?wood:0xb06342,.48);
        }
      }
    }
    const canvas = [0xab4934,0x275549,0x334453][(turn+i+6)%3];
    for(let k=-6;k<=6;k++) {
      const col = k%2 ? stone : canvas;
      add(x+k*.222,2.96,7.41,.223,.055,1.48,col,1.24,-.31);
      add(x+k*.222,2.66,6.715,.223,.17,.056,col,.78);
    }
    add(x,3.59,8.02,3.2,.15,.65,stone,.73);
    add(x,3.71,7.84,2.34,.14,1.16,stone,1.23);
    add(x,4.9,8.19,1.4,2.44,.25,iron,.52);
    for(const side of [-1,1]) {
      add(x+side*.33,4.89,8.03,.59,2.27,.09,0x254152,.74);
      add(x+side*1.03,4.9,8.10,.6,2.4,.15,wood);
      for(let j=0;j<13;j++) add(x+side*1.03,3.82+j*.175,8,.55,.033,.075,wood,1.56);
    }
    add(x,4.61,7.29,2.22,.047,.049,iron);
    for(let j=-8;j<=8;j++) add(x+j*.136,4.17,7.29,.019,.88,.025,iron);
  }
  const unit = new T.BoxGeometry();
  const normal = unit.attributes.normal;
  const lights = [];
  for(let i=0;i<normal.count;i++) {
    const value = normal.getY(i)>.5 ? 1 : normal.getZ(i)<-.5 ? .87 : .54;
    lights.push(value,value,value);
  }
  unit.setAttribute('color',new T.Float32BufferAttribute(lights,3));
  const houses = new T.InstancedMesh(unit,new T.MeshBasicMaterial({vertexColors:true}),blocks.length);
  for(let i=0;i<blocks.length;i++) {
    houses.setMatrixAt(i,blocks[i][0]);
    houses.setColorAt(i,blocks[i][1]);
  }
  houses.name='Opposite pavement';
  front.add(houses);
  return houses;
}
