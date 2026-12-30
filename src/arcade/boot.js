// Runs first of all, as a plain script in the page. In the Arcade the game sits in a closed frame: no storage of its own, no worker from an address, every file from "elsewhere". This makes up for all of it.
// BOOT resolves once the saved game is here. ARCADE: { framed, exit() }.
(() => {
  const NAME = 'barca', framed = parent !== self, tell = m => { try { parent.postMessage({ source: NAME, ...m }, '*'); } catch { /* nobody there */ } };
  let own = true; try { localStorage.getItem('x'); } catch { own = false; }
  if (framed) document.documentElement.classList.add('framed'); // the Arcade puts a button of its own at the bottom left: see style.css
  // Keep the last completed load stage in the tab console. No player
  // details, account data or network requests are involved.
  if (framed && !self.MARK && self.performance?.now && self.console?.info) {
    const stages = new Set(['entry','map','light streets','full streets','props','pavement',
      'crowd','cloth','rider','lens','cells','preloaded','looked','links 25%','links 50%','links 75%','programs','textures','prepared','submitted','drawn','playing','graphics lost']);
    self.MARK = stage => {
      if (stages.has(stage)) console.info('Barca | '+stage+' | '+Math.round(performance.now())+' ms');
    };
    self.MARK('entry');
  }
  // Runs before the main bundle so a broken import also has a way back.
  // Never reload automatically on context loss, even inside a closed frame.
  let timer, retry, stopped = false;
  function lightButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'retry-city';
    button.textContent = 'Restart in Light mode';
    button.onclick = () => {
      const next = new URL(location.href);
      for (const key of ['full', 'fine', 'film']) next.searchParams.delete(key);
      next.searchParams.set('light', '1');
      next.searchParams.set('recover', '1');
      self.ARCADE.flush?.();
      if (next.href === location.href) location.reload();
      else location.replace(next.href);
    };
    return button;
  }
  function clearWatch() {
    clearTimeout(timer);
    retry?.remove();
    retry = null;
  }
  function loading() {
    clearWatch();
    if (stopped) return;
    timer = setTimeout(() => {
      if (document.querySelector('.load.cv:not(.off):not(.hold)')) {
        retry = lightButton();
        document.body.append(retry);
      }
    }, 60000);
  }
  function recover(reason) {
    if (stopped) return;
    stopped = true;
    clearWatch();
    self.ARCADE.flush?.();
    const screen = document.createElement('dialog');
    screen.className = 'err city-stop';
    screen.setAttribute('aria-labelledby', 'city-stop-title');
    const title = document.createElement('h1');
    title.id = 'city-stop-title';
    title.textContent = reason;
    screen.append(title, lightButton());
    screen.oncancel = event => event.preventDefault();
    document.body.append(screen);
    screen.showModal();
  }
  self.ARCADE = { framed, exit: () => tell({ type: 'exit' }), loading, clearWatch, recover, get stopped() { return stopped; } };
  if (own) { self.BOOT = Promise.resolve(); return; }
  // storage, kept in memory and handed to the Arcade a moment after each change
  const LIMIT = 190000, kept = new Map(); let due = 0;
  const pack = () => { let s = JSON.stringify([...kept]); if (s.length > LIMIT) s = JSON.stringify([...kept].filter(([k]) => !k.endsWith('-shots'))); /* the pictures of the album go first */ return s.length > LIMIT ? '' : s; };
  const push = () => { clearTimeout(due); due = 0; const data = pack(); if (data) tell({ type: 'save', data }); }, soon = () => { due ||= setTimeout(push, 1500); };
  // Deliver the last checkpoint before the Arcade removes this frame.
  self.ARCADE.flush = () => { if (due) push(); };
  self.ARCADE.exit = () => { self.ARCADE.flush(); tell({ type: 'exit' }); };
  const make = (map, changed) => ({ getItem: k => map.has(String(k)) ? map.get(String(k)) : null, setItem(k, v) { map.set(String(k), String(v)); changed(); }, removeItem(k) { map.delete(String(k)); changed(); }, clear() { map.clear(); changed(); }, key: i => [...map.keys()][i] ?? null, get length() { return map.size; } });
  Object.defineProperty(self, 'localStorage', { configurable: true, value: make(kept, soon) }); Object.defineProperty(self, 'sessionStorage', { configurable: true, value: make(new Map(), () => {}) });
  addEventListener('pagehide', () => { if (due) push(); }); document.addEventListener('visibilitychange', () => { if (document.hidden && due) push(); });
  self.BOOT = !framed ? Promise.resolve() : new Promise(ok => {
    const end = () => { removeEventListener('message', hear); clearTimeout(late); ok(); }, late = setTimeout(end, 1500);
    const hear = e => { if (e.source !== parent || e.data?.source !== 'arcade-save') return; try { for (const [k, v] of JSON.parse(e.data.data || '[]')) if (!kept.has(k)) kept.set(String(k), String(v)); } catch { /* a new player */ } end(); };
    addEventListener('message', hear); tell({ type: 'load' });
  });
  // a worker may only start from a blob here; the blob fetches the real file
  const Real = self.Worker; self.Worker = class extends Real { constructor(url, o = {}) { const u = new URL(url, document.baseURI).href; if (u.startsWith('blob:') || u.startsWith('data:')) { super(url, o); return; } super(URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(u)});`], { type: 'text/javascript' }))); /* the build makes plain scripts of them all */ } };
  // pictures that are painted on a canvas must be asked for openly
  const Pic = self.Image; self.Image = class extends Pic { constructor(...a) { super(...a); this.crossOrigin = 'anonymous'; } };
})();
