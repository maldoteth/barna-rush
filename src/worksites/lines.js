const line = (cue, lang, text, en) => ({ cue, lang, who: 'm', text, en });

export const works = [
  line('compliment', 'ca', '[warmly] Caram, que guapa que vas avui!', 'Wow, you look lovely today!'),
  line('compliment', 'es', '[cheerful] ¡Qué guapa vas! ¿Dónde estrenas ese modelito?', 'You look great! Where are you wearing that new outfit?'),
  line('compliment', 'ca', '[cheerful] Ei, quin conjunt més maco! Et queda de cine!', 'Hey, great outfit! It really suits you!'),
  line('compliment', 'es', '[warmly] ¡Anda, qué bien te queda ese color, guapa!', 'That colour looks beautiful on you!'),
  line('banter', 'ca', '[teasing] Què mires, nano? Que vens a passar revista?', 'What are you looking at, mate? Here to inspect the work?'),
  line('banter', 'es', '[playful] ¿Qué miras, jefe? ¿Te guardo un casco?', 'What are you looking at, boss? Shall I save you a hard hat?'),
  line('banter', 'ca', '[playful] Ep, mestre! Amb aquestes mans ens acabes la feina en un matí!', 'Hey, mate! With those hands you’d finish this in a morning!'),
  line('banter', 'es', '[teasing] ¡Hombre, el arquitecto! ¿Hoy tampoco traes los planos?', 'The architect! Forgot the plans again today?'),
  line('jacket', 'ca', '[warmly] Bona jaqueta! Me la canvies per l’armilla?', 'Nice jacket! Trade it for my vest?'),
  line('jacket', 'es', '[playful] ¡Qué chaqueta! Esa sí que no la dan en la obra.', 'Nice jacket! They don’t hand those out on site.'),
  line('stripes', 'ca', '[amused] Tu amb ratlles, jo amb reflectants. Fem joc!', 'You’ve got stripes, I’ve got reflectors. We match!'),
  line('stripes', 'es', '[playful] ¡Mira, a rayas los dos! Las mías brillan de noche.', 'We both have stripes! Mine glow at night.'),
  line('raincoat', 'ca', '[curious] Ja portes l’impermeable? Que ve pluja del Tibidabo?', 'Raincoat already? Is rain coming over Tibidabo?'),
  line('raincoat', 'es', '[curious] ¿Con chubasquero? ¿Qué has visto tú que yo no he visto?', 'A raincoat? What do you know that I don’t?'),
  line('metro', 'ca', '[wry] Quan acabem aquí, vindré a la feina en metro!', 'Once we finish here, I’ll take the metro to work!'),
  line('metro', 'es', '[amused] El metro va por abajo. ¡Aquí arriba estamos nosotros!', 'The metro’s down below. Up here it’s just us!'),
  line('tower', 'ca', '[playful] Des de la grua veig si hi ha cua a la Boqueria!', 'From the crane I can see the queue at La Boqueria!'),
  line('tower', 'es', '[playful] Desde la grúa veo hasta lo que hay de menú en la Rambla.', 'From the crane I can even read the lunch specials on La Rambla.'),
  line('paving', 'ca', '[warning] Compte amb el panot, que l’acabem de posar!', 'Watch the paving tile! We just laid it.'),
  line('paving', 'es', '[teasing] ¡Ojo, que como pises ahí dejas la firma para siempre!', 'Careful! Step there and you’ll leave your mark forever!'),
  line('break', 'ca', '[cheerful] Va, fem cinc minuts! Qui baixa a buscar els entrepans?', 'Let’s take five! Who’s getting the sandwiches?'),
  line('break', 'es', '[playful] ¿Un cortado? ¡Que a este paso hacemos la pausa mañana!', 'Fancy a cortado? At this rate we’ll get our break tomorrow!'),
  line('hello', 'ca', '[friendly] Bones! Per aquí es pot passar, cap problema.', 'Hi! You can get through here just fine.'),
  line('hello', 'es', '[friendly] ¡Buenas! Pasa por aquí, que te dejo sitio.', 'Hi! Come through here, I’ll give you room.')
];
