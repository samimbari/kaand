// What a friend sees when SHORT is on in config.js. story.js still writes every card it can. This file puts the ones on the owner's list in their order, five parts one after the other, and cuts the words down: one big line, and at most one short thing under it.
// A card on the list is left out only when the friend has nothing real for it, and then a spare of the same part steps in. Want a card back? Put its id in its part below. Want all of them back? Turn SHORT off.
import { NAME } from './name.js?v=66';
const nice = n => n < 1e4 ? n.toLocaleString('en-IN') : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n), many = (n, w) => `${nice(n)} ${w}${n === 1 ? '' : 's'}`;
/* the parts, in order. A * marks a spare: it comes in only for a card of its part that isn't there, the first one in SPARE first. What stands between the cards, the questions and the games, is put in by arrange() */
export const PARTS = [
  { id: 'hello', cards: ['hello', 'pivot'] },
  { id: 'memories', opens: 2, says: ['Now, the memories.', 'Some days deserve a second look.'], cards: ['open', 'rewind', 'wall', 'best', 'second*', 'talked', 'places', 'slept', 'comeback*', 'reposted', 'gem', 'thennow*', 'post*', 'credit', 'run'] },
  { id: 'numbers', opens: 1, says: ['Time for your numbers.', 'You earned every one.'], cards: ['views', 'reel', 'numbers', 'blank*', 'hearts', 'audience*', 'year', 'tags', 'crowd', 'slides', 'clock', 'besttime*', 'late*', 'grew1', 'beat', 'flagreport'] },
  { id: 'twist', opens: 2, says: ['You think you know your year.', 'Wait for it.'], cards: ['twist', 'reply', 'status', 'emoji', 'word*', 'became1', 'became2', 'brand', 'poster', 'again*', 'pat', 'warm', 'verdict'] },
  { id: 'end', cards: ['letter*', 'from'] }];
