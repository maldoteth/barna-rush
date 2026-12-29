// What every interview can have, whatever the firm and the job. Words in braces: docs/INTERVIEW-KIT.md
export const COMMON = {
  /** The advert, for jobs that are really open: {must1..3} is what it asks for, {duty1..2} what one does there. */
  advert: [
    { nodes: {
      q: { who: 'a', say: 'I have our advert here. We ask for {must1}, {must2}, and {must3}. Nobody has all three. Which one is your weak one?', do: 'point', shot: 'over', options: [
        { text: '{Must1}. I can do it, but slowly, and I tell people when it takes me longer.', tone: 'honest', add: { fit: 6, craft: 3 }, sets: 'open', then: 'slow' },
        { text: '{Must2}. That is why I would start there, in the first week, before I get comfortable.', tone: 'bold', add: { nerve: 7, craft: 2 }, then: 'start' },
        { text: 'None of them, really.', tone: 'bluff', add: { fit: -6, nerve: -2 }, sets: 'cocky', then: 'none' },
        { text: 'Reading adverts. I stopped at "table football".', tone: 'funny', add: { fit: 4, craft: -2 }, sets: 'laughed', then: 'table' }] },
      slow: { who: 'b', say: 'Slowly is fine. The fast ones we had to do twice.', do: 'nod', shot: 'close' },
      start: { who: 'a', say: 'First the cold water, then breakfast. I know people who live like that. They are exhausting, and always right.', do: 'laugh', shot: 'close' },
      none: { who: 'b', say: 'I wrote that advert. I do not have all three.', do: 'coffee', shot: 'close' },
      table: { who: 'a', say: 'We sold it. Nobody played, but everybody mentioned it. ... So, the other things on the page.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Prove that you have read the advert', flag: 'read' }, nodes: {
      q: { who: 'b', say: 'Quick test. Two of these lines are really in our advert for {role}. The others are from other people\'s adverts. Most candidates find out here that they have applied to somebody else.', do: 'point', shot: 'board', task: { kind: 'pick', ask: 'Which two would you do here?', items: ['{line0}', '{line1}', '{line2}', '{line3}', '{line4}'], right: 'advert', good: { add: { craft: 7, fit: 4 }, sets: 'read', then: 'yes' }, ok: { add: { craft: 1 }, then: 'half' }, bad: { add: { craft: -5, fit: -4 }, then: 'no' } } },
      yes: { who: 'b', say: 'Both. You would be surprised. One man last month argued with me about the ones that were not ours.', do: 'nod', shot: 'close' },
      half: { who: 'a', say: 'One of the two. That is still one more than I remembered, and I signed it.', do: 'laugh', shot: 'close' },
      no: { who: 'b', say: 'Neither. But somewhere in this city somebody is waiting for you with a chair.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'On paper the job is this: {duty1}. And: {duty2}. What do you think it is really?', do: 'lean', shot: 'over', options: [
        { text: 'The second one most of the week, and the first one whenever somebody is watching.', tone: 'funny', add: { fit: 5, nerve: 3 }, sets: 'laughed', then: 'watch' },
        { text: 'I would ask whoever did it last. What did they spend their Tuesdays on?', tone: 'honest', add: { craft: 7, fit: 3 }, sets: 'asked', then: 'tuesday' },
        { text: 'Exactly what is written there.', tone: 'safe', add: { nerve: -4, craft: -2 }, then: 'exact' },
        { text: 'Something that is not in the advert, and that you are a little afraid to tell me.', tone: 'bold', add: { nerve: 8 }, then: 'afraid' }] },
      watch: { who: 'b', say: 'You have worked before.', do: 'coffee', shot: 'close' },
      tuesday: { who: 'b', say: 'On finding out who knows things. Half the job is walking over to people. Good question. Nobody ever asks about Tuesdays.', do: 'nod', shot: 'close' },
      exact: { who: 'a', say: 'It took two people and one afternoon to write that. It was a Friday.', do: 'think', shot: 'close' },
      afraid: { who: 'a', say: '... It changes. What I have just read to you was true in October. There, now I have said it.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'One line from the advert: "{duty1}". It sounds so harmless. What goes wrong with it? There is always something.', do: 'lean', shot: 'over', options: [
        { text: 'That two people each think the other one is doing it. Most things go wrong like that.', tone: 'honest', add: { craft: 7, fit: 3 }, then: 'two' },
        { text: 'That it is done perfectly, and nobody needed it.', tone: 'bold', add: { craft: 5, nerve: 4 }, then: 'red' },
        { text: 'Nothing, if one is well organised.', tone: 'safe', add: { craft: -5 }, then: 'folder' },
        { text: 'The printer. In the end it is always the printer.', tone: 'funny', add: { fit: 6, craft: -1 }, sets: 'laughed', then: 'printer' }] },
      two: { who: 'a', say: 'Last month it was three people. All three were very relieved.', do: 'laugh', shot: 'close' },
      red: { who: 'b', say: '... Some time I would like to go through my own week with you. With a red pen.', do: 'think', shot: 'close' },
      folder: { who: 'b', say: 'I am well organised. I have a folder for the things that went wrong. It is in its second volume.', do: 'coffee', shot: 'close' },
      printer: { who: 'a', say: 'Ours stands two storeys away from everybody who uses it. One stays fit.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Give them a date, not a "soon"', flag: 'date' }, nodes: {
      q: { who: 'a', say: 'Monday, nine o\'clock. "{duty1}", and at the same time: "{duty2}". Both for today. You have one morning, and I am not going to help you.', do: 'write', shot: 'board', seconds: 18, options: [
        { text: 'Which of the two is somebody waiting for? That one first. The other gets a new date, and it gets it now.', tone: 'honest', add: { craft: 8, fit: 2 }, sets: 'date', then: 'date' },
        { text: 'The one that gets worse if it waits. The other one only gets louder.', tone: 'bold', add: { craft: 7, nerve: 3 }, then: 'louder' },
        { text: 'I work on both at the same time.', tone: 'safe', add: { craft: -5, nerve: -2 }, then: 'halves' },
        { text: 'Both done by ten.', tone: 'bluff', add: { craft: -4, nerve: 1 }, then: 'ten' }] },
      date: { who: 'b', say: 'Now, and not "soon". Somebody who gives a date before lunch may stay for lunch.', do: 'nod', shot: 'close' },
      louder: { who: 'a', say: 'Worse, or only louder. I know people who have been here for years and cannot tell the two apart. One of them is me.', do: 'laugh', shot: 'close' },
      halves: { who: 'b', say: 'I did that once. In the end I had two halves, and they did not fit together.', do: 'think', shot: 'close' },
      ten: { who: 'a', say: 'At ten the heating is not even warm.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'We ask for {must1}. {B} wanted that in the advert. I did not. Be careful what you say now, we are both sitting here.', do: 'lean', shot: 'two', options: [
        { text: 'Then I would first like to know what went wrong without it.', tone: 'honest', add: { craft: 7, fit: 2 }, sets: 'asked', then: 'march' },
        { text: 'It belongs in there. In the first month somebody will be glad of it.', tone: 'bold', add: { nerve: 7, craft: 1 }, then: 'writing' },
        { text: 'You are both right.', tone: 'safe', add: { nerve: -5, fit: -2 }, then: 'both' },
        { text: 'I shall say nothing until one of you has left the room.', tone: 'funny', add: { fit: 6, nerve: 1 }, sets: 'laughed', then: 'left' }] },
      march: { who: 'b', say: 'A morning in March. I do not want to talk about it. But thank you for asking.', do: 'nod', shot: 'close' },
      writing: { who: 'b', say: 'Ha! I would like that in writing, please, with today\'s date.', do: 'laugh', shot: 'two' },
      both: { who: 'b', say: 'Nobody here is ever both right. We take turns. Today it is {a}, until noon.', do: 'coffee', shot: 'close' },
      left: { who: 'a', say: 'We did that with the last one. We both left. When we came back, somebody had tidied our cupboard.', do: 'laugh', shot: 'close' } } },
  ],
  /** For somebody who rings although nothing is advertised. */
  uninvited: [
    { nodes: {
      q: { who: 'a', say: 'I must be honest: we are not looking for anybody today. But you rang, and nobody rings any more, they all send forms. So. Why us?', do: 'lean', shot: 'over', options: [
        { text: 'I know how it feels when {mishap}. Less of that, please.', tone: 'honest', add: { craft: 6, fit: 5 }, sets: 'asked', then: 'know' },
        { text: 'You have a bell. The other companies have a login.', tone: 'funny', add: { fit: 6 }, sets: 'laughed', then: 'bell' },
        { text: 'You are not looking yet. By the time you write the advert, I will be somewhere else.', tone: 'bold', add: { nerve: 8 }, then: 'yet' },
        { text: 'I have always admired your company and its values.', tone: 'safe', add: { fit: -6, nerve: -2 }, then: 'values' }] },
      know: { who: 'b', say: 'We had that one last week. Sit closer, please.', do: 'nod', shot: 'close' },
      bell: { who: 'b', say: 'It has been broken since spring. You must have rung very hard.', do: 'laugh', shot: 'close' },
      yet: { who: 'a', say: 'That is either very clever or very expensive. We will know in twenty minutes.', do: 'laugh', shot: 'close' },
      values: { who: 'b', say: 'Which ones? ... No, really. There is a poster somewhere, I have never got to the end of it.', do: 'coffee', shot: 'close' } } },
    { nodes: {
      q: { who: 'b', say: 'There is no advert, so there is no list to tick off. That makes it harder, not easier. Tell me what you would do here on your first Monday.', do: 'think', shot: 'over', options: [
        { text: 'Sit beside whoever talks to {customers}, and write down what they sigh about.', tone: 'honest', add: { craft: 8, fit: 3 }, sets: 'asked', then: 'sigh' },
        { text: 'Repair one small thing that annoys everybody, before anybody has learnt my name.', tone: 'bold', add: { nerve: 6, craft: 4 }, then: 'small' },
        { text: 'Whatever you need. I am very flexible.', tone: 'safe', add: { nerve: -6, craft: -2 }, then: 'flex' },
        { text: 'Find out where the good coffee is, and who is not allowed to touch the machine.', tone: 'funny', add: { fit: 7 }, sets: 'laughed', then: 'machine' }] },
      sigh: { who: 'a', say: 'You will need a second notebook.', do: 'nod', shot: 'close' },
      small: { who: 'b', say: 'The door of the meeting room. It has opened by itself since we moved in. You would be a legend.', do: 'laugh', shot: 'close' },
      flex: { who: 'a', say: 'I need somebody who tells me what I need. I have plenty of flexible people. They are all leaning against something.', do: 'think', shot: 'close' },
      machine: { who: 'b', say: 'You are looking at the one who is not allowed.', do: 'point laugh', shot: 'two' } } },
    { nodes: {
      q: { who: 'b', say: 'People who ring without an advert usually sell something. Insurance, coffee, a newspaper. What are you selling?', do: 'coffee', shot: 'over', options: [
        { text: 'Two hands and a free Monday. I would rather show you than tell you.', tone: 'honest', add: { craft: 6, fit: 4 }, then: 'monday' },
        { text: 'Nothing. I am here to see whether I want to buy.', tone: 'bold', add: { nerve: 8 }, then: 'buy' },
        { text: 'I would be a real asset to any team.', tone: 'safe', add: { fit: -5, craft: -1 }, then: 'pen' },
        { text: 'Insurance against boredom. The first year is free.', tone: 'funny', add: { fit: 6 }, sets: 'laughed', then: 'bored' }] },
      monday: { who: 'a', say: 'Monday. ... {B}, what is on Monday? ... Rather a lot is on Monday.', do: 'think', shot: 'two' },
      buy: { who: 'a', say: 'Then I ought to have tidied up. Do not open the left-hand cupboard.', do: 'laugh', shot: 'close' },
      pen: { who: 'b', say: 'The insurance man said that, too. He left a very nice pen behind. I still use it.', do: 'write', shot: 'close' },
      bored: { who: 'b', say: 'We had a case of that in November. It got through the whole second row of desks.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Suppose we did take somebody, although we are looking for nobody. What would this person do that none of us here can do?', do: 'think', shot: 'over', options: [
        { text: 'Be new. For six weeks I would still notice what you have all stopped seeing.', tone: 'honest', add: { craft: 7, fit: 3 }, sets: 'asked', then: 'box' },
        { text: 'Tell you which of your things you ought to stop doing.', tone: 'bold', add: { nerve: 7, craft: 2 }, then: 'seven' },
        { text: 'Whatever is asked of me.', tone: 'safe', add: { nerve: -5, craft: -2 }, then: 'gap' },
        { text: 'Open the door. I was standing down there for quite a while.', tone: 'funny', add: { fit: 6, nerve: 1 }, sets: 'laughed', then: 'door' }] },
      box: { who: 'b', say: 'There is a box in our corridor. We all walk round it. It has just come back to me that it is a box.', do: 'laugh', shot: 'close' },
      seven: { who: 'a', say: 'The last one to tell me that was seven years old, and visiting. She was right as well.', do: 'nod', shot: 'close' },
      gap: { who: 'b', say: 'Then we would have to know what to ask. That is exactly what is missing.', do: 'think', shot: 'close' },
      door: { who: 'a', say: 'We all heard it. Each of us thought that it was for the others.', do: 'laugh', shot: 'two' } } },
    { nodes: {
      q: { who: 'b', say: 'You looked at our window, then at the bell, then at the window again. I was standing up here with my cup. What were you thinking?', do: 'coffee', shot: 'close', options: [
        { text: 'That I would be annoyed all evening if I walked on.', tone: 'honest', add: { nerve: 6, fit: 4 }, then: 'gracia' },
        { text: 'Whether anybody up there would be quick enough. You were.', tone: 'bold', add: { nerve: 7 }, then: 'ran' },
        { text: 'That it is a very impressive building.', tone: 'safe', add: { fit: -5 }, then: 'building' },
        { text: 'That somebody up there drinks a great deal of coffee.', tone: 'funny', add: { fit: 6, craft: 1 }, sets: 'laughed', then: 'second' }] },
      gracia: { who: 'a', say: 'I still think of a door in Gràcia. Eleven years ago. I walked on.', do: 'nod', shot: 'close' },
      ran: { who: 'b', say: 'I ran. Please do not tell anybody. I have a name here as somebody who strolls.', do: 'laugh', shot: 'close' },
      building: { who: 'a', say: 'We have only rented it. But I shall pass it on to the pigeons, they were here first.', do: 'coffee', shot: 'close' },
      second: { who: 'b', say: 'This is my second. ... Of this hour.', do: 'coffee', shot: 'close' } } },
  ],
  /** The part about money, time and place. */
  pay: [
    { goal: { text: 'Say a number before they do', flag: 'number' }, nodes: {
      q: { who: 'a', say: 'Money. I do not like this part either. What do you think we are going to offer you? Say a number, and look at our faces.', do: 'lean', shot: 'two', options: [
        { text: 'I say the number I want, once, and then I stop talking.', tone: 'bold', add: { nerve: 9 }, sets: 'number', then: 'quiet' },
        { text: 'First tell me the range that you wrote down before I came. Then I will tell you where I am in it.', tone: 'honest', add: { nerve: 6, fit: 4 }, sets: 'number', then: 'range' },
        { text: 'Money is not so important to me.', tone: 'safe', add: { nerve: -8 }, then: 'poor' },
        { text: 'The number plus the menu of the day, for life.', tone: 'funny', add: { fit: 5, nerve: 2 }, sets: 'laughed', then: 'menu' }] },
      quiet: { who: 'b', say: '... {A} always loses this one. {AHe} starts talking after four seconds. Look. Now.', do: 'laugh', shot: 'two' },
      range: { who: 'a', say: 'It is on this piece of paper. I wrote it before you came. ... Fine. That was fair. You are in the upper third, and now we both know it.', do: 'write', shot: 'close' },
      poor: { who: 'b', say: 'It is important to my landlord. Is yours different?', do: 'coffee', shot: 'close' },
      menu: { who: 'a', say: 'With coffee and dessert? ... Coffee or dessert. We are not a bank.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Practical things. When could you start? And before you answer: my answer to that question used to be "tomorrow", and it was a lie.', do: 'write', shot: 'over', options: [
        { text: 'In a month. I finish things where I am. You would want me to do the same to you.', tone: 'honest', add: { fit: 8, nerve: 3 }, then: 'month' },
        { text: 'Tomorrow!', tone: 'safe', add: { fit: -3, nerve: -4 }, then: 'tomorrow' },
        { text: 'After the summer. I have promised somebody a very long bicycle ride.', tone: 'bold', add: { nerve: 7, fit: 1 }, then: 'summer' },
        { text: 'I have already started. I straightened the poster in your corridor.', tone: 'funny', add: { fit: 6, craft: 2 }, sets: 'laughed', then: 'poster' }] },
      month: { who: 'b', say: 'Write that down. Somebody who leaves well also arrives well.', do: 'nod', shot: 'close' },
      tomorrow: { who: 'b', say: 'Tomorrow the cleaners come, and there is no chair for you.', do: 'coffee', shot: 'close' },
      summer: { who: 'a', say: 'In this city nobody starts anything between Sant Joan and the Mercè. I respect somebody who says it out loud.', do: 'laugh', shot: 'close' },
      poster: { who: 'b', say: 'It has been crooked for two years. I had a bet running on it.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'How many days in the office? Slide it. Watch out, the two of us do not agree on this.', do: 'lean', shot: 'two', task: { kind: 'slider', ask: 'Days a week in this building', min: 0, max: 5, step: 1, start: 0, unit: ' days', best: [3, 4], fair: [2, 5], faces: [{ to: 1, do: 'frown', say: '{A} is counting empty chairs.' }, { to: 2, do: 'think', say: '{B} nods. {A} does not.' }, { to: 4, do: 'nod', say: 'Both of them breathe out.' }, { to: 5, do: 'laugh', say: '"Five? Not even I am here for five."' }], good: { add: { fit: 7, nerve: 2 }, then: 'fine' }, ok: { add: { fit: 2 }, then: 'hm' }, bad: { add: { fit: -6 }, then: 'far' } } },
      fine: { who: 'b', say: 'Then you will be here on Thursdays. On Thursdays somebody always brings coca.', do: 'nod', shot: 'close' },
      hm: { who: 'a', say: 'We shall see. In August the air conditioning decides anyway.', do: 'coffee', shot: 'close' },
      far: { who: 'a', say: 'I would like to know what you look like from the front now and then.', do: 'think', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'Holidays. In August this city is empty, and the telephone rings all the same. How do we do it, so that nobody hates anybody in September?', do: 'write', shot: 'two', options: [
        { text: 'We draw lots for August, once, with everybody watching. Whoever stays gets September.', tone: 'honest', add: { fit: 7, nerve: 2 }, then: 'september' },
        { text: 'Tell me in June what really has to be done in August. The rest may ring.', tone: 'bold', add: { nerve: 8, craft: 1 }, then: 'june' },
        { text: 'I do not need holidays.', tone: 'safe', add: { nerve: -7, fit: -1 }, then: 'never' },
        { text: 'I take the telephone to the beach. In the cool bag.', tone: 'funny', add: { fit: 5, nerve: 1 }, sets: 'laughed', then: 'bag' }] },
      september: { who: 'b', say: 'September is better anyway. The sea is warm, and the towels are gone. Now everybody will know.', do: 'nod', shot: 'close' },
      june: { who: 'a', say: 'In June. ... {B}, would you write that down? June.', do: 'think', shot: 'two' },
      never: { who: 'b', say: 'The last person who told us that is on holiday.', do: 'coffee', shot: 'close' },
      bag: { who: 'a', say: 'Somebody here did that. The bag was fine.', do: 'laugh', shot: 'close' } } },
    { goal: { text: 'Say a number before they do', flag: 'number' }, nodes: {
      q: { who: 'b', say: 'I do not ask what you would like to earn. I ask how much it takes until you stop thinking about it. When does it get quiet?', do: 'lean', shot: 'over', options: [
        { text: 'When I can order without looking at the right-hand side of the menu. I can tell you that number.', tone: 'honest', add: { nerve: 6, fit: 4 }, sets: 'number', then: 'menu' },
        { text: 'At the number for which the last good one left you. And a little on top.', tone: 'bold', add: { nerve: 9 }, sets: 'number', then: 'ow' },
        { text: 'At whatever is usual in the trade.', tone: 'safe', add: { nerve: -6 }, then: 'usual' },
        { text: 'On the twentieth. By then there is nothing left that could make a noise.', tone: 'funny', add: { fit: 6 }, sets: 'laughed', then: 'cheese' }] },
      menu: { who: 'a', say: 'Go on, say it. ... Good. That is quieter than I was afraid of.', do: 'write', shot: 'close' },
      ow: { who: 'b', say: 'Ow. ... {A} is looking out of the window. That means it was a fair question.', do: 'laugh', shot: 'two' },
      usual: { who: 'a', say: 'The usual is what people get who ask for the usual. I should not be the one to tell you that.', do: 'think', shot: 'close' },
      cheese: { who: 'b', say: 'With me it is the twenty-second. But I have a weakness for cheese.', do: 'laugh', shot: 'close' } } },
    { nodes: {
      q: { who: 'a', say: 'What would I have to do so that you are gone again in a year? I would like to know it now. Then I can leave it alone.', do: 'lean', shot: 'close', options: [
        { text: 'Say "we shall talk about it" three times about the same thing. I count.', tone: 'honest', add: { nerve: 6, fit: 3 }, then: 'five' },
        { text: 'Decide before the meeting, and then hold the meeting.', tone: 'bold', add: { nerve: 8 }, then: 'who' },
        { text: 'Nothing at all. I am very loyal.', tone: 'safe', add: { nerve: -6, fit: -1 }, then: 'plant' },
        { text: 'Take away my window.', tone: 'funny', add: { fit: 6, nerve: 1 }, sets: 'laughed', then: 'window' }] },
      five: { who: 'b', say: 'I am at five. ... What? I count, too.', do: 'coffee', shot: 'two' },
      who: { who: 'a', say: '... Whom have you been talking to?', do: 'think', shot: 'close' },
      plant: { who: 'b', say: 'The plant in the corner said that, too. Look at it.', do: 'point', shot: 'close' },
      window: { who: 'a', say: 'You do not have one yet. You negotiate quickly.', do: 'laugh', shot: 'close' } } },
  ],
  /** Lines from the adverts of other trades. */
  decoys: [
    { of: 'hands', text: 'Change forty brake pads before lunch' }, { of: 'finance', text: 'Close the books by the fifth working day' }, { of: 'software', text: 'Take turns being on call for the servers' }, { of: 'care', text: 'Greet patients by their first name' }, { of: 'sales', text: 'Ring sixty strangers a day' }, { of: 'design', text: 'Keep the icons in one family' }, { of: 'hardware', text: 'Test boards at minus forty degrees' }, { of: 'people', text: 'Read two hundred CVs a week' }, { of: 'marketing', text: 'Plan the posts for the summer' }, { of: 'science', text: 'Look after the freezer with the samples' }, { of: 'operations', text: 'Get every van out before seven' }, { of: 'data', text: 'Explain a forecast to people who hate forecasts' }, { of: 'product', text: 'Say no to nine ideas out of ten' }, { of: 'customers', text: 'Answer every angry letter the same day' }, { of: 'deploy', text: 'Install it at the customer and stay until it runs' },
  ],
};
