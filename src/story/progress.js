import { readCourier } from './courier.js';
import { district, revenue } from './district.js';
// Save only choices and checkpoints. Scripts, characters and city geometry stay out of storage.
export const contacts = {
  crema: ['Crema Alta', 'Cannabis coffeeshop · 18+', 'Mara', 'gracia', '#ffbc77'],
  mesa: ['Mesa Nueve', 'Restaurant', 'Oriol', 'born', '#91e2ba'],
  vuelta: ['Vuelta', 'Street crime', 'Teo', 'rambla', '#ff8976'],
  sal: ['Sal Roja', 'Cocaine trade', 'Inés', 'platja', '#a8bbfe'],
  alba: ['Casa Alba', 'Escort agency · 18+', 'Fatima', 'arc', '#e7a5da'],
};
export const homes = [
  ['Hostal Duna', 0, 'Two top bunks. Every time the lift opens, the window rattles.'],
  ['The Raval flat', 85, 'A broken buzzer and one good pan. Jinny paints the front door green.'],
  ['The roof over Gràcia', 480, 'The entire city fits between two washing lines. The bags finally go into storage.'],
];
const clip = (n, max, fallback = 0) => Number.isFinite(n) ? Math.min(max, Math.max(0, Math.floor(n))) : fallback;
const fresh = () => ({ done: 0, trust: 0, shifts: 0, job: null });
export function read(raw) {
  const s = {
    ...district(raw), courier:readCourier(raw?.courier),
    intro: clip(raw?.intro, 3), active: !!raw?.active, actor: raw?.actor === 1 ? 1 : 0,
    euros: clip(raw?.euros, 99999999, 28), home: clip(raw?.home, 2), tracks: {},
    focus: Object.hasOwn(contacts, raw?.focus) ? raw.focus : null,
    cell: !!raw?.cell, visiting: !!raw?.visiting, rested: !!raw?.rested,
    meals: clip(raw?.meals, 99999), album: clip(raw?.album, 63),
    resume: [raw?.resume?.x, raw?.resume?.z, raw?.resume?.yaw].every(Number.isFinite)
      ? { x: raw.resume.x, z: raw.resume.z, yaw: raw.resume.yaw } : null,
  };
  for (const id of Object.keys(contacts)) {
    const t = raw?.tracks?.[id], r = s.tracks[id] = fresh();
    if (!t) continue;
    r.done = clip(t.done, 5);
    r.shifts = clip(t.shifts, 99999);
    r.trust = clip(t.trust, 100);
    const j = t.job;
    if (j) r.job = {
      restBonus: !!j.restBonus, step: clip(j.step, 20), shift: !!j.shift, tip: clip(j.tip, 5000),
      seconds: Number.isFinite(j.seconds) ? Math.max(0, Math.min(j.seconds, 1200)) : null,
      style: clip(j.style, 2), heat: clip(j.heat, 3), misses: clip(j.misses, 50),
      path: clip(j.path, 2), extra: clip(j.extra, 180), cargo: !!j.cargo,
    };
  }
  if (!s.tracks[s.focus]?.job || s.intro !== 3) s.focus = null;
  if (s.focus || s.intro !== 3) s.visiting = false;
  if (s.focus || s.visiting || s.intro !== 3 || s.cell) s.shop = null;
  if (s.courier.run && (s.focus || s.visiting || s.shop || s.intro!==3 || s.cell)) s.courier.run.paused = true;
  return s;
}
export function chapter(track, route) {
  return track.job?.shift || track.done === 5 ? route.shift : route.chapters[track.done];
}
export function launch(s, id, route, shift = false) {
  const t = s.tracks[id];
  if (!t.job) t.job = {
    restBonus: false, step: 0, shift: shift || t.done === 5, tip: 0, seconds: null, style: 0,
    heat: 0, misses: 0, path: 0, extra: 0, cargo: false,
  };
  s.focus = id;
  s.shop = null;
  s.visiting = false;
  if (s.rested && !t.job.restBonus && chapter(t, route).steps.slice(t.job.step).some(step => step.limit || step.variants?.some(v => v.limit))) {
    const bonus = 30 * (s.home + 1);
    if (t.job.seconds != null) t.job.seconds += bonus;
    else t.job.extra = Math.max(t.job.extra, bonus);
    t.job.restBonus = true;
    s.rested = false;
  }
  const job = chapter(t, route);
  if (!job.steps[t.job.step]) t.job.step = 0;
  startTimer(t.job, current(t, route));
}
function startTimer(j, step) {
  if (step.limit && j.seconds == null) {
    j.seconds = step.limit + j.extra + Math.min(90, j.misses * 15);
    j.extra = 0;
  }
}
export function current(t, route) {
  const step = chapter(t, route).steps[t.job.step];
  return step.variants ? (step.variants[t.job.path] || step.variants[0]) : step;
}
// A failed encounter never rolls back the previous hand-off or repeats its payout.
export function miss(t, route) {
  const j = t.job;
  j.misses = Math.min(50, j.misses + 1);
  j.seconds = null;
  t.trust = Math.max(0, t.trust - 2);
  startTimer(j, current(t, route));
}
export function advance(s, route, choice) {
  if (!s.tracks[s.focus]?.job) return null;
  const id = s.focus, t = s.tracks[id], j = t.job, book = chapter(t, route);
  const step = current(t, route);
  if (j.heat || (step.needsCargo && !j.cargo) || !step.options.includes(choice)) return null;
  if (choice.retry || (step.dress && j.style !== step.dress)) {
    miss(t, route);
    return { retry: true, text: choice.retry || 'The dress code changed. Check your booking and change in the journal.' };
  }
  if (choice.cost > s.euros) return { short: true };
  s.euros -= choice.cost || 0;
  t.trust = Math.min(100, t.trust + (choice.trust ?? 4));
  j.tip += choice.tip || 0;
  j.heat = choice.heat || 0;
  j.extra += choice.extra || 0;
  j.path = choice.path ?? j.path;
  j.cargo = choice.cargo ?? j.cargo;
  // Pay street reps when the membership is sold, including before a mid-job save.
  s.euros = Math.min(99999999, s.euros + (choice.sale || 0));
  j.step++;
  j.seconds = null;
  j.misses = 0;
  if (j.step < book.steps.length) {
    startTimer(j, current(t, route));
    return { text: choice.after, heat: j.heat, sale: choice.sale };
  }
  const ending = !j.shift && t.done === 4;
  if (j.shift) t.shifts++;
  else t.done++;
  // Established businesses pay a dividend for finishing work on another street.
  const dividend = revenue(s) + Object.values(s.tracks).reduce((n, other) =>
    n + (other !== t && other.done >= 3 ? 5 * (other.done - 2) : 0), 0);
  const paid = book.pay + j.tip + dividend + (t.trust >= 60 && !j.shift ? 15 : 0);
  s.euros = Math.min(99999999, s.euros + paid);
  if (id === 'vuelta' && ending) s.cell = true;
  t.job = null;
  s.focus = null;
  return { complete: true, ending, paid: paid + (choice.sale || 0), dividend, text: ending ? route.ending : book.outro };
}
export function buyHome(s) {
  const next = homes[s.home + 1];
  if (!next || next[1] > s.euros || s.cell) return false;
  s.euros -= next[1];
  s.home++;
  s.visiting = false;
  return true;
}
