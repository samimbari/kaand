// What a friend sees when SHORT is on in config.js. story.js still writes every card it can. This file puts the ones on the owner's list in their order, five parts one after the other, and cuts the words down: one big line, and at most one short thing under it.
// A card on the list is left out only when the friend has nothing real for it, and then a spare of the same part steps in. Want a card back? Put its id in its part below. Want all of them back? Turn SHORT off.
import { NAME } from './name.js?v=81';
import { JOKES, ASKED, TOLD, OPENERS, teller } from './jokes.js?v=81';
const nice = n => n < 1e4 ? n.toLocaleString('en-IN') : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n), many = (n, w) => `${nice(n)} ${w}${n === 1 ? '' : 's'}`;
/* the parts, in order. A * marks a spare: it comes in only for a card of its part that isn't there, the first one in SPARE first. What stands between the cards, the questions and the games, is put in by arrange() */
export const PARTS = [
  { id: 'hello', cards: ['hello', 'pivot'] },
  { id: 'memories', opens: 2, says: OPENERS.memories, cards: ['open', 'rewind', 'fest', 'wall', 'best', 'talked', 'reposted', 'second*', 'third*', 'slept', 'birthday', 'places', 'comeback*', 'gem', 'thennow*', 'credit', 'run', 'post*'] },
  { id: 'numbers', opens: 1, says: OPENERS.numbers, cards: ['views', 'reel', 'numbers', 'blank*', 'hearts', 'audience*', 'year', 'tags', 'crowd', 'slides', 'clock', 'besttime', 'late', 'grew1', 'beat', 'flagreport'] },
  { id: 'twist', opens: 2, says: OPENERS.twist, cards: ['twist', 'reply', 'status', 'word*', 'became1', 'brand', 'poster', 'again*', 'pat', 'warm', 'verdict'] },
  { id: 'end', cards: ['letter*', 'from'] }];
/* the memories that open the wrap. The others are held back, and arrange() puts them between the numbers, the questions and the games. The ones marked fill are only used where a place is still free */
export const FRONT = ['open', 'rewind', 'fest', 'wall', 'best', 'talked', 'reposted', 'second', 'third'];
export const SPARE = ['second', 'third', 'comeback', 'thennow', 'audience', 'blank', 'word', 'again', 'letter'];
const SKY = { hello: ['open'], memories: ['year', 'loved'], numbers: ['fun', 'built'], twist: ['awards'], end: ['quiet'] };
const STATUS = { 'Married': 'It knows how you take chai.', 'Inseparable': 'The friends have noticed.', 'A weekend thing': 'Mostly Saturdays and Sundays.', 'Going steady': 'Your families have met.', 'Seeing each other': 'Regular, but you have a life.', 'Just good friends': 'No labels, no drama.', 'Taking some space': 'No pressure from its side.' };
const key = c => /^post./.test(c.id) && c.id !== 'poster' ? 'post' : c.id;
const parts = t => String(t || '').match(/[^.!?]+[.!?]+/g)?.map(x => x.trim()) || [String(t || '')];
const MEMORIES = PARTS[1].cards.map(k => k.replace('*', ''));
/* a dark screen of its own before the two last big moments. The lines hold for a big year and a small one, and never say what is coming. opens is how far the song goes down: 1 is softer, 2 is silence */
const OPENS = {
  pat: () => ['Everyone saw the posts.', 'Nobody saw the work.', 'Someone noticed.'],
  verdict: s => [s.n < 12 || s.more || s.odd ? 'A whole year of you.' : `${nice(s.n)} posts later,`, 'Now we know who you are.']
};
/* what the flag game says before its first question. It goes only where there are two questions or more. And what stands before the first question about them */
const GAME = ['Green flag or red flag?', 'Let’s play. Answer honestly, we’ve seen your posts.'], ABOUT = ['There’s a surprise for you later on.', 'A title, a song and a note, picked just for you.', 'First, let’s get to know you.'];
/* something to do on a few cards, never two close together: what is done, and which cards can have it. Friends don't all get it on the same card (play.js). under is what the foil hides */
const PLAY = [['hold', ['hearts', 'views']], ['scratch', ['status', 'besttime', 'late']]], APART = 3;
export const games = (out, any = (_, a) => a[0]) => { const at = []; for (const [how, all] of PLAY) { const k = any('play-' + how, all.map((_, i) => i)), ids = [...all.slice(k), ...all.slice(0, k)], i = ids.map(id => out.findIndex(c => c.id === id)).find(i => i > 2 && at.every(k => Math.abs(k - i) >= APART) && (how !== 'scratch' || out[i].hero || out[i].when)); if (i == null || at.length > 1 && out.length < 12) continue; at.push(i); const c = out[i]; c.play = how; if (how === 'scratch') c.under = [c.hero, c.when].filter(Boolean).join(' '); } return at; };
/* The best cards always come. The others have to earn their place: worth says how special a card is for this friend, and arrange() leaves out the least special ones until the wrap is short enough. What isn't in here always comes, whenever there is something real for it.
   most is how many screens there may be. The song, the thank you, the twin and the last page come on top, so the longest wrap has about 50 */