export const SPARE = ['second', 'comeback', 'thennow', 'post', 'besttime', 'audience', 'late', 'blank', 'word', 'again', 'letter'];
const SKY = { hello: ['open'], memories: ['year', 'loved'], numbers: ['fun', 'built'], twist: ['awards'], end: ['quiet'] };
const STATUS = { 'Married': 'It knows how you take chai.', 'Inseparable': 'The friends have noticed.', 'A weekend thing': 'Mostly Saturdays and Sundays.', 'Going steady': 'Your families have met.', 'Seeing each other': 'Regular, but you have a life.', 'Just good friends': 'No labels, no drama.', 'Taking some space': 'No pressure from its side.' };
const key = c => /^post./.test(c.id) && c.id !== 'poster' ? 'post' : c.id;
const parts = t => String(t || '').match(/[^.!?]+[.!?]+/g)?.map(x => x.trim()) || [String(t || '')], tail = t => parts(t).at(-1), head = t => parts(t)[0];
const MEMORIES = PARTS[1].cards.map(k => k.replace('*', ''));
/* a dark screen of its own before the two last big moments. The lines hold for a big year and a small one, and never say what is coming. opens is how far the song goes down: 1 is softer, 2 is silence */
const OPENS = {
  pat: () => ['Everyone saw the posts.', 'Nobody saw the work.', 'Someone noticed.'],
  verdict: s => [s.n < 12 || s.more || s.odd ? 'A whole year of you.' : `${nice(s.n)} posts later,`, 'Now we know who you are.']
};
/* what the flag game says before its first question. It goes only where there are two questions or more */
const GAME = ['While we go through your year, let’s play a game.', 'Green flag or red flag?', 'Answer honestly.\nWe’ve seen your posts.'];
/* something to do on a few cards, never two close together: what is done, and which cards can have it. Friends don't all get it on the same card (play.js). under is what the foil hides */
const PLAY = [['hold', ['hearts', 'reel', 'views', 'audience']], ['swipe', ['rewind']], ['scratch', ['status', 'crowd', 'besttime', 'late']]], APART = 3;
export const games = (out, any = (_, a) => a[0]) => { const at = []; for (const [how, all] of PLAY) { const k = any('play-' + how, all.map((_, i) => i)), ids = [...all.slice(k), ...all.slice(0, k)], i = ids.map(id => out.findIndex(c => c.id === id)).find(i => i > 2 && at.every(k => Math.abs(k - i) >= APART) && (how !== 'swipe' || out[i].posts.length > 1) && (how !== 'scratch' || out[i].hero || out[i].when)); if (i == null || at.length > 1 && out.length < 12) continue; at.push(i); const c = out[i]; c.play = how; if (how === 'scratch') c.under = [c.hero, c.when].filter(Boolean).join(' '); } return at; };
/* what the two columns of the growth card mean, in one plain sentence */
const explain = c => { const k = c.rows.slice(0, 3).map(r => r[0]).join(), more = [/Likes/.test(k) && 'more likes', /Comments/.test(k) && 'more comments', /Views/.test(k) && 'more views'].filter(Boolean), then = /2025/.test(c.kicker) ? 'in 2025' : 'in your first months'; return more.length ? `A usual post of yours now gets ${more.join(' and ').replace(/ and (?=.* and )/, ', ')} than ${then}.`.replace(/A usual post(?=.*gets more views than)/, 'A usual reel') : `You posted more than ${then}. That isn’t luck. That’s turning up.`; };
/* the short words of each card. kind is what sort of year it was (see shape in story.js) */
const SAY = {
  pivot: () => ({ line: 'We kept the best parts. Ready?' }),
  wall: (c, { s }) => ({ hero: s.odd || s.more ? 'So many posts. Three stood out.' : `${nice(s.n)} posts. Three stood out.`, line: 'First, the one they loved most.' }),
  hello: (c, { me, s }) => ({ hero: me ? `${me}, your 2026.` : 'Your 2026.', line: s.more ? `From your latest ${nice(s.n)} posts.` : 'One title stays locked till the end.' }),
  became1: c => { const m = /^([\d,]+) of your (?:([\d,]+) posts|captions)/.exec(c.why); return { kicker: 'Who you became', why: m ? m[2] ? `${m[1]} of ${m[2]} posts say so.` : `${m[1]} captions say so.` : c.why, line: '' }; },
  best: (c, { s }) => ({ kicker: 'Your most loved post', line: /^People showed/.test(c.line) ? 'People showed up for this.' : s.bestX >= 1.6 ? `${s.bestX} times your usual.` : 'People have taste.', ...(c.among && { among: c.among.slice(0, 9), spin: 2 }) }),
  second: (c, { s }) => ({ kicker: 'Your second most loved', line: head(c.line), among: c.among.slice(0, 9), spin: 2 }),
  status: (c, { s }) => ({ kicker: 'Your relationship with Instagram', line: STATUS[c.hero] || (c.hero === 'Long distance' ? `${s.gap} days apart. Still together.` : `${s.gap} days gone. Then back.`) }),
  audience: c => ({ rows: [] }),
  views: c => { const m = /Eden Gardens ([\d,]+) times/.exec(c.line); return { kicker: 'Views on your reels', line: m ? `Eden Gardens, ${m[1]} times over.` : c.line }; },
  hearts: c => { const m = /is (.+?) of applause/.exec(c.line); return { kicker: 'All your likes', line: m ? `That’s ${m[1]} of applause.` : c.line }; },
  talked: c => ({ line: c.times >= 1.5 ? `${c.times} times your usual.` : 'More chatter than the family group.' }),
  reel: c => ({ kicker: /usual/.test(c.kicker) ? 'Your usual reel' : 'Your average reel', rows: [], foot: '', line: /Tuesday/.test(c.line) ? 'Haha, just a regular Tuesday for you.' : 'Yo, and that’s on a normal day.' }),
  numbers: c => ({ kicker: 'Posts you shared', line: tail(c.line) }),
  rewind: c => ({ ...(c.fest && c.posts.length > 1 && { kicker: 'Your 2026 celebrations', line: 'You never arrived underdressed.' }), rows: c.posts.length > 1 ? c.rows.map(([n]) => [n, '']) : c.rows }),
  reply: () => ({ kicker: 'Your caption, our reply' }),
  besttime: c => { const m = /got ([\d.]+) times/.exec(c.line); return { line: m ? `${m[1]} times your usual response.` : c.line, foot: 'In Indian time.' }; },
  clock: () => ({ intro: 'The hour you post most' }),
  brand: (c, { me }) => { const v = c.sides[0]; return { intro: `Your best reel vs ${v}’s`, kicker: `${me ? me + '’s' : 'My'} best reel vs ${v}’s`, line: `${v}, your move.`, foot: `Per follower, from public numbers. ${v} has no part in this.` }; },
  grew1: c => ({ kicker: /2025/.test(c.kicker) ? 'Your 2025 beside your 2026' : 'How your 2026 grew', rows: c.rows.slice(0, 3), line: explain(c), foot: [/usual/.test(c.rows.slice(0, 3).join()) && '“Usual” is the one in the middle, so one big hit doesn’t count.', c.foot].filter(Boolean).join(' '), alt: '' }),
  twist: () => ({ kicker: 'The plot twist', line: '' }),
  flagreport: c => ({ intro: 'Game over. Here’s your verdict.', kicker: 'Your red and green flags', rows: (all => () => { const R = all(); return [...R.filter(r => !r[0]).slice(0, 1), ...R.filter(r => r[0]).slice(0, 2)]; })(c.rows) }),
  pat: (c, { me }) => ({ hero: `You did good${me ? ', ' + me : ''}.`, line: /edited itself/.test(c.line) ? 'Not one reel edited itself.' : /nobody else/.test(c.line) ? 'Made by you, and nobody else.' : 'Not one post wrote itself.' }),
  verdict: () => ({ intro: 'Your title for 2026', line: '' }),
  late: c => ({ kicker: 'Your latest post at night', line: head(c.line.replace(/ You wrote:.*/, '')) }),
  comeback: () => ({ kicker: 'Your first post back' }), emoji: () => ({ kicker: 'Your favourite emoji' }), run: () => ({ kicker: 'Your 2026, in order' }), slides: c => ({ kicker: 'Pictures in your carousels', line: c.line.replace(/^pictures to swipe through\. /, '') }), tags: () => ({ kicker: 'Your top hashtags' }), word: () => ({ kicker: 'Your favourite word' }),
  slept: c => ({ line: /(\d[\d.]*) times/.exec(c.line)[1] + ' times your usual love.' }),
  thennow: (c) => ({ kicker: 'Your first post and latest', head: 'Still you.' }),
  gem: () => ({ kicker: `${NAME}’s own favourite`, line: 'Picked by our team. We didn’t look at the likes.' }),
  warm: () => ({ kicker: 'One last green flag, from our team' }),
  post: c => ({ line: head(c.line) }),
  year: () => ({ kicker: 'Days you posted on' }), crowd: () => ({ kicker: 'The posts they like most' })
};
/* the memories have a beat of their own, and a festival has its drums (BEATS in songs.js). A change of beat is a big thing, so there are never two close together: one memory alone keeps the song that plays, and around the drums the other memories get theirs only when there are three or more in a row. A dark screen asks for nothing: the change comes with the card after it */
export const tuned = out => { const real = out.filter(c => !c.opens), i = real.findIndex(c => MEMORIES.includes(key(c))); let j = i; while (i >= 0 && real[j] && MEMORIES.includes(key(real[j]))) j++; const L = i < 0 ? [] : real.slice(i, j), fest = L.some(c => c.fest), rest = L.filter(c => !c.fest).length; { const f = L.findIndex(c => c.fest); L.forEach((c, i) => { c.tune = c.fest ? 'festival' : i < f && f < 3 ? '' : rest > (fest ? 2 : 1) ? 'memories' : ''; }); } return out; };
/* all cards in, the ones on the list out, in their order. The cards made for sharing stay as they are */
export function best25(C, D, any, kind) {
  const s = D.s, first = String(D.name).split(' ')[0], me = first === 'You' ? '' : [...first].slice(0, 16).join(''), film = C.filter(c => !c.extra), out = [], all = c => c.posts || (c.post ? [c.post] : []);
  for (const part of PARTS) {
    const have = k => film.filter(c => key(c) === k), must = part.cards.filter(k => !k.endsWith('*')), gone = must.filter(k => !have(k).length).length, shown = new Set(must.flatMap(have).flatMap(all).map(p => p.id));
    // a spare with a post that another card shows already is no spare
    const spare = SPARE.filter(k => part.cards.includes(k + '*')).flatMap(have).filter(c => c.id === 'thennow' || !all(c).some(p => shown.has(p.id))).slice(0, part.id === 'end' && have('from').length ? 0 : gone), L = part.cards.flatMap(k => k.endsWith('*') ? spare.filter(c => key(c) === k.slice(0, -1)) : have(k)); if (!L.length) continue;
    const skies = SKY[part.id]; L.forEach((c, i) => { Object.assign(c, SAY[key(c)]?.(c, { me, s, any, kind }) || {}); c.sec = part.id; c.sky0 = skies[Math.floor(i / L.length * skies.length)]; if (c.id === 'verdict') c.locked = true; }); out.push(...L);
  }
  games(out, any);
  const before = (i, id, opens, says) => out.splice(i, 0, { id: 'b-' + id, kind: 'before', part: id, tease: true, opens, even: id === 'pat', says, hero: says[0], line: says.slice(1).join(' '), theme: out[i].theme, sky0: 'quiet' });
  for (const id in OPENS) { const i = out.findIndex(c => c.id === id); if (i > 0) before(i, id, id === 'pat' ? 1 : 2, OPENS[id](s)); } // the pat and the title stand close together, so the song plays on for the first and only the title gets the big drop
  for (const p of PARTS) { const i = out.findIndex(c => c.sec === p.id); if (p.says && i > 0 && out[i - 1].kind !== 'before') before(i, p.id, p.opens, p.says); }
  tuned(out); C.splice(0, C.length, ...out, ...C.filter(c => c.extra)); if (out.some(c => c.id === 'flagreport')) C.push({ id: 'game', kind: 'before', part: 'game', tease: true, extra: true, opens: 1, even: true, says: GAME, hero: GAME[0], line: GAME.slice(1).join(' ').replace('\n', ' '), theme: 'mint', sky0: 'quiet', flags: 1 }); return C; // it stands aside until arrange() knows where the first flag question goes
}
/* the questions and the games between the cards. Every friend gets them in other places, and always in the same ones: any picks by the name. They stay in their part, a guess comes right before the card that answers it, the flag questions before the flag report, and the last wish right before the song.
   cards: the wrap without what is only for sharing. Q: questions with a real answer (quiz in stats.js). flags: the flag game (flags.js). asks: the five about them (you.js) */
