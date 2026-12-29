// Small questions the stations of this folder ask.
import { T } from '../../timetable.js';
/** At which end of the platforms the line goes on to a stop of this name: -1 or 1 along z; 1 if it does not know. */
export function toward(b, name) { const A = b.P.V.A, L = T.tracks[A.i].stops, i = L.findIndex(s => s.stop === A.stop), j = L.findIndex(s => s.stop.name === name); return j < 0 ? 1 : j > i ? -1 : 1; }
