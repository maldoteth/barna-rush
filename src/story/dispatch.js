import { places } from './district.js';
import { lines, openLine, equipment, equip, activeRun, startRun, resumeRun, destination,
  assess, atFinish, express, tickRun } from './courier.js';

const travel = { foot:'On foot · Z', ride:'Bike · Z', drive:'Car · N', '':'Any transport' };
const fmt = t => Math.floor(Math.ceil(t)/60)+'∶'+String(Math.ceil(t)%60).padStart(2,'0');
const record = rec => rec.best ? rec.clean+'/3 clean · Best '+fmt(rec.best) : 'No record yet';
const next = (c,n) => n===2 ? 'Beat your time or try a different line.' : openLine(c,n+1)
  ? lines[n+1].title+' is open.' : 'Make '+(n+1)+' clean '+(n ? 'stops' : 'stop')+' to unlock '+lines[n+1].title+'.';
const label = j => j.practice ? 'Practice' : j.left!==null ? 'Express '+fmt(j.left) : 'Stop '+(j.index+1)+'/3';
const navigate = b => {
  b.meter = {};
  b.wear();
  b.sync();
  if (b.street.gps.target?.kind!=='story') b.street.track();
  b.close();
};

export function cityRuns(b) {
  const {s} = b, c = s.courier, j = c.run;
  if (j && !j.paused) return onRun(b);
  b.view('Barcelona   /   Dispatch','City runs',
    j ? 'Your fees are in the wallet. Resume at the next address or finish here.' :
      'Three stops. Brake and hold for half a second. Stop in the centre for a €4 tip. Your own shops pay another €3.',
    null,'rambla');
  if (j) {
    b.action('Resume '+lines[j.line].title,() => {
      if (!resumeRun(s)) return;
      if (atFinish(j)) { b.wear(); b.sync(); onRun(b); }
      else navigate(b);
    },atFinish(j) ? 'Choose your finish' : label(j)+' · '+destination(j).name);
    b.action(j.practice?'End practice':'End this run',() => endEarly(b),j.practice ? 'Leave practice' : '€'+j.earned+' already banked');
  } else {
    lines.forEach((line,n) => {
      const open = openLine(c,n);
      b.action(line.title,()=>plan(b,n),open
        ? '€'+line.fee+' per stop · '+record(c.records[n])
        : 'Locked · '+n+' clean '+(n===1?'stop':'stops')+' on '+lines[n-1].title).disabled = !open;
    });
  }
  b.action('Courier gear',()=>gear(b),c.book && c.bag ? 'Both upgrades fitted' : 'Change how you travel');
  b.action('Notebook',()=>b.board());
}

function gear(b) {
  const {s} = b;
  b.view('City runs   /   €'+s.euros,'Courier gear','Both partners can use the equipment on every run.');
  for (const [key,[name,cost,description]] of Object.entries(equipment)) {
    const has = s.courier[key];
    b.action(name+(has?' · Fitted':' · €'+cost),()=>{
      if (equip(s,key)) { b.save(); b.p.sound.found(); gear(b); }
    },description+(!has && s.euros<cost ? ' Earn €'+(cost-s.euros)+' more.' : '')).disabled = has || s.euros<cost;
  }
  b.action('City runs',()=>cityRuns(b));
}
function plan(b,n) {
  const {s} = b, c = s.courier, line = lines[n];
  const sequence = line.stops.slice(0,3).map((id,i)=>places[id][0]+(line.modes[i]?' ('+travel[line.modes[i]].split(' ·')[0]+')':''));
  b.view('City runs   /   €'+line.fee+' per stop',line.title,sequence.join(' → ')+'. '+next(c,n),null,n===1?'platja':'rambla');
  const begin = (reverse,practice) => { if (startRun(s,n,reverse,practice)) navigate(b); };
  b.action('Start run',()=>begin(false,false),'Three fees, then a choice of one timed extra');
  if (c.book) b.action('Run in reverse',()=>begin(true,false),'Start at '+sequence[2]);
  b.action('Practice',()=>begin(false,true),'Repeat without pay, time limits or records');
  b.action('Other routes',()=>cityRuns(b));
}

