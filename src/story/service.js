// The ticket rail. One dish per seat, in the order the waiter called them.
const dishes = ['Lemon rice', 'Red peppers', 'Smoked tomato', 'Garlic bread'];
export function tickets(round) {
  const size = 3 + Math.min(3, Math.floor(round / 2));
  return Array.from({ length: size }, (_, i) => dishes[(i * 3 + round + Math.floor(i / 3)) % dishes.length]);
}
export function service(story, finish) {
  const list = tickets(story.s.meals), picked = [];
  let hidden = false;
  function show() {
    story.view('Mesa Nueve   /   Table nine', hidden ? 'Call the order' : 'Read the ticket',
      hidden ? 'Select each dish in order. A mistake brings the ticket back.' : 'Remember the dishes from the first seat to the last. Then turn the ticket over.', 'mesa');
    const strip = document.createElement('ol');
    strip.className = 'story-ticket';
    story.choices.before(strip);
    for (const [i, dish] of list.entries()) {
      const row = document.createElement('li');
      row.textContent = hidden ? picked[i] || '…' : dish;
      if (picked[i]) row.className = 'served';
      strip.append(row);
    }
    if (!hidden) story.action('Turn the ticket over', () => { hidden = true; show(); });
    else for (const dish of dishes) story.action(dish, () => {
      if (dish !== list[picked.length]) {
        picked.length = 0;
        hidden = false;
        show();
        return;
      }
      picked.push(dish);
      if (picked.length === list.length) {
        story.s.meals++;
        finish(12);
      } else show();
    });
    story.action('Ask Oriol to take over', () => finish(0), 'Finish service without the €12 bonus');
  }
  show();
}
