import { PEOPLE, CLOTHES, HELMETS } from '../together/people.js';
import { LONGEST, allowed, madeUp } from '../together/names.js';
import { me, change, shuffle } from '../together/me.js';
import { COLOURS, DEFAULT_PAINT } from '../drive/colours.js';
import { TESLAS } from '../drive/teslas.js';

const line = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, dot = (x, y) => `<circle cx="${x}" cy="${y}" r="1.100" fill="currentColor" stroke="none"/>`;
const DICE = line(`<rect x="3.600" y="3.600" width="16.800" height="16.800" rx="4"/>${dot(8.4, 8.4)}${dot(15.6, 8.4)}${dot(12, 12)}${dot(8.4, 15.6)}${dot(15.6, 15.6)}`);
const hex = c => '#' + c.toString(16).padStart(6, '0'), make = (tag, name, html = '') => { const e = document.createElement(tag); if (name) e.className = name; e.innerHTML = html; return e; };
/** The picture of one of the people, out of the one sheet that has them all in a row. */
export const portrait = id => `background-image:url(./cover/people.webp);background-position:${PEOPLE.findIndex(p => p.id === id) / (PEOPLE.length - 1) * 100}% 0`;
/** One of several to choose: round buttons that the arrow keys go through. list: [value, what a screen reader says, style, class]. */
function round(name, list, now, pick) {
  const box = make('div', name === 'faces' ? 'round faces' : 'round'); box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', name); const all = list.map(([value, says, style, kind]) => { const b = make('button', kind); b.type = 'button'; b.style.cssText = style; b.title = says; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', says); b.onclick = () => pick(value); box.append(b); return b; });
  const mark = () => all.forEach((b, i) => { const on = list[i][0] === now(); b.setAttribute('aria-checked', on); b.tabIndex = on || !list.some(q => q[0] === now()) && !i ? 0 : -1; });
  box.onkeydown = e => { const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return; e.preventDefault(); e.stopPropagation(); const i = (all.indexOf(document.activeElement) + step + all.length) % all.length; all[i].focus(); pick(list[i][0]); }; mark(); return { box, mark };
}
export function carChooser(foot) {
  const ids = Object.keys(TESLAS), label = id => TESLAS[id].name;
  const row = make('div', 'paintwork off'), paint = make('div', 'paints'), name = make('span'), stage = make('section', 'studio');
  const message = make('div', 'notice'), status = make('span'), retry = make('button', 'pill', 'Retry');
  let colour = DEFAULT_PAINT, model = '3', load, studio, shown = false, request = 0;
  if (!new URLSearchParams(location.search).has('film')) try {
    const id = localStorage.getItem('volta-car-model'), saved = localStorage.getItem('volta-car-colour');
    if (ids.includes(id)) model = id;
    const i = COLOURS.findIndex(c => c.name === saved);
    if (i >= 0) colour = i;
  } catch {}
  const display = async () => {
    if (!shown) return;
    const ticket = ++request;
    status.textContent = 'Loading preview…';
    retry.hidden = true;
    message.hidden = false;
    stage.classList.add('loading');
    if (!load) return;
    try {
      if (!studio) {
        const { showroom } = await load();
        if (ticket !== request) return;
        studio = showroom(stage);
      }
      const files = await studio.load(model);
      if (ticket !== request) return;
      const steel = !files[0].meshes.some(m => m.name === 'paint');
      paint.classList.toggle('steel', steel);
      name.textContent = steel ? 'Stainless steel' : COLOURS[colour].name;
      studio.show(model, files);
      studio.paint(colour);
      stage.classList.remove('loading');
      message.hidden = true;
    } catch (e) {
      if (ticket !== request) return;
      console.warn('Car preview:', e);
      status.textContent = 'Preview unavailable';
      retry.hidden = false;
    }
  };
  const models = round('Car', ids.map(id => [id, label(id), '']), () => model, id => {
    if (model === id) return;
    model = id;
    models.mark();
    try { localStorage.setItem('volta-car-model', id); } catch {}
    display();
  });
  models.box.classList.add('models');
  ids.forEach((id, i) => { models.box.children[i].textContent = label(id); });
  const swatches = round('Car colour', COLOURS.map((c, i) => [i, c.name, '--c:' + c.swatch]), () => colour, i => {
    colour = i;
    name.textContent = COLOURS[i].name;
    swatches.mark();
    studio?.paint(i);
    try { localStorage.setItem('volta-car-colour', name.textContent); } catch {}
  });
  name.textContent = COLOURS[colour].name;
  paint.append(swatches.box, name);
  row.append(models.box, paint);
  status.setAttribute('role', 'status');
  retry.onclick = display;
  message.append(status, retry);
  stage.append(message);
  stage.setAttribute('aria-label', 'Car preview');
  foot.before(stage);
  return {
    row,
    get model() { return model; },
    get colour() { return colour; },
    preview(fn) { load = fn; display(); },
    show(on) {
      if (shown === on) return;
      shown = on;
      row.classList.toggle('off', !on);
      foot.parentNode.classList.toggle('driving', on);
      if (on) display();
      else { request++; studio?.hide(); }
    },
    release() { request++; studio?.dispose(); studio = null; stage.replaceChildren(); stage.remove(); },
  };
}

