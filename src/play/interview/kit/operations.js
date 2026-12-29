// Operations: logistics, processes, planning, shop and office running. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'operations manager',
  ask: [
    { goal: { text: 'Get the knowledge out of one head', flag: 'single' }, nodes: {
      q: { who: 'b', say: 'My fear is this. One of us knows how everything works: who to ring, where the keys are, which list is the true one. Tomorrow that person goes to Menorca for two weeks. What do you do today?', do: 'lean', shot: 'over', options: [
        { text: 'Sit beside them for an hour and write down what people ask them. Not what they do. What people ask.', tone: 'honest', add: { craft: 8, fit: 3 }, sets: 'single', then: 'hour' },
        { text: 'Send them off a day early. Whatever breaks while they can still answer goes on the list.', tone: 'bold', add: { nerve: 6, craft: 4 }, sets: 'single', then: 'early' },
        { text: 'Ask them to leave their phone on, just in case.', tone: 'safe', add: { craft: -5, fit: -4 }, then: 'phone' },
        { text: 'Hide the passport.', tone: 'funny', add: { fit: 5, craft: -2 }, sets: 'laughed', then: 'passport' }] },
      hour: { who: 'b', say: 'Nineteen questions in one hour. Four of them were: "Is it normal that it makes that noise?"', do: 'laugh', shot: 'close' },
      early: { who: 'a', say: 'We did that once by accident, thanks to Rodalies. By noon we had found two passwords, and a plant that one person had been watering for all of us.', do: 'nod', shot: 'close' },
      phone: { who: 'b', say: 'Last year it was on. In a kayak. The last thing we heard was "wait".', do: 'coffee', shot: 'close' },
      passport: { who: 'a', say: 'For Menorca one does not need a passport. I have looked into it.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Monday, nine o\'clock. Three people come to me because {mishap}. Each of them has already solved it. Each in a different way. What now?', do: 'think', shot: 'close', options: [
        { text: 'Thank all three, choose one way, write it down. One middling rule is better than three good ones.', tone: 'honest', add: { craft: 9 }, then: 'one' },
        { text: 'Three on a Monday means that it is old. I ask who had it last week and said nothing.', tone: 'bold', add: { craft: 6, nerve: 4 }, sets: 'asked', then: 'old' },
        { text: 'Call a meeting with everybody involved.', tone: 'safe', add: { craft: -5, fit: -3 }, then: 'meeting' },
        { text: 'Let them fight it out. The winner writes the manual.', tone: 'funny', add: { fit: 5, craft: -1 }, sets: 'laughed', then: 'fight' }] },
      one: { who: 'b', say: 'Here the middling one won. It has been on the wall for two years. Nobody loves it, and everybody does it.', do: 'nod', shot: 'close' },
      old: { who: 'b', say: 'Since February. There was a yellow note about it on somebody\'s screen. Under another yellow note.', do: 'laugh', shot: 'close' },
      meeting: { who: 'a', say: 'We had that meeting. Afterwards there were four ways.', do: 'think', shot: 'close' },
      fight: { who: 'b', say: 'Then it will be the one who owns the label printer. It is always the one who owns the label printer.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'You may put one number on the wall here. Only one. From then on people will work for that number, whether you like it or not. Which one?', do: 'point', shot: 'board', options: [
        { text: 'How often we kept our word to {customers}. The thing we said, on the day we said.', tone: 'honest', add: { craft: 8, fit: 2 }, then: 'kept' },
        { text: 'How often something had to be done twice. Nobody will like it. That is why.', tone: 'bold', add: { craft: 5, nerve: 6 }, then: 'twice' },
        { text: 'How many tasks we finish in a day.', tone: 'safe', add: { craft: -6 }, then: 'tasks' },
        { text: 'How often a day somebody shouts: "Who has got the scissors?"', tone: 'funny', add: { fit: 6, craft: 1 }, sets: 'laughed', then: 'scissors' }] },
      kept: { who: 'a', say: 'We began at seventy-one per cent. Within an hour somebody asked whether we really needed that wall.', do: 'nod', shot: 'close' },
      twice: { who: 'b', say: 'I counted that for a week, in secret. Then I lost the list and had to begin again. So: one more.', do: 'laugh', shot: 'close' },
      tasks: { who: 'b', say: 'We tried that. People cut their tasks in half. We had never been so busy, and nothing left the building.', do: 'coffee', shot: 'close' },
      scissors: { who: 'a', say: 'I bought ten pairs in spring. Go on, ask me how many there are.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'A supplier is late for the third time. Lovely people. At Christmas they send us a basket. What do you say to them?', do: 'phone', shot: 'over', options: [
        { text: 'I ask what happens on their side before it is late. Perhaps our order always comes at five to six.', tone: 'honest', add: { craft: 7, fit: 4 }, sets: 'asked', then: 'side' },
        { text: 'That half of the next order goes to somebody else. And they hear it from me, not from the driver.', tone: 'bold', add: { nerve: 8, craft: 2 }, sets: 'stood', then: 'half' },
        { text: 'That we very much hope for an improvement.', tone: 'safe', add: { nerve: -7 }, then: 'hope' },
        { text: 'That the basket was on time. So they do know how.', tone: 'funny', add: { fit: 4, nerve: 4 }, sets: 'laughed', then: 'basket' }] },
      side: { who: 'b', say: 'Seven minutes past six. I looked it up after I had shouted. My second call was much shorter.', do: 'nod', shot: 'close' },
      half: { who: 'a', say: 'Ours did hear it from the driver. The driver enjoyed that very much.', do: 'think', shot: 'close' },
      hope: { who: 'b', say: 'They hope so, too. We have been hoping together for a year now. It has become quite a warm relationship.', do: 'coffee', shot: 'close' },
      basket: { who: 'a', say: 'The twentieth of December, ten sharp, with turrón. I had never seen it like that. {B}, ring them.', do: 'laugh', shot: 'two' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'a', say: 'We move to another office in two months. Forty people, one lift. On the Monday after, {customers} will ring as if nothing had happened. What comes first?', do: 'write', shot: 'board', task: { kind: 'order', ask: 'First thing first', items: ['Carry the desks up in the lift', 'Order the internet, it takes six weeks', 'Give back the keys of the old office', 'Write on every box which room it goes to'], right: [1, 3, 0, 2], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'Line, labels, lift, keys. Last time we gave the keys back first. The server was still inside, and it was still running, very faithfully.', do: 'laugh', shot: 'close' },
      ok: { who: 'b', say: 'Nearly. Last time we had forty boxes, and on every one of them it said "Various".', do: 'coffee', shot: 'close' },
      no: { who: 'a', say: 'Then the desks look beautiful on Monday, and it is very quiet. Whatever takes longest has to begin first. Here that is the internet.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Our two printers cost more than the plants, the fruit and the window cleaner together. We print six hundred pages a month. This is the contract. Which line is it?', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line costs us the money?', lines: ['Two printers, 39 euros a month each', 'Repairs within two working days, free', 'Toner is included and comes by post', 'Each page: 2 cents', 'At least 5,000 pages a month are charged', 'Invoice on the last day of the month', 'Either side may leave with 60 days notice'], right: 4, near: [3], good: { add: { craft: 10, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'Every month we pay for four thousand four hundred pages that stay white. I sometimes think of them.', do: 'nod', shot: 'close' },
      near: { who: 'b', say: 'The two cents are honest. But look at the line below, how many pages they are multiplied by.', do: 'point', shot: 'close' },
      no: { who: 'a', say: 'That one is harmless. It is the five thousand pages. I read past it, too, and I had the pen in my hand.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Strike on the metro. Half of us cannot get here. There are five jobs on the table, and hands for two. Which two cannot wait until tomorrow?', do: 'stand', shot: 'board', task: { kind: 'pick', ask: 'Which two today?', items: ['Finish the monthly report a week early', 'Pay the wages, the bank closes at two', 'Compare prices for a cheaper supplier', 'Prepare the desk for somebody who starts in May', 'Help the customers who are stuck right now'], right: [1, 4], count: 2, good: { add: { craft: 9, nerve: 2 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'half' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'a', say: 'People who are stuck, and people who want to be paid. All the rest can bear to be ignored for a day.', do: 'nod', shot: 'close' },
      half: { who: 'b', say: 'One of them. The other one rang me at home, forty times. It turned out that everybody has my number.', do: 'phone', shot: 'close' },
      no: { who: 'b', say: 'All useful, all next week. Meanwhile somebody is stuck, and forty people are looking at their bank account.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'On a day when nothing goes wrong, this team gets a hundred things done. How many do you put on the plan for tomorrow? Slide it. I shall look at you while you do.', do: 'lean', shot: 'two', task: { kind: 'slider', ask: 'Things planned for tomorrow', min: 40, max: 130, step: 5, start: 100, unit: ' things', best: [75, 85], fair: [65, 90], faces: [{ to: 60, do: 'frown', say: '{A} hears somebody yawn.' }, { to: 85, do: 'nod', say: '{B} puts the pen down.' }, { to: 100, do: 'think', say: '"And if one of them is late?"' }, { to: 130, do: 'laugh', say: '{B} is looking for {bHis} jacket.' }], good: { add: { craft: 9, fit: 2 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'hm' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'About eighty. The other twenty come by themselves, at half past three, without an appointment.', do: 'nod', shot: 'close' },
      hm: { who: 'b', say: 'It could work. Something always goes wrong here, but we never know its size.', do: 'coffee', shot: 'close' },
      no: { who: 'a', say: 'There has been one day when nothing went wrong. We were closed. Leave about a fifth free, for whatever turns up.', do: 'think', shot: 'close' } } },
  ],
  push: [
    { goal: { text: 'Name an hour, not a "maybe"', flag: 'hour' }, nodes: {
      q: { who: 'a', say: 'Somebody from sales has just promised {customer} that it will be done tomorrow morning. It is five in the afternoon. Your people are at the door with their coats on. And?', do: 'stand point', shot: 'close', seconds: 15, options: [
        { text: 'The coats stay on. I ring {customer} myself and say when it will really be done, with the hour.', tone: 'bold', add: { nerve: 8, craft: 3 }, sets: ['stood', 'hour'], then: 'coats' },
        { text: 'I ask who would like to stay, and I say what they get for it. If nobody would, it is Thursday at ten.', tone: 'honest', add: { fit: 6, nerve: 4 }, sets: 'hour', then: 'stay' },
        { text: 'I ask everybody to take their coats off again.', tone: 'safe', add: { fit: -6, nerve: -3 }, then: 'off' },
        { text: 'I take the coat of the person who promised it.', tone: 'funny', add: { fit: 4, nerve: 4 }, sets: 'laughed', then: 'theirs' }] },
      coats: { who: 'a', say: 'With the hour. I once waited for a washing machine "in the course of the day". I know every crack in that ceiling.', do: 'nod', shot: 'close' },
      stay: { who: 'b', say: 'Two stayed, for a pizza and a free morning. The pizza was my idea. The free morning was theirs.', do: 'laugh', shot: 'close' },
      off: { who: 'b', say: 'They did. Slowly. You have never heard twelve zips sound like that.', do: 'frown', shot: 'close' },
      theirs: { who: 'b', say: 'The yellow one, on the left. They are already downstairs, without it. They knew.', do: 'point laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Your list says forty laptops. I have just counted them: thirty-seven. The auditor is sitting next door with a biscuit. What do I say?', do: 'frown', shot: 'close', seconds: 14, options: [
        { text: 'Thirty-seven. And that by tonight I know where the three are, or say that I do not.', tone: 'honest', add: { craft: 7, fit: 4 }, then: 'tonight' },
        { text: 'Nothing. I go in. It is my list, so it should be my face.', tone: 'bold', add: { nerve: 9 }, sets: 'stood', then: 'face' },
        { text: 'Forty. They will turn up.', tone: 'bluff', add: { craft: -5, fit: -4 }, then: 'forty' },
        { text: 'First tell me how many biscuits are left.', tone: 'funny', add: { fit: 5, craft: -1 }, sets: 'laughed', then: 'biscuits' }] },
      tonight: { who: 'b', say: 'One was in a drawer, one was in Girona, and the third has been holding up my screen since autumn.', do: 'laugh', shot: 'close' },
      face: { who: 'a', say: 'Good. If you tell it, it is a mistake. If they find it, it is a chapter.', do: 'nod', shot: 'close' },
      forty: { who: 'b', say: 'The auditor has legs. The auditor went past the shelf on the way to the toilet.', do: 'think', shot: 'close' },
      biscuits: { who: 'a', say: 'Four. On the list there are six. ... We should not let anybody look at our lists today.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'I walked through at ten and saw two of your people standing around. Just standing. And you want to hire one more? Explain that to me.', do: 'frown', shot: 'close', seconds: 14, options: [
        { text: 'They were waiting for a signature. Yours. Since Wednesday.', tone: 'bold', add: { nerve: 9, craft: 2 }, sets: 'stood', then: 'signature' },
        { text: 'Come again at four, then nobody is standing. I have to plan for four o\'clock, not for ten.', tone: 'honest', add: { craft: 7, nerve: 3 }, then: 'four' },
        { text: 'I am sorry. It will not happen again.', tone: 'safe', add: { nerve: -8, fit: -1 }, then: 'again' },
        { text: 'One of them was me. I was thinking. I know what that looks like.', tone: 'funny', add: { fit: 5, nerve: 3 }, sets: 'laughed', then: 'thinking' }] },
      signature: { who: 'a', say: '... The blue folder? The blue folder is under my lunch. Give me a minute.', do: 'think', shot: 'close' },
      four: { who: 'b', say: 'At four {aHe} did come. Somebody pressed a box into {aHis} arms and said "third shelf". It was a good day for all of us.', do: 'laugh', shot: 'close' },
      again: { who: 'b', say: 'Since then they carry an empty box about when {aHe} comes. Always the same one. It has gone quite soft.', do: 'coffee', shot: 'close' },
      thinking: { who: 'a', say: 'And? Did anything come of it? ... No, I mean it. I should like to know.', do: 'lean', shot: 'close' } } },
  ],
};
