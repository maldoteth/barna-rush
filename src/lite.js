// The light city: for computers without a strong graphics card. Nine cells of town stand round the rider instead of twenty-five, the picture starts small, and streets are quieter.
// ?light and ?full in the address decide; then the choice in the menu; otherwise the graphics card and the memory of the computer do.
export const LITE_KEY = 'arcade-city';
const card = () => { try { const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return ''; const e = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''); g.getExtension('WEBGL_lose_context')?.loseContext(); return n; } catch { return ''; } };
/** Graphics that share the memory of the computer, by their name. Apple's own are strong enough for the full city. */
export const weakCard = n => /iris|uhd graphics|hd graphics|intel\(r\) graphics|vega \d|radeon(\(tm\))? graphics|adreno|mali|llvmpipe|swiftshader|basic render/i.test(n);
const CARD = typeof document === 'undefined' ? '' : card();
function decide() {
  if (typeof document === 'undefined') return false; const q = new URLSearchParams(location.search); if (q.has('film')) return false; if (q.has('light')) return true; if (q.has('full')) return false;
  let kept = null; try { kept = localStorage.getItem(LITE_KEY); } catch {} if (kept === 'light') return true; if (kept === 'full') return false;
  return (navigator.deviceMemory || 8) < 8 || (navigator.hardwareConcurrency || 8) < 4 || weakCard(CARD);
}
export const LITE = decide();
/** Shaders that are quick to make: always in the light city, and wherever the browser has to turn them into Direct3D's language first (Windows), which takes minutes for the full ones. ?fine in the address asks for the full ones all the same. */
export const QUICK = typeof document !== 'undefined' && !/[?&](film|fine)/.test(location.search) && (LITE || /direct3d|d3d1/i.test(CARD));
/** Keeps the choice; it counts from the next start. */
export const chooseCity = k => { try { if (k) localStorage.setItem(LITE_KEY, k); else localStorage.removeItem(LITE_KEY); } catch {} };
export const cityChoice = () => { try { return localStorage.getItem(LITE_KEY) || ''; } catch { return ''; } };
