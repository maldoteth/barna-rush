// Care: clinics, therapy at home, social work, nursing. Calm people who sit down before they speak. The humour comes from the patients, never at their cost. Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'care professional',
  ask: [
    { goal: { text: 'Hear what is said at the door', flag: 'handle' }, nodes: {
      q: { who: 'b', say: 'Ten past nine. Your nine o\'clock is waiting outside. The person in front of you gets up, has one hand on the door handle, and says: "Oh, and one more thing." You know that voice. What do you do?', do: 'lean', shot: 'close', options: [
        { text: 'I sit down again and say: "Tell me." And outside I let them know that it will be ten minutes.', tone: 'honest', add: { fit: 7, craft: 5 }, sets: 'handle', then: 'sit' },
        { text: 'I say: "That deserves more than two minutes." And I give them a time this week, written down.', tone: 'bold', add: { nerve: 6, craft: 5 }, sets: 'handle', then: 'slip' },
        { text: '"Please mention that at your next appointment."', tone: 'safe', add: { fit: -6, craft: -3 }, then: 'next' },
        { text: 'I listen, and finish my notes at the same time.', tone: 'bluff', add: { fit: -3, craft: -2 }, then: 'type' }] },
      sit: { who: 'b', say: 'Sitting down is the whole secret. It takes the same four minutes, and to the other person it feels like twenty.', do: 'nod', shot: 'close' },
      slip: { who: 'a', say: 'Written down is good. People keep a slip like that. I have seen one on a fridge, a year later, under the best magnet.', do: 'nod', shot: 'close' },
      next: { who: 'b', say: 'You would get a nod, and a very polite goodbye. It is the polite ones that I still think about.', do: 'think', shot: 'close' },
      type: { who: 'a', say: 'We once put a small mirror beside the screen, so that we could see our faces while typing. That afternoon nobody typed.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Somebody does not want your help. "I have managed on my own for forty years." The form says that you should help. You have half an hour. What do you do with it?', do: 'think', shot: 'over', options: [
        { text: 'I ask to be shown how they do it. There are forty years in that. Then we see what is missing.', tone: 'honest', add: { craft: 7, fit: 5 }, then: 'shown' },
        { text: 'A no is a no. I write it down as a no, and ask whether I may come by again on Friday.', tone: 'bold', add: { nerve: 7, craft: 3 }, then: 'friday' },
        { text: 'It is on the form, so we do it. It is for their own good.', tone: 'safe', add: { fit: -6, craft: -2 }, then: 'form' },
        { text: 'I say: "Good, then you can help me. Where is the light switch here?"', tone: 'funny', add: { fit: 7 }, sets: 'laughed', then: 'light' }] },
      shown: { who: 'b', say: 'I was shown how to get out of a low armchair without waking the cat. We teach it to everybody now.', do: 'laugh', shot: 'close' },
      friday: { who: 'a', say: '"If you must." That is the warmest invitation there is. By the third Friday the cups were already out.', do: 'nod', shot: 'close' },
      form: { who: 'b', say: 'The form was complete. The week after, nobody opened.', do: 'think', shot: 'close' },
      light: { who: 'b', say: 'Behind the door. It is always behind the door. And then you are shown the photographs, and you have arrived.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Report a mistake of your own', flag: 'report' }, nodes: {
      q: { who: 'b', say: 'Half past nine in the evening, you are at home. Suddenly you know: you wrote that note in the wrong file. Two names that look alike. Probably it does not matter. Probably.', do: 'coffee', shot: 'close', options: [
        { text: 'I ring now. Whoever is on duty puts it right, and tomorrow I write down how it happened.', tone: 'honest', add: { craft: 8, nerve: 4 }, sets: 'report', then: 'ring' },
        { text: 'I ring now, and tomorrow I ask why those two files look the same. The next one will not notice.', tone: 'bold', add: { craft: 6, nerve: 6 }, sets: 'report', then: 'alike' },
        { text: 'I put it right tomorrow, first thing, before anybody sees it.', tone: 'safe', add: { craft: -8, nerve: -2 }, then: 'before' },
        { text: 'That has never happened to me.', tone: 'bluff', add: { craft: -5, fit: -3 }, then: 'never' }] },
      ring: { who: 'b', say: 'I was the one on duty when somebody rang like that. It took two minutes. I have trusted that voice ever since.', do: 'nod', shot: 'close' },
      alike: { who: 'a', say: 'Ours are yellow and green now. Nobody finds them pretty, and nobody mixes them up.', do: 'nod', shot: 'close' },
      before: { who: 'b', say: 'A mistake does not frighten me. "Before anybody sees it" does.', do: 'think', shot: 'close' },
      never: { who: 'a', say: 'Then nobody has looked. I say that kindly. In my case somebody looked.', do: 'lean', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'A colleague of yours is good, really good. For some weeks now, a bit sharp with everybody. You ask. "It is nothing." What do you do with this nothing?', do: 'lean', shot: 'over', options: [
        { text: 'I take over one of their visits, and afterwards I ask again. Outside, walking, without a desk.', tone: 'honest', add: { fit: 8, craft: 2 }, then: 'walk' },
        { text: 'I say what I saw: "You were sharp today. That is not like you." And then I keep quiet.', tone: 'bold', add: { nerve: 7, fit: 3 }, then: 'quiet' },
        { text: 'If they say that it is nothing, I respect that.', tone: 'safe', add: { fit: -5, nerve: -2 }, then: 'nothing' },
        { text: 'I bring croquetes. Nobody is sharp with a croqueta in their mouth.', tone: 'funny', add: { fit: 5 }, sets: 'laughed', then: 'croqueta' }] },
      walk: { who: 'b', say: 'Somebody did that with me. For ten minutes we talked about tomatoes. Then it came.', do: 'nod', shot: 'close' },
      quiet: { who: 'a', say: 'The keeping quiet is the hard half. I usually spoil it with a joke.', do: 'nod', shot: 'close' },
      nothing: { who: 'b', say: 'You would not accept that word from anybody you look after. Why from us?', do: 'think', shot: 'close' },
      croqueta: { who: 'a', say: 'Tried and tested on the late shift. It ought to be in the guidelines, under "first measures".', do: 'laugh', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'First visit. Somebody opens the door a hand\'s width and looks at your bag. You have four things to do in there. In which order?', do: 'write', shot: 'board', task: { kind: 'order', ask: 'From the door to the goodbye', items: ['Try one small thing together', 'Agree what happens next, and when', 'Say who you are and why you have come', 'Ask what they would like to be able to do again'], right: [2, 3, 0, 1], good: { add: { craft: 7, fit: 4 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -5, fit: -3 }, then: 'no' } } },
      yes: { who: 'b', say: 'And nobody said the word "assessment". You notice it: after the second step, somebody offers you a chair.', do: 'nod', shot: 'close' },
      ok: { who: 'a', say: 'Nearly, two steps have changed places. Who I am, what you wish for, one small thing, and then the plan. In that order the door opens wider by itself.', do: 'lean', shot: 'close' },
      no: { who: 'b', say: 'It is a good plan. But it is yours. Ask first. One lady told me that all she wanted was to water her own geraniums.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'A handover for the night. Friendly, tidy, all of it true. And one line helps nobody at three in the morning. Which one would you send back?', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line can the night do nothing with?', lines: ['Room 4, handover at 20:00', 'Slept from 14:00 to 15:30.', 'Drank four glasses of water, ate half of the dinner.', 'Tablet given at 18:00, the next one at 22:00.', 'Walked to the window and back, with the stick.', 'Was a bit strange in the afternoon.', 'The daughter rings at 21:00. Please put her through.', 'Likes the small lamp to stay on.'], right: 5, near: [2], good: { add: { craft: 9, fit: 2 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: '"A bit strange." Since when? How? Different from yesterday? That line keeps the whole night shift awake, and it tells them nothing.', do: 'nod', shot: 'close' },
      near: { who: 'b', say: 'You could ask which half. But one can work with it. Look for the line that is a feeling, and has no time and no example.', do: 'lean', shot: 'close' },
      no: { who: 'a', say: 'No, I like that one. Somebody looked closely there. Look for the line where somebody only had a feeling, and then went home.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Three sentences, from three kitchens, all from this week. You cannot do everything yourself, and you should not. Whom do you bring along next time?', do: 'point', shot: 'board', task: { kind: 'match', ask: 'Who can help best?', left: ['"I never know which tablet is for the evening"', '"I no longer dare to get into the bath"', '"I do not understand these forms for the grant"'], right: ['Occupational therapist', 'Social worker', 'Pharmacist', 'Night nurse'], pairs: [2, 0, 1], good: { add: { craft: 9, fit: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'a', say: 'A box with seven lids, a handle on the wall, and an hour with a pen. Three small things, and three people sleep better.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Two are right. The third would come, drink a coffee, and tell you on the stairs who should have come instead. That is worth something, too.', do: 'laugh', shot: 'close' },
      no: { who: 'a', say: 'They would all come, and all be kind. But listen again to what each of them says that they cannot do.', do: 'lean', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'The telephone. "I am the niece. How is my uncle?" She sounds worried, and she sounds nice. You have never heard her before. Which two things do you do?', do: 'phone', shot: 'close', task: { kind: 'pick', ask: 'Which two are right?', items: ['Tell her only the good news', 'Ask him whether she may know', 'Say that nobody of that name is here', 'Take her number, and promise to ring back', 'Tell her everything, she is family'], right: [1, 3], count: 2, good: { add: { craft: 7, fit: 4 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'He said: "Which niece? ... Ah, that one. Yes, tell her everything. And that she still has my ladder."', do: 'laugh', shot: 'close' },
      ok: { who: 'a', say: 'Half. Remember whose news it is. It is not ours, and it is not hers. It is his.', do: 'nod', shot: 'close' },
      no: { who: 'b', say: 'Good news is news, too, and it belongs to him. Ask him first. He is lying ten metres away, and he can talk.', do: 'think', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'a', say: 'I have done the sums. You need twenty-six minutes for a visit. The plan says twenty. From Monday I need you at twenty.', do: 'stand', shot: 'close', seconds: 15, options: [
        { text: 'Come along with me tomorrow. Then you tell me which six minutes I should leave out.', tone: 'bold', add: { nerve: 9, fit: 2 }, sets: 'stood', then: 'along' },
        { text: 'Some need fifteen, and some need forty. Let us plan them like that, then the day works out.', tone: 'honest', add: { craft: 8, nerve: 3 }, then: 'forty' },
        { text: 'All right. I will talk faster.', tone: 'safe', add: { nerve: -7, fit: -3 }, then: 'faster' },
        { text: 'Twenty is possible with everybody who has no stairs, no shoes and no story.', tone: 'funny', add: { fit: 4, nerve: 4 }, sets: 'laughed', then: 'stairs' }] },
      along: { who: 'a', say: 'I went along with somebody once. The six minutes were: putting the shoes back on, and "How is your sister?" ... I will look at the plan again.', do: 'think', shot: 'close' },
      forty: { who: 'b', say: 'That would be a plan. What we have is a wish with little squares.', do: 'laugh', shot: 'close' },
      faster: { who: 'b', say: 'Then they nod faster. They do not understand faster.', do: 'frown', shot: 'close' },
      stairs: { who: 'a', say: 'I know one like that. Ground floor, slippers, says only "good morning". ... Fine. I have understood.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'A man at the reception, loud: "My mother has been waiting for fifty minutes!" The whole waiting room is looking at you. And he is right about the fifty.', do: 'stand', shot: 'over', seconds: 13, options: [
        { text: 'Fifty is too long. I am sorry. How is she, and what does she need right now?', tone: 'honest', add: { fit: 7, craft: 4 }, then: 'needs' },
        { text: 'I go round the desk, stand next to him, and say when it is her turn. The true time, not a nice one.', tone: 'bold', add: { nerve: 7, craft: 3 }, sets: 'stood', then: 'time' },
        { text: '"Would you please lower your voice? Others are waiting, too."', tone: 'safe', add: { fit: -7, nerve: 1 }, then: 'voice' },
        { text: '"It will only be a moment!"', tone: 'bluff', add: { nerve: -4, fit: -3 }, then: 'moment' }] },
      needs: { who: 'b', say: 'A glass of water, and her glasses from the car. He fetched both. He had only been loud because nobody had given him anything to do.', do: 'nod', shot: 'close' },
      time: { who: 'a', say: '"Twelve minutes." It was twelve. He thanked me for twelve more minutes of waiting. I have never forgotten that.', do: 'nod', shot: 'close' },
      voice: { who: 'b', say: 'He did lower it. Then he said the same thing again, quietly. That was much worse.', do: 'think', shot: 'close' },
      moment: { who: 'a', say: 'It was the fifth moment that day. He had counted those, too.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Marketing has promised something: "Somebody is with you within the hour, day and night." It is already on the buses. At night there are two of you. What do we do?', do: 'frown', shot: 'close', seconds: 15, options: [
        { text: 'Take it off the buses. Whoever waits for an hour that never comes will not ring us again.', tone: 'bold', add: { nerve: 8, craft: 3 }, sets: 'stood', then: 'buses' },
        { text: 'Within the hour somebody rings back who knows the work. That one we can keep. Write that.', tone: 'honest', add: { craft: 8, fit: 2 }, then: 'rings' },
        { text: 'We will manage. We have always managed.', tone: 'safe', add: { nerve: -8 }, then: 'manage' },
        { text: 'Then at least the bus should give us a lift.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'lift' }] },
      buses: { who: 'a', say: 'Do you know what a bus costs? ... No, you are right. Do you know what the other thing costs? I will ring them.', do: 'phone', shot: 'close' },
      rings: { who: 'b', say: 'That I can do at four in the morning, in slippers. And mostly a voice is what they wanted anyway.', do: 'nod', shot: 'close' },
      manage: { who: 'b', say: 'We did always manage. There used to be four of us who always managed.', do: 'think', shot: 'close' },
      lift: { who: 'a', say: 'The night bus does stop outside. I am not going to think about that any further. Or only a little.', do: 'laugh', shot: 'close' } } },
  ],
};
