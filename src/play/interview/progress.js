// What is remembered between interviews, small enough to be loaded with the game: tries and hints of each company, who said yes, whose bag you carry.
const KEY = 'bcn-interviews', NEW = () => ({ tries: {}, hints: {}, passed: [], team: [] });
export const progress = { get() { try { return { ...NEW(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return NEW(); } }, set(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private window */ } }, clear() { try { localStorage.removeItem(KEY); } catch { /* nothing to clear */ } } };
/** The last challenge opens after three interviews were passed. */
export const dreamOpen = () => progress.get().passed.length >= 3;
