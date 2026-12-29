import { Group, BoxGeometry, PlaneGeometry, CanvasTexture, Mesh, MeshStandardMaterial, SRGBColorSpace } from 'three';
import { whole } from '../land.js';
import { places, stock, price } from './district.js';

const paints = {
  club: ['#12392f','#dbb86a','M0 40V-12M0 15C-28-15-9-33 0-44C11-30 23-8 0 15M0 27Q-36 25-43-12Q-15-5 0 27Q15-5 43-12Q36 25 0 27'],
  tall: ['#182843','#e27f6c','M-34-41L20 16M34-41L-20 16M-18 25a12 12 0 1 1-24 0a12 12 0 1 1 24 0M42 25a12 12 0 1 1-24 0a12 12 0 1 1 24 0'],
  fil: ['#172e46','#9dced2','M0-8V-18C28-40-8-53-10-30M0-8L-50 24Q-52 30-45 30H45Q52 30 50 24Z'],
  gema: ['#632745','#ffc199','M0 39C-41 5-11-30 0-42C11-30 41 5 0 39ZM0 39Q-44 32-48-15Q-22-9-17 1M0 39Q44 32 48-15Q22-9 17 1'],
  soles: ['#243f35','#f4ac58','M-46 21V-23Q-32-3-14-23Q13 1 37 2Q48 6 46 21ZM-46 11H46M-9-14L-15-6M3-6L-2 2'],
  ring: ['#153c49','#a7dbac','M-48 18Q-16-37 3-12T48-13M-48 35Q-16-20 3 5T48 4M-25-24L-16-36H15'],
  drap: ['#272727','#e3c9a2','M-36 37L-44-21L-19-38H19L44-21L36 37M-19-38L0 19L19-38M-37-15L0 30L37-15M0 30V42'],
  lens: ['#273345','#f8c861','M-6 2a22 22 0 1 1-44 0a22 22 0 1 1 44 0M50 2a22 22 0 1 1-44 0a22 22 0 1 1 44 0M-6 1Q0-8 6 1'],
  ferro: ['#38251f','#f5804c','M-31 0H31M-46-17V17M-32-28V28M32-28V28M46-17V17'],
  gel: ['#20525b','#ffd2b8','M-25-7L0 41L25-7ZM-26-7C-45-49 45-49 26-7M-10-20Q-5-26 5-25'],
  hotel: ['#1e2a35','#e8bd6b','M-38 35V-37H38V35M-20-20V16M20-20V16M-20-2H20M-48 35H48'],
};

// One two-sided sandwich board, shared between nearby streets. It costs no
// textures or geometry until the player gets close to a pavement location.
function lettering(id, state) {
  const [ink,accent,mark] = paints[id], [name,,kind,,,rent] = places[id];
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 512;
  const c = canvas.getContext('2d');
  c.fillStyle = ink;
  c.fillRect(0,0,384,512);
  c.strokeStyle = accent;
  c.lineWidth = 3;
  c.strokeRect(16,16,352,480);
  c.textAlign = 'center';
  c.fillStyle = accent;
  c.font = 'bold 20px sans-serif';
  c.fillText('B A R C E L O N A',192,66);
  c.save();
  c.translate(192,168);
  c.scale(1.38,1.38);
  c.lineWidth = id === 'ferro' ? 8 : 5;
  c.lineCap = c.lineJoin = 'round';
  c.stroke(new Path2D(mark));
  c.restore();
  c.font = 'bold 52px Georgia, serif';
  c.fillStyle = '#fff6db';
  c.fillText(name,192,302,318);
  c.fillStyle = accent;
  c.font = 'bold 23px sans-serif';
  c.fillText(kind.toUpperCase(),192,352,310);
  c.fillRect(140,383,104,3);
  const items = Object.keys(stock).filter(k => stock[k][0] === id);
  const min = Math.min(...items.map(k => price(state,k)).filter(n => n > 0));
  const owned = state.deeds[id];
  c.fillStyle = '#fff6db';
  c.font = 'bold 30px Georgia, serif';
  c.fillText(owned ? 'K + J    /    €' + owned * rent : Number.isFinite(min) ? 'From €' + min : 'Open',192,450);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function sign(play,id,state,q) {
  const root = whole(new Group()), timber = new BoxGeometry(1,1,1), face = new PlaneGeometry(.69,.92);
  const map = lettering(id,state);
  const wood = new MeshStandardMaterial({ color:0x9e6038, roughness:.74 });
  const enamel = new MeshStandardMaterial({ map, roughness:.6, emissive:0xffffff, emissiveMap:map, emissiveIntensity:.21 });
  function beam(parent,x,y,z,w,h,d) {
    const m = new Mesh(timber,wood);
    m.position.set(x,y,z);
    m.scale.set(w,h,d);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
  }
  for (const side of [-1,1]) {
    const top = new Group();
    top.position.set(0,1.23,side*.018);
    top.rotation.order = 'YXZ';
    top.rotation.y = side > 0 ? 0 : Math.PI;
    top.rotation.x = -.19;
    const panel = new Mesh(face,enamel);
    panel.position.set(0,-.52,.021);
    top.add(panel);
    beam(top,0,-.52,0,.72,.98,.038);
    for (const x of [-.36,.36]) beam(top,x,-.62,0,.041,1.27,.05);
    root.add(top);
  }
  root.name = places[id][0];
  root.rotation.y = Math.atan2(q.dx,q.dz);
  root.position.set(q.x,play.streets.height(q.x,q.z),q.z);
  play.scene.add(root);
  return { root, id, dispose() {
    root.removeFromParent();
    for (const resource of [timber,face,enamel,wood,map]) resource.dispose();
  } };
}
