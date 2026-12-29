import { places } from './district.js';

// The fourth address is always optional. It never counts towards the course record.
export const lines = [
  { title:'Old town', stops:['tall','soles','fil','lens'], modes:['','','',''], fee:8, radius:12 },
  { title:'The waterfront', stops:['lens','ring','gel','fil'], modes:['ride','ride','foot','ride'], fee:12, radius:10 },
  { title:'Across Barcelona', stops:['hotel','drap','ferro','gema'], modes:['drive','foot','ride','drive'], fee:17, radius:9 },
];
export const equipment = {
  book: ['Route book',32,'Start at the far end of any route.'],
  bag: ['Pannier',54,'Use a bike for a car or walking delivery.'],
};
const cap = (v,max) => Number.isFinite(v) ? Math.min(max,Math.max(0,Math.floor(v))) : 0;
const time = v => Number.isFinite(v) ? Math.max(0,Math.min(v,86400)) : 0;
const valid = n => Number.isInteger(n) && n>=0 && n<lines.length;
export const openLine = (c,n) => valid(n) && (!n || c.records[n-1].clean>=n);

export function readCourier(raw) {
  const c = { book:raw?.book===true, bag:raw?.bag===true, run:null, records:lines.map((_,n) => {
    const record = raw?.records?.[n];
    return { clean:cap(record?.clean,3), best:time(record?.best) };
  }) };
  const j = raw?.run;
  if (!j || !openLine(c,j.line) || !Number.isInteger(j.index) || j.index<0 || j.index>3) return c;
  const practice = j.practice===true;
  const left = j.index===3 && !practice && Number.isFinite(j.left) ? time(j.left) : null;
  if (practice && j.index===3) return c;
  c.run = { line:j.line, index:j.index, reverse:c.book && j.reverse===true, practice,
    paused:!!j.paused, clean:cap(j.clean,Math.min(j.index,3)), earned:practice ? 0 : cap(j.earned,180),
    elapsed:time(j.elapsed), left, record:!!j.record && j.index===3 };
  return c;
}

const eligible = s => s.active && s.intro===3 && !s.cell && !s.tracks[s.focus]?.job?.heat;
export function equip(s,key) {
  if (!eligible(s) || !Object.hasOwn(equipment,key) || s.courier[key]) return false;
  const price = equipment[key][1];
  if (s.euros<price) return false;
  s.euros -= price;
  s.courier[key] = true;
  return true;
}

export function startRun(s,line,reverse=false,practice=false) {
  const c = s.courier;
  if (c.run || !eligible(s) || !openLine(c,line) || (reverse && !c.book)) return false;
  c.run = {line,reverse,practice,index:0,paused:true,clean:0,earned:0,elapsed:0,left:null,record:false};
  return resumeRun(s);
}
export function resumeRun(s) {
  if (!eligible(s) || !s.courier.run) return false;
  // Chapters retain their own job checkpoints.
  s.focus = s.shop = null;
  s.visiting = false;
  s.courier.run.paused = false;
  return true;
}
export const activeRun = s => s.courier.run && !s.courier.run.paused && eligible(s) ? s.courier.run : null;
export const atFinish = j => j?.index===3 && j.left===null;
export function express(s,metres) {
  const j = activeRun(s);
  if (!atFinish(j) || j.practice || !Number.isFinite(metres) || metres < 0) return false;
  // Allow for the actual approach and Barcelona's one-way streets.
  const speed = lines[j.line].modes[3]==='drive' ? 8 : 4.8;
  j.left = Math.ceil((32+metres/speed)*(s.actor ? 1.2 : 1));
  return true;
}
export function destination(j) {
  if (!j) return null;
  const line = lines[j.line], i = j.reverse && j.index<3 ? 2-j.index : j.index;
  const id = line.stops[i], [name,place] = places[id];
  return { name,place,id,required:line.modes[i],radius:line.radius,delivery:true };
}
export function assess(s,{distance,speed,mode}) {
  const j = activeRun(s);
  if (!j || atFinish(j)) return null;
  const {required,radius} = destination(j);
  const match = !required || required===mode || (s.courier.bag && mode==='ride');
  const inside = distance>=0 && distance<=radius;
  const stopped = Number.isFinite(speed) && Math.abs(speed)<(mode==='foot' ? .5 : 1.15);
  return { match, inside, stopped, clean:distance<=radius*.45, ready:inside && match && stopped };
}

// The short hold belongs to the current approach. Never restore it from storage.
export function tickRun(s,meter,sample,dt) {
  const j = activeRun(s);
  if (!j || atFinish(j) || !(dt>0) || !Number.isFinite(dt)) return null;
  const {line,index} = j, route = lines[line], stop = destination(j);
  if (meter.job!==j || meter.index!==index) Object.assign(meter,{ job:j,index,hold:0,armed:false });
  if (j.left!==null) {
    j.left = Math.max(0,j.left-dt);
    if (!j.left) {
      s.courier.run = null;
      return { finished:true, missed:true, run:j };
    }
  } else j.elapsed = Math.min(86400,j.elapsed+dt);
  const a = assess(s,sample);
  // A reload cannot manufacture a delivery at a shop where the player is already parked.
  if (sample.distance>stop.radius || (sample.distance>2 && Math.abs(sample.speed)>1.2)) meter.armed = true;
  meter.hold = meter.armed && a.ready ? meter.hold+Math.min(dt,.1) : 0;
  if (meter.hold<.5) return null;
  meter.hold = 0;
  const clean = a.clean;
  const fee = j.practice ? 0 : index===3 ? route.fee*2 :
    route.fee + (clean ? 4 : 0) + (s.deeds[stop.id] ? 3 : 0);
  const paid = Math.min(fee,99999999-s.euros);
  j.earned += paid;
  s.euros += paid;
  if (index===3) {
    s.courier.run = null;
    return { finished:true, express:true, paid, run:j };
  }
  j.index++;
  j.clean += +clean;
  if (j.index===3 && !j.practice) {
    const rec = s.courier.records[line];
    j.record = !rec.best || j.elapsed < rec.best;
    rec.clean = Math.max(rec.clean,j.clean);
    if (j.record) rec.best = j.elapsed;
  }
  if (j.practice && j.index===3) {
    j.index = j.clean = j.elapsed = 0;
  }
  return { paid, clean, stop, choice:atFinish(j), run:j };
}