const GUESS = ['views', 'hearts', 'numbers', 'clock', 'year', 'late'];
export function arrange(cards, Q = [], flags = [], asks = [], any = (_, a) => a[0]) {
  const at = new Map, put = (c, ...x) => at.set(c.id, [...at.get(c.id) || [], ...x]), ask = (k, no) => { const a = asks.find(a => a.key === k); return a && { kind: 'you', no, key: a.key, q: a.q, opts: a.opts.map(o => [o[0], null]), as: a.opts.map(o => ({ word: o[1], said: o[2] || '' })) }; }, of = id => cards.filter(c => c.sec === id && c.kind !== 'before'), guess = c => { const q = Q.find(q => q.at === c.id); return q && { kind: 'guess', ...q }; };
  const free = L => L.filter((c, i) => i && !at.has(c.id) && cards[cards.indexOf(c) - 1]?.kind !== 'before'); // nothing comes between a dark screen and what it opens
  /* the free places are cut into as many stretches as there are questions, and each one gets a place somewhere in its own stretch. So they are spread out, and never two in a row */
  const deal = (L, items, name) => { const left = items.slice(L.length); items = items.slice(0, L.length); items.forEach((x, i) => { const a = Math.floor(i * L.length / items.length), b = Math.floor((i + 1) * L.length / items.length), part = L.slice(a, b), calm = part.filter(c => !c.play); put(any(`${name}-${i}`, calm.length ? calm : part), ...[x].flat()); }); return left; };
  const mem = ['where', 'film', 'taught'], turn = any('turn', [0, 1, 2]), left = deal(free(of('memories')), [...mem.slice(turn), ...mem.slice(0, turn)].map(k => ask(k, 1)).filter(Boolean), 'mem');
  const num = of('numbers'), can = free(num).filter(c => GUESS.includes(c.id) && !c.play && guess(c)); if (can.length) { const c = any('guess', can); put(c, guess(c)); }
  { const end = num.findIndex(c => c.id === 'flagreport'), room = free(end < 0 ? num : num.slice(0, end + 1)), F = end < 0 ? [] : flags.slice(0, room.length > 3 ? 3 : Math.max(0, room.length - 1)), more = [ask('kept', 1), ...left].filter(Boolean), items = F.map((f, i) => i || F.length < 2 ? f : [{ kind: 'card', id: 'game' }, f]); more.forEach((q, i) => items.splice(any('kept' + i, Array.from({ length: items.length + 1 }, (_, k) => k)), 0, q)); deal(room, items, 'num'); }
  const e = cards.find(c => c.id === 'emoji'); if (e && guess(e)) put(e, guess(e));
  const last = cards.find(c => c.id === 'from'), wish = ask('want', 1); if (last && wish) put(last, wish);
  let no = 0; return cards.flatMap(c => [...(at.get(c.id) || []), { kind: 'card', id: c.id }]).map(x => x.kind === 'you' ? { ...x, no: ++no } : x);
}
