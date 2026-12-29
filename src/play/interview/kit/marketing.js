// Marketing: brand, campaigns, paid ads, search, social media, content. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'marketer',
  ask: [
    { nodes: {
      q: { who: 'b', say: 'Tell me about {product}. One sentence. I am at the bus stop, I can see my bus, and I have had a bad day.', do: 'stand', shot: 'over', seconds: 18, options: [
        { text: 'First I would ask what was bad about the day. Perhaps I have nothing for you.', tone: 'honest', add: { fit: 6, craft: 4 }, sets: 'asked', then: 'day' },
        { text: 'You get eight words from me, no adjective. And I need until the next bus to find them.', tone: 'bold', add: { craft: 8, nerve: 2 }, then: 'eight' },
        { text: 'It is an innovative solution for all your needs.', tone: 'safe', add: { craft: -7 }, then: 'needs' },
        { text: 'I say nothing and carry your bag. You will ask who I work for.', tone: 'funny', add: { fit: 6, craft: 1 }, sets: 'laughed', then: 'bag' }] },
      day: { who: 'b', say: 'My shoes. It was the shoes, since eight in the morning. Everybody has something to tell me, and nobody has asked about my shoes.', do: 'laugh', shot: 'close' },
      eight: { who: 'a', say: 'Our sentence has thirty-one words at the moment. One of them is "holistic". I was outvoted.', do: 'nod', shot: 'close' },
      needs: { who: 'b', say: 'The bus has gone. I was not on it, either. I had simply stopped being there.', do: 'think', shot: 'close' },
      bag: { who: 'b', say: 'I would. Up to the third floor I would even listen.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Admit to a campaign that sank', flag: 'flop' }, nodes: {
      q: { who: 'a', say: 'Which campaign of yours went wrong? Please, not "we learnt a great deal". Wrong. With money.', do: 'lean', shot: 'close', options: [
        { text: 'Six thousand euros of posters, and a spelling mistake in the web address. I had read it nine times.', tone: 'honest', add: { fit: 6, craft: 4 }, sets: 'flop', then: 'address' },
        { text: 'The one that everybody loved. It won a prize and sold nothing. Since then I ask first what it is for.', tone: 'bold', add: { craft: 9, nerve: 2 }, sets: 'flop', then: 'prize' },
        { text: 'They all brought a lot of visibility.', tone: 'bluff', add: { craft: -7, nerve: -1 }, then: 'fog' },
        { text: '"Dear FIRSTNAME." Four thousand people. I have never had so many answers.', tone: 'funny', add: { fit: 6, craft: 1 }, sets: ['flop', 'laughed'], then: 'firstname' }] },
      address: { who: 'b', say: 'What is at that address now? ... Fishing rods. Then it was a very good campaign for fishing rods.', do: 'phone laugh', shot: 'close' },
      prize: { who: 'a', say: 'We have one of those. It is made of glass and very heavy. We crack walnuts with it.', do: 'nod', shot: 'close' },
      fog: { who: 'b', say: 'Fog has that, too. Everybody sees it.', do: 'coffee', shot: 'close' },
      firstname: { who: 'b', say: 'I know somebody who signed four thousand letters with "NAME OF SENDER". {AHe} is sitting next to me.', do: 'laugh', shot: 'two' } } },
    { nodes: {
      q: { who: 'a', say: 'You get a thousand euros, one month, and a town full of {customers} who have never heard of us. What do you buy?', do: 'think', shot: 'over', options: [
        { text: 'Cake. For ten conversations. I want to hear which words they use, and then I use those.', tone: 'honest', add: { craft: 9 }, sets: 'asked', then: 'cake' },
        { text: 'One thing, in one place, for the whole thousand. A little everywhere is nothing anywhere.', tone: 'bold', add: { craft: 5, nerve: 5 }, then: 'place' },
        { text: 'A little of every channel, to be on the safe side.', tone: 'safe', add: { craft: -5, nerve: -2 }, then: 'little' },
        { text: 'A very large balloon. Then we wait and see who rings.', tone: 'funny', add: { fit: 5, craft: -1 }, sets: 'laughed', then: 'balloon' }] },
      cake: { who: 'b', say: 'We had an expensive word for what we do. It took four months. The people with the cake called it "the thing". Now we write "the thing", and they ring.', do: 'nod', shot: 'close' },
      place: { who: 'a', say: 'Which place? ... You do not know yet. Good. {B} told me at once, and it was the bar where {bHe} has lunch.', do: 'laugh', shot: 'close' },
      little: { who: 'b', say: 'That makes four cents a head. For four cents nobody even looks up from their phone.', do: 'think', shot: 'close' },
      balloon: { who: 'b', say: 'The airport. The airport rings, after six minutes. I should not know that.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Since yesterday twice as many people come to our page. {A} has already put cava in the fridge. You are in charge. What do you do?', do: 'point', shot: 'screen', options: [
        { text: 'Look where they come from, and what they do once they are here.', tone: 'honest', add: { craft: 8, fit: 1 }, then: 'where' },
        { text: 'The cava stays shut. Twice as many came. How many stayed?', tone: 'bold', add: { nerve: 6, craft: 4 }, sets: 'stood', then: 'shut' },
        { text: 'Tell the whole company at once. With a chart!', tone: 'safe', add: { craft: -6 }, then: 'chart' },
        { text: 'Fetch the glasses. If it is a mistake, we shall need it even more.', tone: 'funny', add: { fit: 6 }, sets: 'laughed', then: 'glasses' }] },
      where: { who: 'b', say: 'From a forum for pigeon breeders. One of their champions has the same name as us. Charming people. They were a little disappointed.', do: 'laugh', shot: 'close' },
      shut: { who: 'a', say: 'The same four as always. ... It can stay in there. It has been waiting since the last time.', do: 'nod', shot: 'close' },
      chart: { who: 'b', say: 'We did that once. The next day I drew a second chart. Nobody has ever asked for a third.', do: 'coffee', shot: 'close' },
      glasses: { who: 'a', say: 'You see, {b}? That is somebody who thinks one step further.', do: 'laugh', shot: 'two' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'a', say: 'Three places, and we have been saying the same thing in all three. It fits none of them. Put it right.', do: 'point', shot: 'board', task: { kind: 'match', ask: 'What belongs there?', left: ['The side of a tram that drives past', 'A mail to people who bought yesterday', 'The page people find when they search'], right: ['The answer to the question, in line one', 'What happens next, and who helps', 'Five words and one picture'], pairs: [2, 1, 0], good: { add: { craft: 9, fit: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'One is in a hurry, one has a question, one is having second thoughts. They are three people, even if it is the same person.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'One is right. For the other two, imagine what the person is holding in their hand at that moment.', do: 'think', shot: 'close' },
      no: { who: 'a', say: 'Then somebody has to run beside the tram to read to the end. There is a stretch on the Diagonal where it might work.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'In an hour this goes to nine thousand people. After the last one Ona had not one single answer. She thinks that people are happy. I think that something is wrong. Which line?', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Why does nobody answer?', lines: ['From: no-reply@mail.example', 'Subject: Your price is good until Sunday', 'Hello Marta,', 'last week you asked us what it costs.', 'Until Sunday you pay 20 per cent less.', 'After that it costs what it always costs.', 'Any questions? Just answer this mail.', 'Ona reads every answer herself.', 'No more mails? One click is enough.'], right: 0, near: [6, 7], good: { add: { craft: 10, fit: 1 }, then: 'yes' }, ok: { add: { craft: 4 }, then: 'near' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'The sender. We ask people to write to us, and give them a letterbox without a slot. Ona sat beside it for two days, with tea.', do: 'nod', shot: 'close' },
      near: { who: 'b', say: 'That is the promise. Now look where an answer would go. Right at the top, where nobody ever reads.', do: 'point', shot: 'close' },
      no: { who: 'b', say: 'That one is fine. It is the first: "no-reply". We ask for a letter and have bricked up the letterbox.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'A poster in the metro tunnel. The train does not stop there. Our draft has twenty-four words, and I am fond of every one of them. How many may stay?', do: 'lean', shot: 'two', task: { kind: 'slider', ask: 'Words on the poster', min: 1, max: 30, step: 1, start: 24, unit: ' words', best: [3, 7], fair: [2, 10], faces: [{ to: 2, do: 'think', say: '"Is that a poster or a cough?"' }, { to: 7, do: 'nod', say: '{B} reads it with one eye. It works.' }, { to: 14, do: 'frown', say: '{B} is reading. The train has gone.' }, { to: 30, do: 'laugh', say: '{A} is very happy. Only {a}.' }], good: { add: { craft: 9, nerve: 2 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'hm' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'About five. It takes ten minutes to write twenty-four words, and a week to write five.', do: 'nod', shot: 'close' },
      hm: { who: 'b', say: 'Almost. Hold it up and walk past me quickly. ... I have got the beginning.', do: 'laugh', shot: 'close' },
      no: { who: 'b', say: 'Between two stations somebody has three seconds, and an elbow in their ribs. Three to seven words. The others can move to the web page, it is dry there.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'The campaign has been running for a month. Now {a} wants to put twice the money in. I have five numbers. Which two do we need before we say yes?', do: 'write', shot: 'board', task: { kind: 'pick', ask: 'Which two decide?', items: ['How many people saw it', 'What each new customer cost us', 'How many hearts it got', 'How many of them came back or bought again', 'How well our own team likes it'], right: [1, 3], count: 2, good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'half' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'What they cost, and whether they stay. Everything else is weather.', do: 'nod', shot: 'close' },
      half: { who: 'a', say: 'One of them. With the other one I bought us a very expensive spring.', do: 'coffee', shot: 'close' },
      no: { who: 'b', say: 'Those are the numbers one shows to one\'s parents. The bank asks what a customer costs, and whether that customer stays.', do: 'think', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'a', say: 'I showed the poster to my neighbour. The logo should be bigger, and purple. My neighbour has an eye for these things. The printer starts at six.', do: 'point', shot: 'close', seconds: 14, options: [
        { text: 'Then your neighbour signs for it. If I sign, it is printed as it is.', tone: 'bold', add: { nerve: 9, craft: 1 }, sets: 'stood', then: 'signs' },
        { text: 'What could your neighbour not find? Something is missing there, and purple is only the first idea.', tone: 'honest', add: { craft: 7, fit: 3 }, sets: 'asked', then: 'find' },
        { text: 'Purple is possible. How big?', tone: 'safe', add: { nerve: -9 }, then: 'big' },
        { text: 'Is your neighbour free on Monday? We are looking for people with an eye.', tone: 'funny', add: { fit: 4, nerve: 3 }, sets: 'laughed', then: 'monday' }] },
      signs: { who: 'a', say: 'Neighbours never sign anything. That is what is so pleasant about being a neighbour. Print it.', do: 'laugh', shot: 'close' },
      find: { who: 'b', say: 'The telephone number. White on yellow. The neighbour had recognised the illness and prescribed the wrong pill.', do: 'nod', shot: 'close' },
      big: { who: 'b', say: 'The last time it became so big that there was no room for what we do. People asked when we were playing.', do: 'coffee', shot: 'close' },
      monday: { who: 'a', say: 'On Mondays my neighbour explains to the baker how to bake. But I can ask.', do: 'think', shot: 'close' } } },
    { goal: { text: 'Do not let the van drive off', flag: 'van' }, nodes: {
      q: { who: 'b', say: 'Twelve thousand leaflets, printed and folded. The price is wrong. A zero is missing, and not to our advantage. The van is outside with its engine running. Well?', do: 'stand', shot: 'close', seconds: 13, options: [
        { text: 'Engine off. I would rather pay for paper twice than explain it twelve thousand times.', tone: 'bold', add: { nerve: 7, craft: 4 }, sets: ['van', 'stood'], then: 'paper' },
        { text: 'How many are already out? For those people the wrong price counts. The rest stays here.', tone: 'honest', add: { craft: 7, fit: 5 }, sets: 'van', then: 'out' },
        { text: 'Nobody reads the price.', tone: 'bluff', add: { craft: -8 }, then: 'reads' },
        { text: 'Let it go. We shall never be so popular again.', tone: 'funny', add: { fit: 4, craft: -4 }, sets: 'laughed', then: 'popular' }] },
      paper: { who: 'a', say: 'I have had the key of the van in my pocket for five minutes. I only wanted to hear whether you would say it, too.', do: 'nod', shot: 'close' },
      out: { who: 'b', say: 'Two hundred. Two hundred people with the bargain of their lives. They still tell everybody, and it is a nice story about us.', do: 'nod', shot: 'close' },
      reads: { who: 'a', say: 'It is the only thing they read. The rest is there so that the price does not feel lonely.', do: 'think', shot: 'close' },
      popular: { who: 'b', say: 'Until about the twelfth. After that we would be a legend, with an empty office.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Look at this. The competition has copied your campaign. The same sentence, the same yellow. And theirs is doing better. What now?', do: 'phone frown', shot: 'close', seconds: 16, options: [
        { text: 'I look for what they changed. If theirs does better, something in it is better.', tone: 'honest', add: { craft: 8, fit: 2 }, then: 'changed' },
        { text: 'Ours comes down today. When two people say it, it belongs to neither. I have a second one.', tone: 'bold', add: { nerve: 7, craft: 3 }, then: 'second' },
        { text: 'We write them a very firm letter.', tone: 'safe', add: { craft: -5, nerve: -1 }, then: 'letter' },
        { text: 'I send them the next one as well. The one that does not work.', tone: 'funny', add: { fit: 4, nerve: 3 }, sets: 'laughed', then: 'next' }] },
      changed: { who: 'b', say: 'They left out the second sentence. That was mine. I had been so careful with it.', do: 'think', shot: 'close' },
      second: { who: 'a', say: 'Where has it been all this time? ... In your bag? Then put it on the table, before they come by.', do: 'lean', shot: 'close' },
      letter: { who: 'b', say: 'We did. Four pages. I hear that they read it aloud at their summer party, with different voices.', do: 'coffee', shot: 'close' },
      next: { who: 'b', say: 'The one with the singing onion? Finally somebody has a use for it.', do: 'laugh', shot: 'close' } } },
  ],
};
