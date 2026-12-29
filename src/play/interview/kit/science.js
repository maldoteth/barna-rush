// Science: research, laboratory, quality and safety. Exact people who are proud of a good "no". Format: docs/INTERVIEW-KIT.md
export default {
  trade: 'scientist',
  ask: [
    { goal: { text: 'Defend a result that is "nothing"', flag: 'nothing' }, nodes: {
      q: { who: 'a', say: 'Eight months of work. The result: no effect. None. I have paid for it, and tomorrow I have to explain it to people who have never seen a pipette. What did we get for the money?', do: 'lean', shot: 'over', options: [
        { text: 'A road that we need not take again. And two pages on why, so that nobody takes it again by accident.', tone: 'honest', add: { craft: 8, fit: 2 }, sets: 'nothing', then: 'road' },
        { text: 'What you paid for: an answer. If it always has to be "yes", you do not need a laboratory.', tone: 'bold', add: { nerve: 9 }, sets: 'nothing', then: 'answer' },
        { text: 'There is a trend. With a little goodwill one can see it.', tone: 'bluff', add: { craft: -8 }, then: 'trend' },
        { text: 'Four boxes full of "no". All of them beautifully labelled.', tone: 'funny', add: { fit: 5, craft: 1 }, sets: ['laughed', 'nothing'], then: 'boxes' }] },
      road: { who: 'b', say: 'Somebody did take it again. It was us. We had not written the two pages.', do: 'coffee', shot: 'close' },
      answer: { who: 'a', say: '... I also pay somebody who always says yes. They are more expensive. All right, I will tell them that.', do: 'think', shot: 'close' },
      trend: { who: 'b', say: 'I know that goodwill. It comes at eleven at night, and it brings its own ruler.', do: 'frown', shot: 'close' },
      boxes: { who: 'b', say: 'Labelled! Then you are already further than our second shelf.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'It worked. Once. Wonderfully. I did it. Since then you have tried it four times, with my notes, and nothing happens. What do you do?', do: 'point', shot: 'board', options: [
        { text: 'You do it again, and I stand beside you and write down what you do without noticing.', tone: 'honest', add: { craft: 9, fit: 2 }, then: 'beside' },
        { text: 'I tell everybody today that we do not have it yet. Once is a story, not a result.', tone: 'bold', add: { nerve: 7, craft: 4 }, sets: 'stood', then: 'story' },
        { text: 'I write the report about the time when it worked.', tone: 'safe', add: { craft: -8, nerve: -1 }, then: 'report' },
        { text: 'I put your photograph next to the machine. Perhaps it misses you.', tone: 'funny', add: { fit: 6, craft: -1 }, sets: 'laughed', then: 'photo' }] },
      beside: { who: 'b', say: 'I flick the tube with one finger. Always. I did not know that. It is in the instructions now: "Flick, like {b}."', do: 'laugh', shot: 'close' },
      story: { who: 'a', say: 'I have already told my neighbour. He took it well. He is a notary, he only believes things in two copies.', do: 'think', shot: 'close' },
      report: { who: 'b', say: 'There are whole libraries of those. Very quiet buildings.', do: 'coffee', shot: 'close' },
      photo: { who: 'b', say: 'We tried that. It worked the first time. Of course we could not repeat it.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Everybody here says "significant". I nod. I have been nodding for three years. Please tell me now, in one sentence, what it means. {B} is not allowed to help.', do: 'coffee', shot: 'two', options: [
        { text: 'That chance alone would rarely fool us like this. Not that it is big, and not that it matters.', tone: 'honest', add: { craft: 8, fit: 3 }, then: 'matters' },
        { text: 'Forget the word. Ask us two things: how big is it, and how sure are you?', tone: 'bold', add: { nerve: 6, craft: 5 }, then: 'big' },
        { text: 'That it is proven.', tone: 'bluff', add: { craft: -7 }, then: 'proven' },
        { text: 'That we may go home.', tone: 'funny', add: { fit: 5, craft: 1 }, sets: 'laughed', then: 'home' }] },
      matters: { who: 'a', say: 'Not that it matters! ... I have to ring two people. Perhaps five.', do: 'phone', shot: 'close' },
      big: { who: 'a', say: 'How big is it, and how sure are you. That will also work with the man who does our roof.', do: 'write', shot: 'close' },
      proven: { who: 'b', say: 'Somewhere in this city a statistician has just dropped a cup.', do: 'frown', shot: 'close' },
      home: { who: 'b', say: 'My old professor defined it like that. Not in the lecture. Afterwards, on the stairs, with a cigarette.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Stop something that is nearly finished', flag: 'stop' }, nodes: {
      q: { who: 'b', say: 'Friday, ten to six. The batch has to leave on Monday. One thermometer in the cold room says five degrees, as it should. The other one says nine. What do you do?', do: 'think', shot: 'close', options: [
        { text: 'The batch is on hold, with a note on the door. Then I fetch a third thermometer.', tone: 'honest', add: { craft: 9, nerve: 2 }, sets: 'stop', then: 'third' },
        { text: 'I believe the bad one until the good one proves that it is right. And I ring you at home.', tone: 'bold', add: { nerve: 6, craft: 5 }, sets: 'stop', then: 'home' },
        { text: 'I write down five. One of them says five.', tone: 'safe', add: { craft: -8, nerve: -2 }, then: 'five' },
        { text: 'I ask the yoghurt that somebody has put in there.', tone: 'funny', add: { fit: 5, craft: -3 }, sets: 'laughed', then: 'yoghurt' }] },
      third: { who: 'b', say: 'The third one said seven. Of course it did. It was a long Friday, and I slept very well on Sunday.', do: 'nod', shot: 'close' },
      home: { who: 'a', say: 'I was just lighting the barbecue. I said thank you. By Sunday I meant it.', do: 'laugh', shot: 'close' },
      five: { who: 'b', say: 'Whoever has two clocks believes the one that lets them stay in bed.', do: 'coffee', shot: 'close' },
      yoghurt: { who: 'b', say: 'There is no yoghurt in there. There must never be any yoghurt in there. ... Whose yoghurt?', do: 'stand', shot: 'close' } } },
  ],
  task: [
    { nodes: {
      q: { who: 'b', say: 'A test: does the new glue hold better than the old one? A nice clean plan. And with one line in it, we will learn nothing about the glue. Which line?', do: 'point', shot: 'screen', seconds: 45, task: { kind: 'spot', ask: 'Which line spoils the comparison?', lines: ['20 plates with the old glue, 20 with the new one.', 'All the plates come out of the same box.', 'Both glues dry for 24 hours.', 'Then all the plates are pulled until they break.', 'Old glue: in the cellar. New glue: on the roof.', 'The same person pulls, with the same machine.', 'The plates only have numbers, no names.', 'Every plate is written down, the odd ones, too.'], right: 4, near: [2], good: { add: { craft: 10, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'near' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'Exactly. In the end we would know whether the cellar is better than the roof. We do know. It is the roof.', do: 'laugh', shot: 'close' },
      near: { who: 'b', say: 'One can argue about that: perhaps the new one needs longer. But at least it is the same for both. Look for what is not the same.', do: 'nod', shot: 'close' },
      no: { who: 'b', say: 'That one is good, it makes things fair. Look for the one line in which the two glues do not live in the same place.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'I found this tube at the very back, behind the ice. On the label it says: "Important!" Nothing else. It has been important since 2019. Which three things belong on every label?', do: 'point', shot: 'close', task: { kind: 'pick', ask: 'Which three belong on it?', items: ['What is in it', '"Do not touch!"', 'The date', 'Who made it', 'A small skull, to be on the safe side'], right: [0, 2, 3], count: 3, good: { add: { craft: 8, fit: 3 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'What, when, who. The skull we keep for the drawer with the old cables.', do: 'laugh', shot: 'close' },
      ok: { who: 'a', say: 'Nearly. With yours I would know that I must be afraid, but not of what.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'Think of whoever finds it in five years. They want to know what it is, how old it is, and whom they can ring.', do: 'lean', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'I would like to tell the world about something new. {B} says: "Not yet." {BHe} says that quite often. Which order is right, so that I do not have to take it back later?', do: 'write', shot: 'two', task: { kind: 'order', ask: 'First thing first', items: ['Tell the world', 'Do it, with something to compare it with', 'Have somebody else repeat it', 'Write down which result would prove us wrong'], right: [3, 1, 2, 0], good: { add: { craft: 9, nerve: 1 }, then: 'yes' }, ok: { add: { craft: 2 }, then: 'ok' }, bad: { add: { craft: -7 }, then: 'no' } } },
      yes: { who: 'b', say: 'First how we could lose, and then we play. If one writes it down afterwards, one has always won.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Nearly, two steps have changed places. How we could lose, then the test, then somebody else, then the world. Before one looks, one is still honest.', do: 'lean', shot: 'close' },
      no: { who: 'a', say: 'I like your order. We did it like that in my last company. The correction was printed very small.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'No calculator. I take one part syrup and nine parts water, and stir. Of that I take one part, and again nine parts water. How much of the last glass is syrup?', do: 'coffee', shot: 'over', task: { kind: 'slider', ask: 'So much of it is still syrup', min: 0, max: 20, step: 1, start: 20, unit: ' %', best: [1, 1], fair: [2, 2], faces: [{ to: 0, do: 'think', say: '"None at all? I did put some in."' }, { to: 4, do: 'think', say: '{B} is stirring, and not looking at you.' }, { to: 12, do: 'lean', say: '"Taste it," says {b}.' }, { to: 20, do: 'laugh', say: '{A} likes it sweet.' }], good: { add: { craft: 9 }, then: 'yes' }, ok: { add: { craft: 3 }, then: 'ok' }, bad: { add: { craft: -6 }, then: 'no' } } },
      yes: { who: 'b', say: 'A tenth of a tenth. You would be surprised how many people add there. One of them made our lemonade for the summer party.', do: 'nod', shot: 'close' },
      ok: { who: 'b', say: 'Very close. A tenth of a tenth is one in a hundred. In a glass nobody notices. In our work somebody does.', do: 'think', shot: 'close' },
      no: { who: 'b', say: 'After the first time it is a tenth, and then a tenth of that: one in a hundred. One does not add it up, one gets poorer each time.', do: 'write', shot: 'close' } } },
  ],
  push: [
    { nodes: {
      q: { who: 'a', say: 'The stand for the fair is being printed. In very large letters: "PROVEN: TWICE AS GOOD". You tested it eleven times, and it was better in seven. The printer is waiting on the line.', do: 'phone', shot: 'close', seconds: 14, options: [
        { text: 'Print: "Better in seven of eleven tests." It is true, and nobody else at the fair will dare to.', tone: 'bold', add: { nerve: 8, craft: 4 }, sets: 'stood', then: 'seven' },
        { text: 'Take out "proven", and take out "twice". What is left I can sign.', tone: 'honest', add: { craft: 7, nerve: 4 }, sets: 'stood', then: 'left' },
        { text: 'Well, it is only a poster.', tone: 'safe', add: { craft: -5, nerve: -6 }, then: 'poster' },
        { text: 'Put a question mark behind it.', tone: 'funny', add: { fit: 5, nerve: 2 }, sets: 'laughed', then: 'mark' }] },
      seven: { who: 'a', say: 'And if somebody asks about the other four? ... Then they are standing at our stand. Oh, I see. That is good.', do: 'nod', shot: 'close' },
      left: { who: 'b', say: 'Then it says "as good". As good as what, everybody will ask. And there you are, with your eleven tests and a chair.', do: 'laugh', shot: 'close' },
      poster: { who: 'b', say: 'My old laboratory will walk past it. They will not say anything. They will take a photograph.', do: 'frown', shot: 'close' },
      mark: { who: 'a', say: 'The printer says that a question mark costs nothing extra. It annoys me how good that looks.', do: 'phone', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Somebody has written it on the internet, with a video: it happens that {mishap}. I want to answer in ten minutes that this is impossible. Is it impossible?', do: 'stand frown', shot: 'close', seconds: 15, options: [
        { text: 'No. I do not know yet. Write that we are looking, and that they will hear from us by noon tomorrow.', tone: 'honest', add: { craft: 8, nerve: 3 }, then: 'noon' },
        { text: 'I want to see it myself. Give me their number, and nobody writes anything until I have rung.', tone: 'bold', add: { nerve: 6, craft: 5 }, sets: 'asked', then: 'see' },
        { text: 'Impossible. We test everything.', tone: 'bluff', add: { craft: -8 }, then: 'all' },
        { text: 'Let us wait. These things pass.', tone: 'safe', add: { nerve: -6, craft: -2 }, then: 'pass' }] },
      noon: { who: 'a', say: '"We do not know yet." I have never written that sentence. It is quite short. ... Sent.', do: 'write', shot: 'close' },
      see: { who: 'b', say: 'They will show it to you in a minute and a half. After that we shall all be very quiet and very busy.', do: 'nod', shot: 'close' },
      all: { who: 'b', say: 'Everything that occurred to us. This person had a better idea.', do: 'think', shot: 'close' },
      pass: { who: 'a', say: 'It has four hundred comments. One of them is from my old maths teacher.', do: 'phone', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'I have looked at your costs. Half of your tests are tests in which nothing is done! "Control group." Nothing happens there! Cut them, and we save half.', do: 'stand', shot: 'close', seconds: 14, options: [
        { text: 'They show what happens without us. If I cut them, it costs half, and we have no answer at all.', tone: 'honest', add: { craft: 9, nerve: 3 }, then: 'without' },
        { text: 'No. Cut all of it, or none of it. Half a bridge is not a cheaper bridge.', tone: 'bold', add: { nerve: 9, craft: 2 }, sets: 'stood', then: 'bridge' },
        { text: 'Perhaps we could cut just a few of them.', tone: 'safe', add: { nerve: -7, craft: -3 }, then: 'few' },
        { text: 'Nothing happens? You have never seen {b} watching them.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'watch' }] },
      without: { who: 'a', say: 'What happens without us. ... I would like to have a group like that for my meetings.', do: 'think', shot: 'close' },
      bridge: { who: 'b', say: 'May I use that? There is a budget round in November, and I would like to say it very calmly.', do: 'laugh', shot: 'close' },
      few: { who: 'b', say: 'And in May {aHe} comes for the others. It is already in {aHis} calendar. I have seen it.', do: 'frown', shot: 'two' },
      watch: { who: 'b', say: 'Nineteen hours. Nothing happened. It was perfect.', do: 'nod', shot: 'close' } } },
  ],
};
