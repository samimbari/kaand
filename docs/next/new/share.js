// The cards made for sharing. They wait on the last page, so the film stays short: a question for followers to vote on, a creator card, a dare with her best number, a thank you to whoever holds the camera, and one promise for 2027.
// Each one gives followers something to do. Their words are in her own voice, because she is the one who posts them, so nothing here claims what she didn't say: "Open to collabs" is hers to switch on.
// at the top and bottom of a story Instagram lays its own bars, and a sticker needs an empty place in between, so each card says where one goes (see poll, credit and dare in cards.js).
import { date, tender } from './stats.js?v=160';
import { flags } from './flags.js?v=160';
import { become } from './become.js?v=160';
import { rate, reel } from './engage.js?v=160';
const nice = n => n < 1e4 ? n.toLocaleString('en-IN') : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n), sum = a => a.reduce((x, y) => x + y, 0);
export const FIELD = { food: 'Food', cafe: 'Café', gym: 'Fitness', travel: 'Travel', fashion: 'Fashion', makeup: 'Beauty', dance: 'Dance', music: 'Music', books: 'Books', pets: 'Pets', photo: 'Photography', family: 'Family', art: 'Art', sport: 'Sports', comedy: 'Comedy' };
const seen = s => s.odd ? s.posts.filter(p => p.type !== 'reel') : s.posts; // reels that may never have been shown to followers are not shown off to them

