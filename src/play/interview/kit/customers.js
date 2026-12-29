// Customers: support, customer success, service, account care. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'customer adviser',
  ask: [
    { nodes: {
      q: { who: 'b', say: 'A message, all of it in capital letters. Somewhere in the middle there is a question. What is the first sentence of your answer?', do: 'write', shot: 'screen', options: [
        { text: 'The answer to the question. The apology comes second. People in capitals want to be done with us.', tone: 'honest', add: { craft: 8, fit: 2 }, then: 'answer' },
        { text: '"You are right, and I have already done this." But only if I have already done it.', tone: 'bold', add: { craft: 6, nerve: 4 }, then: 'done' },
        { text: '"We apologise for any inconvenience this may have caused."', tone: 'safe', add: { fit: -6, craft: -2 }, then: 'any' },
        { text: '"DEAR MR SOLER." So that he feels at home.', tone: 'funny', add: { fit: 6, craft: -2 }, sets: 'laughed', then: 'capitals' }] },
      answer: { who: 'b', say: 'He wrote back in small letters. One word: "Gracias." I have printed it out and I look at it when it rains.', do: 'nod', shot: 'close' },
      done: { who: 'a', say: 'Please, only if. We had somebody here who had always already done it. It took three of us a month to do it all.', do: 'think', shot: 'close' },
      any: { who: 'b', say: 'I have never seen that sentence make an inconvenience smaller. It only keeps it company.', do: 'coffee', shot: 'close' },
      capitals: { who: 'b', say: 'His key was stuck. He was the gentlest person of the whole week, and I had been afraid of him for two days.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Do not trust the silence', flag: 'quiet' }, nodes: {
      q: { who: 'a', say: 'I have a favourite customer. Pays on time, never complains, has not asked us one single thing since spring. Your favourite, too?', do: 'lean', shot: 'over', options: [
        { text: 'No, that is the one who worries me. I would ring today and ask what they last used us for.', tone: 'honest', add: { craft: 9, fit: 1 }, sets: ['quiet', 'asked'], then: 'ring' },
        { text: 'They have already left. They just have not told you yet. When does the contract end?', tone: 'bold', add: { craft: 6, nerve: 5 }, sets: 'quiet', then: 'left' },
        { text: 'Of course. No news is good news.', tone: 'safe', add: { craft: -8 }, then: 'news' },
        { text: 'I had a tortoise like that. In the end it was a stone.', tone: 'funny', add: { fit: 6, craft: 1 }, sets: ['quiet', 'laughed'], then: 'tortoise' }] },
      ring: { who: 'b', say: 'They had got stuck in April and were too polite to say so. We needed twenty minutes. Now they ring every week, and I have only myself to blame.', do: 'laugh', shot: 'close' },
      left: { who: 'a', say: 'On the thirty-first. ... Of this month. Excuse me, I have to write something on my hand.', do: 'write', shot: 'close' },
      news: { who: 'b', say: 'I used to say that about my boiler.', do: 'coffee', shot: 'close' },
      tortoise: { who: 'a', say: 'When did you notice? ... No, do not tell me. {B}, would you ring them, please? Now?', do: 'phone', shot: 'two' } } },
    { nodes: {
      q: { who: 'b', say: 'Somebody wants something that we cannot do. Not today, and not next year. How do you tell them?', do: 'think', shot: 'over', options: [
        { text: 'The no is in the first sentence. In the second I say who can do it, even if that is not us.', tone: 'honest', add: { craft: 6, fit: 5 }, then: 'who' },
        { text: 'Once, clearly. And then I bear the silence, and do not fill it with a "perhaps".', tone: 'bold', add: { nerve: 8, craft: 2 }, sets: 'stood', then: 'silence' },
        { text: '"I will pass it on to the team."', tone: 'bluff', add: { craft: -5, nerve: -3 }, then: 'pass' },
        { text: 'I leave it to the hold music. After forty minutes they know.', tone: 'funny', add: { fit: 4, craft: -4 }, sets: 'laughed', then: 'music' }] },
      who: { who: 'a', say: 'We once sent somebody to the competition like that. A year later she was back, with her sister. Over there nobody had ever told her no.', do: 'nod', shot: 'close' },
      silence: { who: 'b', say: '... ... ... Not bad. I was just about to offer you a discount.', do: 'laugh', shot: 'close' },
      pass: { who: 'b', say: 'I am the team. I pass it on to myself, and every time I am quite surprised.', do: 'coffee', shot: 'close' },
      music: { who: 'b', say: 'It is Vivaldi. "Spring". Since I began here I cannot enjoy the month of April.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'It is four o\'clock. This is the twentieth call today because {mishap}. What does number twenty hear from you?', do: 'phone', shot: 'close', options: [
        { text: 'The same as number one. For me it is the twentieth. For them it is the first.', tone: 'honest', add: { fit: 7, craft: 3 }, then: 'first' },
        { text: 'There is no number twenty. After the fifth I go to whoever can repair it, and stay there.', tone: 'bold', add: { nerve: 7, craft: 4 }, sets: 'stood', then: 'stay' },
        { text: 'My text. By then I know it by heart.', tone: 'safe', add: { fit: -4, craft: -3 }, then: 'text' },
        { text: 'The answer, before they have asked. They will think that I can see the future.', tone: 'funny', add: { fit: 5, craft: 1 }, sets: 'laughed', then: 'future' }] },
      first: { who: 'b', say: 'I do it with a sip of water. One sip, and it is nine in the morning again. By four I have drunk two litres.', do: 'nod', shot: 'close' },
      stay: { who: 'b', say: 'They turned their screens away from me. So I began to hum. After a quarter of an hour it was repaired.', do: 'laugh', shot: 'close' },
      text: { who: 'b', say: 'Mine, too. Once a gentleman said the next sentence together with me. It was his third call.', do: 'think', shot: 'close' },
      future: { who: 'a', say: 'Careful. Last December one of ours did that, and the caller asked for the lottery number. And rang again on the twenty-third.', do: 'laugh', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'Nine o\'clock, four messages, one of you. I shall watch which one you open first. I always learn something about people.', do: 'point', shot: 'board', task: { kind: 'order', ask: 'Which one first?', items: ['"Thank you, it works again!"', '"I cannot get in, and I need it in an hour."', '"Do you also have it in green?"', '"You wanted to get back to me yesterday."'], right: [1, 3, 2, 0], good: { add: { craft: 9, fit: 1 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'First the hour, then the broken promise, then green. And the thank you last. But answer it. Hardly anybody ever does.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Nearly. I look at it like this: for whom does it get worse with every minute?', do: 'think', shot: 'close' },
      no: { who: 'a', say: 'Everybody opens the friendly one first. So do I. Meanwhile somebody is standing outside, with fifty minutes left.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Ms Vidal has been waiting for three weeks. This is the answer from one of ours. Friendly, honest, everything true. And tomorrow she will write again, because of one line.', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line makes her write again?', lines: ['Dear Ms Vidal,', 'thank you for your patience.', 'You were charged twice. That was our mistake.', 'We are sending back 48 euros.', 'It will be with you soon.', 'You do not have to do anything.', 'If something is not right, ring me: 14.', 'Kind regards, Quim'], right: 4, near: [3], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: '"Soon." For Quim it was next Thursday. For Ms Vidal it was yesterday. One date, and we would never have heard from her again.', do: 'nod', shot: 'close' },
      near: { who: 'b', say: 'Close. The amount is right. But what does she ask herself when she has read it? The next line should say it, and does not.', do: 'point', shot: 'close' },
      no: { who: 'a', say: 'She can live with that one. It is "soon". Nobody waits as badly as somebody who has been told "soon".', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'What people say to us, and what they mean. For the first year I believed what they said. It was a nice year. We lost half of them.', do: 'write', shot: 'board', task: { kind: 'match', ask: 'What do they mean?', left: ['"Is there perhaps somebody else there?"', '"No hurry, whenever it suits you."', '"How much notice does one have to give?"'], right: ['I needed it yesterday, but I am polite', 'I am standing in the door with my suitcase', 'I have now explained this three times'], pairs: [2, 0, 1], good: { add: { craft: 8, fit: 3 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -4, fit: -3 }, then: 'no' } } },
      yes: { who: 'b', say: 'You have ears. The one with "no hurry" is the most dangerous. That one never rings again.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'One of them you would have caught. The others you would have wished a pleasant day.', do: 'coffee', shot: 'close' },
      no: { who: 'b', say: 'Say them aloud. With a sigh in front. Then one can hear it.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Something is broken, the repair will take two days. You have told the customer. After how many hours do you write again, even if there is nothing new?', do: 'lean', shot: 'two', task: { kind: 'slider', ask: 'Hours until the next message', min: 1, max: 48, step: 1, start: 48, unit: ' hours', best: [4, 14], fair: [2, 24], faces: [{ to: 2, do: 'laugh', say: '"They will ask us to leave them in peace."' }, { to: 14, do: 'nod', say: '{B} leans back.' }, { to: 30, do: 'think', say: 'Somewhere a customer looks at the phone.' }, { to: 48, do: 'frown', say: 'The phone is ringing already.' }], good: { add: { craft: 7, fit: 4 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'hm' }, bad: { add: { craft: -4, fit: -2 }, then: 'no' } } },
      yes: { who: 'b', say: 'Before they ask. "Nothing new, we are still on it" is a message. I used to think that it was not one.', do: 'nod', shot: 'close' },
      hm: { who: 'a', say: 'All right. If you write before they start to wonder, it is a service. Afterwards it is an excuse.', do: 'coffee', shot: 'close' },
      no: { who: 'b', say: 'About twice a day is good. More often feels like a drip, and after two days of silence people believe that we have moved away.', do: 'think', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'a', say: 'Somebody is standing at reception. No appointment, red ears, and a printed e-mail in one hand. It is from you. In four minutes you have a meeting with me.', do: 'stand', shot: 'close', seconds: 14, options: [
        { text: 'I go down. Two glasses of water, and I ask which sentence it was.', tone: 'honest', add: { fit: 8, craft: 3 }, sets: 'asked', then: 'sentence' },
        { text: 'The meeting will have to wait. Somebody who prints an e-mail means it.', tone: 'bold', add: { nerve: 8, fit: 3 }, sets: 'stood', then: 'prints' },
        { text: 'Reception could hand over our form.', tone: 'safe', add: { fit: -7, nerve: -2 }, then: 'form' },
        { text: 'How large is it printed?', tone: 'funny', add: { fit: 4, nerve: 2 }, sets: 'laughed', then: 'large' }] },
      sentence: { who: 'b', say: 'It was "as already mentioned". It is always "as already mentioned". I have taken those words off my keyboard.', do: 'nod', shot: 'close' },
      prints: { who: 'a', say: 'They went to a copy shop for it. Twenty cents, and a queue. That is no complaint, that is somebody who would like to stay.', do: 'nod', shot: 'close' },
      form: { who: 'b', say: 'They have filled it in. Three times. It is in the other hand.', do: 'think', shot: 'close' },
      large: { who: 'b', say: 'Very. And with yellow marker. I would take off the badge with your name on it.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Promise a time, and not "soon"', flag: 'bytime' }, nodes: {
      q: { who: 'b', say: 'One of our sales people has promised {customer} three months for nothing. There is nothing in writing. Now they want them from you, they are on the line, and they are in a good mood. Still.', do: 'phone', shot: 'close', seconds: 15, options: [
        { text: 'I believe you. I will find out who said it, and at four you hear a yes or a no from me.', tone: 'bold', add: { nerve: 7, fit: 4 }, sets: ['bytime', 'stood'], then: 'four' },
        { text: 'One month I can give you myself, now. About the other two I will ring you before six.', tone: 'honest', add: { craft: 7, nerve: 3 }, sets: 'bytime', then: 'month' },
        { text: 'Nobody here would say such a thing.', tone: 'bluff', add: { fit: -8 }, then: 'nobody' },
        { text: 'Three months, of course, no problem!', tone: 'safe', add: { nerve: -6 }, then: 'course' },
        { text: 'For nothing? Who was it? I would like to be their customer, too.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'whom' }] },
      four: { who: 'a', say: 'At four it was a no. They stayed. People can live with a no. What they cannot live with is five past four.', do: 'nod', shot: 'close' },
      month: { who: 'b', say: 'They took the one. I believe that there had never been three. But they said it beautifully, without blinking.', do: 'laugh', shot: 'close' },
      nobody: { who: 'a', say: 'It was me. At a trade fair, after the second vermut. I had hoped that they had forgotten.', do: 'think', shot: 'close' },
      course: { who: 'b', say: 'By lunchtime I had four more of them on the line. They all know each other. They have a group.', do: 'coffee', shot: 'close' },
      whom: { who: 'b', say: 'We all would. We have been trying for a year to find out who it is. Everybody describes somebody different.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'I have the numbers here. Your calls take nine minutes. Everybody else needs five. Numbers do not lie. So?', do: 'frown write', shot: 'close', seconds: 14, options: [
        { text: 'Now count how many ring again the next day. Mine do not.', tone: 'bold', add: { nerve: 9, craft: 3 }, sets: 'stood', then: 'again' },
        { text: 'Listen to three of mine together with me. If something is too long, I shall be the first to say it.', tone: 'honest', add: { craft: 6, fit: 5 }, then: 'listen' },
        { text: 'I will try to be quicker.', tone: 'safe', add: { nerve: -9 }, then: 'quicker' },
        { text: 'Four of the nine are goodbyes. This is Catalonia.', tone: 'funny', add: { fit: 6, nerve: 2 }, sets: 'laughed', then: 'adeu' }] },
      again: { who: 'a', say: '... Fourteen with the others. With you, one. Who made this table? ... I see. I made this table.', do: 'think', shot: 'close' },
      listen: { who: 'a', say: 'In the second one somebody talks about a dog for two minutes. And then, by the way, says what is really broken. I would have hung up at the dog.', do: 'nod', shot: 'close' },
      quicker: { who: 'b', say: 'We have somebody who is very quick. Four minutes. The rest of the conversation is then with me.', do: 'coffee', shot: 'close' },
      adeu: { who: 'b', say: '"Vinga, adéu. Adéu, adéu. Va, vinga." That is not lost time, that is grammar.', do: 'laugh', shot: 'close' } } },
  ],
};
