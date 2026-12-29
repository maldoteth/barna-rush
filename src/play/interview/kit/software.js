// Engineering: backend, frontend, mobile, platform, security, testing. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'developer',
  ask: [
    { goal: { text: 'Admit to one thing that you broke', flag: 'broke' }, nodes: {
      q: { who: 'b', say: 'Everybody shows me what they built. Tell me about something you broke. In production. With people watching.', do: 'lean', shot: 'over', options: [
        { text: 'I deleted a table on a Thursday. I said so in the first minute, and that was the only thing I did right.', tone: 'honest', add: { craft: 6, fit: 6 }, sets: 'broke', then: 'thu' },
        { text: 'I shipped a flag that was on for everybody. Since then I write down how to turn a thing off before I write the thing.', tone: 'bold', add: { craft: 9 }, sets: 'broke', then: 'flag' },
        { text: 'Nothing comes to mind.', tone: 'bluff', add: { craft: -6, fit: -4 }, then: 'nothing' },
        { text: 'My back. The chairs at my last job.', tone: 'funny', add: { fit: 4, craft: -2 }, sets: 'laughed', then: 'back' }] },
      thu: { who: 'b', say: 'The first minute is the expensive one. After ten minutes everybody has a theory, and nobody has a backup.', do: 'nod', shot: 'close' },
      flag: { who: 'b', say: 'Off switch first. My grandmother bought her car like that. "Show me the brakes."', do: 'laugh', shot: 'close' },
      nothing: { who: 'a', say: 'Then either you are very careful, or nobody has told you.', do: 'think', shot: 'close' },
      back: { who: 'b', say: 'We have good chairs. We have a bad database. You will miss your old problem.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Since this morning it happens to one customer in five hundred that {mishap}. Our tests are green. All of them. What do you do first?', do: 'stand', shot: 'board', seconds: 18, options: [
        { text: 'Find one of the one-in-five-hundred, and look at exactly what they did. One real case beats any theory.', tone: 'honest', add: { craft: 9 }, sets: 'asked', then: 'one' },
        { text: 'What changed this morning? I put it back, and then we think.', tone: 'bold', add: { craft: 7, nerve: 4 }, then: 'back' },
        { text: 'Write more tests.', tone: 'safe', add: { craft: -5 }, then: 'tests' },
        { text: 'One in five hundred? That is ninety-nine point eight per cent. Good night.', tone: 'funny', add: { fit: 2, craft: -5 }, then: 'night' }] },
      one: { who: 'b', say: 'It is a man in Reus who types his surname with a tab at the end. It is always a man in Reus.', do: 'laugh', shot: 'close' },
      back: { who: 'a', say: 'And if it was you who changed it? ... No, do not say anything. I saw the hand move towards the keyboard.', do: 'nod', shot: 'close' },
      tests: { who: 'b', say: 'Then I have more green ones. It is a lovely colour. The customer sees a different one.', do: 'coffee', shot: 'close' },
      night: { who: 'a', say: 'The one is my mother-in-law. She rings at dinner.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Half of our code is now written by a machine. It is quick, it is polite, and sometimes it invents a function. What is left for you to do?', do: 'lean', shot: 'over', options: [
        { text: 'The part before: knowing what we want. And the part after: being the one who signs.', tone: 'honest', add: { craft: 7, fit: 3 }, then: 'signs' },
        { text: 'Saying no. A machine has never told anybody that they do not need the feature.', tone: 'bold', add: { nerve: 7, craft: 3 }, then: 'no' },
        { text: 'I do not use it. I write everything by hand.', tone: 'bluff', add: { craft: -2, nerve: 2 }, then: 'hand' },
        { text: 'Thanking it. One day it will remember who was friendly.', tone: 'funny', add: { fit: 6 }, sets: 'laughed', then: 'thanks' }] },
      signs: { who: 'b', say: 'Last week I signed for eleven hundred lines. I had read them. My eyes felt like the beach in August.', do: 'nod', shot: 'close' },
      no: { who: 'a', say: 'Nor has anybody in this room. I am writing that sentence on the board as soon as {b} lets go of the pen.', do: 'laugh', shot: 'close' },
      hand: { who: 'b', say: 'Like bread. Nice. How many loaves a day?', do: 'coffee', shot: 'close' },
      thanks: { who: 'b', say: 'I do that, too. Do not tell anybody.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'There is one file here that nobody touches. Nobody understands it, and it works. On the first line somebody has written "sorry". What do you do with it?', do: 'point', shot: 'screen', options: [
        { text: 'Leave it, until I have to go in. And then first a test all round it, so that I hear it when it squeaks.', tone: 'honest', add: { craft: 8, fit: 1 }, then: 'round' },
        { text: 'Open it. Better on a quiet morning of my own choice than on a bad night of its choice.', tone: 'bold', add: { nerve: 6, craft: 4 }, sets: 'stood', then: 'open' },
        { text: 'Write it again from scratch. Give me two days.', tone: 'bluff', add: { craft: -7 }, then: 'scratch' },
        { text: 'Write "never mind" on the second line.', tone: 'funny', add: { fit: 6 }, sets: 'laughed', then: 'never' }] },
      round: { who: 'b', say: 'One walks round it on tiptoe, as if a baby had just fallen asleep. I have seen grown people whisper in front of that file.', do: 'nod', shot: 'close' },
      open: { who: 'a', say: 'The last one who opened it came out after four hours and asked for a glass of milk. Good. When have you got a quiet morning?', do: 'laugh', shot: 'close' },
      scratch: { who: 'b', say: 'That is on line three. "Will write this again, two days." On line four there is another name, and again "two days".', do: 'coffee', shot: 'close' },
      never: { who: 'b', say: 'It has been waiting for an answer for so long. I think I need a moment.', do: 'laugh', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'This has been running for a year. Since Monday some {customers} pay twice. One line. I needed an hour. Go.', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line charges people twice?', lines: ['async function pay(order) {', '  const key = Date.now();', '  for (let i = 0; i < 3; i++) {', '    try {', '      return await bank.charge(order, key + i);', '    } catch (e) {', '      if (e.code !== "timeout") throw e;', '    }', '  }', '}'], right: 4, near: [1, 2], good: { add: { craft: 11, nerve: 2 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'A new key at every attempt. So the bank thinks it is a new wish. A timeout does not mean "no", it means "I did not hear you".', do: 'nod', shot: 'close' },
      near: { who: 'b', say: 'Warm. The loop is allowed to try again. But it has to ask for the same thing. Look at what it adds to the key.', do: 'point', shot: 'close' },
      no: { who: 'b', say: 'That one is innocent. It is the key: every attempt gets a new one, and the bank is obedient.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Eleven at night, everything is red. You are on call, I am in the cinema, my telephone is off. In which order?', do: 'write', shot: 'board', task: { kind: 'order', ask: 'First thing first', items: ['Find out why it happened', 'Put back the version from this afternoon', 'Tell support in one sentence what customers see', 'Write down what we change so that it cannot happen again'], right: [2, 1, 0, 3], good: { add: { craft: 9, nerve: 4 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'ok' }, bad: { add: { craft: -7, nerve: -2 }, then: 'no' } } },
      yes: { who: 'b', say: 'One sentence, stop the bleeding, then the detective work. I could have stayed until the end of the film.', do: 'nod', shot: 'close' },
      ok: { who: 'a', say: 'Nearly. Support was telling people for half an hour to clear their cookies. Poor cookies.', do: 'coffee', shot: 'close' },
      no: { who: 'b', say: 'While you find out why, it goes on burning. First the water, then the question of who was smoking.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'A year ago each part of {product} was one box. Now there are fourteen boxes, and they all ring each other. Which trouble belongs to which cure?', do: 'point', shot: 'board', task: { kind: 'match', ask: 'The cure for:', left: ['One slow box makes all the others slow', 'The same question is asked a thousand times', 'A job is lost when a box restarts'], right: ['A queue that remembers', 'Give up after two seconds', 'Keep the answer for a minute'], pairs: [1, 2, 0], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'All three. It took us a winter, and one of us now has a beard.', do: 'laugh', shot: 'close' },
      ok: { who: 'b', say: 'One is right. The other two you would find out on a Saturday, like everybody.', do: 'coffee', shot: 'close' },
      no: { who: 'a', say: 'Interesting. That would be fifteen boxes.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'At four o\'clock the new version goes out. Five things are still open, and there is time for two. The other three will have to be a little ashamed. Which two?', do: 'write', shot: 'board', task: { kind: 'pick', ask: 'Which two before four?', items: ['On old phones the button is 3 pixels too low', 'With a changed link one sees other people\'s invoices', 'The new logo is missing on "About us"', 'There is no way back if the update goes wrong', 'A spelling mistake in the settings'], right: [1, 3], count: 2, good: { add: { craft: 9, nerve: 2 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'half' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'What belongs to others stays shut, and there is a way back. With those two I can even enjoy the spelling mistake.', do: 'nod', shot: 'close' },
      half: { who: 'a', say: 'One of the two. With the other one we would have become famous by six, and not in the way that I tell my parents about.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'All of that one can see, so all of it hurts. The two that really hurt are the ones nobody has seen yet: the invoices, and the way back.', do: 'coffee', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'a', say: 'I have promised a customer something for Friday. You were not in the room. You need three weeks. What do you say to me? I am in a hurry, and I am the boss.', do: 'stand frown', shot: 'close', seconds: 14, options: [
        { text: 'On Friday they get one piece that really works. I will write down which one, and you ring them.', tone: 'bold', add: { nerve: 8, craft: 4 }, sets: 'stood', then: 'piece' },
        { text: 'Three weeks. And next time I would like to be in the room.', tone: 'honest', add: { nerve: 7, fit: 3 }, sets: 'stood', then: 'room' },
        { text: 'I will try. Maybe I can work at the weekend.', tone: 'safe', add: { nerve: -9, fit: -2 }, then: 'weekend' },
        { text: 'Friday is a wonderful day. Which one?', tone: 'funny', add: { nerve: 4, fit: 4 }, sets: 'laughed', then: 'which' }] },
      piece: { who: 'a', say: 'Which piece? ... No, you are right, I should know that. I shall ring them. I hate ringing them.', do: 'phone', shot: 'close' },
      room: { who: 'b', say: 'I have been saying that for two years. It sounds better from you.', do: 'nod', shot: 'close' },
      weekend: { who: 'b', say: 'No. That is how {aHe} learns that it works.', do: 'frown', shot: 'close' },
      which: { who: 'a', say: '... Good. The customer did not ask that either. Interesting. I will write "Friday".', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'I am reading your code, and I do not like it. "Too clever", I write. Just that. What do you do?', do: 'think', shot: 'close', seconds: 15, options: [
        { text: 'I come over and ask you to read it aloud. Where you stop, I change it.', tone: 'honest', add: { fit: 7, craft: 4 }, then: 'aloud' },
        { text: 'If you need a minute for it today, somebody needs an hour for it in a year. It goes.', tone: 'bold', add: { craft: 8 }, then: 'year' },
        { text: 'I explain in eleven comments why it is good.', tone: 'safe', add: { fit: -7, nerve: 1 }, then: 'eleven' },
        { text: 'I write below it: "Thank you!"', tone: 'funny', add: { fit: 3, nerve: 4 }, sets: 'laughed', then: 'thanks' }] },
      aloud: { who: 'b', say: 'I did that once with my own. I stopped in the second line. It was a long evening.', do: 'laugh', shot: 'close' },
      year: { who: 'b', say: 'And the somebody is always oneself. "Who wrote this?", and then you look at the name.', do: 'nod', shot: 'close' },
      eleven: { who: 'a', say: 'We had one like that. The discussion is still open. He is in Lisbon now.', do: 'coffee', shot: 'close' },
      thanks: { who: 'b', say: 'Then I would have to come over. ... Was that the plan?', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'How long will it take? Just a number. Off the top of your head. I promise that I will not hold you to it.', do: 'write', shot: 'close', seconds: 12, options: [
        { text: 'Two to five days. Tomorrow at noon I know more, and then you get one number.', tone: 'honest', add: { craft: 7, nerve: 3 }, then: 'ends' },
        { text: 'You will hold me to it. So: five. And if it gets worse, you hear it on day two, not on day five.', tone: 'bold', add: { nerve: 9, craft: 2 }, sets: 'stood', then: 'hold' },
        { text: 'A day, I think.', tone: 'safe', add: { nerve: -6, craft: -2 }, then: 'day' },
        { text: 'Seven.', tone: 'funny', add: { fit: 5, nerve: 2 }, sets: 'laughed', then: 'seven' }] },
      ends: { who: 'b', say: 'A number with two ends. That is how one carries a wardrobe, too.', do: 'nod', shot: 'close' },
      hold: { who: 'a', say: '... I had already begun to type it to somebody. Five. I am writing "five". And on day two I shall be standing beside you.', do: 'phone', shot: 'close' },
      day: { who: 'b', say: 'It is in three calendars now. One of them belongs to somebody who has booked a train because of it.', do: 'frown', shot: 'close' },
      seven: { who: 'a', say: 'Good, seven. ... Seven what? {B}, stop laughing. It is already in the table.', do: 'laugh', shot: 'two' } } },
  ],
};
