// Finance and legal: accounting, treasury, risk, payroll, contracts. Dry people who read the small print and sleep well. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'finance specialist',
  ask: [
    { nodes: {
      q: { who: 'b', say: 'A receipt lands on your desk. Dinner, six people, two hundred and ninety euros. Under "reason" it says: "Relations". It is from {a}. What do you do?', do: 'point', shot: 'two', options: [
        { text: 'I walk over and ask: with whom, and what about? A few names in pencil, and it is a proper receipt.', tone: 'honest', add: { craft: 7, fit: 4 }, then: 'names' },
        { text: 'It goes back. What I let through for the boss, I have to let through for everybody.', tone: 'bold', add: { nerve: 9 }, sets: 'stood', then: 'back' },
        { text: 'It is from the boss. I book it.', tone: 'safe', add: { nerve: -7, craft: -2 }, then: 'book' },
        { text: 'For two hundred and ninety euros I would like to be introduced to the relations.', tone: 'funny', add: { fit: 5, nerve: 2 }, sets: 'laughed', then: 'intro' }] },
      names: { who: 'a', say: 'Six names. Five I can still tell you. The sixth ate the most, and I have never found out who invited them.', do: 'think', shot: 'close' },
      back: { who: 'b', say: 'Mine came back once. Eleven euros, parking. I was angry until lunch, and I have been tidy ever since.', do: 'nod', shot: 'close' },
      book: { who: 'a', say: 'Thank you. And now imagine the same receipt in front of an inspector from Hacienda. Without the wine.', do: 'frown', shot: 'close' },
      intro: { who: 'b', say: 'I can show you the lobster. It has its own line.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Last day of the month, half past seven. Everything is done. But between the bank and our books there are nine cents. Nine. Your coat is already on. What do you do?', do: 'lean', shot: 'over', options: [
        { text: 'I look. Nine cents can be two large mistakes that nearly cancel each other out.', tone: 'honest', add: { craft: 9 }, then: 'two' },
        { text: 'I write it down as an open difference, with my name. Tomorrow, with coffee, I find it in five minutes.', tone: 'bold', add: { nerve: 5, craft: 4 }, then: 'tomorrow' },
        { text: 'I book nine cents to "other". Nobody will notice.', tone: 'safe', add: { craft: -8 }, then: 'other' },
        { text: 'I put nine cents on the table, and the bank and I part as friends.', tone: 'funny', add: { fit: 5, craft: -3 }, sets: 'laughed', then: 'table' }] },
      two: { who: 'b', say: 'Four thousand too much on one side, four thousand and nine cents on the other. I went home at ten, and I was humming.', do: 'nod', shot: 'close' },
      tomorrow: { who: 'a', say: 'With your name on it. That is the part that counts. Most of the differences I meet are anonymous.', do: 'nod', shot: 'close' },
      other: { who: 'b', say: '"Other" is where I look first. Every house has a drawer like that.', do: 'coffee', shot: 'close' },
      table: { who: 'b', say: 'I tried. The bank gave me a form for it. The form cost two euros.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'A contract comes in. Forty-one pages, and a very friendly mail: "Just the usual! We need it signed by noon." It is ten o\'clock. What do you read?', do: 'write', shot: 'over', options: [
        { text: 'How we get out, who pays when it goes wrong, and when it renews itself. Then the rest, as far as I get.', tone: 'honest', add: { craft: 9 }, then: 'out' },
        { text: 'Nothing yet. First I ring and ask what happens at five past twelve.', tone: 'bold', add: { nerve: 8, craft: 2 }, then: 'noon' },
        { text: 'The first page and the last one. If they say it is the usual, it will be the usual.', tone: 'safe', add: { craft: -6, nerve: -3 }, then: 'usual' },
        { text: 'The commas. Everything expensive hides behind a comma.', tone: 'funny', add: { fit: 5, craft: 2 }, sets: 'laughed', then: 'comma' }] },
      out: { who: 'b', say: 'Page thirty-eight. One could leave at any time, by registered letter, in the second week of August.', do: 'nod', shot: 'close' },
      noon: { who: 'a', say: 'At five past twelve nothing happened. I had lunch. At four they sent a better version.', do: 'laugh', shot: 'close' },
      usual: { who: 'b', say: 'I collect those mails. "Usual" is my thickest folder.', do: 'think', shot: 'close' },
      comma: { who: 'b', say: 'One comma has cost us half a floor of office. We do not talk about it. We only walk more slowly there.', do: 'coffee', shot: 'close' } } },
    { goal: { text: 'Explain profit without a word of jargon', flag: 'plain' }, nodes: {
      q: { who: 'b', say: 'In the lift, {a} asks you: "We made a profit. Why is there no money in the account?" You have three floors. Go.', do: 'point', shot: 'two', seconds: 16, options: [
        { text: 'We have sold it, but they have not paid yet. Profit is what we are owed, the account is what has arrived.', tone: 'honest', add: { craft: 8, fit: 3 }, sets: 'plain', then: 'owed' },
        { text: 'Because thirty people pay us when they feel like it. I would like to ring them. May I?', tone: 'bold', add: { nerve: 7, craft: 3 }, sets: 'plain', then: 'ring' },
        { text: 'That comes from accruals, deferrals and the change in working capital.', tone: 'bluff', add: { fit: -6, craft: -1 }, then: 'accruals' },
        { text: 'The money is fine. It is just not staying with us.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: ['laughed', 'plain'], then: 'umbrella' }] },
      owed: { who: 'a', say: 'Oh. ... Why has nobody ever said that to me? There were always charts.', do: 'nod', shot: 'close' },
      ring: { who: 'b', say: 'Third floor, the doors open, and you have given yourself a job. I needed half a year for that.', do: 'laugh', shot: 'close' },
      accruals: { who: 'a', say: 'I got out on the second floor. I do not even work on the second floor.', do: 'frown', shot: 'close' },
      umbrella: { who: 'a', say: 'Like my umbrella. I know exactly who has it. It is having a lovely time.', do: 'laugh', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'A contract for looking after our machines. Everybody has read it. Everybody has said: "Looks fine." One line can cost us fifty-four thousand euros. Which one?', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line is the expensive one?', lines: ['1. The supplier looks after the machines of the client.', '2. The price is 900 euros a month, plus VAT.', '3. Invoices are due after 30 days.', '4. The supplier comes within two working days.', '5. The price may rise once a year, with inflation.', '6. The contract runs for one year.', '7. After that it renews for five years, unless cancelled.', '8. Both sides keep to themselves what they learn.', '9. The courts of Barcelona decide.'], right: 6, near: [4], good: { add: { craft: 10, nerve: 2 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'One year, and then five. Sixty months at nine hundred. In half a sentence, between the inflation and the secrets.', do: 'nod', shot: 'close' },
      near: { who: 'b', say: 'Good nose. But that one is on a lead: once a year, and only with inflation. Look for the one without a lead.', do: 'lean', shot: 'close' },
      no: { who: 'b', say: 'That one is harmless, it only wants to be read. Number seven: whoever forgets to cancel has a supplier for five more years.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Friday. A large customer has paid late again, so today there is money for three of these five. Next week it will be fine. Which three go out today?', do: 'frown', shot: 'board', task: { kind: 'pick', ask: 'Which three are paid today?', items: ['The new sign over the entrance, delivered yesterday', 'The salaries, due today', 'A consultant, payable within four weeks', 'The VAT for the quarter, last day today', 'The electricity, last reminder: cut off on Monday'], right: [1, 3, 4], count: 3, good: { add: { craft: 9, nerve: 2 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'a', say: 'People, state, light. ... And the sign? It is a very beautiful sign. No? No.', do: 'laugh', shot: 'close' },
      ok: { who: 'b', say: 'Almost. One of yours would happily have waited, and one of the others was already looking for the pliers.', do: 'coffee', shot: 'close' },
      no: { who: 'b', say: 'Ask of each one: what happens on Monday if we do not? With the sign, nothing. With the salaries, everything.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'A customer, a good one, has not paid for seventy days. We want the money, and we want the customer. Four steps. Which comes first?', do: 'write', shot: 'board', task: { kind: 'order', ask: 'From the first step to the last', items: ['A letter from a lawyer', 'Ring and ask whether the invoice ever arrived', 'Stop delivering, as announced', 'A reminder in writing, with a date'], right: [1, 3, 2, 0], good: { add: { craft: 8, fit: 3 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -5, fit: -3 }, then: 'no' } } },
      yes: { who: 'b', say: 'It had not arrived. It was with a colleague who had left in spring. They paid the same afternoon, and they were embarrassed, which is worth something, too.', do: 'nod', shot: 'close' },
      ok: { who: 'a', say: 'Nearly, two of them have changed places. Ring, write, stop, and only then the lawyer. Each step a little less friendly, and none of them a surprise.', do: 'lean', shot: 'close' },
      no: { who: 'b', say: 'Begin with the friendliest thing. They had simply never got the invoice. We were too quick once, and we are no longer invited to their calçotada.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Three things happened in December. {A} says: "Money in is good, money out is bad, finished." Please help me. What is each of them really?', do: 'lean', shot: 'two', task: { kind: 'match', ask: 'What it really is', left: ['Somebody pays us for the whole next year', 'We buy a machine that lasts ten years', 'December\'s electricity; the bill comes in January'], right: ['A cost of the old year', 'A little cost in every year', 'Work that we still owe', 'A present'], pairs: [2, 1, 0], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'a', say: 'So the best day of December was a debt. ... I had bought cava.', do: 'think', shot: 'close' },
      ok: { who: 'b', say: 'Two are right. For the third, do not ask when the money moved. Ask which year has the use of it.', do: 'nod', shot: 'close' },
      no: { who: 'b', say: 'Then December would be wonderful, and January a catastrophe. We had a year like that. It was the same year.', do: 'coffee', shot: 'close' } } },
  ],
  push: [
    { goal: { text: 'Keep a wish out of the books', flag: 'books' }, nodes: {
      q: { who: 'a', say: 'The investors are coming tomorrow. There is an order, forty thousand, practically signed. Only the signature is missing. Put it into this month. Just this once.', do: 'stand', shot: 'close', seconds: 14, options: [
        { text: 'No. It goes in on the day it is signed. Tomorrow I show it to them as what it is: nearly there.', tone: 'bold', add: { nerve: 9, craft: 3 }, sets: ['stood', 'books'], then: 'nearly' },
        { text: 'If I move this one, next month begins with a hole, and you will ask me to move another one into it.', tone: 'honest', add: { craft: 6, nerve: 5 }, sets: ['stood', 'books'], then: 'hole' },
        { text: 'Just this once, then.', tone: 'safe', add: { nerve: -9, craft: -3 }, then: 'once' },
        { text: 'Lend me a pen. Whose signature was it?', tone: 'funny', add: { fit: 2, craft: -2, nerve: 2 }, sets: 'laughed', then: 'pen' }] },
      nearly: { who: 'a', say: '"Nearly there". ... Fine. That is even a rather nice slide.', do: 'think', shot: 'close' },
      hole: { who: 'b', say: 'I once inherited a hole like that. It was nine months old, and it could already walk.', do: 'nod', shot: 'close' },
      once: { who: 'b', say: 'In the archive there are fourteen "just this onces". Alphabetically.', do: 'frown', shot: 'close' },
      pen: { who: 'a', say: 'That was a joke. Tell me that it was a joke. {B} is counting the pens.', do: 'laugh', shot: 'two' } } },
    { nodes: {
      q: { who: 'a', say: 'I have just told the board: four hundred and ten thousand. You come in and say it is three hundred and forty. They are still in the building. I can hear the lift.', do: 'stand frown', shot: 'close', seconds: 13, options: [
        { text: 'Then we go to the lift, both of us. Wrong for five minutes is a mistake. Wrong until Monday is a story.', tone: 'bold', add: { nerve: 8, fit: 3 }, sets: 'stood', then: 'lift' },
        { text: 'One minute: I check mine once more before we run after them.', tone: 'honest', add: { craft: 8 }, then: 'check' },
        { text: 'We correct it quietly in the next report.', tone: 'safe', add: { nerve: -7, craft: -2 }, then: 'quietly' },
        { text: 'Does the lift have an emergency stop?', tone: 'funny', add: { fit: 5 }, sets: 'laughed', then: 'stop' }] },
      lift: { who: 'a', say: 'You would come with me? ... Usually everybody has to make a phone call at this point.', do: 'nod', shot: 'close' },
      check: { who: 'b', say: 'Good. There is only one thing worse than a wrong number, and that is a second one, out of breath.', do: 'nod', shot: 'close' },
      quietly: { who: 'b', say: 'In a footnote, in grey. One lady on that board reads only what is grey.', do: 'coffee', shot: 'close' },
      stop: { who: 'a', say: 'It has. Behind the little glass. ... Why do I know that?', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Five to five. A mail from {a}: "Am in a meeting. Please send 38,000 euros to this new account, at once, and tell nobody." The bank closes at five. What do you do?', do: 'phone', shot: 'over', seconds: 12, options: [
        { text: 'I ring {a} on the number that I have always had. One can come out of a meeting for 38,000 euros.', tone: 'honest', add: { craft: 8, nerve: 3 }, then: 'rang' },
        { text: '"Tell nobody"? Then I tell everybody, loudly, and today nobody pays anything.', tone: 'bold', add: { nerve: 7, craft: 3 }, sets: 'stood', then: 'loud' },
        { text: 'It is urgent and it is from the boss. I send it.', tone: 'safe', add: { craft: -7, nerve: -3 }, then: 'send' },
        { text: 'I write back: "With pleasure! What did we give you for your birthday?"', tone: 'funny', add: { fit: 5, craft: 3 }, sets: 'laughed', then: 'birthday' }] },
      rang: { who: 'a', say: 'I came out. I had not written anything. I have never been so glad to be disturbed.', do: 'nod', shot: 'close' },
      loud: { who: 'b', say: 'Two others had got the same mail. One of them already had the card in her hand.', do: 'nod', shot: 'close' },
      send: { who: 'b', say: 'It is travelling now. From one sunny account to the next. The police gave us a file number, and it is a long one.', do: 'frown', shot: 'close' },
      birthday: { who: 'a', say: 'A cactus. Only a real person would remember that cactus.', do: 'laugh', shot: 'close' } } },
  ],
};
