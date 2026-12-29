import { say } from './people-lines.js';

const PATIENCE = 1.2;

/** The voice of whoever the open card belongs to. A new card, a closed one or the way out of the house stops it. A line without a sound file stays a subtitle, timed by its words. */
export function voices(house) {
  const F = house.foot;
  let score, card, waited, spoken, ended = false;

  import('../play/interview/score.js').then(async ({ Score }) => {
    if (ended) return;
    score = new Score(house.ui.saved.vol);
    score.start();
    await score.voices('norrsken');
  }).catch(error => console.warn('Norrsken voices', error));

  async function speak(now, actor) {
    const { voice, text } = now;
    const ready = voice && score && await Promise.race([score.fetch(voice, text), new Promise(resolve => setTimeout(resolve, 1500))]);
    if (F.ask.now !== now || ended) return;
    const sound = ready && await score.speak(voice, text);
    actor?.speak(text, sound?.secs ?? Math.max(1.15, text.split(/\s+/).length / 2.85), sound?.loud);
  }
  function open(now) {
    card = now;
    waited = 0;
    spoken = !now?.chat || !now.text;
    if (!score) return;
    score.hush();
    if (!now) return;
    score.start();
    if (score.out) score.out.gain.value = house.ui.saved.vol;
    for (const o of now.options) if (o.leads) score.fetch(now.voice, say(o.leads));
  }

  return {
    /** Has the line at hand before somebody says it. */
    expect(who, id) { score?.fetch(who, say(id)); },
    /** Once a frame. actor: who stands in the picture and moves the lips; coming: the actor is still on the way and worth a short wait. */
    follow(actor, coming, dt) {
      const now = F.ask.now;
      if (now !== card) open(now);
      if (spoken || (coming && (waited += dt) < PATIENCE)) return;
      spoken = true;
      speak(now, actor);
    },
    leave() {
      ended = true;
      score?.close();
    },
  };
}
