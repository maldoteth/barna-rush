// Product: product managers and owners. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'product manager',
  ask: [
    { goal: { text: 'Find out where an idea came from', flag: 'source' }, nodes: {
      q: { who: 'a', say: 'Everybody here has ideas for {product}. This morning, under the shower, I had four. What do you do with my four?', do: 'laugh', shot: 'over', options: [
        { text: 'Ask what happened before the shower. You saw something, or somebody complained. That is what I write down.', tone: 'honest', add: { craft: 9, fit: 2 }, sets: ['asked', 'source'], then: 'before' },
        { text: 'You may keep one. And you tell me what has to go out so that it can come in.', tone: 'bold', add: { nerve: 7, craft: 3 }, sets: 'stood', then: 'one' },
        { text: 'Put all four on the list.', tone: 'safe', add: { nerve: -4, craft: -3 }, then: 'list' },
        { text: 'Give you a bathtub. In the bath people have fewer.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'bath' }] },
      before: { who: 'a', say: '... I had tried to explain it to my son. He asked "why?" three times, and at the third I had nothing left.', do: 'think', shot: 'close' },
      one: { who: 'b', say: 'Look at {aHis} face. That is somebody at the animal shelter who may only take one home.', do: 'laugh', shot: 'two' },
      list: { who: 'b', say: 'The list has six hundred and twelve. The oldest idea on it has its birthday this week. We sing.', do: 'coffee', shot: 'close' },
      bath: { who: 'b', say: 'No. The worst one came from the bath. We built it.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Twenty {customers} asked us for the same thing. We built it. Three months. Two of them use it. Explain that to me, I should like to sleep again.', do: 'lean', shot: 'close', options: [
        { text: 'I would ring the other eighteen. They gave us a solution, and nobody asked about the problem.', tone: 'honest', add: { craft: 8, fit: 2 }, then: 'ring' },
        { text: 'I would take it out again. Everything that stays has to be fed.', tone: 'bold', add: { nerve: 7, craft: 3 }, then: 'out' },
        { text: 'Perhaps they need better instructions.', tone: 'safe', add: { craft: -5, nerve: -1 }, then: 'film' },
        { text: 'Invite the two to dinner. They are our most expensive guests.', tone: 'funny', add: { fit: 5, craft: 1 }, sets: 'laughed', then: 'dinner' }] },
      ring: { who: 'b', say: 'I did, afterwards. Twelve of them said: "Oh, that was me?" They had only wanted to know whether anybody was listening.', do: 'nod', shot: 'close' },
      out: { who: 'a', say: 'We did it one night, very quietly. We waited for the outcry. I am still waiting. I had prepared such a good speech.', do: 'laugh', shot: 'close' },
      film: { who: 'b', say: 'There is a film, nine minutes long. It has been watched twice. One of them was my father.', do: 'coffee', shot: 'close' },
      dinner: { who: 'a', say: 'I have worked it out. For that money they could have had the whole restaurant, and the chef to take home.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'We brought something out a week ago. {A} says it is a success. I say it is too early to tell. Who is right?', do: 'point', shot: 'two', options: [
        { text: 'What did you two write down beforehand? If nothing, you can both be right for ever.', tone: 'honest', add: { craft: 9 }, sets: 'asked', then: 'wrote' },
        { text: 'Neither. Show me who has used it a second time. The first time is only curiosity.', tone: 'bold', add: { craft: 6, nerve: 4 }, then: 'second' },
        { text: 'You are both right, in a way.', tone: 'safe', add: { nerve: -8 }, then: 'both' },
        { text: 'The one of you who has to look after it on Sunday.', tone: 'funny', add: { fit: 5, craft: 1 }, sets: 'laughed', then: 'sunday' }] },
      wrote: { who: 'a', say: 'I did write something down. Here: "Big success". There is no number, I admit. But it is underlined.', do: 'write', shot: 'close' },
      second: { who: 'b', say: 'Like my brother\'s restaurant. On the first night they queued round the corner. In the third week he and I ate the fish.', do: 'nod', shot: 'close' },
      both: { who: 'b', say: 'That sentence has already carried us through two years and three strategies.', do: 'coffee', shot: 'close' },
      sunday: { who: 'b', say: 'Then it is a failure. I say that as the person from last Sunday.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Nobody here has to obey you. Not the people who build it, not the people who sell it, and certainly not {a}. Why should they listen?', do: 'think', shot: 'over', options: [
        { text: 'Because I bring what I have seen at the customer\'s. Then they want to do it themselves.', tone: 'honest', add: { fit: 6, craft: 4 }, then: 'seen' },
        { text: 'Because I am the one who stands up when it goes wrong and says: that was my decision.', tone: 'bold', add: { nerve: 8, fit: 2 }, then: 'stand' },
        { text: 'Because it is in the plan.', tone: 'safe', add: { fit: -5, craft: -2 }, then: 'plan' },
        { text: 'Because I bring croquetas. It is not a method, but it has a success rate.', tone: 'funny', add: { fit: 6 }, sets: 'laughed', then: 'croquetas' }] },
      seen: { who: 'b', say: 'The last one brought a film. One minute of a woman who looks for the right place and swears very softly. It was repaired before lunch.', do: 'nod', shot: 'close' },
      stand: { who: 'a', say: 'Would you say that again, slowly? There are people on this floor who have never heard how it is pronounced.', do: 'laugh', shot: 'close' },
      plan: { who: 'b', say: 'Which one? The plan in the folder, the plan on the wall, or the plan that {a} tells people at dinner?', do: 'coffee', shot: 'close' },
      croquetas: { who: 'a', say: 'Ham or cod? ... Think carefully. Friendships have ended at this table.', do: 'lean', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'a', say: 'Let us pretend: we make a page for a barber. Three weeks were planned, now we have one. Two of these five come first. Which two?', do: 'write', shot: 'board', task: { kind: 'pick', ask: 'Which two in the first week?', items: ['Give the haircut one to five stars', 'See when the barber is free', 'Collect points for a free shampoo', 'Take a time and get a confirmation', 'Pay in advance'], right: [1, 3], count: 2, good: { add: { craft: 9, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'half' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'See it and take it. With those two somebody goes home with shorter hair. That is what the page is for.', do: 'nod', shot: 'close' },
      half: { who: 'b', say: 'One of the two. Now I either know when he is free and cannot come, or I come and he is at lunch.', do: 'coffee', shot: 'close' },
      no: { who: 'a', say: 'So there are points, but nobody gets their hair cut. We had something like that here. It had a lovely animation.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Four things that one does with an idea. Here they are usually done in exactly the wrong order. You go first.', do: 'write', shot: 'board', task: { kind: 'order', ask: 'First thing first', items: ['Build all of it', 'Show five people a drawing', 'Find out who has the problem, and how often', 'Let a small group live with a simple version'], right: [2, 1, 3, 0], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'Each step costs ten times as much as the one before. So one would like to be wrong as early as possible.', do: 'nod', shot: 'close' },
      ok: { who: 'a', say: 'Nearly. With two of them swapped we once spent a summer on something that a pencil could have told us.', do: 'laugh', shot: 'close' },
      no: { who: 'b', say: 'That is our order, too. Afterwards we look for people who have the problem. We have nearly found one.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'This goes to the people who build it. They will read it and nod. Then they work for three weeks, and nobody will be able to say whether it is right. Because of one line.', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line can nobody check?', lines: ['What: a reminder for people with an appointment', 'Why: one in eight forgets to come', 'For whom: everybody who gave us a number', 'When: at six in the evening, the day before', 'How: one text message, two lines', 'It should feel modern and easy', 'Not now: mails, calls, letters', 'Good if: only one in fifteen forgets'], right: 5, near: [2], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: '"Modern and easy." Three people had five opinions about it. One of them bought a polo neck.', do: 'laugh', shot: 'close' },
      near: { who: 'b', say: 'There is a small hole in that one: those without a number. But you can count them. Find the line where there is nothing to count.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'That one can be checked with a watch or a calculator. "Modern and easy" can only be nodded at.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Three troubles, and for each one somebody has shouted "more advertising!" It helps with one of them. What belongs where?', do: 'point', shot: 'board', task: { kind: 'match', ask: 'What do we do first?', left: ['Few people come, but those who come stay', 'Many come, and next day they are gone', 'Everybody gets stuck at the same step'], right: ['Ask those who left what they had hoped for', 'Repair that one place', 'Tell more people about it'], pairs: [2, 0, 1], good: { add: { craft: 10 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'Exactly. If the bucket has a hole, one does not turn the tap further. I have said that here in four languages.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'One is right. With the others, ask yourself first: are they not coming, or are they not staying?', do: 'think', shot: 'close' },
      no: { who: 'a', say: 'That was my order as well. We filled a bucket with a hole for half a year. The floor was very clean.', do: 'laugh', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'a', say: 'The competition has had it since this morning. I want it, too. Next week. Everybody is talking about it!', do: 'stand phone', shot: 'close', seconds: 14, options: [
        { text: 'Who is everybody? I have talked to nine {customers} this month. Not one of them mentioned it.', tone: 'bold', add: { nerve: 8, craft: 3 }, sets: 'stood', then: 'everybody' },
        { text: 'Give me two days to see whether anybody uses it over there. Then you get a yes or a no.', tone: 'honest', add: { craft: 7, nerve: 3 }, then: 'days' },
        { text: 'All right, then everything else moves back.', tone: 'safe', add: { nerve: -8, craft: -1 }, then: 'moves' },
        { text: 'Let them find the mistakes first. We take the second edition.', tone: 'funny', add: { fit: 4, nerve: 4 }, sets: 'laughed', then: 'edition' }] },
      everybody: { who: 'a', say: 'Somebody on the train. And somebody at the gym. ... Now that I think of it, it may have been the same person.', do: 'think', shot: 'close' },
      days: { who: 'b', say: 'On the second day they took it down again, without a word. {A} had already chosen a colour for ours.', do: 'laugh', shot: 'close' },
      moves: { who: 'b', say: '"Everything else" is what we promised last week. I know, because I was the one who had to promise it.', do: 'frown', shot: 'close' },
      edition: { who: 'a', say: 'I always buy the first edition. At home I have a talking toaster. It has stopped talking to me.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'Our biggest customer wants something that nobody else needs. They pay a fifth of everything you see here. {A} has already nodded. What do you say?', do: 'lean', shot: 'two', seconds: 17, options: [
        { text: 'That a nod is not a contract. I go there and ask what they need it for.', tone: 'bold', add: { nerve: 7, craft: 4 }, sets: 'stood', then: 'go' },
        { text: 'What does it cost us every year afterwards? I put that beside the fifth, and we decide with both numbers.', tone: 'honest', add: { craft: 9, nerve: 1 }, then: 'cost' },
        { text: 'If {a} has nodded, we build it.', tone: 'safe', add: { nerve: -8 }, then: 'nodded' },
        { text: 'Can one take back a nod? Slowly, from left to right?', tone: 'funny', add: { fit: 5, nerve: 2 }, sets: 'laughed', then: 'shake' }] },
      go: { who: 'a', say: 'I nod when I am thinking. It has cost us a great deal over the years. Go, please. And do not take me with you.', do: 'nod', shot: 'close' },
      cost: { who: 'b', say: 'We have one of those from an earlier time. The customer left long ago. The thing is still here, and on the first of the month it wants something.', do: 'nod', shot: 'close' },
      nodded: { who: 'a', say: 'Oh. I had hoped that you would stop me. I was looking at you quite hard.', do: 'think', shot: 'close' },
      shake: { who: 'b', say: '{AHe} is practising. Look. So far it could also be a stiff neck.', do: 'laugh', shot: 'two' } } },
    { goal: { text: 'Say "that was my decision"', flag: 'mine' }, nodes: {
      q: { who: 'b', say: 'There is somebody on the line who has been with us from the start. We took away the one thing they used every morning. They are not shouting. They are sad. Here, for you.', do: 'phone', shot: 'close', seconds: 15, options: [
        { text: 'That was my decision. Tell me about your mornings with it. I am listening to the end.', tone: 'honest', add: { fit: 7, craft: 4 }, sets: ['mine', 'asked'], then: 'morning' },
        { text: 'It was my decision, and it is not coming back. But I will stay on the line until you have another way.', tone: 'bold', add: { nerve: 7, craft: 3 }, sets: ['mine', 'stood'], then: 'way' },
        { text: 'Only three per cent of people used it.', tone: 'bluff', add: { fit: -9 }, then: 'three' },
        { text: 'I miss it, too. Shall we start a club?', tone: 'funny', add: { fit: 4, craft: -1 }, sets: 'laughed', then: 'club' }] },
      morning: { who: 'a', say: 'Thirteen minutes. At the end they thanked us. And we knew for the first time what it had been for.', do: 'nod', shot: 'close' },
      way: { who: 'b', say: 'First there was silence. Then: "Ah. That is shorter." And then, when I was about to hang up: "I liked the old one, though."', do: 'think', shot: 'close' },
      three: { who: 'a', say: 'Never tell anybody that they are three per cent. They go home and tell the other two.', do: 'frown', shot: 'close' },
      club: { who: 'b', say: 'It already exists. It meets every morning at eight, in my inbox.', do: 'coffee', shot: 'close' } } },
  ],
};
