/** From spelling to sounds for English, Catalan and Spanish: good enough for lips, not for a dictionary.
 * Vowels: a E e i I o O u U @ (weak) V. Consonants: p b m f v T D t d n l s z S Z C (ch) J (dj) k g N x h r (English) R (tapped) w j L Y (ny). */
export const VOWELS = new Set([...'aEeiIoOuU@V']);

const ENGLISH_WORDS = `the D@|a @|an @n|and @nd|of @v|to t@|you ju|your jOr|yours jOrz|i aI|i'm aIm|i'll aIl|i've aIv|i'd aId|are ar|was wVz|were w@r|one wVn|once wVns|two tu|who hu|whose huz|what wVt|do du|does dVz|don't doUnt|won't woUnt|done dVn|said sEd|says sEz|have hav|has haz|is Iz|his hIz|he hi|she Si|we wi|we're wIr|me mi|be bi|they DeI|they're DEr|there DEr|them DEm|then DEn|than Dan|this DIs|that Dat|these Diz|those DoUz|with wID|from frVm|some sVm|come kVm|company kVmp@ni|people pip@l|would wUd|could kUd|should SUd|good gUd|look lUk|book bUk|here hIr|hear hIr|where wEr|very vEri|every Evri|any Eni|many mEni|because bIkOz|give gIv|live lIv|love lVv|work w@rk|word w@rd|world w@rld|first f@rst|know noU|no noU|go goU|so soU|show SoU|now naU|how haU|our aUr|out aUt|about @baUt|four fOr|eight eIt|half haf|talk tOk|walk wOk|again @gEn|been bIn|great greIt|break breIk|money mVni|month mVnT|mother mVD@r|other VD@r|another @nVD@r|nothing nVTIN|something sVmTIN|enough InVf|laugh laf|though DoU|through Tru|thought TOt|question kwEsC@n|answer ans@r|minute mInIt|business bIznIs|busy bIzi|friend frEnd|ready rEdi|read rid|second sEk@nd|door dOr|for fOr|or Or|team tim|idea aIdi@|interview Int@rvju|barcelona bars@loUn@|engineer EnJInIr|please pliz|sure SUr|women wImIn|put pUt|push pUS|pull pUl|full fUl|only oUnli|both boUT|own oUn|most moUst|old oUld|told toUld|hold hoUld|find faInd|kind kaInd|mind maInd|build bIld|built bIlt|if If|it It|in In|on On|at at|as @z|by baI|my maI|why waI|try traI|well wEl|let's lEts|hired haI@rd|hello h@loU|yes jEs|okay oUkeI|ok oUkeI|really rIli|never nEv@r|ever Ev@r|even iv@n|honest Onist|hour aUr|honestly Onistli|problem prObl@m|problems prObl@mz|product prOdVkt|project prOJEkt|person p@rs@n|manager manIJ@r|yourself jOrsElf|myself maIsElf|customer kVst@m@r|customers kVst@m@rz|beautiful bjut@f@l|software sOftwEr`;
const DICTIONARY = new Map(ENGLISH_WORDS.split('|').map(row => row.split(' ')));

