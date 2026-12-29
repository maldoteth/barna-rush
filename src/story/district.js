// Every shop has a front door. The two partners share deeds and cash, never a wardrobe.
export const places = {
  tall:   ['Tall Barbers',       15, 'Barber',        'rambla', 145, 12, 'A cut and a cold towel under the railway clock.'],
  fil:    ['Fil de Nit',          6, 'Clothing',      'born',   225, 18, 'Mar stitches every jacket at the machine by the door.'],
  gema:   ['Gema Studio',         9, 'Salon',         'gracia', 190, 15, 'Colour, curls and a chair facing the square.'],
  soles:  ['Dos Passos',          7, 'Footwear',      'rambla', 165, 13, 'Shoes for every cobblestone in the old city.'],
  ring:   ['Club Llevant',        4, 'Gym',           'platja', 320, 24, 'A beachfront running track with a hand-painted finish line.'],
  drap:   ['Drap Atelier',       13, 'Tailor',        'gracia', 370, 28, 'The people who work the night shift come here for their best clothes.'],
  lens:   ['Llum Òptica',         3, 'Eyewear',       'arc',    240, 19, 'Try the frames by the window. Keep what suits you.'],
  ferro:  ['Ferro Yard',         10, 'Gym',           'vila',   410, 31, 'The old warehouse has a new floor and a patient coach.'],
  gel:    ['Lluna Gelat',        19, 'Ice cream bar', 'platja', 540, 42, 'On summer nights the queue stretches to the boats.'],
  club:   ['Crema Alta',         16, 'Cannabis coffeeshop', 'born', 0, 0, 'Licensed members’ lounge · Adults only'],
  hotel:  ['Hotel Claror',        8, 'Hotel',         'espanya',980, 80, 'Twenty rooms. A little roof garden. The last coach stops outside.'],
};
export const slots = ['top', 'bottom', 'shoes', 'cut', 'dye', 'frames'];
// Key, venue, wardrobe slot, price, garment or service, colour in the city palette.
export const stock = {
  denim: ['fil','bottom',18,'Indigo denim',['jeans',0]],
  olive: ['fil','bottom',24,'Olive trousers',['wide',4]],
  shorts: ['fil','bottom',16,'Stone shorts',['shorts',6]],
  sea: ['fil','top',12,'Pine green tee',['tee',2]],
  stripe: ['fil','top',26,'Breton knit',['stripes',5]],
  rust: ['fil','top',28,'Tomato jumper',['jumper',1]],
  ember: ['drap','top',68,'Brick red jacket',['jacket',1]],
  storm: ['drap','top',82,'Midnight raincoat',['raincoat',7]],
  ivory: ['drap','top',62,'Ivory jacket',['jacket',5]],
  ink: ['drap','bottom',42,'Ink straight jeans',['jeans',2]],
  silk: ['drap','bottom',55,'Chalk trousers',['wide',7]],
  leather: ['soles','shoes',32,'Black leather boots',['boots',1]],
  chalk: ['soles','shoes',24,'White trainers',['trainers',0]],
  red: ['soles','shoes',28,'Red high-tops',['hightops',2]],
  canvas: ['soles','shoes',15,'Canvas espadrilles',['espadrilles',6]],
  taper: ['tall','cut',10,'Tapered sides',1],
  high: ['tall','cut',16,'Lifted crown',2],
  side: ['gema','cut',22,'Side sweep',3],
  espresso: ['gema','dye',12,'Espresso',1],
  copper: ['gema','dye',19,'Copper',2],
  honey: ['gema','dye',25,'Honey brown',3],
  tortoise: ['lens','frames',38,'Tortoiseshell rounds',1],
  smoke: ['lens','frames',54,'Smoke square shades',2],
  gold: ['lens','frames',95,'Gold wire frames',3],
};
export const leadNames = ['Karl', 'Jinny'];
export const defaultWear = [
  { top: ['jacket',3], bottom: ['jeans',2], shoes: ['boots',6] },
  { top: ['jacket',1], bottom: ['jeans',0], shoes: ['trainers',0] },
];
export const training = ['ring','ferro'];
const level = (n, max) => Number.isInteger(n) && n > 0 ? Math.min(n, max) : 0;
const valid = (table, id) => typeof id === 'string' && Object.hasOwn(table,id);
export function district(raw) {
  const deeds = {};
  for (const id of Object.keys(places)) {
    const n = level(raw?.deeds?.[id], 2);
    if (n && id !== 'club') deeds[id] = n;
  }
  const closets = leadNames.map((_, i) => {
    const r = raw?.closets?.[i];
    const owned = Object.keys(stock).filter(key => Array.isArray(r?.owned) && r.owned.includes(key));
    const worn = {};
    for (const slot of slots) {
      const key = r?.worn?.[slot];
      if (owned.includes(key) && stock[key][1] === slot) worn[slot] = key;
    }
    return { owned, worn, ring: level(r?.ring,3), ferro: level(r?.ferro,3) };
  });
  return { deeds, closets, shop: valid(places, raw?.shop) ? raw.shop : null };
}
export function outfit(s, preview) {
  const now = { ...defaultWear[s.actor], cutStyle: 0, dye: 0, frames: 0 };
  const worn = { ...s.closets[s.actor].worn };
  if (valid(stock, preview)) worn[stock[preview][1]] = preview;
  for (const [k,v] of Object.entries(worn)) now[k === 'cut' ? 'cutStyle' : k] = stock[v][4];
  return now;
}
export function directions(s, id) {
  if (!s.active || s.intro !== 3 || s.cell || s.tracks[s.focus]?.job?.heat || !valid(places,id)) return false;
  s.shop = id;
  s.visiting = false;
  s.focus = null;
  return true;
}
export const revenue = s => Object.entries(s.deeds).reduce((sum,[id,n]) => sum + places[id][5] * n, 0);
export const price = (s, key) => {
  const [id] = stock[key];
  return s.closets[s.actor].owned.includes(key) ? 0 : Math.ceil(stock[key][2] * (s.deeds[id] ? .75 : 1));
};
export const nextClass = (s,id) => [15,35,75][s.closets[s.actor][id]];
export const deedPrice = (s,id) => id === 'club' || (s.deeds[id] || 0) >= 2 ? null : Math.ceil(places[id][4] * (s.deeds[id] ? .75 : 1));
export function transact(s, id, key, atDoor) {
  if (!atDoor || !s.active || s.intro !== 3 || s.cell || s.shop !== id || !valid(places,id)) return false;
  const c = s.closets[s.actor];
  let cost, apply;
  if (key === 'property') {
    cost = deedPrice(s,id);
    apply = () => { s.deeds[id] = (s.deeds[id] || 0) + 1; };
  } else if (key === 'train' && training.includes(id)) {
    cost = nextClass(s,id);
    apply = () => { c[id]++; };
  } else if (valid(stock,key) && stock[key][0] === id) {
    cost = price(s,key);
    apply = () => {
      if (!c.owned.includes(key)) c.owned.push(key);
      c.worn[stock[key][1]] = key;
    };
  }
  if (!Number.isInteger(cost) || cost < 0 || cost > s.euros) return false;
  apply();
  s.euros -= cost;
  return true;
}
export function change(s, slot, key) {
  if (!slots.includes(slot)) return false;
  const c = s.closets[s.actor];
  if (key == null) delete c.worn[slot];
  else if (c.owned.includes(key) && stock[key][1] === slot) c.worn[slot] = key;
  else return false;
  return true;
}
