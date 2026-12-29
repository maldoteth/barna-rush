const CSS = `.swap .mask { position: absolute; left: 0; bottom: calc(100% + 8px) } .swap .mask[aria-pressed=true] { background: #ffd23a }
@media (max-width: 640px) { .swap .mask { left: auto; right: 0; bottom: calc(100% + 68px) } }
#ui:is(.flying, .driving, .strolling) .mask { display: none }`;
const ICON = '<svg viewBox="0 0 34 34" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M4.500 13.200c3.300-2.100 7-2.600 10.200-1.500 1.500.5 3.100.5 4.600 0 3.200-1.100 6.900-.6 10.200 1.500.4 5.600-2.200 9.900-6.500 9.900-2.700 0-4.100-1.500-6-1.500s-3.300 1.500-6 1.500c-4.300 0-6.900-4.300-6.500-9.900zM8.600 16.300c1.300 2.300 3.700 3.100 6.100 2-1.100-2.200-3.500-3-6.100-2zM25.400 16.300c-2.600-1-5-.2-6.100 2 2.400 1.100 4.800.3 6.100-2z"/></svg>';

/** The round button with the thief's mask, above the bike of the switch (src/pigeon/ui.js). It lights up while thief mode is on. */
export class Mask {
  /** root: the switch. press(): somebody pressed it */
  constructor(root, press) {
    const style = document.createElement('style'); style.textContent = CSS; document.head.append(style); const e = this.el = document.createElement('button'); e.className = 'mask off'; e.innerHTML = ICON; e.onclick = () => { press(); e.blur(); }; root.append(e); this.set(false);
  }
  set(on) { const e = this.el; e.setAttribute('aria-pressed', on); e.title = on ? 'Thief mode is on: press to stop stealing' : 'Thief mode: steal phones from the bike'; e.setAttribute('aria-label', 'Thief mode'); }
  show(on) { if (on === this.on) return; this.on = on; this.el.classList.toggle('off', !on); }
}
