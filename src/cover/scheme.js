import { hire, rideWith } from '../hire/brands.js';

/** Whose bike it is to be: a row under "Ride a bike" on the cover. */
export function schemeRow(list) {
  const row = document.createElement('div'); row.className = 'schemes'; row.setAttribute('role', 'radiogroup'); row.setAttribute('aria-label', 'Whose bike');
  const all = Object.entries(list).map(([id, b]) => { const e = document.createElement('button'); e.type = 'button'; e.textContent = b.name; e.style.setProperty('--c', b.colour); e.setAttribute('role', 'radio'); e.onclick = () => rideWith(id); row.append(e); return [id, e]; });
  const mark = () => { for (const [id, e] of all) { const on = id === hire.brand; e.setAttribute('aria-checked', on); e.tabIndex = on ? 0 : -1; } }; mark(); addEventListener('brand', mark);
  row.onkeydown = e => { const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return; e.preventDefault(); e.stopPropagation(); const i = (all.findIndex(q => q[0] === hire.brand) + step + all.length) % all.length; rideWith(all[i][0]); all[i][1].focus(); };
  return row;
}
