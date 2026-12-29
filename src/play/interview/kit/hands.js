// Workshop and street: mechanics, technicians, maintenance, warehouse, bar, cleaning. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'technician',
  ask: [
    { nodes: {
      q: { who: 'b', say: 'You are called to a machine that you have never seen. It is standing still. Behind you somebody asks how long it will take. What do you do first?', do: 'stand', shot: 'over', options: [
        { text: 'Look whether it is plugged in. And I say nothing, so that nobody has to go red.', tone: 'honest', add: { craft: 6, fit: 5 }, then: 'plug' },
        { text: 'Turn round and ask what it did just before. That is half the repair.', tone: 'bold', add: { craft: 9, nerve: 1 }, sets: 'asked', then: 'before' },
        { text: 'Say "ten minutes". That calms people down.', tone: 'bluff', add: { craft: -6, nerve: -2 }, then: 'ten' },
        { text: 'Put my ear on it and look serious. That gives me two minutes to think.', tone: 'funny', add: { fit: 5, craft: 1 }, sets: 'laughed', then: 'ear' }] },
      plug: { who: 'b', say: 'Four times this year. One of the four was me. The colleague said nothing, either. I have never forgotten that.', do: 'nod', shot: 'close' },
      before: { who: 'a', say: 'It had gone "clonc". Everybody had heard the clonc, and nobody wanted to be the one who said it.', do: 'laugh', shot: 'close' },
      ten: { who: 'b', say: 'And after eleven minutes there are two of them behind you.', do: 'coffee', shot: 'close' },
      ear: { who: 'b', say: 'I also lay a hand on it, as with a horse. The machine does not mind, and the people go quiet.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Own up before anybody finds it', flag: 'told' }, nodes: {
      q: { who: 'a', say: 'Five to six. You remember that you did one thing wrong this morning. Nobody has seen it. It will probably hold. Your rucksack is already on your back.', do: 'lean', shot: 'close', options: [
        { text: 'Rucksack off. "Probably" is a long word when you are lying in bed.', tone: 'honest', add: { craft: 8, nerve: 2 }, sets: 'told', then: 'off' },
        { text: 'I say it aloud to whoever is still here. After that I can no longer go home.', tone: 'bold', add: { nerve: 6, fit: 5 }, sets: 'told', then: 'aloud' },
        { text: 'I look at it first thing tomorrow.', tone: 'safe', add: { craft: -7 }, then: 'tomorrow' },
        { text: 'I ask the rucksack. It has always been in favour of going home.', tone: 'funny', add: { fit: 5, craft: -1 }, sets: 'laughed', then: 'ask' }] },
      off: { who: 'b', say: 'It took me twenty minutes, that time. And then I slept like a sack of cement.', do: 'nod', shot: 'close' },
      aloud: { who: 'b', say: 'There is always one who stays and holds the lamp. I have learnt more while holding the lamp than in three years of school.', do: 'nod', shot: 'close' },
      tomorrow: { who: 'a', say: 'First thing was at ten past four. They rang me. They did not use the word "probably".', do: 'phone', shot: 'close' },
      ask: { who: 'a', say: 'A clever rucksack. But when somebody rings at night, it does not pick up.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Show me your hands. ... Good. Now tell me: which one of your tools may nobody borrow?', do: 'point', shot: 'over', options: [
        { text: 'My cloth. Whoever wipes first sees what is really wrong.', tone: 'honest', add: { craft: 9 }, then: 'cloth' },
        { text: 'None, take them all. But I count them in the evening, and I know who has what.', tone: 'bold', add: { fit: 5, craft: 4, nerve: 2 }, then: 'count' },
        { text: 'I do not bring any. I use whatever is lying around.', tone: 'bluff', add: { craft: -5, fit: -2 }, then: 'around' },
        { text: 'My pencil. I have lost nine of them in my life, and I know who has got each one.', tone: 'funny', add: { fit: 7, craft: 1 }, sets: 'laughed', then: 'pencil' }] },
      cloth: { who: 'b', say: 'My first boss gave me a cloth, for a month. Only the cloth. I was offended for three weeks. In the fourth I found a crack.', do: 'nod', shot: 'close' },
      count: { who: 'a', say: 'And the ten millimetre spanner? ... I thought so. Somewhere there is a place where they all live together.', do: 'laugh', shot: 'close' },
      around: { who: 'b', say: 'So that was you.', do: 'frown', shot: 'close' },
      pencil: { who: 'b', say: 'This one says "Ferreteria Puig, Vilanova". I have never been to Vilanova. ... Ah. Here. I am sorry.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'The manual says it one way. {B} has been doing it another way for eleven years, and is quicker. It is your first week. How do you do it?', do: 'point', shot: 'two', options: [
        { text: 'By the manual, until I know why {b} does it differently. And I ask on the first day.', tone: 'honest', add: { craft: 8, fit: 2 }, sets: 'asked', then: 'why' },
        { text: 'If it is better, it belongs in the manual. I write, {b} signs.', tone: 'bold', add: { craft: 5, nerve: 6 }, sets: 'stood', then: 'write' },
        { text: 'Like {b}. Eleven years are eleven years.', tone: 'safe', add: { nerve: -3, craft: -4 }, then: 'like' },
        { text: 'By the manual when you are looking, and like {b} when {bHe} is looking.', tone: 'funny', add: { fit: 6, craft: -2 }, sets: 'laughed', then: 'both' }] },
      why: { who: 'b', say: 'There are two reasons. One is really good. The other is that page six fell into the oil.', do: 'laugh', shot: 'close' },
      write: { who: 'a', say: 'Eleven years, {b}. And then somebody comes along with a pen.', do: 'laugh', shot: 'two' },
      like: { who: 'b', say: 'That is kind. But I also know the sound it makes just before it goes wrong. You do not know that sound yet.', do: 'think', shot: 'close' },
      both: { who: 'b', say: 'And now, when we are both looking?', do: 'lean', shot: 'two' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'Something is stuck in the machine, and the machine is running. Five steps. Take your time. Everybody I know with nine fingers was in a hurry.', do: 'write', shot: 'board', task: { kind: 'order', ask: 'First thing first', items: ['Take out what is stuck', 'Hang a sign on the switch: "Hands inside"', 'Switch it on and watch it for a minute', 'Switch it off and wait until it stands still', 'Put the cover back on'], right: [3, 1, 0, 4, 2], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'And the sign. Most people forget the sign. There is always somebody friendly who walks past and switches it on for you.', do: 'nod', shot: 'close' },
      ok: { who: 'a', say: 'Nearly. Think of the colleague who comes back from lunch and wonders why it is off.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'Stop. Off, sign, hands, cover, on. Say it when you brush your teeth. I am serious about this one.', do: 'frown', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'The note from the late shift. You begin at six, everybody else is still asleep. One line should make you put down your sandwich.', do: 'point', shot: 'screen', seconds: 40, task: { kind: 'spot', ask: 'Which line stops you?', lines: ['Late shift, 14 to 22 h', 'New filter in, old one thrown away', 'Floor wiped, still wet at the back', 'Two screws left over, they are in the cup', 'New bulb is ordered, comes on Thursday', 'The key is on hook 3', 'All good! See you tomorrow'], right: 3, near: [6], good: { add: { craft: 9, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'Nobody has two screws left over. Somebody has a machine with two holes.', do: 'nod', shot: 'close' },
      near: { who: 'a', say: '"All good" is a brave thing to write, after what it says further up. Look into the cup.', do: 'laugh', shot: 'close' },
      no: { who: 'b', say: 'You can finish your sandwich over that one. But not over two screws in a cup. They were in something, until ten last night.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'A machine tells you what is wrong with it. It just does not speak clearly. Three complaints, three reasons.', do: 'point', shot: 'board', task: { kind: 'match', ask: 'What is the reason?', left: ['It squeaks at every turn', 'It wobbles, a little more each day', 'It drips, even when it is off'], right: ['A seal is worn out', 'It has run dry', 'A bolt is working itself loose'], pairs: [1, 2, 0], good: { add: { craft: 9 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'You speak the language. What squeaks can wait until noon. What wobbles more each day cannot.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'One is right. With the others you would have oiled something that wanted a spanner. Now it wobbles, and slides.', do: 'laugh', shot: 'close' },
      no: { who: 'a', say: 'We had somebody who cured everything with tape. In the end one could no longer see the machine.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Fifth floor, no lift. On the phone they said: "Half the flat has gone dark." On the first trip you can carry two things. Which two?', do: 'lean', shot: 'over', task: { kind: 'pick', ask: 'Which two go up first?', items: ['The big ladder', 'A torch', 'A new lamp for the ceiling', 'A tester that shows where there is current', 'The drill and the box of plugs'], right: [1, 3], count: 2, good: { add: { craft: 9, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'half' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'One to see, one to know. Nine times out of ten it is the fuse box, behind the coats, and you go down again with empty hands.', do: 'nod', shot: 'close' },
      half: { who: 'b', say: 'One of them. So you are standing there and can see everything but know nothing. Or the other way round. A hundred and ten steps, by the way.', do: 'laugh', shot: 'close' },
      no: { who: 'b', say: 'First find out, then repair. If half a flat is dark, it is hardly the lamp. You will have strong legs, though.', do: 'coffee', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'b', say: 'For twenty minutes a gentleman has been watching your fingers. Now he says: "My cousin would do that for half." You have still got the spanner in your hand.', do: 'stand', shot: 'close', seconds: 14, options: [
        { text: 'That may be. If mine breaks, I come back tomorrow. When does your cousin come?', tone: 'bold', add: { nerve: 8, fit: 2 }, sets: 'stood', then: 'cousin' },
        { text: 'Come closer. This is what the other half is for. If I leave it out, you see me again in March.', tone: 'honest', add: { craft: 7, fit: 4 }, then: 'closer' },
        { text: 'I could do something about the price.', tone: 'safe', add: { nerve: -9 }, then: 'price' },
        { text: 'Good. Then hold this, please. You are the cousin now.', tone: 'funny', add: { fit: 5, nerve: 3 }, sets: 'laughed', then: 'hold' }] },
      cousin: { who: 'a', say: 'At Christmas. He comes at Christmas, he eats, and he does not look under anything.', do: 'laugh', shot: 'close' },
      closer: { who: 'b', say: 'He asked three good questions. Afterwards he swept up, without a word, and put the broom back where it belongs.', do: 'nod', shot: 'close' },
      price: { who: 'b', say: 'Then the cousin was right. Never let the cousin be right. There are thousands of them.', do: 'frown', shot: 'close' },
      hold: { who: 'b', say: 'He held it for a quarter of an hour. He now tells the whole staircase how the two of us repaired it.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Do not sign for a check nobody made', flag: 'nosign' }, nodes: {
      q: { who: 'a', say: 'It has to go out today. The last check has not been done, but it has been fine a hundred times. Here is the pen. You only need to sign.', do: 'stand point', shot: 'close', seconds: 13, options: [
        { text: 'No. My name is there for this one. The other hundred have already got a name.', tone: 'bold', add: { nerve: 10, craft: 2 }, sets: ['nosign', 'stood'], then: 'no' },
        { text: 'Give me twenty minutes, and you get a signature that is worth something.', tone: 'honest', add: { craft: 7, nerve: 4 }, sets: 'nosign', then: 'twenty' },
        { text: 'If you say so.', tone: 'safe', add: { nerve: -7, craft: -2 }, then: 'say' },
        { text: 'With pleasure. How do you spell your name?', tone: 'funny', add: { fit: 3, nerve: 6 }, sets: ['nosign', 'laughed'], then: 'spell' }] },
      no: { who: 'b', say: 'I once worked with somebody who always signed. Very popular. Until the autumn.', do: 'nod', shot: 'close' },
      twenty: { who: 'a', say: 'Twenty. I will stand here and say nothing. ... How many is that now?', do: 'laugh', shot: 'close' },
      say: { who: 'b', say: 'But {aHe} did not say so. {AHe} only held out a pen. Later nobody will remember the pen.', do: 'think', shot: 'two' },
      spell: { who: 'a', say: '... Fine. Do your check. I shall go down and talk to the driver about football. That gives you half an hour.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'The office told them nine. It is eleven, and nobody rang them. They open the door, they say nothing, they only look at the clock in the hall. Now you.', do: 'frown', shot: 'close', seconds: 15, options: [
        { text: 'You have been waiting for two hours, and nobody told you. I am sorry. Shall I start straight away?', tone: 'honest', add: { fit: 8, craft: 3 }, then: 'start' },
        { text: 'Here is my own number. If I am ever late again, you hear it from me, and before nine.', tone: 'bold', add: { nerve: 6, fit: 5 }, then: 'number' },
        { text: 'Nine? On my sheet it says eleven.', tone: 'bluff', add: { fit: -7, nerve: -1 }, then: 'sheet' },
        { text: 'That is a beautiful clock. Is it fast?', tone: 'funny', add: { fit: 3, nerve: 3 }, sets: 'laughed', then: 'clock' }] },
      start: { who: 'b', say: 'They had made a tortilla, for nine. At eleven it was cold. I got a piece all the same. That was worse than shouting.', do: 'nod', shot: 'close' },
      number: { who: 'a', say: 'The office is afraid of that sentence. It would be the end of "between nine and two".', do: 'laugh', shot: 'close' },
      sheet: { who: 'b', say: 'The message is still on the table. The nine has a circle round it. They had been looking forward to you.', do: 'think', shot: 'close' },
      clock: { who: 'b', say: 'Silence. Then somebody laughed in the kitchen. If there is one in the kitchen who laughs, you are saved.', do: 'laugh', shot: 'close' } } },
  ],
};