const WORTH = {
  pivot: () => 1, open: () => 4, places: c => 3.5 + c.posts.length * .7, slept: c => 3 + Math.min(4, +/(\d[\d.]*) times/.exec(c.line)?.[1] || 0), fest: c => 5 + c.posts.length * .7, second: () => 5, third: () => 5, comeback: () => 4.5, thennow: () => 3, gem: () => 4.2,
  reel: () => 4.9, numbers: (c, s) => s.n > 150 ? 5 : s.n > 80 ? 4 : 3, blank: () => 3, audience: () => 3.5, year: (c, s) => 2.5 + 5 * s.daysOn / 365, crowd: () => 3.4, slides: (c, s) => 2.4 + Math.min(3, s.slides / 150), grew1: () => 4.6, flagreport: () => 5.5,
  twist: () => 4.8, reply: () => 5, word: () => 3.6, again: () => 2.6, pat: () => 5.2, warm: () => 3.4, letter: () => 4 };
export const most = n => n >= 40 ? 46 : n >= 15 ? 44 : n >= 6 ? 40 : 34;
/* when they post: one card always, the strongest of the three. A best time counts for as much as it beats their usual, a late night for how late it got */
const HOURS = { clock: () => 1.2, besttime: c => +/got ([\d.]+) times/.exec(c.line)?.[1] || 1, late: c => 1 + (c.ref?.d.getHours() ?? 0) % 12 / 3 };
/* the short words of each card. kind is what sort of year it was (see shape in story.js) */
const SAY = {
  pivot: (c, { any }) => ({ line: any('opener-pivot', OPENERS.pivot) }),
  wall: (c, { s, any }) => { const [a, b] = any('opener-wall', OPENERS.wall), says = [s.odd || s.more || s.n < 12 ? 'So many posts.' : `${nice(s.n)} posts.`, a, b]; return { kind: 'before', posts: null, opens: 1, even: true, part: 'wall', says, hero: says[0], line: says.slice(1).join(' '), alt: says.join(' ') }; },
  hello: (c, { me, s }) => ({ hero: me ? `${me}, your 2026.` : 'Your 2026.', line: s.more ? `From your latest ${nice(s.n)} posts.` : 'One title stays locked till the end.' }),
  became1: c => { const m = /^([\d,]+) of your (?:([\d,]+) posts|captions)/.exec(c.why); return { kicker: 'Who you became', why: m ? m[2] ? `${m[1]} of ${m[2]} posts say so.` : `${m[1]} captions say so.` : c.why, line: '' }; },
  best: (c, { s }) => ({ kicker: c.both ? c.kicker : c.post.likes > 0 ? 'Your most loved post' : 'Your most talked about post', line: s.bestX >= 1.6 && c.post.likes > 0 && !/^People showed/.test(c.line) ? `${s.bestX} times your usual.` : '', ...(c.among && { among: c.among.slice(0, 9), spin: 2 }) }),
  second: c => ({ kicker: 'Your second most loved', line: '', among: c.among.slice(0, 9), spin: 2 }),
  third: c => ({ kicker: 'Your third most loved', line: '', among: c.among.slice(0, 9), spin: 2 }),
  status: (c, { s }) => ({ kicker: 'Your relationship with Instagram', line: STATUS[c.hero] || (c.hero === 'Long distance' ? `${s.gap} days apart. Still together.` : `${s.gap} days gone. Then back.`) }),
  audience: c => ({ rows: [] }),
  views: (c, { s }) => { const m = /Eden Gardens ([\d,]+) times/.exec(c.line); return { kicker: s.hiddenLikes ? 'Views we can see on your reels' : 'Views on your reels', line: m ? `Eden Gardens, ${m[1]} times over.` : c.line }; },
  hearts: (c, { s }) => { const m = /is (.+?) of applause/.exec(c.line); return { kicker: s.hiddenLikes ? 'The likes we can see' : 'All your likes', line: m ? `That’s ${m[1]} of applause.` : c.line }; },
  talked: c => ({ line: c.times >= 1.5 ? `${c.times} times your usual.` : '' }),
  reel: () => ({ kicker: 'Your usual reel', rows: [], foot: '' }),
  numbers: () => ({ kicker: 'Posts you shared' }),
  fest: c => ({ kicker: 'Your 2026 celebrations', line: '', rows: c.rows.map(([n]) => [n, '']) }), rewind: c => ({ rows: c.posts.length > 1 ? c.rows.map(([n]) => [n, '']) : c.rows }),
  reply: () => ({ kicker: 'Your caption, our reply' }),
  besttime: c => { const m = /got ([\d.]+) times/.exec(c.line); return { line: m ? `${m[1]} times your usual.` : '', foot: 'In Indian time.' }; },
  clock: () => ({ intro: 'Around when you post most' }),
  brand: (c, { me }) => { const v = c.sides[0]; return { intro: `Your best reel vs ${v}’s`, kicker: `${me ? me + '’s' : 'My'} best reel vs ${v}’s`, line: `${v}, your move.`, foot: `Per follower, from public numbers. ${v} has no part in this.` }; },
  grew1: c => ({ kicker: /2025/.test(c.kicker) ? 'Your 2025 beside your 2026' : 'How your 2026 grew', rows: c.rows.slice(0, 3), alt: '' }),
  twist: () => ({ kicker: 'The plot twist', line: '' }),
  flagreport: c => ({ intro: 'Game over. Here’s your verdict.', kicker: 'Your red and green flags', rows: (all => () => { const R = all(); return [...R.filter(r => !r[0]).slice(0, 1), ...R.filter(r => r[0]).slice(0, 2)]; })(c.rows) }),
  pat: (c, { me }) => ({ hero: `You did good${me ? ', ' + me : ''}.`, line: /edited itself/.test(c.line) ? 'Not one reel edited itself.' : /nobody else/.test(c.line) ? 'Made by you, and nobody else.' : 'Not one post wrote itself.' }),
  verdict: () => ({ intro: 'Your title for 2026', line: '' }),
  late: () => ({ kicker: 'Your latest post at night' }),
  comeback: () => ({ kicker: 'Your first post back' }), run: () => ({ kicker: 'Your 2026, in order' }), slides: () => ({ kicker: 'Pictures in your carousels' }), tags: () => ({ kicker: 'Your top hashtags' }), word: () => ({ kicker: 'Your favourite word' }),
  slept: c => ({ line: /(\d[\d.]*) times/.exec(c.line)[1] + ' times your usual love, per view.', ...(c.both && { kicker: c.kicker }) }),
  thennow: (c) => ({ kicker: 'Your first post and latest', head: 'Still you.' }),
  gem: () => ({ kicker: `${NAME}’s own favourite`, line: '' }),
  warm: () => ({ kicker: 'One last green flag, from our team' }),
  year: () => ({ kicker: 'Days you posted on' }), crowd: () => ({ kicker: 'The posts they like most' })
};
/* the memories have a beat of their own, and a festival has its drums (BEATS in songs.js). A change of beat is a big thing, so there are never two close together: one memory alone keeps the song that plays, and around the drums the other memories get theirs only when there are three or more in a row. A dark screen asks for nothing: the change comes with the card after it */
export const tuned = out => { const real = out.filter(c => !c.opens && !c.held), i = real.findIndex(c => MEMORIES.includes(key(c))); let j = i; while (i >= 0 && real[j] && MEMORIES.includes(key(real[j]))) j++; const L = i < 0 ? [] : real.slice(i, j), fest = L.some(c => c.fest), rest = L.filter(c => !c.fest).length; { const f = L.findIndex(c => c.fest); L.forEach((c, i) => { c.tune = c.fest ? 'festival' : i < f && f < 3 ? '' : rest > (fest ? 2 : 1) ? 'memories' : ''; }); } return out; };
/* the beat of a screen. A card names its own, a question or a game has the one for playing, and a dark screen leaves things as they are (''). One or two cards between two questions keep that beat, so it doesn't go back and forth */
const funny = x => !!x && (x.card ? !!(x.card.play || x.card.id === 'flagreport') && !x.card.tune : ['guess', 'flag', 'you'].includes(x.it.kind));
export function tuneOf(S, i) {
  i = Math.min(i, S.length - 1); for (let j = i; j >= 0; j--) { const x = S[j], c = x.card; if (x.it.kind === 'thanks') return 'closing'; if (c?.opens) { if (j === i) return ''; continue; } if (funny(x)) return 'play'; if (!c) continue; if (c.tune) return c.tune;
    const near = d => { for (let k = j + d, n = 0; S[k] && n < 2; k += d) { if (funny(S[k])) return n + 1; if (S[k].card?.tune || !S[k].card) return 0; if (!S[k].card.opens) n++; } return 0; }, a = near(-1), b = near(1); return a && b && a + b < 4 ? 'play' : 'main'; } return 'main';
}
/* all cards in, the ones on the list out, in their order. The cards made for sharing stay as they are */
export function best25(C, D, any, kind) {
  const tell = teller(any), told = c => { const id = key(c); if (!JOKES[id] || ['twist', 'brand'].includes(id)) return; if (['hearts', 'views'].includes(id) && /applause|Eden|Wankhede/.test(c.line)) return; const fact = ['best', 'talked', 'slept', 'besttime'].includes(id) && c.line, joke = tell(id); c.line = fact ? `${fact} ${joke}` : joke || c.line; }; // one dry line for each card (jokes.js). A fact keeps its place in front of it
  const s = D.s, first = String(D.name).split(' ')[0], me = first === 'You' ? '' : [...first].slice(0, 16).join(''), film = C.filter(c => !c.extra), when = film.filter(c => HOURS[c.id]).sort((a, b) => HOURS[b.id](b) - HOURS[a.id](a)).slice(1), out = [], all = c => c.posts || (c.post ? [c.post] : []);
  for (const part of PARTS) {
    const have = k => film.filter(c => key(c) === k && !when.includes(c)), must = part.cards.filter(k => !k.endsWith('*') && !HOURS[k] && k !== 'fest'), gone = must.filter(k => !have(k).length).length, shown = new Set(must.flatMap(have).flatMap(all).map(p => p.id));
    // a spare with a post that another card shows already is no spare
    const spare = SPARE.filter(k => part.cards.includes(k + '*')).filter(k => !/second|third/.test(k)).flatMap(have).filter(c => c.id === 'thennow' || !all(c).some(p => shown.has(p.id))).slice(0, part.id === 'end' && have('from').length ? 0 : gone), seconds = have('second').concat(have('third')).filter(c => !['best', 'talked', 'reposted', 'rewind', 'open', 'slept'].flatMap(have).flatMap(all).some(p => p.id === c.post.id)).slice(0, ['talked', 'reposted'].filter(k => !have(k).length).length), L = part.cards.flatMap(k => k === 'post*' ? have('post') : /^(second|third)\*$/.test(k) ? seconds.filter(c => key(c) === k.slice(0, -1)) : k.endsWith('*') ? spare.filter(c => key(c) === k.slice(0, -1)) : have(k)); if (!L.length) continue;
    const skies = SKY[part.id]; L.forEach((c, i) => { const w = WORTH[key(c)]; if (w) c.worth = w(c, s); Object.assign(c, SAY[key(c)]?.(c, { me, s, any, kind }) || {}); c.sec = part.id; if (part.id === 'memories' && !FRONT.includes(key(c))) c.held = true; c.sky0 = skies[Math.floor(i / L.length * skies.length)]; if (c.id === 'verdict') c.locked = true; told(c); }); out.push(...L);
  }
  { const w = out.findIndex(c => c.id === 'wall'), three = out.filter(c => ['best', 'talked', 'reposted', 'second', 'third'].includes(c.id)).length; if (w >= 0 && three < 3) out.splice(w, 1); }
  games(out, any); if (out[0]) out[0].most = most(s.n);
  const before = (i, id, opens, says) => out.splice(i, 0, { id: 'b-' + id, kind: 'before', part: id, tease: true, opens, even: id === 'pat', says, hero: says[0], line: says.slice(1).join(' '), theme: out[i].theme, sky0: 'quiet' });
  for (const id in OPENS) { const i = out.findIndex(c => c.id === id); if (i > 0) before(i, id, id === 'pat' ? 1 : 2, OPENS[id](s)); } // the pat and the title stand close together, so the song plays on for the first and only the title gets the big drop
  for (const p of PARTS) { const i = out.findIndex(c => c.sec === p.id); const says = p.says && any('opener-' + p.id, p.says); if (says && i > 0 && out[i - 1].kind !== 'before') before(i, p.id, p.opens, says); }
  tuned(out); C.splice(0, C.length, ...out, ...C.filter(c => c.extra)); if (out.some(c => c.id === 'flagreport')) C.push({ id: 'game', kind: 'before', part: 'game', tease: true, extra: true, opens: 1, even: true, says: GAME, hero: GAME[0], line: GAME[1], theme: 'mint', sky0: 'quiet', flags: 1 }); if (D.about) C.push({ id: 'ask0', kind: 'before', part: 'you', tease: true, extra: true, opens: 1, even: true, says: ABOUT, hero: ABOUT[0], line: ABOUT.slice(1).join(' '), theme: 'pink', sky0: 'quiet' }); return C; // it stands aside until arrange() knows where the first flag question goes
}
/* the questions and the games between the cards. Every friend gets them in other places, and always in the same ones: any picks by the name. They stay in their part, a guess comes right before the card that answers it, the flag questions before the flag report.
   cards: the wrap without what is only for sharing. Q: questions with a real answer (quiz in stats.js). flags: the flag game (flags.js). asks: the five about them (you.js) */
