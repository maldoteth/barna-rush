// People: HR, hiring, labour relations, the office. Diplomats who know everything and say half of it. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'people specialist',
  ask: [
    { nodes: {
      q: { who: 'b', say: 'Two people in one room have not spoken since spring. It is about the window: open or shut. Both are good. Both come to you, one after the other, and both say: "Please do not tell anybody that I was here."', do: 'lean', shot: 'over', options: [
        { text: 'I ask each of them what the other one is good at. After that the window is smaller.', tone: 'honest', add: { fit: 6, craft: 5 }, then: 'good' },
        { text: 'Both in one room, twenty minutes, with me. Not about the window. About what happened in spring.', tone: 'bold', add: { nerve: 7, craft: 3 }, then: 'spring' },
        { text: 'I send round the rules for airing the rooms.', tone: 'safe', add: { craft: -6, fit: -2 }, then: 'rules' },
        { text: 'I have the window taken out. Then it belongs to nobody.', tone: 'funny', add: { fit: 5, craft: -1 }, sets: 'laughed', then: 'out' }] },
      good: { who: 'b', say: 'They both said the same: "The only one here who answers when you ask something." I had to look at my shoes for a moment.', do: 'nod', shot: 'close' },
      spring: { who: 'a', say: 'It was a mail in capital letters. About a parking space. The window only happened to be there.', do: 'think', shot: 'close' },
      rules: { who: 'b', say: 'They exist. Four pages. In the end the two did agree on something: neither had read them.', do: 'coffee', shot: 'close' },
      out: { who: 'a', say: 'The caretaker would do it, too. He has been waiting all his life for a clear instruction.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Give bad news in person', flag: 'news' }, nodes: {
      q: { who: 'a', say: 'You have to say no to a candidate. Second out of a hundred and forty. This morning a very kind mail came: "I only wanted to ask how it looks." What do you do?', do: 'phone', shot: 'close', options: [
        { text: 'I ring today. I say no, I say "second", and I name the one thing that the first had more of.', tone: 'honest', add: { fit: 7, craft: 4 }, sets: 'news', then: 'ring' },
        { text: 'I ring, and ask if I may ring again when the next place is free. And I put that in my calendar.', tone: 'bold', add: { craft: 6, nerve: 4 }, sets: 'news', then: 'calendar' },
        { text: 'I send the usual letter. "We received many excellent applications."', tone: 'safe', add: { fit: -6, nerve: -2 }, then: 'letter' },
        { text: 'I wait. Perhaps the first one says no.', tone: 'bluff', add: { fit: -4, nerve: -3, craft: 1 }, then: 'wait' }] },
      ring: { who: 'a', say: 'I once rang somebody like that. A long silence, and then: "Thank you. Now I can plan my week." It was {b}. I rang again in autumn.', do: 'nod', shot: 'two' },
      calendar: { who: 'b', say: 'In the calendar! Everybody says "we will keep your file". Nobody ever says where.', do: 'write', shot: 'close' },
      letter: { who: 'b', say: 'I have a whole folder of those, from before. All of them wished me every success. Not one had my name right.', do: 'coffee', shot: 'close' },
      wait: { who: 'a', say: 'Perhaps. And after three weeks of silence you ring with good news. Listen carefully to that "Oh, hello".', do: 'think', shot: 'close' } } },
    { goal: { text: 'Take a beautiful sentence off the wall', flag: 'family' }, nodes: {
      q: { who: 'b', say: 'We are cleaning up the page for applicants. One sentence has been there since the beginning: "We are like a family." {A} loves it. I have to decide. Help me.', do: 'write', shot: 'two', options: [
        { text: 'Out. A family has no contract, no holidays and no notice period. We owe people all three.', tone: 'bold', add: { nerve: 8, craft: 3 }, sets: 'family', then: 'out' },
        { text: 'Ask five people here what they would tell a friend about this place. The best answer goes up.', tone: 'honest', add: { craft: 7, fit: 4 }, sets: 'family', then: 'friend' },
        { text: 'It can stay. It sounds warm.', tone: 'safe', add: { craft: -4, nerve: -4 }, then: 'warm' },
        { text: 'It can stay, if it also says who does the washing-up.', tone: 'funny', add: { fit: 6, nerve: 1 }, sets: 'laughed', then: 'dishes' }] },
      out: { who: 'a', say: 'Mine had a notice period. It was called "until the coffee". ... All right. Take it down.', do: 'laugh', shot: 'close' },
      friend: { who: 'b', say: 'I did ask one. "It is loud, but if you are stuck, somebody comes." I would apply tomorrow.', do: 'nod', shot: 'close' },
      warm: { who: 'b', say: 'So does soup. But nobody signs a contract with it.', do: 'coffee', shot: 'close' },
      dishes: { who: 'a', say: 'There is a list for that. It has always hung there, and it has always had the same name on it.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Our best team lead comes to you: "More money for Pau, or Pau goes." You look it up. Two others do the same work as Pau, and they already earn less. What now?', do: 'think', shot: 'over', options: [
        { text: 'Then the topic is not Pau, it is the other two. I put all three salaries side by side and we begin there.', tone: 'honest', add: { craft: 8, nerve: 3 }, then: 'three' },
        { text: 'I talk to Pau first. Many who "go" want something else, and nobody has asked them.', tone: 'bold', add: { craft: 5, nerve: 3, fit: 3 }, sets: 'asked', then: 'pau' },
        { text: 'I give Pau the money, and ask everybody to keep quiet about it.', tone: 'safe', add: { craft: -6, nerve: -3 }, then: 'quiet' },
        { text: 'We swap the three payslips for a month and see who shouts.', tone: 'funny', add: { fit: 4, craft: -3 }, sets: 'laughed', then: 'swap' }] },
      three: { who: 'b', say: 'Side by side. It is astonishing how loud a table with three rows can be.', do: 'nod', shot: 'close' },
      pau: { who: 'a', say: 'Pau wanted to sit away from the printer. We moved one desk and one plant. That was three years ago.', do: 'laugh', shot: 'close' },
      quiet: { who: 'b', say: 'Quiet! In this house a payslip is faster than the lift.', do: 'coffee', shot: 'close' },
      swap: { who: 'a', say: 'Do not say that in front of {b}. {BHe} is already thinking about how.', do: 'laugh', shot: 'two' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'This letter goes out in ten minutes. Three of us have read it, and all three said: "Lovely." One line would have cost us a very unpleasant first payday. Find it.', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line must not go out like this?', lines: ['We are very glad that you are coming to us!', 'You begin on 1 March, as a technician.', 'The contract is permanent.', 'You earn 30,000 euros a year, in 12 payments.', 'That makes 2,050 euros gross a month.', 'You work 40 hours a week.', 'You have 23 working days of holiday a year.', 'Lunch on the first day is on us.', 'Until soon!'], right: 4, near: [3], good: { add: { craft: 9 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'near' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'Thirty thousand by twelve is two thousand five hundred. Two digits had changed places. One does not notice that when one is glad.', do: 'nod', shot: 'close' },
      near: { who: 'a', say: 'That is where it begins, yes. That line is right. Now divide it by twelve, and read on.', do: 'write', shot: 'close' },
      no: { who: 'b', say: 'That one is true, I checked it. Take the thirty thousand and divide by twelve. It ought to say two thousand five hundred.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Somebody new is coming. Most people decide in the first week whether they will stay, and they do not tell us. Four things. In which order?', do: 'write', shot: 'board', task: { kind: 'order', ask: 'From the evening before to Friday', items: ['Somebody waits at the door and knows the name', 'Ask: "What did you find strange here?"', 'Try out the laptop and the key yourself', 'Hand over a first small task that is really needed'], right: [2, 0, 3, 1], good: { add: { craft: 7, fit: 4 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -5, fit: -2 }, then: 'no' } } },
      yes: { who: 'a', say: 'And do write down what they say on Friday. After a month nobody finds anything strange any more. I miss that about myself.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Nearly, two of them have changed places. The key, the door, the task, the question. We had one who got the question first. The answer was: "The key."', do: 'laugh', shot: 'close' },
      no: { who: 'a', say: 'Before anybody can find us strange, they have to get in. We forgot that once. It was raining.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Before ten o\'clock three people have stood in my door. All three said: "Have you got a minute?" It was never a minute. What does each of them get?', do: 'point', shot: 'board', task: { kind: 'match', ask: 'What do you do with it?', left: ['"My payslip is wrong"', '"My boss shouts at me"', '"I would like to learn something new"'], right: ['Close the door and listen, today', 'Make a plan together, this quarter', 'Put it right before the next payday', 'Send round a questionnaire'], pairs: [2, 0, 1], good: { add: { craft: 8, fit: 2 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -6, fit: -1 }, then: 'no' } } },
      yes: { who: 'b', say: 'One needs a sum, one needs a door, and one needs a calendar. And I need a second coffee.', do: 'coffee', shot: 'close' },
      ok: { who: 'a', say: 'Two are right. Look at the third again, and imagine that it is you standing in the door.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'Listen to what hurts today. That one gets the closed door. The other two can stand a day in the calendar.', do: 'lean', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'We need two new people. Of four that we invite, one is right for us. And of those that we want, every second one says no. How many do we have to invite? I had said: "Three."', do: 'lean', shot: 'two', task: { kind: 'slider', ask: 'How many people do we invite?', min: 2, max: 30, step: 1, start: 3, unit: ' people', best: [16, 18], fair: [12, 22], faces: [{ to: 5, do: 'nod', say: '{A} likes that number. {B} does not.' }, { to: 11, do: 'think', say: '{B} makes a small movement with one hand: higher.' }, { to: 20, do: 'think', say: '{A} is opening the calendar, slowly.' }, { to: 30, do: 'frown', say: '"And when do we work?"' }], good: { add: { craft: 9 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'Two who say yes, so four that we want, so sixteen that we see. {A} said three. It was a cheerful three.', do: 'laugh', shot: 'two' },
      ok: { who: 'b', say: 'Close. Go backwards: two who come, four that we want, sixteen that we invite.', do: 'nod', shot: 'close' },
      no: { who: 'b', say: 'Go backwards. Two come, so we have to want four, so we have to see sixteen. That is why my throat is always sore.', do: 'coffee', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'a', say: 'Close the door, please. I want somebody out by Friday. Reason? There is no reason. I cannot stand the way they breathe in meetings.', do: 'stand frown', shot: 'close', seconds: 14, options: [
        { text: 'No. Breathing is not a reason. Tell me what they did, and on which day, and then we can talk.', tone: 'bold', add: { nerve: 9, craft: 3 }, sets: 'stood', then: 'day' },
        { text: 'Do they know that something bothers you? I will sit in with you. Half an hour, this week.', tone: 'honest', add: { fit: 5, craft: 4, nerve: 3 }, then: 'know' },
        { text: 'I will prepare the papers.', tone: 'safe', add: { nerve: -9, craft: -2 }, then: 'papers' },
        { text: 'Then let us move you. You could breathe on another floor.', tone: 'funny', add: { nerve: 5, fit: 3 }, sets: 'laughed', then: 'move' }] },
      day: { who: 'a', say: 'There is no day. ... It is a very loud breath. ... No. All right. There is no day.', do: 'sit think', shot: 'close' },
      know: { who: 'b', say: '"Do they know?" Look at that face. I see that face twice a month. They never know.', do: 'nod', shot: 'two' },
      papers: { who: 'b', say: 'And in front of the judge somebody asks for the reason. Judges are good at that. It is almost all they do.', do: 'frown', shot: 'close' },
      move: { who: 'a', say: 'Which floor? The one with the terrace? ... You are dangerous.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Nine o\'clock. At the reception somebody stands with a plant and a cardboard box, beaming: "I start today!" Nobody told you. The one who hired them is in an aeroplane.', do: 'stand', shot: 'over', seconds: 13, options: [
        { text: '"Welcome! We are not ready, and that is our fault. Coffee first, then we build your desk together."', tone: 'honest', add: { fit: 8, craft: 3 }, then: 'build' },
        { text: 'I give them my desk and sit down in the corridor with my telephone until it is sorted out.', tone: 'bold', add: { nerve: 6, fit: 4 }, then: 'corridor' },
        { text: '"There must be some mistake. Could you come back on Monday?"', tone: 'safe', add: { fit: -8, nerve: -1 }, then: 'monday' },
        { text: '"Me too! Do you know where everything is?"', tone: 'funny', add: { fit: 4, craft: -1 }, sets: 'laughed', then: 'metoo' }] },
      build: { who: 'b', say: 'That was my own first day. The plant is still alive. It has a better place than I have.', do: 'laugh', shot: 'close' },
      corridor: { who: 'a', say: 'From the corridor it takes a quarter of an hour. Everybody has to climb over you. From a desk it takes a week.', do: 'nod', shot: 'close' },
      monday: { who: 'b', say: 'With the box. On the metro. With the plant. No.', do: 'frown', shot: 'close' },
      metoo: { who: 'a', say: 'Then there would be two of you, looking for the toilet together. Friendships have begun like that.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'It is six minutes past eight. At four minutes past, the list with all the salaries went out to the entire company. From your address. I can hear doors.', do: 'phone', shot: 'close', seconds: 12, options: [
        { text: 'I call it back, ring data protection, and at half past eight I tell everybody that it was me.', tone: 'honest', add: { craft: 8, nerve: 4 }, then: 'me' },
        { text: 'It is out. Then today we explain every number on it. What we cannot explain, we change.', tone: 'bold', add: { nerve: 8, craft: 2 }, sets: 'stood', then: 'explain' },
        { text: 'I write: "Please delete without reading."', tone: 'safe', add: { craft: -5, nerve: -3 }, then: 'delete' },
        { text: 'I say that it was the computer.', tone: 'bluff', add: { fit: -5, nerve: -4 }, then: 'computer' }] },
      me: { who: 'a', say: '"It was me." After that sentence it is quieter in the corridor. Not quiet. Quieter.', do: 'nod', shot: 'close' },
      explain: { who: 'b', say: 'There would be three that we cannot explain. I know which ones. I have been waiting for somebody to ask.', do: 'think', shot: 'close' },
      delete: { who: 'b', say: 'That would be the most carefully read list in the history of {firm}.', do: 'laugh', shot: 'close' },
      computer: { who: 'a', say: 'The computer has your initials, then. And your friendly greeting.', do: 'frown', shot: 'close' } } },
  ],
};