const rules = list => list.map(([pattern, sounds]) => [new RegExp(pattern, 'y'), sounds]);
const ENGLISH = rules([
  ['^kn', 'n'], ['^wr', 'r'], ['^ps', 's'], ['^x', 'z'], ['mb$', 'm'], ['tion', 'S@n'], ['ssion', 'S@n'], ['sion', 'Z@n'], ['cious|tious', 'S@s'], ['cial|tial', 'S@l'], ['ture', 'C@r'], ['sure', 'Z@r'],
  ['ought', 'Ot'], ['aught', 'Ot'], ['eigh', 'eI'], ['igh', 'aI'], ['tch', 'C'], ['sch', 'sk'], ['ch', 'C'], ['sh', 'S'], ['th', 'T'], ['ph', 'f'], ['wh', 'w'], ['gh', ''], ['ck', 'k'], ['ange', 'eInJ'], ['nge', 'nJ'], ['ng$', 'N'], ['ng(?=[^aeiouy])', 'N'], ['ng', 'Ng'], ['nk', 'Nk'], ['qu', 'kw'], ['dge', 'J'],
  ['([bcdfgklmnprstvz])\\1', null], ['^y', 'j'], ['y$', 'i'], ['y', 'I'],
  ['ies$', 'iz'], ['ied$', 'id'], ['(?<=[td])ed$', 'Id'], ['(?<=[pkfsxc])ed$', 't'], ['(?<=[a-z][^aeiou])ed$', 'd'], ['(?<=(s|z|x|ch|sh|ge|ce))es$', 'Iz'], ['es$', 'z'], ['ing$', 'IN'], ['ing(?=s$)', 'IN'], ['le$', '@l'], ['ly$', 'li'], ['(?<=[aeiou][a-z]*)e$', ''], ['e$', 'i'],
  ['air|are$|ear(?=$)', 'Er'], ['ar', 'ar'], ['ore|oor|our|or', 'Or'], ['er|ir|ur', '@r'],
  ['a(?=[bcdfgklmnprstvz]e)', 'eI'], ['ai|ay', 'eI'], ['au|aw|al(?=[lk])', 'O'], ['a$', '@'], ['a', 'a'],
  ['ee|ea', 'i'], ['ew|eu', 'ju'], ['ei|ey', 'eI'], ['e(?=[bcdfgklmnprstvz]e$)', 'i'], ['e', 'E'],
  ['i(?=[bcdfgklmnprstvz]e)', 'aI'], ['ie', 'i'], ['io', 'i@'], ['i(?=nd$|ld$)', 'aI'], ['i', 'I'],
  ['oo', 'u'], ['ou', 'aU'], ['ow$', 'oU'], ['ow', 'aU'], ['oi|oy', 'OI'], ['oa|oe', 'oU'], ['o(?=[bcdfgklmnprstvz]e)', 'oU'], ['o$', 'oU'], ['o', 'O'],
  ['u(?=[bcdfgklmnprstvz]e)', 'u'], ['ue|ui', 'u'], ['u', 'V'],
  ['c(?=[eiy])', 's'], ['c', 'k'], ['g(?=[eiy])', 'J'], ['g', 'g'], ['j', 'J'], ['x', 'ks'], ['(?<=[aeioubdglmnrv])s$', 'z'], ['s', 's'],
  ['b', 'b'], ['d', 'd'], ['f', 'f'], ['h', 'h'], ['k', 'k'], ['l', 'l'], ['m', 'm'], ['n', 'n'], ['p', 'p'], ['r', 'r'], ['t', 't'], ['v', 'v'], ['w', 'w'], ['z', 'z'],
]);
const CATALAN = rules([
  ['l·l', 'l'], ['tx', 'C'], ['tj|tg', 'J'], ['ig$', 'C'], ['ix', 'S'], ['ny', 'Y'], ['ll', 'L'], ['ss', 's'], ['rr', 'RR'], ['qu(?=[eiéèí])', 'k'], ['qü|qu', 'kw'], ['gu(?=[eiéèí])', 'g'], ['gü', 'gw'], ['c(?=[eiéèí])', 's'], ['g(?=[eiéèí])', 'Z'], ['ç', 's'], ['j', 'Z'], ['x', 'S'], ['h', ''], ['r$', ''], ['nt$', 'n'], ['(?<=[aeou])i(?![a-zà-ú]*[aeo]$)', 'j'], ['(?<=[aei])u', 'w'],
  ['à', 'a'], ['è', 'E'], ['é', 'e'], ['[íï]', 'i'], ['ò', 'O'], ['ó', 'o'], ['[úü]', 'u'], ['a', 'a'], ['e', 'E'], ['i|y', 'i'], ['o', 'o'], ['u', 'u'],
  ['v', 'b'], ['c', 'k'], ['z', 'z'], ['(?<=[aeiouàèéíòóú])s(?=[aeiouàèéíòóú])', 'z'], ['w', 'w'], ['r', 'R'], ['[bdfgklmnpst]', null],
]);
const SPANISH = rules([
  ['ch', 'C'], ['ll', 'j'], ['rr', 'RR'], ['ñ', 'Y'], ['qu', 'k'], ['gu(?=[eiéí])', 'g'], ['gü', 'gw'], ['c(?=[eiéí])', 'T'], ['z', 'T'], ['g(?=[eiéí])', 'x'], ['j', 'x'], ['h', ''], ['y$', 'i'], ['y', 'j'], ['x', 'ks'], ['i(?=[aeouáéóú])', 'j'], ['u(?=[aeioáéíó])', 'w'],
  ['á', 'a'], ['é', 'e'], ['í', 'i'], ['ó', 'o'], ['[úü]', 'u'], ['a', 'a'], ['e', 'e'], ['i', 'i'], ['o', 'o'], ['u', 'u'], ['v', 'b'], ['c', 'k'], ['w', 'w'], ['r', 'R'], ['[bdfgklmnpst]', null],
]);

