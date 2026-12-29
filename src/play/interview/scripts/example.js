// A short made-up interview at a company that does not exist. It shows every part of the format once; copy it to begin a new one. Format: docs/INTERVIEW.md
export default {
  company: 'example', name: 'Barana', role: { title: 'Product Engineer', team: 'Stairs', url: 'https://example.com/jobs/1', seen: '2026-12-25' }, room: 'loft',
  people: {
    ana: { name: 'Ona Fuster', title: 'Founder', invented: true, voice: { gender: 'f', age: 41, accent: 'Catalan', mood: 'warm, fast' } },
    pol: { name: 'Pol Vidrier', title: 'Engineering lead', invented: true, voice: { gender: 'm', age: 36, accent: 'Barcelona', mood: 'dry' } },
  },
  goals: [{ text: 'Find out why the last one left', flag: 'why_left' }, { text: 'Do not say synergy', flag: '!synergy' }, { text: 'Get them to laugh once', flag: 'laughed' }],
  hints: [
    { id: 'knows_lift', where: 'poster', text: 'A poster on the wall: "Every stair has a story. 11,402 lifts have none." Their first customer was a building without a lift.' },
    { id: 'knows_demo', where: 'demo', text: 'The demo on the tablet freezes for three seconds each time somebody opens the list of neighbours.' },
    { id: 'knows_pol', where: 'desk', text: 'The receptionist, quietly: "Pol asks one trap question. He likes it when people say they do not know."' },
    { id: 'knows_menu', where: 'bar', text: 'At the bar downstairs one of their designers sighs into a cortado: "We ship on Fridays. Nobody has ever asked why."' },
  ],
  start: 'hello',
  nodes: {
    hello: { who: 'ana', say: 'You found us! Four floors and no lift. I promise that is not the first test.', do: 'stand shake', shot: 'wide', then: 'hello2' },
    hello2: { who: 'pol', say: 'It is a little bit the first test. Did you come by bike?', do: 'sit', shot: 'two', options: [
      { text: 'By Bicing. I arrived warm, but I arrived.', tone: 'honest', add: { fit: 5 }, sets: 'bike', then: 'about' },
      { text: 'I ran up the stairs twice. The first time I enjoyed it too much.', tone: 'funny', add: { fit: 4, nerve: 4 }, sets: 'laughed', then: 'laugh' },
      { text: 'A building without a lift: like your first customer. Is that on purpose?', tone: 'bold', secret: 'knows_lift', add: { craft: 6, fit: 9, nerve: 5 }, sets: ['laughed', 'homework'], then: 'homework' },
      { text: 'Yes. I believe there is great synergy between bikes and startups.', tone: 'bluff', add: { fit: -9, nerve: 2 }, sets: 'synergy', then: 'synergy' }] },
    laugh: { who: 'both', say: 'Ha! Bé, we have a runner.', do: 'laugh', shot: 'two', then: 'about' },
    homework: { who: 'ana', say: 'Nobody has ever noticed that. Pol, they read the poster. Somebody read the poster!', do: 'laugh lean', shot: 'them', then: 'about' },
    synergy: { who: 'pol', say: 'We had a jar for that word. The jar paid for the coffee machine.', do: 'frown coffee', shot: 'close', then: 'about' },
    about: { who: 'ana', say: 'So. We make software for the stairs of Barcelona: who cleans, who pays, who never closes the front door. What would you do in your first week?', do: 'lean talk', shot: 'over', seconds: 14, late: 'silence', options: [
      { text: 'Sit with a building manager for two days and only take notes.', tone: 'honest', add: { craft: 7, fit: 5 }, then: 'bug' },
      { text: 'Ship something small on day two. Then you can shout at me about something real.', tone: 'bold', add: { craft: 4, nerve: 8 }, sets: 'fast', then: 'bug' },
      { text: 'Make the list of neighbours stop freezing. It takes three seconds.', tone: 'bold', secret: 'knows_demo', add: { craft: 13, nerve: 5 }, sets: 'homework', then: 'ouch' },
      { text: 'Learn the culture, meet the team, understand the processes.', tone: 'safe', add: { craft: -3, fit: 2, nerve: -5 }, then: 'yawn' }] },
    silence: { who: 'ana', say: 'Tranquil. It is a big question for four floors of stairs. Let us look at something concrete.', do: 'nod', shot: 'them', then: 'bug' },
    ouch: { who: 'pol', say: 'Ouch. That is my list. Three point four seconds, actually.', do: 'laugh', shot: 'close', sets: 'laughed', then: 'bug' },
    yawn: { who: 'pol', say: 'And in the second week, the processes understand you?', do: 'frown', shot: 'close', add: { fit: -2 }, then: 'bug' },
    bug: { who: 'pol', say: 'Here. This went live on a Friday, and on Monday an old lady on the Carrer Verdi paid for the whole stair. Where is it?', do: 'point', shot: 'screen', seconds: 40, task: { kind: 'spot', ask: 'Find the line that made one neighbour pay for everybody', lines: ['function bill(stair, cost) {', '  const flats = stair.flats.filter(f => f.active);', '  const share = cost / flats.length;', '  const bills = [];', '  for (const f of flats) {', '    const due = f.exempt ? 0 : share;', '    bills.push({ flat: f.id, due });', '  }', '  bills[0].due = cost - share * (bills.length - 1 || cost);', '  return bills;', '}'], right: 8, near: [2, 5], good: { add: { craft: 14, nerve: 4 }, sets: 'found', then: 'found' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -8, nerve: -3 }, then: 'missed' } } },
    found: { who: 'pol', say: 'There it is. It took us a day. We sent her flowers, and she sent us an invoice for the vase.', do: 'laugh nod', shot: 'them', then: 'order' },
    near: { who: 'pol', say: 'Warm. That line is not pretty either. It was the one that rounds what is left.', do: 'nod', shot: 'them', then: 'order' },
    missed: { who: 'pol', say: 'No. But do not worry, I also looked there first. For six hours.', do: 'frown', shot: 'close', then: 'order' },
    order: { who: 'ana', say: 'Whiteboard. Four things on fire, one of you. What do you do first?', do: 'stand point', shot: 'board', task: { kind: 'order', ask: 'Put them in order: first thing first', items: ['Answer the investor who wants a new logo', 'Stop the wrong bills going out', 'Call the old lady', 'Write the test that would have caught it'], right: [1, 2, 3, 0], good: { add: { craft: 7, fit: 5 } }, ok: { add: { craft: 2 } }, bad: { add: { craft: -5, fit: -3 } } }, then: 'trap' },
    trap: { who: 'pol', say: 'Last one from me. How many stairs are there in this city?', do: 'lean think', shot: 'close', seconds: 10, options: [
      { text: 'I do not know. I would count one street and then multiply.', tone: 'honest', add: { craft: 5, fit: 5, nerve: 3 }, then: 'ask' },
      { text: 'Four hundred thousand and eleven.', tone: 'bluff', add: { craft: -4, nerve: 4 }, then: 'bluffed' },
      { text: 'Fewer than there were this morning, in my legs.', tone: 'funny', needs: '!bike', add: { fit: 6 }, sets: 'laughed', then: 'ask' },
      { text: 'After what happened with the bill, I would not trust anybody\'s number.', tone: 'bold', needs: 'found', add: { nerve: 8, craft: 3 }, then: 'ask' }] },
    bluffed: { who: 'pol', say: 'And eleven. I like the eleven. I do not believe the rest.', do: 'frown', shot: 'close', then: 'ask' },
    ask: { who: 'ana', shot: 'two', do: 'coffee', says: [{ needs: 'synergy', say: 'I have to go back to the word with S. But first: do you want to ask us something?' }, { needs: 'fast', say: 'You said you would ship on day two. I wrote that down. Now you: ask us something.' }], say: 'Now you. Ask us something, anything.', options: [
      { text: 'Why did the last one in this chair leave?', tone: 'bold', add: { nerve: 8, fit: 2 }, sets: 'why_left', then: 'left' },
      { text: 'What will you be proud of in two years?', tone: 'honest', add: { fit: 7 }, then: 'proud' },
      { text: 'Why do you ship on Fridays?', tone: 'bold', secret: 'knows_menu', add: { craft: 6, nerve: 7, fit: 4 }, sets: 'homework', then: 'friday' },
      { text: 'No, everything is very clear, thank you.', tone: 'safe', add: { fit: -7, nerve: -5 }, then: 'money' }] },
    left: { who: 'ana', say: 'Because I changed the plan every week and called it vision. I do it every second week now.', do: 'lean', shot: 'close', then: 'money' },
    proud: { who: 'ana', say: 'That neighbours say hello again. And that Pol goes home at six.', do: 'nod', shot: 'them', then: 'money' },
    friday: { who: 'both', say: '... Why do we ship on Fridays?', do: 'think', shot: 'two', add: { fit: 2 }, then: 'money' },
    money: { who: 'ana', say: 'Then the uncomfortable one. What do you want to earn?', do: 'lean write', shot: 'over', task: { kind: 'slider', ask: 'Your number, before tax, a year', min: 28, max: 95, step: 1, start: 40, unit: ' 000 €', best: [50, 62], fair: [42, 70], faces: [{ to: 38, do: 'frown', say: 'Pol looks worried for you.' }, { to: 49, do: 'nod', say: 'Ona nods a little too fast.' }, { to: 62, do: 'think', say: 'Ona writes something down.' }, { to: 75, do: 'frown', say: 'Somebody breathes in.' }, { to: 95, do: 'laugh', say: 'Pol counts the stairs again.' }], good: { add: { nerve: 7, fit: 3 } }, ok: { add: { nerve: 2 } }, bad: { add: { nerve: -6 } } }, then: 'end' },
    hired: { who: 'ana', says: [{ needs: 'homework', say: 'You read the poster, you broke our demo, you came up four floors. When can you start?' }], say: 'Pol is nodding. Pol never nods. When can you start?', do: 'stand shake', shot: 'two', then: 'hired2' },
    hired2: { who: 'pol', say: 'Not on a Friday.', do: 'laugh', shot: 'close' },
    kindno: { who: 'ana', say: 'I enjoyed this. It is a no for today, and I will tell you exactly why, because nobody ever does.', do: 'stand shake', shot: 'them' },
  },
  ends: { hired: [{ then: 'hired' }], failed: [{ low: 'craft', then: 'kindno', why: 'They liked you, but Pol wants to see you find the line that does the damage. Practise on something real.' }, { low: 'fit', then: 'kindno', why: 'They liked the work, but you never asked who lives behind the doors.' }, { then: 'kindno', why: 'They liked you, but you let go of every idea as soon as somebody frowned.' }] },
  pass: { total: 60, floor: 35 },
  // played as the last challenge: these nodes lie over the others, and it is harder
  dream: { start: 'd_hello', goals: [{ text: 'Say what you would change first', flag: 'change' }, { text: 'Do not say synergy', flag: '!synergy' }], nodes: {
    d_hello: { who: 'both', say: 'So you came back. For the big chair this time.', do: 'stand shake', shot: 'wide', then: 'd_why' },
    d_why: { who: 'ana', say: 'You could work anywhere now. Three companies said yes. Why these stairs?', do: 'lean', shot: 'close', seconds: 12, options: [
      { text: 'Because this is the only product my grandmother has ever asked me about.', tone: 'honest', add: { fit: 9, nerve: 3 }, then: 'd_change' },
      { text: 'Because you are losing, and I like the last ten minutes of a match.', tone: 'bold', add: { nerve: 9, fit: -2 }, then: 'd_change' },
      { text: 'Because it is my dream and I believe in dreams.', tone: 'safe', add: { fit: -3, nerve: -6 }, then: 'd_change' }] },
    d_change: { who: 'pol', say: 'And what do you break first?', do: 'frown', shot: 'close', options: [
      { text: 'Friday releases.', tone: 'funny', add: { fit: 6, craft: 4 }, sets: ['change', 'laughed'], then: 'bug' },
      { text: 'Nothing for a month. I want to know why each thing is there.', tone: 'honest', add: { craft: 7 }, then: 'bug' },
      { text: 'The list of neighbours. All of it. It should be a map.', tone: 'bold', add: { craft: 6, nerve: 5 }, sets: 'change', then: 'bug' }] },
  } },
};
