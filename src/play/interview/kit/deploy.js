// Solutions: onboarding, implementation, solutions engineering, presales. People who go to the customer and stay until it runs. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'implementation specialist',
  ask: [
    { goal: { text: 'Find the person who will really use it', flag: 'users' }, nodes: {
      q: { who: 'b', say: 'First day at a new customer. The director shakes your hand: "Everybody here is delighted!" Behind the director, somebody is slowly shaking their head. What do you do?', do: 'lean', shot: 'over', options: [
        { text: 'I thank the director, and at lunch I sit down beside the head that was shaking.', tone: 'honest', add: { craft: 8, fit: 4 }, sets: 'users', then: 'lunch' },
        { text: 'I ask out loud, in front of everybody: "What went wrong the last time?"', tone: 'bold', add: { nerve: 8, craft: 2 }, sets: 'users', then: 'last' },
        { text: 'I begin with the slides. They will come round.', tone: 'safe', add: { craft: -5, fit: -2 }, then: 'slides' },
        { text: 'I shake mine, too. Then at least we are two.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'two' }] },
      lunch: { who: 'b', say: 'Canteen, second table from the back. That is where I learnt that the old system had a nickname. And that ours already had one, too.', do: 'laugh', shot: 'close' },
      last: { who: 'a', say: 'First a silence, then four people at the same time. The director learnt more in that minute than in the whole tender.', do: 'nod', shot: 'close' },
      slides: { who: 'b', say: 'They did come round. Round the corner, to the lift, while I was showing the timeline.', do: 'coffee', shot: 'close' },
      two: { who: 'a', say: 'Careful, it is catching. In one building the porter was doing it by the end of the week.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Here in the office everything runs like a watch. At the customer: nothing. Same version, same settings. They say it is us, we say it is them. Where do you look first?', do: 'point', shot: 'board', options: [
        { text: 'Between the two. Their network, their permissions, their plugs. I ask somebody there to show me, not to tell me.', tone: 'honest', add: { craft: 9 }, then: 'between' },
        { text: 'In my own suitcase. What did I set up by hand here, and forget to write down?', tone: 'bold', add: { craft: 7, nerve: 3 }, then: 'suitcase' },
        { text: 'If it runs here, the problem is theirs.', tone: 'bluff', add: { craft: -6, fit: -3 }, then: 'theirs' },
        { text: 'I bring the customer to our office. It works here.', tone: 'funny', add: { fit: 4, craft: -3 }, sets: 'laughed', then: 'bring' }] },
      between: { who: 'b', say: 'It was a cleaning trolley. Every evening at seven somebody needed the socket. I carry a photograph of that trolley in my wallet.', do: 'nod', shot: 'close' },
      suitcase: { who: 'b', say: 'Step eleven. It is always step eleven, and the list has ten.', do: 'laugh', shot: 'close' },
      theirs: { who: 'a', say: 'A lovely sentence. The customer has one exactly like it.', do: 'think', shot: 'close' },
      bring: { who: 'b', say: 'We have done that. They liked the view and stayed for lunch. At their place it still did not work.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'I have a customer who has been "nearly live" since March. They know everything. But before they press a button, they ring me. How do you get out of there?', do: 'phone', shot: 'close', options: [
        { text: 'They press, I sit on my hands. Once with me beside them, once with me in the corridor, once without me.', tone: 'honest', add: { craft: 7, fit: 4 }, then: 'corridor' },
        { text: 'I agree on a date, and on one name over there who is allowed to decide. Then I really go.', tone: 'bold', add: { nerve: 7, craft: 3 }, then: 'date' },
        { text: 'I stay reachable, day and night. That is what service means.', tone: 'safe', add: { nerve: -6, craft: -1 }, then: 'day' },
        { text: 'I use their ringtone. Then they think that it is their own phone.', tone: 'funny', add: { fit: 5 }, sets: 'laughed', then: 'tone' }] },
      corridor: { who: 'b', say: 'The corridor is the hard part. I stood there and could hear them not pressing.', do: 'laugh', shot: 'close' },
      date: { who: 'a', say: 'They baked me a farewell cake once. And rang me while I was still on their stairs, with the plate.', do: 'laugh', shot: 'close' },
      day: { who: 'a', say: '{B} did that. Their number is now saved under "Family".', do: 'think', shot: 'two' },
      tone: { who: 'b', say: 'I would like to laugh. But I am writing it down.', do: 'write', shot: 'close' } } },
    { goal: { text: 'Say no to a special wish', flag: 'special' }, nodes: {
      q: { who: 'a', say: 'A big customer signs if we build one button, only for them. They are big, they are nice, and the button makes no sense. {B} has already drawn it. What now?', do: 'write', shot: 'two', options: [
        { text: 'I ask what they do in the minute after they press it. Usually the real wish is there.', tone: 'honest', add: { craft: 8, fit: 3 }, sets: 'special', then: 'after' },
        { text: 'No, with a reason, and with a date on which we look at it again.', tone: 'bold', add: { nerve: 8, craft: 2 }, sets: 'special', then: 'no' },
        { text: 'We build it. The customer is always right.', tone: 'safe', add: { craft: -4, nerve: -4 }, then: 'build' },
        { text: 'Give them the button. Nobody said that it has to be connected.', tone: 'funny', add: { fit: 5, craft: -2 }, sets: 'laughed', then: 'lift' }] },
      after: { who: 'b', say: 'They print a list. Then somebody downstairs types the list in again. ... I am putting my drawing away.', do: 'think', shot: 'close' },
      no: { who: 'a', say: 'With a reason they stay. Without one they go and ask {b}, and {b} can draw.', do: 'nod', shot: 'close' },
      build: { who: 'a', say: 'We have nineteen of those buttons. One of them opens a page that says "Hola Montse". Nobody dares to remove it.', do: 'coffee', shot: 'close' },
      lift: { who: 'b', say: 'Like the one in our lift that closes the doors. I press it every morning, and I feel better.', do: 'laugh', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'A customer changes over to us. The old system has run for sixteen years, and nobody remembers who built it. Four steps. In which order?', do: 'write', shot: 'board', task: { kind: 'order', ask: 'First thing first', items: ['Switch the old system off for good', 'Copy everything, and count: the same number on both sides?', 'Let three people work with the new one for a week', 'Everybody moves over; the old one can still be read'], right: [1, 2, 3, 0], good: { add: { craft: 9, nerve: 2 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'And the old one hums in its corner for another month. Nobody admits it, but they all go and say goodbye.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Nearly, two steps have changed places. Copy and count, three brave people, then everybody. And the old one goes last, when nobody looks for it any more.', do: 'coffee', shot: 'close' },
      no: { who: 'a', say: 'In that order, sixty people stand up at the same moment. I know the sound. It is mostly chairs.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'This list came from a customer last night, for the import. If I press the button now, somebody gets a terrible letter from the bank. Which line do you ring them about?', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line do you not import?', lines: ['no. ; name ; since ; euros a month', '012 ; Can Pau ; 2021-03-01 ; 49.00', '013 ; Hostal Mar ; 2021-03-14 ; 49.00', '014 ; Taller Roca ; ; 55.00', '015 ; Forn Vidal ; 2021-04-09 ; 55.00', '016 ; Bar Nou ; 2021-05-02 ; 4900', '017 ; Hotel Sol ; 2021-05-20 ; 120.00', '018 ; Garatge Pi ; 2021-06-11 ; 55.00'], right: 5, near: [3], good: { add: { craft: 10, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'A bar, four thousand nine hundred a month. Somebody lost a full stop. I have nothing against bars, but nobody owes one of them that much coffee.', do: 'laugh', shot: 'close' },
      near: { who: 'b', say: 'A date is missing, yes. That is a question for tomorrow. But look at the last column, that one is a question for tonight.', do: 'point', shot: 'close' },
      no: { who: 'b', say: 'That one is fine. Look at Bar Nou: forty-nine euros without the full stop. The machine reads what is written there, not what was meant.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Kick-off at a customer. Three good questions, and in the room only people who say: "Interesting, we will clarify that internally." Whom do you go and find?', do: 'point', shot: 'board', task: { kind: 'match', ask: 'Who at the customer can answer this?', left: ['"May it talk to our other programs?"', '"Are we allowed to store that?"', '"Does it help at seven in the morning?"'], right: ['Data protection', 'The early shift', 'The IT department', 'The director\'s driver'], pairs: [2, 0, 1], good: { add: { craft: 8, fit: 2 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'a', say: 'Three people on three floors. Not one of them had been invited to the kick-off.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Two of them could answer. The third was very friendly, knew nothing, and showed you the terrace.', do: 'coffee', shot: 'close' },
      no: { who: 'a', say: 'They will all answer you. That is the danger. Nobody says "not my department" to a guest.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Our own work takes six working days. We can only begin when they have signed. Their last three signatures took eight, ten and twelve days. What do you promise them today?', do: 'write', shot: 'two', task: { kind: 'slider', ask: '"In ... working days you are live."', min: 4, max: 40, step: 1, start: 4, unit: ' working days', best: [18, 22], fair: [16, 27], faces: [{ to: 8, do: 'laugh', say: 'The customer would be overjoyed. {B} would not.' }, { to: 15, do: 'think', say: '{B} is counting on {bHis} fingers.' }, { to: 27, do: 'nod', say: '{A} has stopped tapping with the pen.' }, { to: 40, do: 'frown', say: '"By then they will have a new director."' }], good: { add: { craft: 7, nerve: 4 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'ok' }, bad: { add: { craft: -5, nerve: -2 }, then: 'no' } } },
      yes: { who: 'b', say: 'Twelve for the slow signature, six for us, and a little air. You will be early. Nobody has ever complained to me about early.', do: 'nod', shot: 'close' },
      ok: { who: 'a', say: 'Possible. But look at their slowest signature, not at the one you would like, and then add our six.', do: 'lean', shot: 'close' },
      no: { who: 'b', say: 'Take their twelve on a bad day, our six, and a little air. A date is not a wish. I have it embroidered at home.', do: 'coffee', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'b', say: 'Seven in the evening, your train leaves at half past. You are already in your coat. The customer stands in the door: "Again: {mishap}! You are not going now, are you?"', do: 'stand', shot: 'close', seconds: 14, options: [
        { text: 'Can people work until tomorrow? If they can, I go. If not, I need a bocadillo.', tone: 'honest', add: { craft: 6, nerve: 3, fit: 2 }, then: 'work' },
        { text: 'I look for ten minutes, say what I know, and tell you when I will ring tomorrow. Then I run.', tone: 'bold', add: { nerve: 7, craft: 4 }, sets: 'stood', then: 'run' },
        { text: 'Of course not. I stay until it is perfect.', tone: 'safe', add: { nerve: -8 }, then: 'perfect' },
        { text: 'I am not going. My train is.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'train' }] },
      work: { who: 'a', say: 'Work or bocadillo. That is the whole manual. We needed forty pages for it.', do: 'laugh', shot: 'close' },
      run: { who: 'b', say: 'And you ring at nine, as you said. After that they let you go home at seven. It is like training a cat.', do: 'nod', shot: 'close' },
      perfect: { who: 'b', say: 'Then you live there now. They are kind people. They will give you a locker.', do: 'coffee', shot: 'close' },
      train: { who: 'a', say: 'Good. And while they are laughing, you look at the screen. That is two minutes won.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'You are in the taxi to a new customer. On page six of the contract you read that we will connect them to a program from 2004. Nobody told you. The signature is mine. Ring me. Now.', do: 'phone', shot: 'close', seconds: 15, options: [
        { text: 'I will not say in there that it is easy. I say what works on day one, and you tell them about page six.', tone: 'bold', add: { nerve: 8, fit: 1 }, sets: 'stood', then: 'six' },
        { text: 'Get me one hour with whoever looks after that program. Then you will have a date that is true.', tone: 'honest', add: { craft: 8, nerve: 2 }, then: 'hour' },
        { text: 'No problem. We will manage it somehow.', tone: 'safe', add: { nerve: -8, craft: -2 }, then: 'somehow' },
        { text: '2004? Then I will stop on the way and buy flowers for it.', tone: 'funny', add: { fit: 5, nerve: 2 }, sets: 'laughed', then: 'flowers' }] },
      six: { who: 'a', say: 'I am in a meeting. ... No, I am not. All right. Put me on the loudspeaker when you get to page six.', do: 'think', shot: 'close' },
      hour: { who: 'b', say: 'There is always one. He is called Quim, he sits next to the boiler, and he is delighted that somebody finally asks.', do: 'nod', shot: 'close' },
      somehow: { who: 'b', say: '"Somehow" is me. At night. With a manual in which the pictures are missing.', do: 'frown', shot: 'close' },
      flowers: { who: 'a', say: 'Do that. Give them to the person who still knows the password. I am serious.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'I am the customer. "Six weeks late! Your people have no idea!" You know that for four of the six you were waiting for my password. Everybody is looking at you. Well?', do: 'stand frown', shot: 'over', seconds: 13, options: [
        { text: 'Six weeks is too long, I agree. Two of them are ours. For the other four, let us find that password. Now.', tone: 'honest', add: { nerve: 7, craft: 4 }, sets: 'stood', then: 'now' },
        { text: 'I put the calendar on the table, our weeks blue, yours red, and say nothing.', tone: 'bold', add: { nerve: 8, fit: -1 }, sets: 'stood', then: 'colours' },
        { text: 'I am terribly sorry. It is all our fault.', tone: 'safe', add: { nerve: -8 }, then: 'fault' },
        { text: 'It is YOUR password that is missing!', tone: 'bluff', add: { fit: -7, nerve: 2 }, then: 'yours' }] },
      now: { who: 'b', say: 'It was on a yellow note under the keyboard. The director\'s keyboard. Nobody laughed until we were in the car.', do: 'laugh', shot: 'close' },
      colours: { who: 'a', say: 'A very quiet calendar. We got the next order, too. I think they wanted the calendar.', do: 'nod', shot: 'close' },
      fault: { who: 'a', say: 'Very polite. It is in their minutes now, word for word. And next to it, in pencil: "Discount?"', do: 'think', shot: 'close' },
      yours: { who: 'b', say: 'True, every word. We were never invited there again.', do: 'coffee', shot: 'close' } } },
  ],
};
