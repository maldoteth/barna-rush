// Design: product, graphic, brand, web, motion, game. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'designer',
  ask: [
    { nodes: {
      q: { who: 'b', say: 'By our entrance there are four light switches. Every morning everybody presses all four until the right lamp comes on. {A} wants to put labels on them. You?', do: 'point', shot: 'wide', options: [
        { text: 'Arrange the switches the way the lamps hang. Then nobody needs to read anything.', tone: 'honest', add: { craft: 10 }, then: 'arrange' },
        { text: 'A label is an apology. First I want to know why there are four.', tone: 'bold', add: { craft: 4, nerve: 5 }, sets: 'asked', then: 'four' },
        { text: 'Labels are fine. In our typeface, please.', tone: 'safe', add: { craft: -8 }, then: 'typeface' },
        { text: 'Leave it. It is the only disco I can get to on a Monday morning.', tone: 'funny', add: { fit: 6, craft: -3 }, sets: 'laughed', then: 'disco' }] },
      arrange: { who: 'b', say: 'The electrician said that eight years ago. He was on a ladder, so nobody asked him anything else.', do: 'nod', shot: 'close' },
      four: { who: 'a', say: 'The fourth one does nothing. We found that out in spring. Some of us still press it, out of politeness.', do: 'laugh', shot: 'close' },
      typeface: { who: 'b', say: 'We have those, since last week. They are beautiful. People still press all four, but now they read while they do it.', do: 'coffee', shot: 'close' },
      disco: { who: 'b', say: '{A} dances to it. Only a little, with the shoulders. {AHe} thinks that nobody is in yet.', do: 'laugh', shot: 'two' } } },
    { nodes: {
      q: { who: 'a', say: 'You show me your work. I look at it for a long time, and then I say: "I do not know. It does not grab me." Nothing else. And now?', do: 'think', shot: 'close', options: [
        { text: 'I ask where your eye went first. Then we have something we can talk about.', tone: 'honest', add: { craft: 5, fit: 4 }, sets: 'asked', then: 'eye' },
        { text: 'It need not grab you. It is for {customers}. Let me show you what they did with it.', tone: 'bold', add: { nerve: 7, craft: 3 }, sets: 'stood', then: 'need' },
        { text: 'I make three more versions.', tone: 'safe', add: { nerve: -6, craft: -3 }, then: 'three' },
        { text: 'How firmly would you like to be held?', tone: 'funny', add: { fit: 4, nerve: 1 }, sets: 'laughed', then: 'held' }] },
      eye: { who: 'a', say: 'To the bottom, on the right. To the date. ... Why am I looking at the date? The date is not important at all.', do: 'point', shot: 'close' },
      need: { who: 'b', say: 'The last thing that grabbed {aHim} was an orange sofa. It is in the corridor. We all walk round it.', do: 'laugh', shot: 'two' },
      three: { who: 'b', say: 'Then {aHe} likes the top of the first, the bottom of the second, and the smell of the third.', do: 'coffee', shot: 'close' },
      held: { who: 'a', say: '... Firmly, but so that I could leave. There. That is the first useful thing that I have ever said about a design.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Show them something ugly', flag: 'ugly' }, nodes: {
      q: { who: 'b', say: 'Your folder is very clean. Everything in it is a success, with a shadow under it. Do you also have something ugly for me?', do: 'lean', shot: 'over', options: [
        { text: 'This. The most important button spoilt the picture, so I made it pale. Later I could not find it myself.', tone: 'honest', add: { craft: 6, fit: 4 }, sets: 'ugly', then: 'pale' },
        { text: 'The first version of everything. Here, a whole pile. I can tell you why each one died.', tone: 'bold', add: { craft: 8, nerve: 2 }, sets: 'ugly', then: 'pile' },
        { text: 'I prefer to show only finished work.', tone: 'bluff', add: { fit: -5, craft: -4 }, then: 'finished' },
        { text: 'The wedding invitation for my best friend. Everybody came on the wrong day.', tone: 'funny', add: { fit: 6 }, sets: ['ugly', 'laughed'], then: 'wedding' }] },
      pale: { who: 'b', say: 'It is a very beautiful picture. One would never guess that one can buy something there.', do: 'laugh', shot: 'close' },
      pile: { who: 'b', say: 'Number four. Stop. Why did number four have to die? ... Ah. Yes. May it rest in peace.', do: 'nod', shot: 'close' },
      finished: { who: 'b', say: 'That is like looking at holiday pictures. Everybody is smiling, and I do not find out about the hotel.', do: 'think', shot: 'close' },
      wedding: { who: 'a', say: 'But they all said how wonderful the paper was. Am I right?', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'My uncle holds his phone as far away as his arm will go. Then he sighs and gives it to me. Is he somebody you draw for?', do: 'phone', shot: 'over', options: [
        { text: 'He is the first one I would test with. What works for him also works for somebody on a bumpy bus.', tone: 'honest', add: { craft: 8, fit: 2 }, then: 'test' },
        { text: 'At night, without glasses, we are all your uncle. The small grey letters go today.', tone: 'bold', add: { craft: 5, nerve: 6 }, sets: 'stood', then: 'grey' },
        { text: 'There could be a setting for that.', tone: 'safe', add: { craft: -8 }, then: 'setting' },
        { text: 'I could draw him a longer arm.', tone: 'funny', add: { fit: 5, craft: -2 }, sets: 'laughed', then: 'arm' }] },
      test: { who: 'b', say: 'He pressed the headline. Nothing happened. He waited, very politely, and then he said "thank you" to it.', do: 'nod', shot: 'close' },
      grey: { who: 'a', say: 'That grey is mine. I fought for that grey. ... It is a very fine grey. All right.', do: 'think', shot: 'close' },
      setting: { who: 'b', say: 'There is one. Under "Settings", third page, at the bottom. In small grey letters.', do: 'coffee', shot: 'close' },
      arm: { who: 'b', say: 'He has got a stick for holding the phone. For photographs, he says. He is further ahead than we are.', do: 'laugh', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'a', say: 'A notice for the Festa Major in my street. The street committee wants all of it in the same size, so that nobody is offended. What has to be the biggest, and then?', do: 'write', shot: 'board', task: { kind: 'order', ask: 'Biggest first', items: ['Who printed it', 'Where and when', 'Dinner in the street, with a band', 'What a ticket costs'], right: [2, 1, 3, 0], good: { add: { craft: 8, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -8 }, then: 'no' } } },
      yes: { who: 'b', say: 'What, where, how much. In that order one asks it, too, when somebody shouts from a balcony.', do: 'nod', shot: 'close' },
      ok: { who: 'a', say: 'Nearly. Last year everybody knew the price, and nobody knew of what.', do: 'laugh', shot: 'close' },
      no: { who: 'b', say: 'The printer will be delighted. First the reason to stop, then what one needs to come. Somebody is walking past with a shopping bag.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'This page can do exactly one thing: we call you back. Seven people out of ten give up halfway. These are its lines, from top to bottom. Where do they leave?', do: 'point', shot: 'screen', seconds: 40, task: { kind: 'spot', ask: 'Which line sends people away?', lines: ['We call you back', 'Your first name', 'Your telephone number', 'When? Morning / afternoon', 'Choose a password (at least 12 characters)', 'What is it about? (you may leave this empty)', 'Button: Call me'], right: 4, near: [5], good: { add: { craft: 9 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'near' }, bad: { add: { craft: -8 }, then: 'no' } } },
      yes: { who: 'b', say: 'A password, so that somebody may ring me up. With a capital letter and a special character. My own mother does not ask for that.', do: 'laugh', shot: 'close' },
      near: { who: 'b', say: 'That one is allowed to stay empty, so it is hardly in the way. One line higher it gets serious.', do: 'point', shot: 'close' },
      no: { who: 'a', say: 'We need that to call back. But why the password? I asked in the meeting. It had always been there, they said. Nobody knew who had wanted it.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'I sat beside people and wrote down what they mumble. Three sentences. For each one there is something you can draw.', do: 'point', shot: 'board', task: { kind: 'match', ask: 'What helps?', left: ['"Where do I begin?"', '"Has it worked now, or not?"', '"Oh no. No, no. Back!"'], right: ['A small sign that says: done', 'A way to undo it', 'One thing that is bigger than the rest'], pairs: [2, 0, 1], good: { add: { craft: 9, fit: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'You have listened to mumbling before. It is the best part of this job, and nobody puts it in the folder.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'One helps. With the other two they would go on mumbling, but with nicer colours.', do: 'coffee', shot: 'close' },
      no: { who: 'b', say: 'Say the sentence in the voice of somebody who is late. Then look at what you would hand them.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'The first draft is ready. Before you change anything, you watch people while they try it. One after the other. How many, until you pick up the pencil again?', do: 'lean', shot: 'two', task: { kind: 'slider', ask: 'People you watch first', min: 0, max: 50, step: 1, start: 0, unit: ' people', best: [4, 8], fair: [3, 12], faces: [{ to: 1, do: 'frown', say: '"And that one is your flatmate."' }, { to: 8, do: 'nod', say: '{B} counts on {bHis} fingers and smiles.' }, { to: 20, do: 'think', say: '"The ninth says what the third said."' }, { to: 50, do: 'laugh', say: '{A} is asking what they all get to eat.' }], good: { add: { craft: 9, fit: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'hm' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'About five. They all fall into the same hole. Close it, and then ask five others.', do: 'nod', shot: 'close' },
      hm: { who: 'b', say: 'That works. The hard part is not the number. It is sitting on one\'s hands and not saying "up there on the left".', do: 'laugh', shot: 'close' },
      no: { who: 'b', say: 'With none you are guessing, and with fifty you hear the same sentence forty-five times. About five, repair, then five new ones.', do: 'coffee', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'b', say: 'Last night {a} was in your file. Now there is a yellow star in the middle. It says "NEW!", and it is a little crooked. At noon it goes out.', do: 'point', shot: 'screen', seconds: 15, options: [
        { text: 'The star goes. What it wanted to say goes into the headline, and I tell {a} before noon.', tone: 'bold', add: { nerve: 6, craft: 4 }, sets: 'stood', then: 'goes' },
        { text: 'I ask {a} what was missing at eleven at night. A star is a cry for help.', tone: 'honest', add: { craft: 5, fit: 5 }, sets: 'asked', then: 'cry' },
        { text: 'Then it has a star now.', tone: 'safe', add: { nerve: -8, craft: -1 }, then: 'sky' },
        { text: 'Only one? {AHe} must like me.', tone: 'funny', add: { fit: 5, nerve: 2 }, sets: 'laughed', then: 'only' }] },
      goes: { who: 'a', say: 'But it is new! ... It says so in the headline? Since when? ... Oh. Since the beginning.', do: 'think', shot: 'close' },
      cry: { who: 'a', say: 'I could not sleep. I looked at it and did not understand what was different. It was going to be a star or a siren.', do: 'nod', shot: 'close' },
      sky: { who: 'b', say: 'It starts with one. In spring we had nine. It looked like the sky over the Montsec, and one could not find the telephone number.', do: 'coffee', shot: 'close' },
      only: { who: 'b', say: 'There were four. I came in at seven and saved what I could.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Defend your two weeks', flag: 'weeks' }, nodes: {
      q: { who: 'a', say: 'My nephew did something like this with a machine. In eight minutes. It looks good! And you tell me two weeks. What are you doing for the rest of the time?', do: 'phone', shot: 'close', seconds: 15, options: [
        { text: 'He got forty pictures. I am the one who knows which thirty-nine to throw away, and who can say why.', tone: 'bold', add: { nerve: 6, craft: 4 }, sets: ['weeks', 'stood'], then: 'forty' },
        { text: 'Drawing takes me eight minutes, too. The rest is finding out what has to be in the picture.', tone: 'honest', add: { craft: 8, nerve: 2 }, sets: 'weeks', then: 'rest' },
        { text: 'I could perhaps do it in one.', tone: 'safe', add: { nerve: -9 }, then: 'one' },
        { text: 'What does he charge? I would like to have him for the first eight minutes.', tone: 'funny', add: { fit: 4, nerve: 2 }, sets: 'laughed', then: 'charge' }] },
      forty: { who: 'a', say: 'He did ask me which one. I said "the blue one". I have no idea why. I was hungry.', do: 'laugh', shot: 'close' },
      rest: { who: 'b', say: 'In the nephew\'s picture there is a dog with five legs. At first one does not see it. After that one sees nothing else.', do: 'nod', shot: 'close' },
      one: { who: 'b', say: 'On Monday {aHe} will ask why not three days. I know this market. In the end you pay to be allowed to do it.', do: 'frown', shot: 'close' },
      charge: { who: 'a', say: 'An ice cream. Per picture. He began with one for all of them, but he has talked to somebody.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Big meeting. The customer looks at your draft, puts the glasses on, takes them off again and says: "Could we see everything in red?" Nine people turn to you.', do: 'point', shot: 'two', seconds: 14, options: [
        { text: 'One page, now, up on the wall. And then we all look at it for a whole minute.', tone: 'bold', add: { nerve: 6, craft: 4 }, sets: 'stood', then: 'minute' },
        { text: 'What should the red do? Is there something that you did not see soon enough?', tone: 'honest', add: { craft: 8, fit: 1 }, sets: 'asked', then: 'soon' },
        { text: 'Of course. You will have everything in red tomorrow.', tone: 'safe', add: { nerve: -8, craft: -1 }, then: 'tomorrow' },
        { text: 'Red is taken, I am afraid. By the traffic lights.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'lights' }] },
      minute: { who: 'b', say: 'After forty seconds the customer said: "It is shouting at me." I wanted to stand up and clap.', do: 'laugh', shot: 'close' },
      soon: { who: 'a', say: 'The price. They had not found the price. It hardly ever has anything to do with red.', do: 'nod', shot: 'close' },
      tomorrow: { who: 'b', say: 'And the day after in green. I have a folder with one design in fourteen colours. We took the first one.', do: 'coffee', shot: 'close' },
      lights: { who: 'b', say: 'A moment of terror. Then the customer laughed and said: "Orange, then." One cannot win them all.', do: 'laugh', shot: 'close' } } },
  ],
};
