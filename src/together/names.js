/** Names people may ride under. The page, the game and the server all ask the same questions. */
export const LONGEST = 16;
const KINDS = ['Colom', 'Gavina', 'Panot', 'Vermut', 'Croqueta', 'Ensaïmada', 'Bunyol', 'Calçot', 'Barretina', 'Cargol', 'Fanalet', 'Xurro', 'Orxata', 'Trencadís', 'Tramuntana', 'Garbí', 'Llevant', 'Drac', 'Gegant', 'Sardana', 'Pebrot', 'Cigronet', 'Musclo', 'Botifarra', 'Panellet', 'Neula'];
/** Words for shouting at others in Catalan, Spanish and English, each letter moved on by 13 places so that nobody has to read them here. WHOLE: only as a word by itself; WITHIN: anywhere; SPARED: real names and words that would look like one of them with a vowel dropped, or that hold one. */
const WHOLE = 'nff nefr nahf nany phz phag phagf pbpx pbpxf qvpx qvpxf chffl gvg gvgf fyhg fyhgf fuvg fuvgf fuvggl cvff anmv anmvf snt sntf gjng jnax encr encvfg cbea frk obbof pbba tbbx puvax genaal cnxv ergneq xxx uqc chgn chgb chgnf chgbf cign cigb chgba chgreb chgvyyn chgvgn phyb cbyyn cbyynf cbyyrf iretn pbab pbal wbqre wbqrgr sbeavpne znevpba znevpn znevpb znevpban mbeen mbeenf thneen sbyyne sbyynzr crar frzra grgnf zreqn pnoeb pnoebaf zbebf kneartb puneartb kneartbf zbatbyb vzorpvy vqvbgn vqvbgrf gbagb gbagn ergenfnqb cnwreb obyyren geniryb ontnffn onewnhyn rhahpb pbyybaf znzba znzban pnchyyb';
const WITHIN = 'shpx sipx cuhpx avttre avttn snttbg juber jnaxre onfgneq ovgpu ohyyfuvg fuvgurnq nffubyr nefrubyr qvpxurnq zbgures uvgyre fvrturvy tnfpunzore cnrqbcuvy crqbcuvy crqbsvy crqrenfg encrlbh xvyylbh xvyynyy uvwbchgn uvwnchgn uvwbqrchgn uvwbfqrchgn uvwnqrchgn chgnznqer chgnzner chgbfzbebf svyyqrchgn svyynqrchgn svyyfqrchgn zvreqn tvyvcbyy tvyvcbyynf tvyvcbyyrf pnoeba xnoeba pbwbarf xbwbarf pbzrcbyynf puhcncbyy pnyvragncbyy puhcnzryn znevxba znycnevg znycnevqn fhoabezny artengn fhqnpn qrftenpvng ivbynqbe';
const SPARED = 'znepb znepn znepba znepban tneen pyb pag cbyyf znexa znexba naf vff pnoebareb onfgneqnf onfgneqrf';
const back = t => t.split(' ').map(w => w.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 84) % 26 + 97)));
/** Figures and signs that stand for letters, and any one letter that is starred out. STARS and most signs count only between others: at the end they are full stops and numbers. */
const LIKE = { a: '4@', b: '86', c: '(<', e: '3€', g: '96', i: '1!|¡', l: '1!|£', o: '0@', s: '5$', t: '7+', z: '2' }, LAST = { a: '4@', e: '3', i: '1', o: '0@', s: '5$', t: '7' }, STARS = '*#%~^', READ = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i', '|': 'i' };
/** Letters of other alphabets that look like ours. */
const TWINS = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', у: 'y', х: 'x', к: 'k', м: 'm', т: 't', н: 'h', в: 'b', і: 'i', ѕ: 's', α: 'a', ε: 'e', ο: 'o', ρ: 'p', τ: 't', υ: 'u', ι: 'i', κ: 'k', ν: 'v' };
const quote = t => t.replace(/[$()|*+^\\\]\-]/g, '\\$&');
/** A word as a pattern. Letters may be repeated, but rr, ll, nn and ss are other sounds than one of them. loose: vowels inside may be missing. */
function pattern(word, loose) {
  const runs = word.match(/(.)\1*/g); return runs.map((run, i) => { const c = run[0], n = run.length, last = i === runs.length - 1, set = `[${quote(c + (last ? LAST[c] || '' : (LIKE[c] || '') + (i ? STARS : '')))}]`, twice = 'rlns'.includes(c), many = twice ? `(?:${set}{${n}}|${set}{${Math.max(3, n + 1)},})` : `${set}{${n},}`; return loose && i && !last && 'aeiou'.includes(c) ? `(?:${many})?` : many; }).join('');
}
let tests;
const ready = () => tests ??= { spared: new Set(back(SPARED)), part: new RegExp(back(WITHIN).map(w => pattern(w)).join('|')), exact: new RegExp(`^(?:${back(WHOLE).map(w => pattern(w)).join('|')})$`), all: new RegExp(`^(?:${[...back(WHOLE).map(w => pattern(w, true)), ...back(WITHIN).map(w => pattern(w, true) + '(?:e?s)?')].join('|')})$`), long: new RegExp(`^(?:${back(WITHIN).map(w => pattern(w, true) + '(?:e?s)?').join('|')})$`) };
/** Is there an insult in it? Asked of what was typed, before signs are taken away: a word also counts with figures or signs for letters, with vowels left out or starred, with letters repeated, and spelled out in pieces. Figures at the end are mostly just a number: there one stands for a letter only if the rest of the word is all there. */
export function rude(text) {
  const { spared, part, exact, all, long } = ready(), plain = String(text).slice(0, 80).normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\x00-\x7f]/g, c => TWINS[c] || c); if (/1488/.test(plain)) return true;
  const words = plain.split(/[\s.,;:_'’`´"·/\\-]+/).filter(Boolean), known = w => spared.has(w.replace(/[^a-z]/g, c => READ[c] || c)), hit = (w, test) => w.replace(/[^a-z\d@$!|]/g, '').length > (/[^a-z]/.test(w) ? 1 : 2) && w.length > 2 && /[a-z]/.test(w) && !known(w) && (/\d$/.test(w) && test === all ? exact : test).test(w);
  const forms = w => [/^[a-z]+\d\d+$/.test(w) ? '' : w, w.replace(/^\d+|\d+$/g, ''), w.replace(/^[^a-z]+|[^a-z]+$/g, '')], small = w => w.length < 3 && !/^\d\d/.test(w);
  if (words.some(w => forms(w).some(f => hit(f, all) || !known(f) && part.test(f)))) return true;
  for (let i = 0; i < words.length; i++) { let joined = words[i], bits = small(joined); for (let k = i + 1; k < words.length && joined.length < 40; k++) { joined += words[k]; bits &&= small(words[k]); if (forms(joined).some(f => hit(f, bits ? all : long))) return true; } } return false;
}
/** What a name looks like after the rules: letters of any alphabet, numbers, spaces and - . ' only, at most 16. '' if nothing is left. */
export const tidy = text => [...String(text ?? '').normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'’·-]/gu, '').replace(/\s+/g, ' ').replace(/(\p{M}{2})\p{M}+/gu, '$1').trim()].slice(0, LONGEST).join('').trim();
/** A cheerful made-up one, such as "Colom 27". */
export const madeUp = (chance = Math.random) => KINDS[Math.floor(chance() * KINDS.length)] + ' ' + (2 + Math.floor(chance() * 97));
/** The name as it would be shown, or '' if it may not be. */
export const allowed = wish => { const n = tidy(wish); return /[\p{L}\p{N}]/u.test(n) && !rude(wish) && !rude(n) ? n : ''; };
/** The name to ride under: the wish if it may be shown, or a made-up one. */
export const nameFor = (wish, chance) => allowed(wish) || madeUp(chance);
