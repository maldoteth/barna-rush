// The part of the visitor counter (deploy/counter.js) that runs in the page: tells it that somebody opened the page, and later that they are riding. No cookies, nothing about the person: only "visit" or "ride", computer or phone, and the seconds it took.
// It keeps still unless the page was made ready for our own host (deploy/stamp.mjs), and never counts localhost or robot browsers. If the counter is down, the game does not notice.
/** Defines COUNT('visit' | 'ride') and counts the visit. A reload is not a new visit. A ride opened in a background tab is counted without its time, which would only say how long the tab was left. */
export const COUNT = `const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600, again = performance.getEntriesByType('navigation')[0]?.type !== 'navigate';
  let seen = !document.hidden; document.addEventListener('visibilitychange', () => { seen = false; });
  self.COUNT = e => { try { if (again || navigator.webdriver || !document.querySelector('meta[name=counter]') || /^(localhost|127\\.|\\[::1])/.test(location.hostname)) return;
    fetch('/count', { method: 'POST', credentials: 'omit', keepalive: true, body: JSON.stringify({ e, d: phone ? 'phone' : 'computer', s: e === 'ride' && seen ? +(performance.now() / 1000).toFixed(1) : undefined }) }).catch(() => {}); } catch {} };
  self.COUNT('visit');`;
