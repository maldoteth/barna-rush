// Who says what, and which small sound file it is. Used by the game and by tools/interview-voices.mjs: no page, no three.js.
/** Where the files lie: beside the fingerprinted data, for their own names never change. */
export const HOME = './data-voices/';
/** The name of a line: who says it (a, b, desk, bar, you-f, you-m) and its words as the subtitle shows them. 53 bits as text. */
export function lineKey(who, text) {
  let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of `${who}|${text}`) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); }
  a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
/** What the receptionist and the barman say in every company; engine.js takes its words from here. */
export const DESK = {
  first: 'Hola! You are here for the interview. They are not ready yet: you have a few minutes.', again: 'Hello again. I like people who come back. They need a few minutes.', often: 'You again! I should not do this, but come closer.', ready: 'They are ready for you. Second door. Sort!',
  craft: 'Last time they said you talk well but show little. Be concrete. Numbers, names, what you did yourself.', fit: 'Last time they said you never asked them anything. They like questions. Ask what hurts.', nerve: 'Last time they said you gave in too fast. When they push, stay where you are. They are testing.', any: 'They like it when people say what they do not know.',
};
