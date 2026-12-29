// A whole person of src/people/head/ (Microsoft Rocketbox avatar library, MIT) where face.js expects one: everybody in head/looks.js. `drive` moves face, body and fingers by a score (head/drive.js).
import { head } from './head/mesh.js';
import { glasses } from './head/glasses.js';
import { drive } from './head/drive.js';
import { addClips } from './head/clips.js';

let clips;
/** The recorded gestures, once for everybody. */
const recorded = () => clips ??= fetch('./data/heads/gestures.json').then(r => r.json()).then(addClips);

export class LibraryPerson {
  /** id: in looks.js; body: the group to stand in */
  constructor(id, body) { this.id = id; this.h = head(id); body.add(this.h.root); }
  async load() {
    const { h } = this, { glasses: worn } = h.look_;
    await Promise.all([h.ready, recorded()]);
    if (worn) h.skull.add(glasses(h, worn));
    this.drive = drive(h);
    this.b = this.drive.body;
    return this;
  }
  /** Before the first picture: pores and folds of the skin. */
  paint(renderer) { this.h.paint(renderer); return this; }
  dispose() { this.h.dispose(); head.forget(this.id); }
}