/** The name, to be typed over. What may not be shown gives way to a made-up one. */
export function nameField() {
  const f = make('input', 'nick'); f.type = 'text'; f.maxLength = LONGEST; f.autocomplete = 'off'; f.spellcheck = false; f.setAttribute('autocapitalize', 'words'); f.setAttribute('enterkeyhint', 'done'); f.setAttribute('aria-label', 'Your name'); f.name = 'nickname'; const fill = () => { if (document.activeElement !== f) f.value = me.name; }, wide = () => { f.style.width = `${Math.max(4, [...f.value].length) + 1.5}ch`; };
  f.oninput = wide; f.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') f.blur(); if (e.key === 'Escape') { f.value = me.name; f.blur(); } }; f.onfocus = () => f.select(); f.onblur = () => { const n = allowed(f.value), good = !!n; if (n !== me.name) change(good ? { name: n, own: true } : { name: madeUp(), own: false }); f.value = me.name; wide(); }; fill(); wide(); return { box: f, mark: () => { fill(); wide(); } };
}
export function choices() {
  const box = make('div', 'choices');
  const faces = round('faces', PEOPLE.map(p => [p.id, p.is, portrait(p.id)]), () => me.person, person => change({ person }));
  const marks = [faces.mark];
  box.append(faces.box);
  const colours = (label, control, list, now, pick) => {
    const row = make('div', 'hue'), swatches = round(label, list.map(([name, c], i) => [i, name, c === null ? '' : '--c:' + hex(c), c === null ? 'none' : '']), now, pick);
    row.append(control, swatches.box);
    box.append(row);
    marks.push(swatches.mark);
  };
  for (const [key, label, styles, palette] of CLOTHES) {
    const style = make('select', 'garment');
    style.setAttribute('aria-label', label);
    for (const [id, name] of styles) style.add(new Option(name, id));
    style.onchange = () => change({ [key]: [style.value, me[key][1]] });
    style.onkeydown = e => { if (e.key !== 'Escape') e.stopPropagation(); };
    marks.push(() => { style.value = me[key][0]; });
    colours(label + ' colour', style, palette, () => me[key][1], i => change({ [key]: [me[key][0], i] }));
  }
  colours('Helmet', make('span', '', 'Helmet'), HELMETS, () => me.helmet, helmet => change({ helmet }));
  const mark = () => marks.forEach(refresh => refresh());
  mark();
  return { box, mark };
}
export const randomButton = () => { const b = make('button', 'pill', `${DICE}<span>Random</span>`); b.type = 'button'; b.onclick = shuffle; return b; };

/** On the cover: a small picture of oneself with the name and two buttons; the choices open over the menu and close with a press outside. host: the column of the cover; foot: its last line, where the button to begin appears. free() resolves at once if nobody is choosing or typing; if somebody is, the game waits from then on until the button is pressed, so that they can take their time. verb(text): what the button says. */
export function coverChooser(host, before, line) {
  const who = make('div', 'who'), face = make('button', 'face'), name = nameField(), side = make('div', 'side'), change_ = make('button', 'pill', '<span>Change</span>'), sheet = make('div', 'sheet'), all = choices(), done = make('button', 'pill go', '<span>Done</span>'), foot = make('div', 'ends'), begin = make('button', 'pill go', '<span></span>'); let go = null, say = '';
  face.type = change_.type = done.type = begin.type = 'button'; line.append(begin); face.setAttribute('aria-label', 'Choose who you are'); sheet.setAttribute('role', 'group'); sheet.setAttribute('aria-label', 'Who you are'); const top = make('div', 'pills'); top.append(randomButton(), change_); side.append(name.box, top); who.append(face, side); foot.append(randomButton(), done); sheet.append(all.box, foot); host.insertBefore(who, before); host.append(sheet);
  const words = () => { done.firstChild.textContent = go && !host.classList.contains('driving') ? say : 'Done'; begin.firstChild.textContent = say; }, start = () => { open(false); go?.(); };
  const open = on => { host.classList.toggle('choosing', on); face.setAttribute('aria-expanded', on); change_.setAttribute('aria-expanded', on); if (on) setTimeout(() => all.box.querySelector('[aria-checked=true]')?.focus({ preventScroll: true }), 50); else if (host.contains(document.activeElement)) { setTimeout(() => (go ? begin : change_).focus({ preventScroll: true }), 50); } };
  const mark = () => { face.style.cssText = portrait(me.person); name.mark(); all.mark(); }; mark(); addEventListener('me', mark); face.onclick = change_.onclick = () => open(!host.classList.contains('choosing')); done.onclick = () => go && !host.classList.contains('driving') ? start() : open(false); begin.onclick = start; name.box.addEventListener('keydown', e => { if (e.key === 'Enter' && go) begin.focus({ preventScroll: true }); }); host.addEventListener('keydown', e => { if (e.key === 'Escape' && host.classList.contains('choosing')) open(false); });
  document.addEventListener('pointerdown', e => { if (host.classList.contains('choosing') && !sheet.contains(e.target) && !who.contains(e.target)) open(false); });
  const busy = () => host.classList.contains('choosing') || document.activeElement === name.box || !!before.querySelector('input[value="car"]:checked');
  return { get busy() { return busy(); }, verb(text) { say = text; words(); }, free: () => busy() ? new Promise(f => { go = f; host.classList.add('ready'); words(); }) : Promise.resolve() };
}