function recap(b,j,result) {
  const c=b.s.courier;
  b.view('City runs   /   '+lines[j.line].title,result,
    '€'+j.earned+' banked · '+j.clean+'/3 clean · '+fmt(j.elapsed)+' for three stops. '+next(c,j.line));
  b.action('Choose another route',()=>cityRuns(b),record(c.records[j.line]));
  b.action('Courier gear',()=>gear(b));
  b.action('Notebook',()=>b.board());
  b.action('Finish for now',()=>b.close(),'Progress saved');
}
function endEarly(b) {
  const j = b.s.courier.run;
  if (!j) return;
  b.s.courier.run = null;
  b.sync();
  if (j.index===3) return recap(b,j,'Shift complete');
  cityRuns(b);
}
export function onRun(b) {
  const { s } = b, c=s.courier, j = activeRun(s);
  if (!j) return cityRuns(b);
  const line = lines[j.line], stop=destination(j);
  if (atFinish(j)) {
    b.view('City runs   /   '+line.title,j.record?'New best · '+fmt(j.elapsed):'Three deliveries',
      '€'+j.earned+' banked · '+j.clean+'/3 clean. '+next(c,j.line));
    b.action('Finish shift',()=>endEarly(b),'Keep €'+j.earned);
    b.action('Express · +€'+line.fee*2,()=>{
      const q = b.street.door(stop.id), p = b.street.pos;
      if (express(s,Math.hypot(p.x-q.x,p.z-q.z))) navigate(b);
    },stop.name+' · '+travel[stop.required]+'. Beat the clock or lose only this bonus.');
    return;
  }
  const route = j.practice?'Practice · No earnings or records.':'€'+j.earned+' banked.';
  b.view('City runs   /   '+label(j),stop.name,route+' Brake inside '+stop.radius+' m and hold for half a second. Under '+(stop.radius*.45).toFixed(1)+' m is clean.');
  b.action('Show the route',()=>{ b.street.track(); b.close(); },travel[stop.required]+(c.bag && stop.required && stop.required!=='ride'?' or bike':''));
  if (!j.practice) b.action('Pause run',()=>{
    j.paused=true; b.sync(); b.board();
  },'Keep this stop while you take another job');
  b.action(j.practice?'End practice':'End this run',()=>endEarly(b),
    j.practice?'Back to City runs':'Keep €'+j.earned+' and give up the remaining stops');
}

function sample(b) {
  const { p, street } = b, q = street.target, pos = street.pos, mode = p.mode();
  return { distance:Math.hypot(pos.x-q.x,pos.z-q.z), mode,
    speed:mode==='drive' ? p.drive.body.speed : mode==='ride' ? p.bike.v : p.walk.foot.v };
}
export function cue(b,j) {
  if (atFinish(j)) return 'Three stops · Choose your finish';
  const step = destination(j), info = sample(b), a = assess(b.s,info);
  let text = step.name+' · '+Math.ceil(info.distance)+' m';
  const speed = Math.abs(info.speed), gap = info.distance-step.radius*.45;
  // A short reaction margin and a comfortable approach, before the clean zone.
  const slow = speed*.36+speed*speed/(info.mode==='drive'?12:7);
  if (!a.match) text = travel[step.required] + (b.s.courier.bag ? ' or bike' : '');
  else if (info.mode!=='foot' && speed>2 && gap<slow && info.distance<90) text='Brake · '+Math.ceil(info.distance)+' m';
  else if (a.inside) {
    if (!b.meter?.armed) text = 'Move out, then brake here';
    else if (!a.stopped) text = info.mode==='foot' ? 'Stop here' : 'Brake here';
    else text = (a.clean?'Clean':'Hold')+' · '+Math.min(100,Math.floor((b.meter?.hold||0)*200))+'%';
  }
  return label(j)+' · '+text;
}

export function approach(b,dt) {
  const j=activeRun(b.s);
  if (!j || atFinish(j) || !b.street.target) return;
  const event=tickRun(b.s,b.meter??={},sample(b),dt);
  const pin = b.street.pin;
  if (!pin.hidden) {
    const fill = Math.min(100,Math.round(b.meter.hold*200))+'%';
    if (pin.style.getPropertyValue('--hold')!==fill) pin.style.setProperty('--hold',fill);
  }
  if (!event) return;
  b.sync();
  if (!event.missed) b.p.sound.found();
  if (event.finished) return recap(b,j,event.missed?'Express missed':'Express delivered');
  if (event.choice) return onRun(b);
  b.p.ui.toast(event.clean?'Clean stop':'Delivered',
    (j.practice?'Practice':'+€'+event.paid+' · €'+j.earned+' banked'),
    'Next · '+destination(j).name,2800);
}
