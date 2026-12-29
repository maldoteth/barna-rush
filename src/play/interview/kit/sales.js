// Sales: first calls, closing, key accounts, partners. Quick people with warm voices who have learnt to be silent. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'salesperson',
  ask: [
    { goal: { text: 'Ask something before you sell anything', flag: 'askfirst' }, nodes: {
      q: { who: 'a', say: 'I know, the oldest one in the book. Here is a pen. But do not sell it to me. Tell me how you find out whether I should buy it at all.', do: 'lean', shot: 'over', options: [
        { text: 'When did you last write something by hand? And whose pen was it?', tone: 'honest', add: { craft: 8, fit: 3 }, sets: 'askfirst', then: 'whose' },
        { text: 'I look at your desk. There are three on it. I wish you a pleasant day.', tone: 'bold', add: { nerve: 7, craft: 3 }, then: 'three' },
        { text: 'It is the best pen on the market, and only today it is half the price.', tone: 'bluff', add: { craft: -6, fit: -2 }, then: 'hotel' },
        { text: 'Would you sign here for me, please? Just to see if it writes.', tone: 'funny', add: { fit: 5, nerve: 3 }, sets: ['laughed', 'askfirst'], then: 'sign' }] },
      whose: { who: 'a', say: 'This morning. It was {b}\'s, and {bHe} wants it back. ... Wait. I do need one.', do: 'laugh', shot: 'two' },
      three: { who: 'b', say: 'Leaves of their own accord! {A}, have you seen that? I did not know that we were allowed to.', do: 'laugh', shot: 'two' },
      hotel: { who: 'b', say: 'It is from a hotel. It says so on the side.', do: 'coffee', shot: 'close' },
      sign: { who: 'a', say: 'There. ... {B}, what have I just signed?', do: 'write', shot: 'two' } } },
    { nodes: {
      q: { who: 'b', say: 'Tell me about one that you lost. A big one. And please not "it was the budget". It is never the budget.', do: 'coffee', shot: 'close', options: [
        { text: 'For four months I talked to the wrong person. Charming, loved it, was not allowed to buy a stapler.', tone: 'honest', add: { craft: 7, fit: 4 }, then: 'stapler' },
        { text: 'I was the cheapest, and that was the trouble. They thought that something had to be wrong with it.', tone: 'bold', add: { craft: 6, nerve: 4 }, then: 'cheap' },
        { text: 'It really was the budget.', tone: 'safe', add: { craft: -5, nerve: -2 }, then: 'budget' },
        { text: 'To "We will think about it". A strong competitor. No office, no website, wins everywhere.', tone: 'funny', add: { fit: 6, craft: 1 }, sets: 'laughed', then: 'think' }] },
      stapler: { who: 'b', say: 'I know that person! We still have lunch together. I pay, of course. They are not allowed to.', do: 'laugh', shot: 'close' },
      cheap: { who: 'a', say: 'We once put our price up, out of pure despair. The telephone rang more often. I try not to think about it.', do: 'think', shot: 'close' },
      budget: { who: 'a', say: 'They had one. A week later they spent it on somebody who had asked what it was for.', do: 'coffee', shot: 'close' },
      think: { who: 'b', say: 'Takes half of mine, too. And has never once sent anybody a brochure.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Cold call. I am {customer}, and I pick up. You do not know it, but I have wet hands, and somebody is standing at my door. You have one sentence. Ring, ring.', do: 'phone', shot: 'over', seconds: 13, options: [
        { text: 'You do not know me, and this sounds like a bad moment. Shall I ring at four?', tone: 'honest', add: { craft: 6, fit: 5 }, then: 'four' },
        { text: 'What annoys you most about the one you have now? I have a pencil, and I will be quiet.', tone: 'bold', add: { craft: 6, nerve: 4 }, then: 'pencil' },
        { text: 'A very good morning! My name is, I am calling from, and how are you today?', tone: 'safe', add: { craft: -6, nerve: -2 }, then: 'click' },
        { text: 'You are dripping on the telephone. I will talk quickly.', tone: 'funny', add: { fit: 5, nerve: 2 }, sets: 'laughed', then: 'drip' }] },
      four: { who: 'b', say: 'At four my hands are dry. And you are the one who noticed. Nobody else who rang that day gets that far.', do: 'nod', shot: 'close' },
      pencil: { who: 'b', say: 'I talked for nine minutes. The person at the door has gone home.', do: 'laugh', shot: 'close' },
      click: { who: 'b', say: 'Click. I was gone at "from".', do: 'phone', shot: 'close' },
      drip: { who: 'b', say: 'Now it has fallen into the sink. But I was laughing, and I will find you again.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Sell the smaller one', flag: 'small' }, nodes: {
      q: { who: 'a', say: 'It is the twenty-ninth. You are one contract short. One customer would sign the big package today. You know that the small one is enough for them. They do not know it. And now?', do: 'lean', shot: 'close', options: [
        { text: 'I sell them the small one and tell them why. In a year they send me three others.', tone: 'honest', add: { fit: 6, craft: 5 }, sets: 'small', then: 'ham' },
        { text: 'The small one. And I tell you today that I will be short. Not on the thirtieth at six.', tone: 'bold', add: { nerve: 8, fit: 2 }, sets: 'small', then: 'short' },
        { text: 'The big one. They will grow into it.', tone: 'bluff', add: { fit: -6, craft: -2, nerve: 1 }, then: 'grow' },
        { text: 'What if we simply call the small one "the big one"?', tone: 'funny', add: { fit: 3, craft: -2 }, sets: 'laughed', then: 'call' }] },
      ham: { who: 'a', say: 'Mine sent me five, and a ham. For the ham there was no field in the system.', do: 'laugh', shot: 'close' },
      short: { who: 'b', say: 'Clever. On the twenty-ninth one can talk to {a}. On the thirtieth we put {aHim} by the window and speak softly.', do: 'nod', shot: 'two' },
      grow: { who: 'b', say: 'My aunt used to buy me trousers like that. I am still waiting.', do: 'coffee', shot: 'close' },
      call: { who: 'a', say: 'Say that quietly. In marketing they would do it.', do: 'think', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'Monday, nine o\'clock. Five names, and time for two calls before the meeting. I know people who would start with the nicest one. Which two?', do: 'point', shot: 'board', task: { kind: 'pick', ask: 'Which two do you ring first?', items: ['Loaded a brochure from our website two years ago', 'Asked for the price on Friday, and may sign', 'Pressed "like" under our summer party', 'Wrote in January: "Please never ring again"', 'Contract with somebody else ends in five weeks'], right: [1, 4], count: 2, good: { add: { craft: 9, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'One has a question, and the other one has a date. The one with the "like" is my cousin, by the way.', do: 'laugh', shot: 'close' },
      ok: { who: 'a', say: 'One of the two. The other one was rung at half past nine by somebody else. We know who. We know the ringtone.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'At least one of those is only a friendly conversation. Look for two people who need something soon: one has a question, and one has a deadline.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'First meeting, half an hour. Four things have to happen in it. Most people begin with the wrong one, and then talk for twenty-five minutes. Which order?', do: 'write', shot: 'board', task: { kind: 'order', ask: 'From the first minute to the last', items: ['Say what it costs', 'Show the one thing that helps with it', 'Agree who does what, and by which day', 'Ask what goes wrong today, and what that costs'], right: [3, 1, 0, 2], good: { add: { craft: 9, fit: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'a', say: 'First their trouble, then our thing, then the price, then a day. If you do it well, they talk for twenty minutes and say that you are good at explaining.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Nearly, two steps have changed places. Ask, show, price, and then a day. A price sounds high for as long as nobody has said what the trouble costs.', do: 'lean', shot: 'close' },
      no: { who: 'b', say: 'You have answered. Beautifully. Now we only need to find out the question.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'This is a mail after a very good meeting. Friendly, short, no mistakes. And one line in it has cost us two thousand euros. Which one?', do: 'point', shot: 'screen', seconds: 40, task: { kind: 'spot', ask: 'Which line was expensive?', lines: ['Dear Ms Serra,', 'thank you for the hour this morning.', 'The Monday lists cost you half a day, you said.', 'I attach one page on how we would shorten that.', 'The price for your eleven people is on it, too.', 'We know it is a lot, so we can surely do something.', 'I will ring you on Thursday at ten, as agreed.', 'If you need me before, this is my own number.', 'Kind regards'], right: 5, near: [4], good: { add: { craft: 9, nerve: 2 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'Nobody had complained! Somebody gave a discount to a silence. I may say that, it was me.', do: 'laugh', shot: 'close' },
      near: { who: 'a', say: 'No, a price may stand there. It may stand there quite calmly. Look at what the next line does to it.', do: 'point', shot: 'close' },
      no: { who: 'b', say: 'That line is all right. The expensive one is "we can surely do something". She had not even asked.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'We sell something for a hundred. Eighty of that is cost, twenty is left for us. The customer wants ten per cent off. How much more do we have to sell so that we earn the same?', do: 'write', shot: 'two', task: { kind: 'slider', ask: 'We have to sell this much more', min: 0, max: 150, step: 10, start: 0, unit: ' %', best: [100, 100], fair: [80, 120], faces: [{ to: 10, do: 'nod', say: '"Ten for ten," says the customer. "Sounds fair."' }, { to: 60, do: 'think', say: '{B} is looking for something on the ceiling.' }, { to: 120, do: 'frown', say: '{A} is thinking of all the discounts of last year.' }, { to: 150, do: 'laugh', say: '"Then we need more chairs."' }], good: { add: { craft: 9, nerve: 2 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'ok' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'a', say: 'Double. Ten off the price is half of what is ours. I would like to have that printed on the telephones.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Close. Of the twenty, ten are left. So everything twice. One says "ten per cent" so easily.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'Of our twenty, ten are left. So we have to sell twice as much. I needed three years and a very quiet accountant for that.', do: 'coffee', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'b', say: 'I am the customer. "The others are thirty per cent cheaper. Here is their offer. Yes or no? I am already putting my coat on."', do: 'stand', shot: 'over', seconds: 13, options: [
        { text: 'If it is the same, take theirs. Shall we lay them side by side, line by line? Two minutes.', tone: 'bold', add: { nerve: 7, craft: 4 }, sets: 'stood', then: 'side' },
        { text: 'It can cost less. Then there is less in it. Which part can you do without?', tone: 'honest', add: { craft: 7, nerve: 4 }, sets: 'stood', then: 'part' },
        { text: 'Thirty is difficult. I could do twenty-five.', tone: 'safe', add: { nerve: -9 }, then: 'swallow' },
        { text: 'Lovely coat. Was there a cheaper one?', tone: 'funny', add: { fit: 4, nerve: 4 }, sets: 'laughed', then: 'coat' }] },
      side: { who: 'b', say: 'The coat stays on. But I am sitting. ... In theirs, line four is missing. How did you know that?', do: 'sit think', shot: 'close' },
      part: { who: 'b', say: 'None of it. ... That was mean. That was very good.', do: 'laugh', shot: 'close' },
      swallow: { who: 'a', say: 'Two seconds. The last candidate at least swallowed first.', do: 'frown', shot: 'close' },
      coat: { who: 'b', say: 'There was. It had no pockets. ... Oh, I see. All right. I see.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: '{Customer} on the telephone: "The person before you promised us the first year free." Nothing is in writing. The person before you now sells boats. They are waiting.', do: 'phone', shot: 'close', seconds: 14, options: [
        { text: 'I believe that it was said. A year I cannot give you. By seven tonight I will ring and say what I can.', tone: 'honest', add: { fit: 5, nerve: 5 }, then: 'seven' },
        { text: 'A free year is not possible. What is possible we write down now, and from today it is on paper.', tone: 'bold', add: { nerve: 8, craft: 3 }, sets: 'stood', then: 'paper' },
        { text: 'If it was promised, it was promised. One year free.', tone: 'safe', add: { nerve: -8, fit: 1 }, then: 'free' },
        { text: 'Did you get a boat, too?', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'boat' }] },
      seven: { who: 'a', say: 'And at seven the telephone rang. The year they have forgotten since then. The seven o\'clock they still tell people about.', do: 'nod', shot: 'close' },
      paper: { who: 'b', say: 'Paper! I have waited so long for somebody who likes paper. The one with the boats used to write on beer mats.', do: 'laugh', shot: 'close' },
      free: { who: 'b', say: 'By Friday six more had remembered the same promise. It must have been a very full bar.', do: 'coffee', shot: 'close' },
      boat: { who: 'a', say: 'They laughed. Then they asked what the boats cost. Business is going well there, I hear. Better than here.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'I have hung up the list for the month. You are last. The whole room has seen it. What I do not know: your telephone numbers come from a trade fair nine years ago. Say something.', do: 'stand point', shot: 'board', seconds: 15, options: [
        { text: 'Give me the numbers of whoever is first, for one week. Then hang it up again.', tone: 'bold', add: { nerve: 9, craft: 2 }, sets: 'stood', then: 'week' },
        { text: 'I am last, that is true. Here is my list, half of it is dead. And next time: first me, then the wall.', tone: 'honest', add: { nerve: 7, fit: 4 }, sets: 'stood', then: 'wall' },
        { text: 'Then I shall just have to ring more people.', tone: 'safe', add: { nerve: -8 }, then: 'more' },
        { text: 'Somebody has to hold up the list from below.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'below' }] },
      week: { who: 'b', say: 'Those are mine! ... One week. But be careful with them. I know the names of all their dogs.', do: 'frown', shot: 'close' },
      wall: { who: 'a', say: 'First you, then the wall. ... Yes. That was not my best morning.', do: 'think', shot: 'close' },
      more: { who: 'b', say: 'Twice as many numbers that do not exist. The voice that says "this number is not in service" will soon say hello to you.', do: 'coffee', shot: 'close' },
      below: { who: 'a', say: 'Say that again when they are all here. They could do with it. So could I.', do: 'laugh', shot: 'close' } } },
  ],
};
