// Data and AI: analysts, data engineers, scientists, machine learning. People who ask "compared with what?" at dinner. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'data analyst',
  ask: [
    { nodes: {
      q: { who: 'a', say: 'Our curve went up by a third last week. Everybody is hugging in the corridor. You are the only one who has seen the data. What do you ask before you hug?', do: 'stand', shot: 'board', options: [
        { text: 'What did we change in the counting? When a curve jumps, somebody has often moved the ruler.', tone: 'honest', add: { craft: 9 }, sets: 'asked', then: 'counting' },
        { text: 'A third of how many? From three to four is a third, too.', tone: 'bold', add: { craft: 6, nerve: 4 }, sets: 'asked', then: 'three' },
        { text: 'Nothing. It is good for the mood.', tone: 'safe', add: { craft: -6, nerve: -2 }, then: 'mood' },
        { text: 'I hug first. Arms are free, corrections are not.', tone: 'funny', add: { fit: 6, craft: -1 }, sets: 'laughed', then: 'hug' }] },
      counting: { who: 'b', say: 'We had begun to count our own testers. There are nine of them, and they are very hard-working.', do: 'nod', shot: 'close' },
      three: { who: 'a', say: 'It was from twelve to sixteen. ... I have already told my father.', do: 'think', shot: 'close' },
      mood: { who: 'b', say: 'The mood was excellent. It lasted until somebody ordered a bigger office.', do: 'coffee', shot: 'close' },
      hug: { who: 'b', say: 'The right order. After the correction nobody wanted to any more.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Say "I do not know" and be useful', flag: 'unknown' }, nodes: {
      q: { who: 'a', say: 'I need one number from you: how much shall we sell next year? No "it depends". The form for the bank has one field, and the field is small.', do: 'write', shot: 'over', options: [
        { text: 'One I do not know. I know two: hardly less than this, hardly more than that. And what it hangs on.', tone: 'honest', add: { craft: 8, nerve: 3 }, sets: 'unknown', then: 'two' },
        { text: 'First tell me what you will do differently if it is high. If nothing, leave the field empty.', tone: 'bold', add: { nerve: 8, craft: 2 }, then: 'empty' },
        { text: 'One million, two hundred and forty-seven thousand, three hundred and six.', tone: 'bluff', add: { craft: -6, nerve: 1 }, then: 'six' },
        { text: 'I write the number very small, and the word "about" very large.', tone: 'funny', add: { fit: 5, craft: 1 }, sets: 'laughed', then: 'about' }] },
      two: { who: 'a', say: 'Two numbers, one field. ... Fine. {B}, give me the ruler, I am making the field bigger.', do: 'laugh', shot: 'two' },
      empty: { who: 'b', say: 'For two years I have been waiting for somebody to ask what the field is for.', do: 'nod', shot: 'close' },
      six: { who: 'b', say: 'I like the six at the end. The six makes it science.', do: 'coffee', shot: 'close' },
      about: { who: 'a', say: 'The lady at the bank has excellent glasses. But I would like to see her face.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Our new model looks for something that happens once in a hundred times. It is right in ninety-nine cases out of a hundred. Everybody is delighted. And you?', do: 'lean', shot: 'screen', options: [
        { text: 'I can do that without a model. I always say "no", and I am right ninety-nine times, too.', tone: 'honest', add: { craft: 10 }, then: 'always' },
        { text: 'Show me the ones it got wrong. Not how many. Which ones.', tone: 'bold', add: { craft: 7, nerve: 3 }, then: 'which' },
        { text: 'Ninety-nine per cent is an excellent result.', tone: 'safe', add: { craft: -8 }, then: 'excellent' },
        { text: 'As delighted as a smoke alarm that has never made a sound.', tone: 'funny', add: { fit: 4, craft: 3 }, sets: 'laughed', then: 'alarm' }] },
      always: { who: 'b', say: 'I have explained that with apples, with marbles and once with a hat. You needed two sentences.', do: 'nod', shot: 'close' },
      which: { who: 'b', say: 'We printed them out and hung them on the wall by the toilets. Everybody has to walk past what we do not understand.', do: 'point', shot: 'close' },
      excellent: { who: 'a', say: 'That is what I said. {B} then went for a walk. Rather a long one.', do: 'think', shot: 'two' },
      alarm: { who: 'b', say: 'Ours had no battery. The comparison is better than you think.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Sales counts eight hundred active accounts. Finance counts six hundred. Same day, same company. They are both standing at your desk, and both have brought a printout.', do: 'stand', shot: 'over', options: [
        { text: 'I ask each of them what "active" means. One says "has logged in", the other one says "has paid".', tone: 'honest', add: { craft: 8, fit: 3 }, sets: 'asked', then: 'active' },
        { text: 'From tomorrow there is one definition, on one page, with one name below it. Mine, if need be.', tone: 'bold', add: { nerve: 8, craft: 2 }, then: 'page' },
        { text: 'I suggest seven hundred. Then everybody has given way a little.', tone: 'safe', add: { craft: -7, fit: 1 }, then: 'seven' },
        { text: 'I give them one pencil, close the door, and come back when there is one number.', tone: 'funny', add: { fit: 4, nerve: 3 }, sets: 'laughed', then: 'pencil' }] },
      active: { who: 'a', say: 'There was a third one: "was once friendly on the telephone". That was me.', do: 'laugh', shot: 'close' },
      page: { who: 'b', say: 'Nobody else will want to sign it. You will be the most quoted person in the house, and you will eat alone for a week.', do: 'nod', shot: 'close' },
      seven: { who: 'b', say: 'Now there are three numbers. And the new one is the only one that is wrong for everybody.', do: 'think', shot: 'close' },
      pencil: { who: 'a', say: 'They would come out with a fourth number, and engaged to be married.', do: 'laugh', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'Eight weeks from an online shop. A nice table, somebody has already made a presentation of it. One line I do not believe. Which one?', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line do you not believe?', lines: ['            visits   orders', 'Week 1       2,040      102', 'Week 2       1,980       97', 'Week 3       2,110      108', 'Week 4       2,075      104', 'Week 5       4,150      104', 'Week 6       2,020       99', 'Week 7       1,240       61', 'Week 8       2,090      105'], right: 5, near: [7], good: { add: { craft: 10, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'Twice the visits, and not one order more. Look: it is exactly twice the week before. Somebody loaded that week two times, and then went on holiday.', do: 'nod', shot: 'close' },
      near: { who: 'b', say: 'That one is strange, but it is true: half the visits, half the orders. A long weekend. Everybody was at the sea. Look two lines higher.', do: 'point', shot: 'close' },
      no: { who: 'b', say: 'That one is honest: of a hundred people who look, five buy. In week five it is suddenly half of that. People do not change so fast.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'We asked a thousand customers. A hundred answered. Eighty of those are happy. On my slide it says "80 % happy". {B} is making that face. How many of the thousand do we really know to be happy?', do: 'frown', shot: 'two', task: { kind: 'slider', ask: 'Of all thousand, surely happy', min: 0, max: 100, step: 1, start: 80, unit: ' %', best: [8, 8], fair: [6, 11], faces: [{ to: 5, do: 'think', say: '"Oh, come on. Somebody is happy."' }, { to: 20, do: 'think', say: '{A} is reaching for the slide.' }, { to: 60, do: 'lean', say: '{B} is still making the face.' }, { to: 100, do: 'laugh', say: '{A} likes this end very much.' }], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 4 }, then: 'ok' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'Eighty people of a thousand. The other nine hundred may be happy, too. Or they were too angry to click.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Close. Eighty people out of a thousand, so eight. The rest have said nothing, and silence is not a number.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'We know it of eighty people. There are a thousand. Nine hundred have not said a word, and {a} has counted them as smiling.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'One question: do people who come at the weekend come back? We may ask for five columns. The less we have, the less we can lose. Which two are enough?', do: 'write', shot: 'board', task: { kind: 'pick', ask: 'Which two do we need?', items: ['Full name', 'A number that stands for the customer', 'Telephone', 'Date of birth', 'Date of the visit'], right: [1, 4], count: 2, good: { add: { craft: 8, fit: 3 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'Who, and when. The other three nobody can ever steal from us, because we never had them.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Half. We have to recognise somebody, but we do not have to know who it is. And we need the day.', do: 'lean', shot: 'close' },
      no: { who: 'a', say: 'With that we could send them a birthday card. A lovely one. But we would still not know if they came back.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Three questions from the Monday meeting. {A} wants a pie chart for all three. I have hidden the pie. What do you draw instead?', do: 'point', shot: 'board', task: { kind: 'match', ask: 'Which drawing answers it?', left: ['"Is it getting better or worse?"', '"Which of our six shops sells the most?"', '"Do those who wait longer complain more?"'], right: ['Bars, the longest one on top', 'One line, from January to today', 'A dot for every person', 'A photograph of the team'], pairs: [1, 0, 2], good: { add: { craft: 8, fit: 2 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'All three, and no pie. {A} will ask again on Monday. Stay strong.', do: 'laugh', shot: 'two' },
      ok: { who: 'a', say: 'Two of them I understood at once. In front of the third I would nod and look at my telephone.', do: 'coffee', shot: 'close' },
      no: { who: 'b', say: 'It can be drawn like that. One can also play the trumpet in a library.', do: 'think', shot: 'close' } } },
  ],
  push: [
    { goal: { text: 'Do not make the bad month disappear', flag: 'month' }, nodes: {
      q: { who: 'a', say: 'The newspaper wants our curve by tonight. It is lovely, except for April. April was special. Take April out. Nobody will notice.', do: 'stand', shot: 'close', seconds: 14, options: [
        { text: 'It stays in. I write beside it what was special about April, and everybody can judge for themselves.', tone: 'bold', add: { nerve: 9, craft: 3 }, sets: ['stood', 'month'], then: 'beside' },
        { text: 'If the special bad month goes, then the special good one goes, too. That is October.', tone: 'honest', add: { craft: 7, nerve: 5 }, sets: ['stood', 'month'], then: 'october' },
        { text: 'You are the boss. April is out.', tone: 'safe', add: { nerve: -9, craft: -2 }, then: 'out' },
        { text: 'I could draw April very thin.', tone: 'funny', add: { fit: 4, nerve: -1 }, sets: 'laughed', then: 'thin' }] },
      beside: { who: 'a', say: 'Beside it. In small letters? ... In normal letters. All right.', do: 'think', shot: 'close' },
      october: { who: 'a', say: 'October was not special! October was the new ... Oh.', do: 'frown', shot: 'close' },
      out: { who: 'b', say: 'Then a journalist counts the months. They always count the months. It is the only sum they enjoy.', do: 'coffee', shot: 'close' },
      thin: { who: 'b', say: 'We had a colleague who used light yellow for that. The projector was very discreet.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'It is five to nine. At nine {a} shows the big screen to visitors. The screen says that since midnight we have sold nothing. Nothing at all. You have five minutes.', do: 'point', shot: 'screen', seconds: 13, options: [
        { text: 'I ring somebody who sells. If they have sold something, the screen is ill, not the company.', tone: 'honest', add: { craft: 9 }, then: 'ring' },
        { text: 'I put up yesterday\'s numbers, and write "yesterday" on them in very large letters.', tone: 'bold', add: { nerve: 6, craft: 4 }, then: 'yesterday' },
        { text: 'I hope that nobody scrolls down.', tone: 'safe', add: { craft: -5, nerve: -4 }, then: 'scroll' },
        { text: 'I write below it: "Everybody already has one."', tone: 'funny', add: { fit: 6, craft: -3 }, sets: 'laughed', then: 'already' }] },
      ring: { who: 'b', say: 'Thirty-one sold. The screen had simply fallen asleep at midnight. Like the rest of us.', do: 'nod', shot: 'close' },
      yesterday: { who: 'a', say: 'I have shown "yesterday" to visitors. They believed everything else that I said afterwards.', do: 'nod', shot: 'close' },
      scroll: { who: 'a', say: 'I always scroll down. It is the one thing that I can do on that screen.', do: 'think', shot: 'close' },
      already: { who: 'a', say: 'I would have read that out loud, with a straight face. And somebody would have clapped.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'My feeling says: {customers} want it in blue. Your numbers say: not blue. I built this company on feeling, long before you came with your numbers. So?', do: 'lean frown', shot: 'close', seconds: 15, options: [
        { text: 'We test the feeling. Two weeks, half of them see blue. If you win, I will frame it.', tone: 'honest', add: { craft: 8, fit: 3 }, then: 'frame' },
        { text: 'Your feeling was right very often. That is a good record. This time it is wrong, and I would tell you.', tone: 'bold', add: { nerve: 8, fit: 2 }, sets: 'stood', then: 'record' },
        { text: 'Feelings are important. We make it blue.', tone: 'safe', add: { nerve: -8 }, then: 'blue' },
        { text: 'Data is always right.', tone: 'bluff', add: { fit: -5, craft: -2, nerve: 2 }, then: 'always' }] },
      frame: { who: 'a', say: 'And if I lose? ... You would frame that, too. I can see it in your face.', do: 'laugh', shot: 'close' },
      record: { who: 'a', say: 'That is the friendliest "no" that I have had this year. Give me a minute to dislike it.', do: 'think', shot: 'close' },
      blue: { who: 'b', say: 'We have a whole cupboard full of blue. It is a beautiful cupboard. Nobody ever opens it.', do: 'coffee', shot: 'close' },
      always: { who: 'b', say: 'Ours said on Sunday that we have a customer who was born in 1791. A loyal one.', do: 'laugh', shot: 'close' } } },
  ],
};