const GUESS = ['views', 'hearts', 'numbers', 'clock', 'year', 'late'];
export function arrange(cards, Q = [], flags = [], asks = [], any = (_, a) => a[0]) {
  const max = cards.find(c => c.most)?.most || 99, out = new Set, cut = { asks: 3, flags: 3, emoji: true, guess: true, reels: 0 }, go = () => order(cards.filter(c => !out.has(c.id)), Q, flags, asks, any, cut); let film = go();
  /* what can go, the least special first. Two questions about them always stay, for the song and the last wish */
  const less = [...cards.filter(c => c.worth).map(c => [c.worth, () => { out.add(c.id); if (c.id === 'pat') out.add('b-pat'); }]), [2.2, () => { cut.asks = 2; }], [2.8, () => { cut.asks = 1; }], [4.4, () => { cut.asks = 0; }], [3.3, () => { cut.flags = 2; }], [3.1, () => { cut.emoji = false; }], [4.3, () => { cut.guess = false; }], ...[1.5, 2.3, 3.05, 4.1, 4.7].map(w => [w, () => { cut.reels += w < 4 ? 2 : 1; }])].sort((a, b) => a[0] - b[0]);
  for (const [, f] of less) { if (film.length <= max) break; f(); film = go(); }
  const kept = cards.filter(c => !out.has(c.id)); tuned(kept); film = halfway(film, kept); let no = 0; apart(film.map(x => x.id && kept.find(c => c.id === x.id))); return film.map(x => x.kind === 'you' ? { ...x, no: ++no } : x);
}
/* the quote for 2027 stands in the middle of the wrap, right after its own question, and the song is left for the end. It needs a card before it that isn't a dark screen, best one with a photo, and never the photo it shows itself. The questions its words are made from come before it, the ones for the song may come later */
const FEEDS = ['taught', 'kept'];
export function halfway(film, cards) {
  const at = film.findIndex(x => x.id === 'from'); if (at < 0) return film; const by = new Map(cards.map(c => [c.id, c])), a = film[at - 1]?.key === 'want' ? at - 1 : at, me = film.slice(a, at + 1), L = [...film.slice(0, a), ...film.slice(at + 1)];
  const slots = L.flatMap((x, i) => x.kind === 'you' ? [i] : []), Q = slots.map(i => L[i]).sort((p, q) => FEEDS.includes(q.key) - FEEDS.includes(p.key)); slots.forEach((i, k) => { L[i] = Q[k]; }); const from = slots[Q.filter(x => FEEDS.includes(x.key)).length - 1] ?? 0, shot = by.get('from')?.shot?.id, half = L.length / 2, same = c => !!shot && shows(c).some(p => p.id === shot);
  let best = -1, low = 1e9; for (let i = Math.max(3, from + 1); i < L.length; i++) { const p = by.get(L[i - 1].id); if (!p || p.kind === 'before') continue; const n = by.get(L[i].id), cost = Math.abs(i - half) + (PICTURED.has(p.kind) ? 0 : L[i - 2].kind === 'card' && PICTURED.has(by.get(L[i - 2].id)?.kind) ? 3 : 20) + (same(p) || same(n) ? 6 : 0) + (L[i].kind === 'card' ? 0 : 2); if (cost < low) { low = cost; best = i; } }
  return best < 0 ? film : [...L.slice(0, best), ...me, ...L.slice(best)];
}
/* now and then the words at the bottom say what is still to come, so nobody leaves early: about every sixth screen, each time something else, and only what this friend really gets, at least three screens later. The cards with the wide story button keep the plain words, there is no room */
const AHEAD = { from: 'for your note', flagreport: 'for your flags', became1: 'for your award', poster: 'for your poster', verdict: 'for your title' };
export function nudges(S, song, busy = () => false) {
  const left = S.flatMap((x, i) => AHEAD[x.card?.id] ? [[i, AHEAD[x.card.id]]] : []); if (song) left.push([S.length, 'for your song']);
  let last = -1; S.forEach((x, i) => { const c = x.card; delete x.more; if (i < 4 || i - last < 6 || !c || c.opens || c.kind === 'before' || c.play || c.button || c.kind === 'pat' || busy(c)) return; const k = left.findIndex(([j]) => j >= i + 3); if (k < 0) return; x.more = left.splice(k, 1)[0][1]; last = i; }); return S;
}
function order(cards, Q, flags, asks, any, cut) {
  const held = cards.filter(c => c.held), at = new Map, put = (c, ...x) => at.set(c.id, [...at.get(c.id) || [], ...x]), ask = k => { const a = asks.find(a => a.key === k); return a && { kind: 'you', key: a.key, q: a.q, opts: a.opts.map(o => [o[0], null]), as: a.opts.map(o => ({ word: o[1], said: o[2] || '' })) }; }, of = id => cards.filter(c => c.sec === id && c.kind !== 'before'), say = teller(any);
  const guess = id => { const q = Q.find(q => q.at === id); return q && { kind: 'guess', ...q, wit: say('ask', ASKED), tell: `${q.tell} ${say('told-' + id, TOLD[id] || TOLD.any)}` }; };
  cards = cards.filter(c => !c.held); const free = L => L.filter((c, i) => i && !at.has(c.id) && cards[cards.indexOf(c) - 1]?.kind !== 'before'); // nothing comes between a dark screen and what it opens
  /* the free places are cut into as many stretches as there are questions, and each one gets a place somewhere in its own stretch. So they are spread out, and never two in a row */
  const deal = (L, items, name) => { const left = items.slice(L.length); items = items.slice(0, L.length); items.forEach((x, i) => { const a = Math.floor(i * L.length / items.length), b = Math.floor((i + 1) * L.length / items.length), part = L.slice(a, b), calm = part.filter(c => !c.play); put(any(`${name}-${i}`, calm.length ? calm : part), ...[x].flat()); }); return left; };
  const mem = ['where', 'film', 'taught'], turn = any('turn', [0, 1, 2]), about = [...mem.slice(turn), ...mem.slice(0, turn), 'kept'].map(ask).filter(Boolean).slice(0, 1 + cut.asks);
  // the first question about them comes early, after a screen that says what it is for
  const door = ['rewind', 'b-numbers', 'b-twist', 'b-pat', 'pat'].map(id => cards.find(c => c.id === id)).find(Boolean); if (door && about.length) put(door, { kind: 'card', id: 'ask0' }, about.shift());
  const num = of('numbers'), can = free(num).filter(c => GUESS.includes(c.id) && !c.play && Q.some(q => q.at === c.id)); if (can.length && cut.guess) { const c = any('guess', can); put(c, guess(c.id)); }
  // the emoji has no card of its own: its question says it all
  const back = deal(free(of('twist')).filter(c => !['pat', 'warm', 'verdict'].includes(c.id)), [about.length > 2 && about.pop(), cut.emoji && Q.some(q => q.at === 'emoji') && guess('emoji')].filter(Boolean), 'twist').filter(x => x.kind === 'you');
  { const end = num.findIndex(c => c.id === 'flagreport'), room = free(end < 0 ? num : num.slice(0, end + 1)), more = [...about, ...back], F = end < 0 ? [] : flags.slice(0, Math.max(0, Math.min(room.length > 3 ? cut.flags : room.length - 1, room.length - more.length))), items = F.map((f, i) => i || F.length < 2 ? f : [{ kind: 'card', id: 'game' }, f]); more.forEach((q, i) => items.splice(any('kept' + i, Array.from({ length: items.length + 1 }, (_, k) => k)), 0, q)); deal(room, items, 'num'); }
  const last = cards.find(c => c.id === 'from'), wish = ask('want'); if (last && wish) put(last, wish);
  return weave(cards.map(c => [...(at.get(c.id) || []), { kind: 'card', id: c.id }]), cards, held, cut.reels);
}
/* the same photo never twice in a row. Behind a card it is changed for one that stands somewhere else in the wrap, so nothing more has to be loaded. The night card keeps its own */
const shows = c => c ? [c.post, c.bg, c.shot, ...c.flick || [], ...c.kind === 'rewind' || c.kind === 'duo' ? c.posts || [] : []].filter(Boolean) : [];
export function apart(row) {
  const near = (k, p) => [row[k - 1], row[k + 1]].some(o => shows(o).some(q => q.id === p.id)), all = [...new Map(row.flatMap(c => c?.bg ? [c.bg] : []).map(p => [p.id, p])).values()]; row.forEach((c, k) => { if (!c?.bg || c.flick || c.id === 'late' || !near(k, c.bg)) return; const large = c.id === 'status' ? row.flatMap(o => o?.id === 'poster' ? [o.post] : o?.id === 'verdict' ? [o.shot] : []).filter(Boolean).map(p => p.id) : [], other = all.filter(p => p.id !== c.bg.id && !near(k, p) && !large.includes(p.id)), p = other.find(p => p.type !== 'reel') || other[0]; if (!p) return; if (c.needs) c.needs = c.needs.map(q => q.id === c.bg.id ? p : q); if (c.main === c.bg.id) c.main = p.id; c.bg = p; if (c.id === 'views') c.soft = p.type === 'reel'; });
}
/* never more than two numbers, questions or games in a row: then one of the memories that were held back. A guess stays with its answer, and a dark screen with what it opens. rows: each card with what comes right before it */
const PICTURED = new Set(['photo', 'pick', 'reply', 'rewind', 'poster', 'duo', 'credit', 'film', 'bday']), CALM = new Set(['pat', 'warm', 'verdict', 'b-pat', 'b-verdict', 'letter', 'from']);
export function weave(rows, cards, held, fewer = 0) {
  const by = new Map(cards.map(c => [c.id, c])), units = []; let open = [];
  for (const x of rows.flat()) { open.push(x); const c = x.kind === 'card' && (by.get(x.id) || { kind: 'before' }); if (c && c.kind === 'before' || x.kind === 'guess' && x.at !== 'emoji') continue; units.push(open); open = []; } if (open.length) units.push(open);
  const inside = u => u.map(x => x.kind === 'card' ? by.get(x.id) : null), start = units.reduce((m, u, i) => inside(u).some(c => c?.sec === 'memories') ? i + 1 : m, 1), cuts = []; let run = 0;
  units.forEach((u, i) => { const C = inside(u), pic = C.some(c => c && (PICTURED.has(c.kind) || c.kind === 'twist' && c.post)), calm = u.some(x => CALM.has(x.id)), w = u.filter((x, k) => x.kind !== 'card' || C[k] && C[k].kind !== 'before').length - (pic ? 1 : 0); if (i < start || calm) { run = 0; return; } if (run && run + w > 2) { cuts.push(i); run = 0; } run = pic ? 0 : run + w; });
  const must = held.filter(c => !c.fill), fill = held.filter(c => c.fill), n = Math.max(0, cuts.length - must.length), line = []; let m = 0, f = 0; for (let k = 0; k < cuts.length && (m < must.length || f < Math.min(n, fill.length)); k++) { const wantFill = f < Math.min(n, fill.length) && (m >= must.length || f * must.length <= m * Math.min(n, fill.length) && k > 0); line.push(wantFill ? fill[f++] : must[m++]); }
  const where = new Map, add = (i, c) => where.set(i, [...where.get(i) || [], { kind: 'card', id: c.id }]), short = line.length < cuts.length; line.forEach((c, k) => add(cuts[short ? Math.floor(k * cuts.length / line.length) : k], c)); { const end = units.findIndex(u => u.some(x => CALM.has(x.id))), a = Math.min(start, units.length - 1), z = Math.max(a, end < 0 ? units.length - 1 : end), rest = must.slice(m); rest.forEach((c, k) => add(cuts.length ? cuts[Math.floor((k + 1) * cuts.length / (rest.length + 1))] : a + Math.floor(k * (z - a + 1) / rest.length), c)); }
  return mix(units.flatMap((u, i) => { const L = (where.get(i) || []).map(x => [x]); L.forEach(x => { x.at = i; }); u.at = i; return [...L, u]; }), start, by, held, line, fewer);
}
/* about twelve reels play in a wrap that has room for them, fewer in a full one, a few more for somebody who mostly makes reels, and as many as there are when there are fewer. They are spread over all of it, the best ones first, always with something else in between. A card that plays: its post is a reel that has a video, and nothing is played on it by hand */
export const REELS = 12, plays = c => !!c && !c.play && ['pick', 'photo', 'reply', 'full', 'rewind'].includes(c.kind) && (c => c?.type === 'reel' && !!c.clip)(c.kind === 'rewind' ? c.posts?.length === 1 && c.posts[0] : c.post);
function mix(units, start, by, held, line, fewer) {
  const card = x => x.kind === 'card' ? by.get(x.id) || held.find(c => c.id === x.id) : null, used = new Set(units.flat().map(x => x.id)), more = held.filter(c => c.fill && c.plays && !used.has(c.id)), all = held.concat([...by.values()]), many = all.filter(c => c.post).length && all.filter(c => c.post?.type === 'reel').length / all.filter(c => c.post).length > .6, count = () => units.flat().filter(x => plays(card(x))).length;
  for (let left = (many ? REELS + 2 : REELS) - fewer - count(); left > 0 && more.length; left--) { // each new one goes where the next reel is furthest away
    const flat = units.map(u => [u.length, u.some(x => plays(card(x)))]), end = units.findIndex(u => u.some(x => CALM.has(x.id))), last = end < 0 ? units.length : end; let best = -1, far = 1; for (let i = Math.min(start, last); i <= last; i++) { let a = 0, b = 0, j = i - 1, k = i; while (j >= 0 && !flat[j][1]) a += flat[j--][0]; while (k < flat.length && !flat[k][1]) b += flat[k++][0]; if (j < 0) a = 99; if (k >= flat.length) b = 99; const d = Math.min(a, b); if (d > far) { far = d; best = i; } }
    if (best < 0) break; units.splice(best, 0, [{ kind: 'card', id: more.shift().id }]); }
  return units.flat();
}
