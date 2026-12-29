// The numbers a creator is asked for: how much people react, what a usual reel gets, and when their posts do best. Only from public numbers, and only when they are strong enough to be proud of and rest on enough posts. A weak or thin one gives nothing, and then there is no card.
// Hidden likes are left out, never counted as zero. Nothing here is a saved, shared or reached number, because Instagram doesn't give those.
import { DAY } from './stats.js?v=85';
const mid = a => { const b = [...a].sort((x, y) => x - y), k = b.length >> 1; return b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2; }, avg = a => a.reduce((x, y) => x + y, 0) / a.length;
/* likes and comments of a usual 2026 post, the middle one, for every 100 followers of today, so one post that flew doesn't make a number nobody would believe, and it fits the "likes on a usual post" beside it. The middle is mostly lower than the average, so the least it takes to be shown is lower too. Posts that followers may never have seen are left out (s.odd, see stats.js) */
export function rate(s) {
  const f = s.me.followers || 0, L = s.posts.filter(p => p.likes != null && !(s.odd && p.type === 'reel')); if (f < 100 || L.length < 5) return null;
  const pct = mid(L.map(p => p.likes + (p.comments || 0))) / f * 100; return pct < (f < 1e4 ? 2.2 : f < 1e5 ? 1.5 : .8) ? null : { pct, text: (pct < 9.95 ? Math.round(pct * 10) / 10 : Math.round(pct)).toLocaleString('en-IN') + '%', n: L.length, part: L.length < s.n };
}
/* is that good? Measured only against a real public benchmark, never a made-up one: instastatistics.com/instagram-engagement-rate-benchmarks, read on 28 December 2026, 236,416 posts. The same sum as rate(): likes and comments on a post, for every 100 followers.
   [followers from, the middle account, where the best quarter begins, where the best tenth begins]. Below 1,000 followers there is no benchmark, so there is no card. Anything under the middle gives nothing either */
