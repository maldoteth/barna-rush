// Hardware: electronics, mechanics, firmware, testing, manufacturing. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'hardware engineer',
  ask: [
    { goal: { text: 'Own up to some smoke', flag: 'smoke' }, nodes: {
      q: { who: 'b', say: 'Everybody in this trade has let the smoke out of something. One cannot put it back in, I have tried. What was yours?', do: 'lean', shot: 'over', options: [
        { text: 'A board, with the plug the wrong way round. My plug, my drawing. Since then mine only fit one way.', tone: 'honest', add: { craft: 8, fit: 2 }, sets: 'smoke', then: 'way' },
        { text: 'A power supply for four thousand euros. I carried it to my boss while it was still warm.', tone: 'bold', add: { nerve: 6, fit: 5 }, sets: 'smoke', then: 'warm' },
        { text: 'That has never happened to me.', tone: 'bluff', add: { craft: -5, fit: -3 }, then: 'never' },
        { text: 'Toast. Does toast count?', tone: 'funny', add: { fit: 5, craft: -2 }, sets: 'laughed', then: 'toast' }] },
      way: { who: 'b', say: 'That is the whole trade. Do not write "careful" beside it. Make it so that the wrong way does not go in.', do: 'nod', shot: 'close' },
      warm: { who: 'a', say: 'We keep ours in a cupboard. Whoever is new here may hold it for a moment. It is heavier than one thinks.', do: 'nod', shot: 'close' },
      never: { who: 'b', say: 'Then you have never switched anything on.', do: 'think', shot: 'close' },
      toast: { who: 'b', say: 'In which layer? ... Sorry. Habit.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'It works on your bench. You press, it runs. Ten times out of ten. What do you still not know?', do: 'think', shot: 'close', options: [
        { text: 'What it does when it is cold, damp and old, and belongs to somebody in a hurry.', tone: 'honest', add: { craft: 9 }, then: 'cold' },
        { text: 'Whether the second one works, too. One is an anecdote. I would like ten, built on different days.', tone: 'bold', add: { craft: 7, nerve: 3 }, then: 'second' },
        { text: 'Nothing. Ten out of ten is finished.', tone: 'safe', add: { craft: -8 }, then: 'finished' },
        { text: 'Whether it only does it for me. With {b} it might be shy.', tone: 'funny', add: { fit: 5, craft: 1 }, sets: 'laughed', then: 'shy' }] },
      cold: { who: 'b', say: 'I had one in my freezer at home, next to the peas. It passed. The peas had to be thrown away, they had seen too much.', do: 'laugh', shot: 'close' },
      second: { who: 'a', say: 'Our number two had a fingerprint under the lid. It worked. But we all looked at our thumbs that evening.', do: 'nod', shot: 'close' },
      finished: { who: 'b', say: 'Ours was finished, too. After two days at the first customer\'s it was finished in the other sense.', do: 'coffee', shot: 'close' },
      shy: { who: 'b', say: 'With me it blinks twice. With everybody else once. I have never told anybody, because I would have to find out why.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'It fails. The board people say it is the program. The program people say it is the board. They have stopped having lunch together. You are in the middle.', do: 'point', shot: 'board', options: [
        { text: 'Change one thing at a time. The same program on a good board, and then the other way round.', tone: 'honest', add: { craft: 10 }, then: 'swap' },
        { text: 'All of them at one table with one broken unit. Nobody leaves before we have seen it fail.', tone: 'bold', add: { nerve: 7, craft: 4 }, sets: 'stood', then: 'table' },
        { text: 'It is always the program.', tone: 'bluff', add: { craft: -5, fit: -3 }, then: 'always' },
        { text: 'It is the cable. Nobody ever invites the cable.', tone: 'funny', add: { fit: 5, craft: 3 }, sets: 'laughed', then: 'cable' }] },
      swap: { who: 'b', say: 'The board was good. The program was good. Together they were like my parents on holiday.', do: 'laugh', shot: 'close' },
      table: { who: 'a', say: 'It failed when somebody leaned on the table. Always on the left. We had never suspected a wobbly table leg.', do: 'nod', shot: 'close' },
      always: { who: 'b', say: 'In the next room there is a sign: "It is always the board." We ordered both signs together, it was cheaper.', do: 'coffee', shot: 'close' },
      cable: { who: 'b', say: '... It was the cable. Twelve days. Where were you in October?', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'A part for three cents. The maker writes that they are going to stop making it. We have two hundred left. How do you sleep?', do: 'frown', shot: 'over', options: [
        { text: 'Badly. What else fits in its place, and how long do we need to test that? That is the real price.', tone: 'honest', add: { craft: 9 }, sets: 'asked', then: 'price' },
        { text: 'Only after I have bought all that are left. And in the morning I begin to draw it out of the design.', tone: 'bold', add: { nerve: 6, craft: 5 }, then: 'buy' },
        { text: 'Well. Purchasing will find something.', tone: 'safe', add: { craft: -6, nerve: -2 }, then: 'purchasing' },
        { text: 'In the storeroom. On top of the two hundred.', tone: 'funny', add: { fit: 5, craft: 1 }, sets: 'laughed', then: 'storeroom' }] },
      price: { who: 'b', say: 'Three cents and nine weeks. I have had cheaper springs.', do: 'nod', shot: 'close' },
      buy: { who: 'a', say: 'A shop in Terrassa still had thirty thousand in the cellar. The owner has a sailing boat now. It is named after the part.', do: 'laugh', shot: 'close' },
      purchasing: { who: 'b', say: 'Purchasing is behind that glass. Look, they are waving. They think that we have found something.', do: 'point', shot: 'close' },
      storeroom: { who: 'a', say: 'Bring a blanket. {B} has already got the place by the heating.', do: 'laugh', shot: 'two' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'The first board has come back from the maker. Everybody is standing round it, somebody is filming. You have the switch. What do you do, one after the other?', do: 'stand', shot: 'board', task: { kind: 'order', ask: 'First thing first', items: ['Load the program', 'Let it run all night', 'Look at it under the lamp: is anything the wrong way round?', 'Give it a very small current, finger on the switch'], right: [2, 3, 0, 1], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'Eyes, a little current, program, night. The film is very boring. That is how one recognises a good one.', do: 'nod', shot: 'close' },
      ok: { who: 'a', say: 'Nearly. Looking costs nothing. After the current it costs as much as the board.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'The film would have a lot of viewers. First look, then a little current. Only something that stays cold gets a program.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Test report. At noon it goes to the customer. Everywhere it says "passed", and I am in a good mood. {B} is not. Which line?', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line has not passed?', lines: ['Unit 0417, supply voltage', 'Allowed: 4.75 to 5.25 volts', 'At 20 degrees: 5.02 volts, passed', 'At 60 degrees: 5.11 volts, passed', 'At minus 20 degrees: 4.57 volts, passed', 'After 100 hours: 5.04 volts, passed', 'After a fall from one metre: 5.03 volts, passed'], right: 4, near: [1], good: { add: { craft: 10, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'Four fifty-seven. Somebody read four seventy-five, because they wanted to go home. And the word "passed" was already printed there.', do: 'nod', shot: 'close' },
      near: { who: 'b', say: 'You have the right ruler. Now hold it against each number, slowly.', do: 'point', shot: 'close' },
      no: { who: 'b', say: 'That one is good. In the cold it says 4.57, and 4.75 is the least that is allowed. It is the same digits, that is the nasty part.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'This hook breaks at a hundred kilos. Exactly, we broke nine of them. Now a number has to be printed on it: "At most ... kilos". Slide it.', do: 'lean', shot: 'two', task: { kind: 'slider', ask: 'What do we print on it?', min: 5, max: 120, step: 5, start: 100, unit: ' kilos', best: [25, 50], fair: [15, 60], faces: [{ to: 10, do: 'laugh', say: '"For one jacket. A summer jacket."' }, { to: 50, do: 'nod', say: '{B} would hang {bHis} own bicycle on it.' }, { to: 80, do: 'think', say: '{B} takes one step to the side.' }, { to: 120, do: 'frown', say: '{A} is looking for the number of the insurance.' }], good: { add: { craft: 9, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'hm' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'A half, a third, a quarter. People do not hang things up. They throw them, and then a child swings on it.', do: 'nod', shot: 'close' },
      hm: { who: 'a', say: 'One can argue about it. We did, for two afternoons, under the hook.', do: 'coffee', shot: 'close' },
      no: { who: 'b', say: 'Between a quarter and a half of what it can bear. Any more, and one bad day is enough. Any less, and nobody buys a hook.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Three units have come back. All three run perfectly as soon as I look at them. But each has a note with it. Whom do you suspect?', do: 'point', shot: 'board', task: { kind: 'match', ask: 'Who did it?', left: ['"Fails only in the early morning"', '"Fails only when somebody touches it"', '"Fails every 49 days, always"'], right: ['A counter that is full and starts again', 'The cold, or the damp of the night', 'A loose contact'], pairs: [1, 2, 0], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'You read the note first. Most people pick up the screwdriver first, and then the note is under the table.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'One is caught. The other two are still at large, and they know our address.', do: 'laugh', shot: 'close' },
      no: { who: 'a', say: 'Ask what else is different at that moment. In the morning, at a touch, after forty-nine days. It gives itself away.', do: 'think', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'b', say: 'Five hundred cases have arrived. Your board is two millimetres too wide for them. The maker is on the phone and says: "It is what the drawing said." Here.', do: 'phone', shot: 'close', seconds: 15, options: [
        { text: 'One moment, I am opening my drawing. If it was me, you will hear it in this call.', tone: 'honest', add: { craft: 6, fit: 5 }, then: 'drawing' },
        { text: 'Nobody files anything, and nobody is to blame yet. First I measure one myself.', tone: 'bold', add: { craft: 6, nerve: 6 }, sets: 'stood', then: 'measure' },
        { text: 'Impossible. The mistake is on your side.', tone: 'bluff', add: { fit: -5, craft: -3 }, then: 'impossible' },
        { text: 'Has anybody here got a small file and no plans until June?', tone: 'funny', add: { fit: 5, craft: -1 }, sets: 'laughed', then: 'file' }] },
      drawing: { who: 'b', say: 'We had sent them the old one. The new one was in my outbox, with such a friendly sentence. They gave us half off.', do: 'nod', shot: 'close' },
      measure: { who: 'a', say: 'It was the ruler. Ours. It had come free with a magazine about gardens.', do: 'laugh', shot: 'close' },
      impossible: { who: 'b', say: 'They were very polite. They sent us our own drawing, and had put a small flower beside the number.', do: 'think', shot: 'close' },
      file: { who: 'b', say: 'I once did forty by hand. At number thirty I had given them names.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Hold back what you do not understand', flag: 'held' }, nodes: {
      q: { who: 'a', say: 'One in two hundred gets warm. Not hot. Warm. Tomorrow ten thousand of them go out. I would like to hear from you that warm is all right.', do: 'stand frown', shot: 'close', seconds: 14, options: [
        { text: 'Nothing goes out until I know why. Hot always begins with warm.', tone: 'bold', add: { nerve: 9, craft: 3 }, sets: ['held', 'stood'], then: 'begins' },
        { text: 'Tonight I take the warm one apart. If it is one batch, we hold back the batch and not everything.', tone: 'honest', add: { craft: 8, nerve: 2 }, sets: 'held', then: 'batch' },
        { text: 'One in two hundred is not many.', tone: 'safe', add: { craft: -6, nerve: -3 }, then: 'many' },
        { text: 'In January we could charge extra for it.', tone: 'funny', add: { fit: 4, craft: -4 }, sets: 'laughed', then: 'extra' }] },
      begins: { who: 'a', say: '... Then I have to ring the haulier again. They know my voice. They sigh before I have said my name.', do: 'phone', shot: 'close' },
      batch: { who: 'b', say: 'One reel of solder. One single reel. We found it at two in the morning and danced round a microscope.', do: 'laugh', shot: 'close' },
      many: { who: 'b', say: 'It is fifty. Fifty people with something warm under the bed. I can picture fifty people.', do: 'frown', shot: 'close' },
      extra: { who: 'b', say: 'Do not say that so loudly. Sales would have a name for it within the hour.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'When the software people change something, it takes them an afternoon. With you it takes twelve weeks. Every time. Why?', do: 'frown', shot: 'close', seconds: 14, options: [
        { text: 'Mine has to be cast, drilled and shipped. They can call back a line. I cannot call back a hole.', tone: 'honest', add: { craft: 7, nerve: 4 }, then: 'hole' },
        { text: 'Decide by Friday and stick to it, then it is eight. The other four are changes of mind.', tone: 'bold', add: { nerve: 9, craft: 2 }, sets: 'stood', then: 'mind' },
        { text: 'We will try to be faster.', tone: 'safe', add: { nerve: -9 }, then: 'faster' },
        { text: 'Let them come over for an afternoon. I will lend them a soldering iron.', tone: 'funny', add: { fit: 5, nerve: 3 }, sets: 'laughed', then: 'iron' }] },
      hole: { who: 'a', say: '"I cannot call back a hole." May I use that on Thursday? There will be people there in very good shoes.', do: 'write', shot: 'close' },
      mind: { who: 'b', say: 'It was the colour of the little lamp. Green, blue, white, blue. It is green now. {A}, do not look at me like that.', do: 'laugh', shot: 'two' },
      faster: { who: 'b', say: 'Write that to the factory. They collect such sentences. I believe they have a wall for them.', do: 'coffee', shot: 'close' },
      iron: { who: 'b', say: 'They were here once. Two plasters, one very small lamp that worked. Since then they no longer say "just".', do: 'nod', shot: 'close' } } },
  ],
};
