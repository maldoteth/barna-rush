import { icon } from './icons.js';
import { places, leadNames, slots, training, stock, price, deedPrice, nextClass, directions, transact, revenue, change } from './district.js';
import { locationName } from './street.js';

const labels = { top: 'Tops', bottom: 'Bottoms', shoes: 'Shoes', cut: 'Haircut', dye: 'Colour', frames: 'Eyewear' };
const face = key => ['cut','dye','frames'].includes(key);
const atDoor = (book,id) => book.s.shop === id && book.street.step?.shop === id && !book.street.status;
const canBuy = (b, price, s) => { b.disabled = price > s.euros; if (b.disabled) b.title = 'Earn another €' + (price - s.euros); };
const text = (node, tag, copy) => {
  const item = document.createElement(tag);
  item.textContent = copy;
  node.append(item);
  return item;
};

export function cityGuide(b, page = 0) {
  b.room?.exit();
  const s = b.s, n = Object.keys(s.deeds).length, keys = Object.keys(places);
  b.view(n ? 'Barcelona   /   ' + n + (n === 1 ? ' deed' : ' deeds') + '   /   €' + revenue(s) + ' per job' : 'Barcelona',
    page ? 'Across the city' : 'Shops & training', '', null, page ? 'espanya' : 'born');
  b.choices.classList.add('shop-list');
  for (const id of keys.slice(page * 5, page ? undefined : 5)) {
    const [name, place, type,,, rent] = places[id];
    const owned = s.deeds[id], here = b.street.nearShop() === id;
    b.action(name, () => {
      if (!directions(s,id)) return;
      b.wear();
      b.sync();
      if (atDoor(b,id)) return enterDoor(b);
      b.street.track();
      b.close();
    }, type + '   ·   ' + locationName(place) + (here ? '   ·   Enter' : '') + (owned ? '   ·   +€' + rent * owned : ''), owned ? '#98e5bd' : '#f1c376');
  }
  b.action(page ? 'Previous places' : 'More places', () => cityGuide(b,1-page), page ? '1 / 2' : '2 / 2');
  b.action('My wardrobe', () => closet(b), leadNames[s.actor]);
  b.action('Notebook', () => b.board());
}
export function enterShop(b, id) {
  if (!directions(b.s, id)) return;
  b.wear();
  b.sync();
  if (atDoor(b, id)) enterDoor(b);
  else b.board();
}
export async function enterDoor(b) {
  if (!b.p.A.indoorRenderer || b.room) return counter(b);
  if (b.entering) return;
  const id = b.s.shop;
  if (!atDoor(b,id)) return;
  b.entering = true;
  b.close();
  b.p.walk.unlock();
  b.p.A.release();
  b.p.A.sleep(true);
  try {
    const { Interior } = await import('./interior.js');
    await b.p.wardrobe.done;
    if (!atDoor(b,id) || b.dialog.open) return;
    b.room = new Interior(b,id,() => counter(b));
    b.room.start();
  } catch (error) {
    b.room?.exit();
    console.error('Shop entrance',error);
    b.p.ui.toast('Couldn’t open the room','Press 0 to try again.', '', 3000);
  } finally {
    b.entering = false;
    if (!b.room && !b.dialog.open) b.p.A.sleep(false);
  }
}
function leave(b) {
  b.room?.exit();
  b.s.shop = null;
  b.sync();
  b.close();
}
export function counter(b, message) {
  const { s } = b, id = s.shop;
  if (!atDoor(b,id)) return b.board();
  const [name,place,type,photo,,rent,copy] = places[id], owned = s.deeds[id] || 0;
  b.view(locationName(place) + '   /   ' + type, name, message || copy, null, photo);
  b.room?.banner(b.dialog.querySelector('header'));
  const c = s.closets[s.actor];
  for (const [key,[shop,slot,,label]] of Object.entries(stock)) {
    if (shop !== id) continue;
    const cost = price(s,key);
    b.action(label, () => fitting(b,key), c.worn[slot] === key ? 'Wearing' : cost ? 'Try on   ·   €' + cost : 'Owned   ·   Wear for free', face(slot) ? '#f0b5ac' : '#a6d9fc');
  }
  if (id === 'club') {
    const t = s.tracks.crema;
    b.action(t.done === 5 ? 'Work a shift' : t.job ? 'Resume with Mara' : 'Meet Mara', () => {
      b.room?.exit();
      s.shop = null;
      b.sync();
      b.preview('crema');
    }, t.done >= 3 ? 'Co-owner' : 'Membership desk');
    b.action('Leave Crema Alta', () => leave(b));
    b.action('Notebook', () => b.board());
    return;
  }
  if (training.includes(id)) {
    const cost = nextClass(s,id), skill = id === 'ring' ? 'Endurance' : 'Recovery';
    b.action(skill + (c[id] ? '   ·   ' + c[id] + '/3' : ''), () => exercise(b,id),
      (id === 'ring' ? 'Sprint for longer' : 'Regain stamina faster') + (cost ? '   ·   €' + cost + ' on completion' : '   ·   Free practice'), '#a6ebc6');
  }
  const cost = deedPrice(s,id);
  b.action((owned ? 'Manage' : 'Buy') + ' the business', () => property(b,id),
    (owned ? '+€' + owned * rent + ' per job' : '€' + cost + '   ·   Earn €' + rent + ' per job'), '#f5cb70');
  if (shopHasItems(id)) b.action('My wardrobe', () => closet(b), leadNames[s.actor]);
  b.action('Leave ' + name, () => leave(b), 'Keep exploring');
  b.action('Notebook', () => b.board());
}
const shopHasItems = id => Object.values(stock).some(([shop]) => shop === id);
function property(b,id) {
  const { s } = b, [name,place,,photo,,rent] = places[id], n = s.deeds[id] || 0, cost = deedPrice(s,id);
  b.view(locationName(place) + '   /   ' + ['For sale','Owned','Expanded'][n], name,
    'Earn €' + rent + ' per level every time either partner finishes a chapter or a shift. Expanding doubles this location’s income.' +
    (shopHasItems(id) ? ' Owners also get 25% off the stock here.' : '') + ' Current income across all properties is €' + revenue(s) + ' per job.', null, photo);
  if (cost != null) canBuy(b.action((n ? 'Expand' : 'Buy') + ' ' + name + '   ·   €' + cost, () => {
    if (transact(s,id,'property',atDoor(b,id))) {
      b.sync();
      b.p.sound.found();
      counter(b, 'The keys are yours. This business now pays €' + s.deeds[id] * rent + ' per job.');
    }
  }, s.euros < cost ? 'Earn another €' + (cost - s.euros) : 'Balance after purchase   ·   €' + (s.euros - cost)),cost,s);
  b.action('Back to ' + name, () => counter(b));
  b.action('Shops & training', () => cityGuide(b));
}
async function mirror(b, close, key) {
  if (!b.p.A.portrait || b.p.mode() !== 'foot') return;
  const serial = b.serial, c = document.createElement('canvas');
  const box = document.createElement('div');
  box.className = 'story-glass';
  c.className = 'story-mirror';
  c.setAttribute('aria-label', leadNames[b.s.actor] + ' in the mirror');
  b.dialog.classList.add('fitting');
  b.dialog.querySelector('article').prepend(box);
  box.append(c);
  const wait = text(box,'span','Fitting…');
  b.trying = !!key;
  b.wear(key);
  await b.p.wardrobe.done;
  if (serial !== b.serial || !b.dialog.open) return;
  let angle = close ? .14 : -.24;
  const row = text(box,'div','');
  function button(label,title,run) {
    const control = text(row,'button',label);
    control.setAttribute('aria-label',title);
    control.onclick = run;
    return control;
  }
  function show() {
    try {
      if (b.room) b.room.portrait(c,close,angle);
      else b.p.A.portrait(c,close,angle);
      wait.hidden = true;
    } catch {
      row.remove();
      c.remove();
      wait.hidden = false;
      wait.textContent = 'Mirror unavailable';
    }
  }
  icon(button('','Rotate left',() => { angle -= Math.PI/4; show(); }),'left');
  const zoom = button(close ? 'Full outfit' : 'Close up','Change mirror zoom',() => {
    close = !close;
    zoom.textContent = close ? 'Full outfit' : 'Close up';
    show();
  });
  icon(button('','Rotate right',() => { angle += Math.PI/4; show(); }),'right');
  show();
}
function fitting(b,key) {
  const { s } = b, [id,slot,,label] = stock[key], cost = price(s,key);
  b.view(places[id][0] + '   /   ' + leadNames[s.actor], label,
    '', null, places[id][3]);
  canBuy(b.action(cost ? 'Buy & wear   ·   €' + cost : 'Wear it', () => {
    if (!transact(s,id,key,atDoor(b,id))) return;
    b.trying = false;
    b.wear();
    b.save();
    counter(b, label + ' is now in ' + leadNames[s.actor] + '’s wardrobe.');
  }, cost > s.euros ? 'Earn another €' + (cost - s.euros) : cost ? '€' + (s.euros - cost) + ' left' : ''),cost,s);
  b.action('Try something else', () => counter(b));
  b.action('Leave the shop', () => leave(b));
  mirror(b,face(slot),key);
}
function closet(b,slot) {
  const { s } = b, c = s.closets[s.actor], name = leadNames[s.actor];
  b.view(name + '   /   Wardrobe', slot ? labels[slot] : 'What to wear',
    'Owned pieces can be worn again for free. Booking outfits take priority during a visit.', null,'gracia');
  if (!slot) for (const k of slots) b.action(labels[k], () => closet(b,k), stock[c.worn[k]]?.[3] || 'Original');
  else {
    const wear = key => { if (change(s,slot,key)) { b.wear(); b.save(); closet(b,slot); } };
    b.action('Original', () => wear(null), !c.worn[slot] ? 'Wearing' : 'Restore');
    for (const key of c.owned.filter(key => stock[key][1] === slot)) b.action(stock[key][3], () => wear(key), key === c.worn[slot] ? 'Wearing' : 'Wear');
    b.action('All categories', () => closet(b));
    mirror(b,face(slot));
  }
  if (s.shop && atDoor(b,s.shop)) b.action('Back to the shop', () => counter(b));
  b.action('Shops & training', () => cityGuide(b));
  b.action('Notebook', () => b.board());
}
function exercise(b,id) {
  const { s } = b, cost = nextClass(s,id), [name,,,photo] = places[id];
  b.view(name + '   /   ' + leadNames[s.actor], id === 'ring' ? 'Running drills' : 'Recovery drills',
    'Press 1 or tap the button when the line crosses the green band. Land three reps. Misses cost nothing.',null,photo);
  const serial = b.serial, rail = text(b.choices,'div',''), line = text(rail,'i','');
  rail.className = 'training-rail';
  let reps = 0, last = -Infinity, pos = 0;
  const started = performance.now(), speed = 820 + (3 - s.closets[s.actor][id]) * 140;
  function move(now) {
    if (serial !== b.serial || !b.dialog.open) return;
    pos = 1 - Math.abs((now-started)/speed % 2 - 1);
    line.style.left = (pos * 100) + '%';
    requestAnimationFrame(move);
  }
  requestAnimationFrame(move);
  const hit = b.action('Train', () => {
    const now = performance.now();
    if (now - last < speed * .55) return;
    last = now;
    if (Math.abs(pos-.5) > .17) {
      hit.querySelector('small').textContent = pos < .5 ? 'Left of the band. Try again.' : 'Right of the band. Try again.';
      return;
    }
    reps++;
    hit.querySelector('b').textContent = 'Train   ·   ' + reps + '/3';
    hit.querySelector('small').textContent = 'Good rep. Wait for the next pass.';
    if (reps < 3) return;
    if (cost && !transact(s,id,'train',atDoor(b,id))) return;
    b.wear();
    b.save();
    b.p.sound.found();
    counter(b, cost ? 'Session complete. ' + (id === 'ring' ? 'Longer sprints' : 'Faster recovery') + ' for ' + leadNames[s.actor] + '.' : 'Session complete. You’re at the top level.');
  }, !cost ? 'Practice' : s.euros >= cost ? 'Three reps   ·   €' + cost : 'Earn another €' + (cost-s.euros), '#a5e8bd');
  if (cost) canBuy(hit,cost,s);
  b.action('End session', () => counter(b), 'No charge');
}
