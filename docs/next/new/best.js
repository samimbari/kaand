// The best 25: what a friend sees when SHORT is on in config.js. story.js still writes every card it can. This file picks the strongest ones, puts them in an order that never lets two of a kind follow each other, and cuts the words down: one big line, and at most one short thing under it.
// Want a card back? Put its id in KEEP. Want all of them back? Turn SHORT off.
import { talk } from './engage.js?v=299';
const nice = n => n < 1e4 ? n.toLocaleString('en-IN') : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n), many = (n, w) => `${nice(n)} ${w}${n === 1 ? '' : 's'}`;
/* what is always in when the numbers are there, and what steps in when one of those is missing, the best first */
export const KEEP = ['hello', 'became1', 'best', 'status', 'audience', 'views', 'talked', 'reel', 'rewind', 'reply', 'besttime', 'brand', 'grew1', 'slept', 'twist', 'flagreport', 'pat', 'verdict', 'from'];
export const WEAK = ['reel', 'besttime', 'status']; // when there are too many, these leave first
export const SPARE = ['hearts', 'run', 'late', 'numbers', 'comeback', 'open', 'emoji', 'thennow', 'gem', 'clock', 'second', 'crowd', 'slides', 'tags', 'word'];
/* the hook: their most loved post comes first, and a reel plays there with its sound. Then who they became. Then the numbers, the biggest first and the quieter ones between a post and the growth. Then the memories, and what it all says about them */
const ORDER = ['hello', 'best', 'became1', 'views', 'audience', 'talked', 'hearts', 'reel', 'numbers', 'status', 'late', 'grew1', 'rewind', 'open', 'post', 'comeback', 'second', 'reply', 'besttime', 'clock', 'gem', 'emoji', 'tags', 'word', 'slides', 'crowd', 'thennow', 'slept', 'twist', 'brand', 'flagreport', 'pat', 'run', 'verdict', 'from'];
const SKY = ['open', 'awards', 'loved', 'fun', 'fun', 'fun', 'year', 'year', 'year', 'loved', 'loved', 'built', 'built', 'built', 'awards', 'awards', 'quiet', 'open', 'quiet'];
export const room = n => n < 3 ? 9 : n < 7 ? 11 : n < 20 ? 13 : 15; // cards, without the questions, the dark screens before the big moments, the song and the last screen
const STATUS = { 'Married': 'It knows how you take chai.', 'Inseparable': 'The friends have noticed.', 'A weekend thing': 'Mostly Saturdays and Sundays.', 'Going steady': 'Your families have met.', 'Seeing each other': 'Regular, but you have a life.', 'Just good friends': 'No labels, no drama.', 'Taking some space': 'No pressure from its side.' };
const key = c => /^post./.test(c.id) && c.id !== 'poster' ? 'post' : c.id;
const parts = t => String(t || '').match(/[^.!?]+[.!?]+/g)?.map(x => x.trim()) || [String(t || '')], tail = t => parts(t).at(-1), head = t => parts(t)[0];
/* a dark screen of its own before the few biggest moments. The lines hold for a big year and a small one, and never say what is coming. opens is how far the song goes down: 1 is softer, 2 is silence */
const NUMBERS = ['audience', 'late', 'views', 'hearts', 'talked', 'reel', 'numbers', 'grew1'], MEMORIES = ['rewind', 'open', 'post', 'comeback', 'second', 'reply', 'gem', 'thennow', 'slept', 'run'];
/* and one where a new part of the wrap begins, so a friend knows what comes next. Only for a part with three cards or more */
const PARTS = [[NUMBERS, ['Time for your numbers.', 'You earned every one.']], [MEMORIES, ['Now, the memories.', 'Some days deserve a second look.']]];
const OPENS = {
  twist: () => ['You think you know your year.', 'Wait for it.'],
  pat: () => ['Everyone saw the posts.', 'Nobody saw the work.', 'Someone noticed.'],
  verdict: s => [s.n < 12 || s.more || s.odd ? 'A whole year of you.' : `${nice(s.n)} posts later,`, 'Now we know who you are.']
};
/* what the flag game says before its first question. It goes only where there are two questions or more */
const GAME = ['While we go through your year, let’s play a game.', 'Green flag or red flag?', 'Answer honestly.\nWe’ve seen your posts.'];
/* something to do on a few cards, never two close together: what is done, and the first of these cards that is there gets it (play.js). under is what the foil hides */
const PLAY = [['hold', ['audience', 'reel', 'numbers', 'hearts']], ['swipe', ['rewind']], ['scratch', ['twist', 'besttime', 'comeback', 'numbers']]], APART = 3;
export const games = out => { const at = []; for (const [how, ids] of PLAY) { const i = ids.map(id => out.findIndex(c => c.id === id)).find(i => i > 2 && at.every(k => Math.abs(k - i) >= APART) && (how !== 'swipe' || out[i].posts.length > 1) && (how !== 'scratch' || out[i].hero || out[i].when)); if (i == null || at.length > 1 && out.length < 12) continue; at.push(i); const c = out[i]; c.play = how; if (how === 'scratch') c.under = [c.hero, c.when].filter(Boolean).join(' '); } return at; };
/* the short words of each card. kind is what sort of year it was (see shape in story.js) */
const SAY = {
  hello: (c, { me, s }) => ({ hero: me ? `${me}, your 2026.` : 'Your 2026.', line: s.more ? `From your latest ${nice(s.n)} posts.` : 'One title stays locked till the end.' }),
  became1: c => { const m = /^([\d,]+) of your (?:([\d,]+) posts|captions)/.exec(c.why); return { kicker: 'Who you became', why: m ? m[2] ? `${m[1]} of ${m[2]} posts say so.` : `${m[1]} captions say so.` : c.why, line: '' }; },
  best: (c, { s }) => ({ kicker: 'Your most loved post', line: /^People showed/.test(c.line) ? 'People showed up for this.' : s.bestX >= 1.6 ? `${s.bestX} times your usual.` : 'People have taste.', ...(c.among && { among: c.among.slice(0, 9), spin: 2 }) }),
  second: (c, { s }) => ({ kicker: 'Your second most loved', line: head(c.line), among: c.among.slice(0, 9), spin: 2 }),
  status: (c, { s }) => ({ kicker: 'You and Instagram', line: STATUS[c.hero] || (c.hero === 'Long distance' ? `${s.gap} days apart. Still together.` : `${s.gap} days gone. Then back.`) }),
  audience: c => /engagement/.test(c.kicker) ? { rows: [], line: /answer/.test(c.line) ? 'They don’t just follow. They answer.' : 'These people actually show up.', foot: 'On a usual post, per 100 followers.' } : { kicker: 'Your followers', rows: [], line: tail(c.line) },
  views: c => { const m = /Eden Gardens ([\d,]+) times/.exec(c.line); return { kicker: 'Views on your reels', line: m ? `Eden Gardens, ${m[1]} times over.` : c.line }; },
  hearts: c => { const m = /is (.+?) of applause/.exec(c.line); return { kicker: 'All your likes', line: m ? `That’s ${m[1]} of applause.` : c.line }; },
  talked: (c, { s }) => ({ line: talk(s) >= 1.5 ? `${talk(s)} times your usual.` : 'More chatter than the family group.' }),
  reel: c => ({ kicker: /usual/.test(c.kicker) ? 'Your usual reel' : 'Your average reel', rows: [], foot: '' }),
  numbers: c => ({ kicker: 'Posts you shared', line: tail(c.line) }),
  rewind: c => ({ ...(c.fest && c.posts.length > 1 && { kicker: 'Your 2026 celebrations', line: 'You never arrived underdressed.' }), rows: c.posts.length > 1 ? c.rows.map(([n]) => [n, '']) : c.rows }),
  reply: () => ({ kicker: 'Your caption, our reply' }),
  besttime: c => { const m = /got ([\d.]+) times/.exec(c.line); return { line: m ? `${m[1]} times your usual response.` : c.line, foot: 'In Indian time.' }; },
  clock: () => ({ intro: 'The hour you post most' }),
  brand: (c, { me }) => { const v = c.sides[0]; return { intro: `Your best reel vs ${v}’s`, kicker: `${me ? me + '’s' : 'My'} best reel vs ${v}’s`, line: `${v}, your move.`, foot: `Per follower, from public numbers. ${v} has no part in this.` }; },
  grew1: c => ({ kicker: /2025/.test(c.kicker) ? '2025 vs 2026' : 'How your 2026 grew', rows: c.rows.slice(0, 3), line: /noticed/.test(c.line) ? 'You showed up. They noticed.' : c.line, alt: '' }),
  twist: () => ({ kicker: 'The plot twist', line: '' }),
  flagreport: c => ({ intro: 'Game over. Here’s your verdict.', kicker: 'Your red and green flags', rows: (all => () => { const R = all(); return [...R.filter(r => !r[0]).slice(0, 1), ...R.filter(r => r[0]).slice(0, 2)]; })(c.rows) }),
  pat: (c, { me }) => ({ hero: `You did good${me ? ', ' + me : ''}.`, line: /edited itself/.test(c.line) ? 'Not one reel edited itself.' : /nobody else/.test(c.line) ? 'Made by you, and nobody else.' : 'Not one post wrote itself.' }),
  verdict: () => ({ intro: 'Your title for 2026', line: '' }),
  late: c => ({ kicker: 'Your latest post at night', line: head(c.line.replace(/ You wrote:.*/, '')) }),
  comeback: () => ({ kicker: 'Your first post back' }), emoji: () => ({ kicker: 'Your favourite emoji' }), run: () => ({ kicker: 'Your 2026, in order' }), slides: c => ({ kicker: 'Pictures in your carousels', line: tail(c.line) }), tags: () => ({ kicker: 'Your top hashtags' }), word: () => ({ kicker: 'Your favourite word' }),
  slept: c => ({ line: /(\d[\d.]*) times/.exec(c.line)[1] + ' times your usual love.' }),
  thennow: (c) => ({ kicker: 'Your first post and latest', head: 'Still you.' }),
  gem: c => ({ kicker: 'Our own favourite', line: 'We didn’t look at the likes.' }),
  post: c => ({ line: head(c.line) })
};
/* the memories have a beat of their own, and a festival has its drums (BEATS in songs.js). A change of beat is a big thing, so there are never two close together: one memory alone keeps the song that plays, and after the drums the other memories get theirs only when there are three or more. A dark screen asks for nothing: the change comes with the card after it */
export const tuned = out => { const real = out.filter(c => !c.opens), i = real.findIndex(c => MEMORIES.includes(key(c))); let j = i; while (i >= 0 && real[j] && MEMORIES.includes(key(real[j]))) j++; const L = i < 0 ? [] : real.slice(i, j), fest = L.some(c => c.fest), rest = L.filter(c => !c.fest).length; for (const c of L) c.tune = c.fest ? 'festival' : rest > (fest ? 2 : 1) ? 'memories' : ''; return out; };
/* all cards in, the best ones out, in their new order. The cards made for sharing stay as they are */
export function best25(C, D, any, kind) {
  const s = D.s, first = String(D.name).split(' ')[0], me = first === 'You' ? '' : [...first].slice(0, 16).join(''), film = C.filter(c => !c.extra), n = room(s.n);
  const spare = c => { const k = key(c), i = SPARE.indexOf(k); return i >= 0 ? s.n < 7 && k === 'open' ? -2 : i : k === 'post' ? s.n < 7 ? -1 : 50 : 99; }, sure = film.filter(c => KEEP.includes(c.id)), more = film.filter(c => !KEEP.includes(c.id) && spare(c) < 99).sort((a, b) => spare(a) - spare(b)).slice(0, Math.max(0, n - sure.length)); // the strongest fill what is left
  while (sure.length > n) { const i = WEAK.map(id => sure.findIndex(c => c.id === id)).find(i => i >= 0); if (i == null) break; sure.splice(i, 1); }
  if (D.twin && sure.length + more.length >= 15) { const i = ['reel', 'talked'].map(id => sure.findIndex(c => c.id === id)).find(i => i >= 0); if (i >= 0) sure.splice(i, 1); } // the twin's screen takes the place of one with numbers, so the wrap stays near 25
  const out = [...sure, ...more].sort((a, b) => ORDER.indexOf(key(a)) - ORDER.indexOf(key(b)) || film.indexOf(a) - film.indexOf(b));
  out.forEach((c, i) => { Object.assign(c, SAY[key(c)]?.(c, { me, s, any, kind }) || {}); c.sky0 = SKY[Math.min(SKY.length - 1, Math.round(i / Math.max(1, out.length - 1) * (SKY.length - 1)))]; if (c.id === 'verdict') c.locked = true; }); games(out);
  const before = (i, id, opens, says, part = id) => out.splice(i, 0, { id: 'b-' + id, kind: 'before', part, tease: true, opens, even: id === 'pat', says, hero: says[0], line: says.slice(1).join(' '), theme: out[i].theme, sky0: 'quiet' }), begun = new Set();
  for (const [ids, says] of PARTS) { const has = c => ids.includes(key(c)), i = out.findIndex(has); if (i > 1 && out.filter(has).length > 2) { before(i, out[i].id, ids === MEMORIES ? 2 : 1, says, ids === MEMORIES ? 'memories' : 'numbers'); begun.add(ids); } }
  for (const id in OPENS) { const i = out.findIndex(c => c.id === id); if (i > 1 && !out[i].play && !(id === 'twist' && begun.has(MEMORIES))) before(i, id, id === 'pat' ? 1 : 2, OPENS[id](s)); } // the pat and the title stand close together, so the song plays on for the first and only the title gets the big drop. The same for the game, which comes soon after the numbers
  tuned(out); C.splice(0, C.length, ...out, ...C.filter(c => c.extra)); if (s.n > 2 && out.some(c => c.id === 'flagreport')) C.push({ id: 'game', kind: 'before', part: 'game', tease: true, extra: true, opens: 1, even: true, says: GAME, hero: GAME[0], line: GAME.slice(1).join(' ').replace('\n', ' '), theme: 'mint', sky0: 'quiet', flags: 1 }); return C; // it stands aside until factual() in stats.js knows where the first flag question goes
}