const full = s => { const k = p => p.d.toDateString(), c = {}; s.posts.forEach(p => { c[k(p)] = (c[k(p)] || 0) + 1; }); return s.posts.find(p => c[k(p)] === s.busiest.n)?.d || s.posts[0].d; }; // the day with the most posts
/* numbers worth daring somebody with: [how impressive, id, the number, what it is]. Only ones that are good for anyone */
export function records(s) {
  const f = Math.max(300, s.me.followers || 0), out = [], add = (ok, w, id, n, what) => ok && out.push({ w, id, n, hero: nice(n), what }), top = (k, L) => L.filter(p => p[k] > 0).sort((a, b) => b[k] - a[k])[0], V = top('views', seen(s).filter(p => p.type === 'reel')), H = top('likes', seen(s));
  add(V && V.views >= 5e3 && V.views >= f, V && 6 + Math.log10(V.views / f) * 2, 'views', V?.views, `views on one reel, on ${V && date(V.d)}`); add(H && H.likes >= 200 && H.likes >= f * .25, H && 5.5 + Math.log10(H.likes / f + .1), 'likes', H?.likes, `likes on one post, on ${H && date(H.d)}`);
  add(s.weeks > 7, 5 + s.weeks / 14, 'weeks', s.weeks, 'weeks in a row with a new post'); add(s.streak > 4, 5 + s.streak / 9, 'streak', s.streak, 'days in a row with a new post'); add(!s.odd && s.daysOn > 59, 4 + s.daysOn / 60, 'days', s.daysOn, 'days of 2026 with a post on them');
  add(!s.odd && s.reels > 29, 4 + Math.min(3, s.reels / 60), 'reels', s.reels, 'reels in one year. Edited by me'); add(s.busiest.n > 3, 4.5 + s.busiest.n / 5, 'burst', s.busiest.n, `posts in one day, on ${date(full(s))}`);
  add(s.months > 5, 3, 'months', s.months, 'months of 2026 with a post in them'); add(s.longest.words > 39, 4, 'words', s.longest.words, 'words in one caption. I had a lot to say'); return out.sort((a, b) => b.w - a.w);
}
/* one small promise, picked from what she didn't do this year. Never about posting more or getting more likes */
export function promise(s, any) {
  const early = s.posts.filter(p => p.d.getHours() >= 5 && p.d.getHours() < 9).length, n = s.n;
  const L = [n > 9 && !early && ['Post before 9 AM. Once.', 'Not one post before 9 AM this year.'], n > 9 && !s.byDay[1] && ['Post on a Monday. Like a brave person.', 'Not one Monday post this year.'], s.blank > 4 && ['Write a caption. With actual words.', `${s.blank} posts went up without one.`], s.tags > 59 && ['One post. Zero hashtags.', `${nice(s.tags)} of them this year.`], s.lateN > 5 && ['Post it in the morning. Sleep first.', `${s.lateN} posts after midnight this year.`]].filter(Boolean);
  return any('promise', L.length ? L.slice(0, 3) : [['Post the one that never left my drafts.', 'It has waited long enough.'], ['Print one photo. On actual paper.', 'Phones get lost. Frames get dusty.'], ['Take the group photo. And be in it.', 'Somebody always stands behind the camera.']]);
}
/* D and how lines are picked -> [id, card] in the order they are offered, after her proudest card */
export function shares(D, any, skip = '') {
  const s = D.s; if (!s?.n) return []; const out = [], f = s.me.followers || 0, me = D.name.split(' ')[0], own = seen(s).filter(p => !tender(p.caption)), shot = own.filter(p => p.type !== 'reel' && p.img).sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0)), pic = shot[0] || own.filter(p => p.img)[0];
  const F = flags(s, any), flag = [...F.red, ...F.green].find(x => !/\byou(r|rs)?\b/i.test(x.why)); /* she says it about herself, so no line that says you */ if (flag) out.push(['poll', { kind: 'poll', kicker: `${me === 'You' ? 'My' : me + '’s'} 2026, in one habit`, hero: flag.head, line: flag.why, ask: 'Green flag or red flag? Vote.', theme: 'pink', label: 'A question for your followers', tip: 'Put Instagram’s poll sticker in the empty space: Green flag, Red flag.' }]);
  // the card for brands: up to four real numbers, the strongest ones first
  const R = s.posts.filter(p => p.type === 'reel' && p.views > 0), avg = R.length > 4 ? reel(s) || (v => v >= 500 && { views: v })(Math.round(sum(R.map(p => p.views)) / R.length)) : null, best = s.odd ? null : [...R].filter(p => !tender(p.caption)).sort((a, b) => b.views - a.views)[0], [b] = become(s, any), field = b && FIELD[b.id], er = rate(s), top = best && avg && best.views >= avg.views * 1.3;
  const stats = [[nice(f), 'followers'], avg && [nice(avg.views), avg.middle ? 'views on a usual reel' : 'average views a reel'], er && [er.text, 'engagement rate'], top && [nice(best.views), 'views on my best reel'], !avg && s.usual >= 100 && [nice(Math.round(s.usual)), 'likes on a usual post']].filter(Boolean);
  if (f > 999 && stats.length > 1) out.unshift(['creator', { kind: 'creator', post: pic, hero: D.full || D.name, handle: '@' + D.handle, kicker: field ? field + ' creator' : 'Creator', stats, line: s.odd ? `Posting in ${s.months} months of 2026` : `${nice(s.daysOn)} days of posting in 2026`, theme: 'dawn', label: 'Creator card', swap: ['Add “Open to collabs”', 'Take off “Open to collabs”'], tip: `Public numbers from ${er ? 'your 2026 posts. Engagement is likes and comments on an average post, against your followers' : 'your 2026 posts'}. Tag a brand you like.` }]);
  const rec = records(s).find(r => r.id !== skip); if (rec) out.push(['beat', { kind: 'beat', kicker: 'Beat my number', hero: rec.hero, count: [rec.n, nice], what: rec.what, line: 'Tag a friend who can beat this.', theme: 'summer', label: 'Beat my number', tip: 'Tag one friend with Instagram’s mention sticker.' }]);
  if (shot[0]) out.push(['credit', { kind: 'credit', post: (shot.find(p => p.id !== pic?.id && p.likes >= shot[0].likes * .6) || shot[0]), kicker: 'Photo credit', hero: 'Behind every good photo is someone who took 47 bad ones.', line: 'The 47 is a guess. They’ll say it was more.', ask: 'Tag them.', theme: 'mint', label: 'Photo credit', tip: 'Tag whoever took it with Instagram’s mention sticker.' }]);
  const [dare, why] = promise(s, any); out.push(['dare', { kind: 'dare', kicker: 'My promise for 2027', hero: dare, line: why, ask: 'Will I do it? Vote.', theme: 'lilac', label: 'Promise for 2027', tip: 'Put Instagram’s poll sticker in the empty space: Yes, No chance.' }]); return out;
}