export const BENCH = [[1e7, .71, 2.32, 5.27], [1e6, .98, 3.34, 8.48], [1e5, .71, 2.71, 9.38], [1e4, .76, 2.61, 8.67], [1e3, 1.61, 4.74, 12.4]];
export function grade(s) { const f = s.me.followers || 0, b = BENCH.find(b => f >= b[0]), L = s.posts.filter(p => p.likes != null && !(s.odd && p.type === 'reel')); if (!b || L.length < 5) return null; const pct = mid(L.map(p => p.likes + (p.comments || 0))) / f * 100, k = pct >= b[3] ? 2 : pct >= b[2] ? 1 : pct >= b[1] ? 0 : -1; return k < 0 ? null : { pct, word: ['Good', 'Better', 'Best'][k], usual: b[1], text: (pct < 9.95 ? Math.round(pct * 10) / 10 : Math.round(pct)).toLocaleString('en-IN') + '%' }; }
/* what a usual reel gets: the middle one of the year, so one that flew promises nothing. This is the only place where it is worked out. The reel card, the creator card and 2025 beside 2026 all take it from here, so a friend never sees two numbers for one thing */
export function reel(s, few) { // few: the wrap shows it from three reels on, however small the number
  const R = s.posts.filter(p => p.type === 'reel' && p.views > 0), f = s.me.followers || 0; if (R.length < (few ? 3 : 5)) return null;
  const views = Math.round(mid(R.map(p => p.views))), some = k => { const a = R.map(p => p[k]).filter(x => x != null); return a.length > (few ? 2 : 4) ? Math.round(mid(a)) : null; };
  return !few && (views < 300 || views < f * .25 && views < 5000) ? null : { views, likes: some('likes'), comments: some('comments'), n: R.length, middle: true };
}
/* the day and the three hours in which their posts did best, in Indian time wherever the phone is. Each post is compared with others of its own kind, so reels don't decide it alone. It takes many posts and a lead that isn't luck, or there is no card */
const IST = 5.5 * 36e5;
export function besttime(s) {
  const P = s.posts.filter(p => p.likes != null && s.now - p.d > 4 * 864e5), usual = {}; for (const t of ['photo', 'album', 'reel']) { const L = P.filter(p => p.type === t).map(p => p.likes + (p.comments || 0)); usual[t] = L.length > 4 ? mid(L) : 0; }
  const A = P.filter(p => usual[p.type] >= 5).map(p => { const d = new Date(+p.d + IST); return { h: d.getUTCHours(), day: d.getUTCDay(), x: (p.likes + (p.comments || 0)) / usual[p.type] }; }); if (A.length < 24) return null;
  // is a time really better? The same likes are dealt out to the same posts 300 times at random. Only a lead that luck hardly ever makes counts
  const logs = A.map(a => Math.log(Math.max(.05, a.x))), all = avg(logs), win = Array.from({ length: 24 }, (_, i) => A.flatMap((a, k) => (a.h - i + 24) % 24 < 3 ? [k] : [])), days = [0, 1, 2, 3, 4, 5, 6].map(i => A.flatMap((a, k) => a.day === i ? [k] : []));
  const peak = (sets, X, least) => sets.reduce((m, K, i) => { if (K.length < least) return m; let t = 0; for (const k of K) t += X[k] - all; t /= Math.sqrt(K.length); return t > m[1] ? [i, t] : m; }, [-1, 0]); let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const real = (sets, least, lead) => { const [i, t] = peak(sets, logs, least); if (i < 0) return null; const x = mid(sets[i].map(k => A[k].x)); if (x < lead) return null; const X = [...logs]; let luck = 0; for (let r = 0; r < 300; r++) { for (let k = X.length - 1; k > 0; k--) { const j = rnd() * (k + 1) | 0; [X[k], X[j]] = [X[j], X[k]]; } if (peak(sets, X, least)[1] >= t) luck++; } return luck < 15 ? [i, x] : null; };
  const h = real(win, 6, 1.15), d = real(days, 5, 1.12); if (!h) return null;
  const say = k => (k % 12 || 12), half = k => k % 24 < 12 ? 'AM' : 'PM', to = (h[0] + 3) % 24, hours = Array.from({ length: 24 }, (_, i) => { const L = A.filter(a => a.h === i); return L.length > 1 ? mid(L.map(a => a.x)) : 0; });
  return { from: h[0], hot: [0, 1, 2].map(k => (h[0] + k) % 24), day: d ? DAY[d[0]] : '', when: `${say(h[0])}${half(h[0]) === half(to) ? '' : ' ' + half(h[0])} to ${say(to)} ${half(to)}`, x: tidy(h[1]), n: A.length, hours };
}
/* the reel that deserved more: fewer people saw it than their other reels, but of those who did, far more liked it or wrote something. Never with its small number of views, only with how much better it did */
/* 3.4 times, but 203 times: nobody needs the tenths of a big one */
export const tidy = x => x >= 10 ? Math.round(x) : Math.round(x * 10) / 10;
export const slept = (s, taken = new Set) => { const R = s.odd ? [] : s.posts.filter(p => p.type === 'reel' && p.views > 0 && p.likes != null), rate = p => (p.likes + p.comments) / p.views; if (R.length < 6) return null; const seen = mid(R.map(p => p.views)), usual = mid(R.map(rate)), L = R.filter(p => (taken.size ? !taken.has(p.id) : p !== s.best && p !== s.talked) && p.views < seen && p.likes + p.comments > 4 && rate(p) >= usual * 1.25 && rate(p) < 1).sort((a, b) => rate(b) - rate(a)); if (!L.length) return null; const p = L.find(p => p.clip && rate(p) > rate(L[0]) * .8) || L[0]; /* one that Instagram gives us the video of, when it is nearly as good */ return { post: p, times: tidy(rate(p) / usual) }; };
/* how far the most talked about post is above a usual one */
export const talk = s => { const C = s.posts.map(p => p.comments || 0), m = mid(C); return s.n > 4 && m >= 2 ? tidy(s.talked.comments / m) : 0; };