function read(word, table) {
  let at = 0, out = '';
  while (at < word.length) {
    let used = 0;
    for (const [pattern, sounds] of table) {
      pattern.lastIndex = at;
      const hit = pattern.exec(word);
      if (hit && hit[0]) { out += sounds ?? hit[1] ?? hit[0]; used = hit[0].length; break; }
    }
    at += used || 1;
  }
  return out;
}

/** Which of the vowels, counted from 0, carries the stress. */
function stressed(word, sounds, lang) {
  const groups = sounds.match(/[aEeiIoOuU@V]+/g)?.length || 0;
  if (groups < 2) return 0;
  if (lang === 'en') {
    if (/(tion|sion|cial|tial|ic|ity|cious|tious|ics|ical)$/.test(word)) return Math.max(0, groups - (/(ity|ical)$/.test(word) ? 3 : 2));
    if (/^(re|de|be|a(?=[bcdglmnrst][^aeiou]|bo|go|wa|lo)|con|com|ex|in|im|un|dis|mis|per|pro|sur|sup|for|h@)/.test(word) && (groups === 2 || /^(re|de|con|com|ex|im|dis)/.test(word) && groups === 3)) return 1;
    return groups > 3 ? groups - 3 : 0;
  }
  const marks = word.match(/[aeiouàèéíòóúáüï]+/g) || [], marked = marks.findIndex(m => /[àèéíòóúá]/.test(m));
  if (marked >= 0) return Math.min(marked, groups - 1);
  return /([aeiou]|[aeiou]s|en|in)$/.test(word) || lang === 'es' && /n$/.test(word) ? groups - 2 : groups - 1;
}

const CATALAN_WORDS = new Set('sort hola bon bona dia tarda nit gràcies adéu molt bé benvingut benvinguda passeig carrer plaça casa feina equip vostè som-hi apa vinga força endavant seu si us plau fins ara després què com estàs tothom avui demà sagrada família gràcia sants'.split(' '));
const SPANISH_WORDS = new Set('vale buenos buenas días tardes noches gracias adiós mucho mucha suerte claro bueno buena hombre señor señora perfecto venga adelante usted trabajo equipo mañana qué cómo estás muy bien encantado encantada'.split(' '));
/** The language of one word inside a text of another: "Sort!" is Catalan wherever it stands. */
export function tongueOf(word, lang) {
  if (lang !== 'en') return lang;
  if (CATALAN_WORDS.has(word) && word !== 'sort' && word !== 'si' && word !== 'us' && word !== 'com') return 'ca';
  if (SPANISH_WORDS.has(word)) return 'es';
  return /ñ|[áíú]/.test(word) ? 'es' : /[àèòç·]/.test(word) ? 'ca' : 'en';
}

/** One word -> { sounds: 'baRs@lon@', stress: index of the stressed vowel group }. */
export function sound(raw, lang = 'en') {
  const word = raw.toLowerCase().replace(/’/g, "'"), own = tongueOf(word, lang);
  if (own === 'en') {
    const sounds = DICTIONARY.get(word) ?? read(word.replace(/'/g, ''), ENGLISH);
    const stress = stressed(word, sounds, 'en');
    return { sounds: weaken(sounds, stress, 'en', DICTIONARY.has(word)), stress };
  }
  const sounds = read(word, own === 'ca' ? CATALAN : SPANISH), stress = stressed(word, sounds, own);
  return { sounds: weaken(sounds, stress, own), stress };
}

/** Vowels without stress grow weak: to @ and u in Catalan, to @ in English. */
function weaken(sounds, stress, lang, sure) {
  if (lang === 'es' || sure) return sounds;
  let group = -1, inside = false;
  return [...sounds].map(c => {
    const vowel = VOWELS.has(c);
    if (vowel && !inside) group++;
    inside = vowel;
    if (!vowel || group === stress) return c;
    if (lang === 'ca') return c === 'a' || c === 'E' || c === 'e' ? '@' : c === 'o' || c === 'O' ? 'u' : c;
    return c === 'a' || c === 'E' || c === 'O' || c === 'V' ? '@' : c;
  }).join('');
}
