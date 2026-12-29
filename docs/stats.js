// Turns posts and comments into numbers worth arguing about. No page or network code in here.
export const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EMO = /\p{RI}\p{RI}|\p{Emoji_Presentation}(?:\p{EMod})?(?:\u200d\p{Extended_Pictographic}\ufe0f?(?:\p{EMod})?)*|\p{Extended_Pictographic}\ufe0f(?:\u200d\p{Extended_Pictographic}\ufe0f?)*/gu;
const LAUGH = /[😂🤣😭💀😹☠]|\b(l+o+l+|lma+o+|rofl|ha(ha)+h?|he(he)+|dead|ded|i ?can'?t|crying|mar gaya|mar gayi)\b/giu;
const STOP = new Set('the a an and or but of to in on at for with is are was were be been it its this that i me my we our you your he she they them his her so not no just from as if by all too very can will do did have has had im ive dont one more what when how who why out up down about some like get got go ka ki ke hai ho se ko mein main aur nahi tha thi'.split(' '));
export const emojis = s => String(s).match(EMO) || [];
export const laughs = s => (String(s).match(LAUGH) || []).length;
const count = a => { const m = new Map(); a.forEach(x => m.set(x, (m.get(x) || 0) + 1)); return [...m].sort((x, y) => y[1] - x[1]); };
const dayNo = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
const sum = a => a.reduce((x, y) => x + y, 0);

export function funny(c) {
  const n = [...c.x].length; if (n < 6 || n > 160 || /https?:|www\./i.test(c.x)) return 0;
  const replies = sum(c.r.map(r => laughs(r.x)));
  return laughs(c.x) * 1.2 + replies * 3 + c.l * 1.5 + (n > 14 && n < 100 ? 2 : 0) + (/[?!]{2,}/.test(c.x) ? 1 : 0) + (c.x.replace(/[^A-Z]/g, '').length > n * .6 ? 1.5 : 0);
}

// Meta writes +0000, and some iPhones only read +00:00. From here on every hour is in the phone's own time zone
export const when = t => new Date(String(t).replace(/([+-]\d\d)(\d\d)$/, '$1:$2'));
// the three hours in a row with the most posts, and which part of the day they fall in. Nothing when the posts are few or spread all over
const PART = h => h >= 22 || h < 5 ? 'night' : h < 10 ? 'morning' : h < 18 ? 'work' : 'evening', working = p => p.d.getDay() % 6 > 0;
export function bodyClock(P) {
  const n = P.length, by = Array(24).fill(0); P.forEach(p => by[p.d.getHours()]++); const near = h => by[(h + 23) % 24] + by[h] + by[(h + 1) % 24], mid = by.map((_, h) => h).sort((a, b) => near(b) - near(a) || by[b] - by[a])[0]; if (n < 8 || near(mid) < 4 || near(mid) / n < .25) return null;
  const hour = [mid, (mid + 23) % 24, (mid + 1) % 24].sort((a, b) => by[b] - by[a])[0], share = f => Math.round(P.filter(f).length / n * 100); let part = PART(hour); const mine = P.filter(p => PART(p.d.getHours()) === 'work'); if (part === 'work' && mine.filter(working).length / mine.length < .6) part = 'weekend'; // nobody's boss minds a Sunday
  return { hour, part, share: share(part === 'weekend' ? p => !working(p) : part === 'work' ? p => working(p) && PART(p.d.getHours()) === 'work' : p => PART(p.d.getHours()) === part) };
}
// Posts about loss, illness or a breakup are never quoted, joked about or asked about. When in doubt, a caption counts as one
const TENDER = /\b(r\.?i\.?p|rest in (peace|power)|passed away|gone too soon|in (loving )?memory|(miss|missing) (you|u|him|her|them|nana|nani|dada|dadi|dida|baba|maa?|papa)|condolences?|funeral|om shanti|hospital|surgery|chemo|cancer|depress(ed|ion|ing)|anxiety|panic attack|therapy|break ?up|broke up|heart ?break|heartbroken|my ex|divorce|lost (my|our|him|her|you)|death|died|grie(f|ving)|mourn(ing)?|goodbye forever|suicid\w*|alvida|shraddhanjali)\b|[\u{1F54A}\u{1F494}\u{26B0}\u{1FAA6}\u{1F940}]|श्रद्धांजलि|শ্রদ্ধাঞ্জলি/iu;
export const tender = c => TENDER.test(String(c));
const median = a => { const b = [...a].sort((x, y) => x - y), k = b.length >> 1; return b.length ? b.length % 2 ? b[k] : (b[k - 1] + b[k]) / 2 : 0; };
export const said = p => p.caption.replace(/#[\p{L}\p{N}_]+/gu, '').replace(/\s+/g, ' ').trim(); // the caption without its hashtags
export const season = d => [0, 0, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3][d.getMonth()]; // winter, summer, monsoon and the last three months, the way a year goes in India
// what people write about, found by plain words in their own captions
const TOPICS = { chai: /\b(chai|tea|coffee|cha|cappuccino|latte|filter kaapi)\b|[☕🍵🧋]/iu, food: /\b(food|biryani|momos?|pizza|lunch|dinner|breakfast|khana|dosa|pakoda|phuchka|golgappa|pani ?puri|dessert|cake|maggi|parathas?|foodie)\b|[🍜🍕🍔🍰🍛🥘🍝]/iu, sky: /\b(sunset|sunrise|golden hour|sky|clouds?|moon)\b|[🌅🌇🌄🌙]/iu, trip: /\b(trip|travel\w*|mountains?|hills?|beach|road ?trip|pahad|flight|train|airport|wander\w*|vacation|holiday)\b|[⛰🏔🏖✈🚆]/iu, rain: /\b(rain\w*|monsoon|baarish|barish|petrichor)\b|[🌧☔]/iu, gang: /\b(friends?|besties?|yaar|dost\w*|gang|squad|the (girls|boys))\b/iu, sleep: /\b(sleep\w*|nap|tired|neend|insomnia)\b|[😴💤]/iu, work: /\b(work|office|deadlines?|meetings?|monday)\b/iu, home: /\b(home|ghar)\b|🏡/iu, pets: /\b(dogs?|doggo|puppy|pup|cats?|kitten|billi)\b|[🐶🐱🐕🐈🐾]/iu };
function deeper(s, P) { // the parts of the year that make a story
  const n = P.length, day = d => dayNo(d) - dayNo(new Date(2026, 0, 1)) + 1, liked = P.filter(p => p.likes != null), L = liked.map(p => p.likes);
  s.usual = median(L); s.hiddenLikes = n - liked.length; s.openDay = day(P[0].d); s.months = s.byMonth.filter(Boolean).length; s.daysOn = Object.keys(s.cal).length;
  s.every = n > 1 ? Math.round((dayNo(P.at(-1).d) - dayNo(P[0].d)) / (n - 1)) : 0; s.seasons = [0, 1, 2, 3].map(k => P.filter(p => season(p.d) === k));
  s.back = s.gapTo ? P.find(p => dayNo(p.d) === s.gapTo) : null; const vs = P.filter(p => p.views != null); s.views = vs.length ? sum(vs.map(p => p.views)) : null;
  // these come only if the helper sends them. Without them the cards are left out
  s.slides = sum(P.map(p => p.slides || 0)) || null; s.usualViews = vs.length > 4 ? median(vs.map(p => p.views)) : null; s.reposted = [...P].filter(p => p.reposts > 0).sort((a, b) => b.reposts - a.reposts)[0] || null;
  s.talkLikes = sum(liked.map(p => p.comments)); // comments on the posts whose likes we can see, so the two can be set side by side
  s.ranked = s.likes > 0 ? [...liked].sort((a, b) => b.likes - a.likes || b.comments - a.comments) : [];
  s.bestX = s.usual >= 5 && n > 4 && s.best.likes != null ? times(s.best.likes / s.usual) : 0;
  const quiet = P.filter(p => !tender(p.caption)), late = quiet.filter(p => p.d.getHours() < 5), at = p => p.d.getHours() * 60 + p.d.getMinutes(); s.latest = late.sort((a, b) => at(b) - at(a))[0] || null; s.lateN = P.filter(p => p.d.getHours() < 5).length;
  s.double = null; P.forEach((p, i) => { const m = i ? Math.round((p.d - P[i - 1].d) / 6e4) : 1e9; if (m >= 0 && m < 60 && (!s.double || m < s.double.min)) s.double = { min: Math.max(1, m), post: p }; });
  // liked far less than usual, and old enough to have had its chance
  const shown = quiet.some(p => p.img), old = quiet.filter(p => (p.img || !shown) && p.likes != null && dayNo(P.at(-1).d) - dayNo(p.d) > 10).sort((a, b) => a.likes - b.likes)[0]; s.gem = n > 7 && s.usual >= 10 && old && old.likes < s.usual * .6 ? old : null;
  s.byType = ['photo', 'album', 'reel'].map(t => { const g = liked.filter(p => p.type === t); return { t, n: P.filter(p => p.type === t).length, usual: g.length > 2 ? Math.round(median(g.map(p => p.likes))) : null }; }).filter(x => x.usual != null).sort((a, b) => b.usual - a.usual);
  // words
  const caps = quiet.map(p => ({ p, x: said(p), k: wordsIn(said(p)).length })).filter(c => c.x); s.quotes = caps; s.short = caps.filter(c => c.k > 0).sort((a, b) => a.k - b.k || a.x.length - b.x.length)[0] || null;
  const once = f => count(P.flatMap(p => [...new Set(f(p))])); s.tagTop = once(p => (p.caption.match(/#[\p{L}\p{N}_]+/gu) || []).map(t => t.toLowerCase())).slice(0, 3);
  s.mention = count(quiet.flatMap(p => [...new Set((p.caption.match(/@[a-z0-9._]+/gi) || []).map(m => m.toLowerCase().replace(/\.+$/, '')))])).filter(m => m[0].length > 2 && m[0] !== '@' + s.me.username.toLowerCase())[0] || null; if (s.mention) s.mention.push(new Set(quiet.filter(p => p.caption.toLowerCase().includes(s.mention[0])).map(p => p.d.getMonth())).size); // and in how many months
  s.shared = P.filter(p => (p.caption.match(/@[a-z0-9._]+/gi) || []).some(m => m.length > 2 && m.toLowerCase().replace(/\.+$/, '') !== '@' + s.me.username.toLowerCase())).length; // posts that name somebody else
  s.topic = Object.entries(TOPICS).map(([k, r]) => { const g = caps.filter(c => r.test(c.x)); return [k, g.length, g[0]?.p.d.getMonth(), g.at(-1)?.p.d.getMonth()]; }).sort((a, b) => b[1] - a[1]).filter(t => t[1] > 2)[0] || null;
  s.turn = null; if (n > 9) { // the biggest honest change between the two halves
    const a = P.slice(0, n >> 1), b = P.slice(n >> 1), avg = l => Math.round(sum(l.map(p => wordsIn(said(p)).length)) / l.length), pc = (l, f) => Math.round(l.filter(f).length / l.length * 100), wa = avg(a), wb = avg(b), ra = pc(a, p => p.type === 'reel'), rb = pc(b, p => p.type === 'reel'), na = pc(a, p => p.d.getHours() >= 22 || p.d.getHours() < 5), nb = pc(b, p => p.d.getHours() >= 22 || p.d.getHours() < 5), ma = median(a.filter(p => p.likes != null).map(p => p.likes)), mb = median(b.filter(p => p.likes != null).map(p => p.likes));
    const c = [[ma >= 5 && mb / ma >= 1.4 ? mb / ma : 0, { k: 'likes', a: Math.round(ma), b: Math.round(mb) }], [Math.max(wa, wb) > 3 ? Math.max(wa, wb) / Math.max(1, Math.min(wa, wb)) * .9 : 0, { k: 'words', a: wa, b: wb }], [Math.abs(ra - rb) >= 25 ? 1 + Math.abs(ra - rb) / 40 : 0, { k: 'reels', a: ra, b: rb }], [Math.abs(na - nb) >= 25 ? 1 + Math.abs(na - nb) / 40 : 0, { k: 'night', a: na, b: nb }]].sort((x, y) => y[0] - x[0])[0]; if (c[0] >= 1.4) s.turn = c[1]; }
}
/* what clearly went up. Against 2025 when the helper knows it, up to the same date. Otherwise the start of 2026 against the end. Medians, so one lucky post proves nothing, and without the newest days, whose likes are still coming in.
   Older posts have had longer to collect likes, so a rise is real. A fall may only be age, and is never mentioned */
export function growth(s, last) {
  const up = [], see = (k, a, b, ratio, least) => { if (a > 0 && b >= a * ratio && b - a >= least) up.push({ k, a: Math.round(a), b: Math.round(b), x: b / a }); }, P = s.posts.filter(p => s.now - p.d > 5 * 864e5), mid = (L, k) => { const a = L.map(p => p[k]).filter(x => x != null); return a.length > 4 ? median(a) : null; }, reels = L => L.filter(p => p.type === 'reel'), won = (a, b) => { see('likes', a.likes, b.likes, 1.1, 2); see('comments', a.comments, b.comments, 1.2, 2); see('views', a.views, b.views, 1.1, 20); }, of = L => ({ likes: mid(L, 'likes'), comments: mid(L, 'comments'), views: mid(reels(L), 'views') }); let sides = ['2025', '2026'];
  if (last?.posts > 2) { if (!s.more) { see('days', last.days, s.daysOn, 1.1, 2); if (!s.odd) { see('posts', last.posts, s.n, 1.1, 2); see('reels', last.reels, s.reels, 1.1, 2); } } won(last, of(P)); }
  if (!up.length) { const k = P.length / 3 | 0; if (k > 4) sides = ['the first months', 'the last months']; if (k > 4 && P.at(-1).d - P[0].d > 120 * 864e5) won(of(P.slice(0, k)), of(P.slice(-k))); }
  const best = L => up.filter(u => L.includes(u.k)).sort((a, b) => b.x - a.x); return { sides, up: [...best(['posts', 'reels']), ...(up.some(u => u.k === 'posts') ? [] : best(['days'])), ...best(['likes', 'comments', 'views'])].slice(0, 5).filter((u, i, L) => L.length < 5 || u.k !== 'comments') };
}
const wordsIn = c => c.toLowerCase().replace(/@[a-z0-9._]+/g, ' ').match(/[\p{L}\p{M}'’]+/gu) || [];
export function analyse(data, now = new Date()) {
  const me = data.me.username.toLowerCase();
  const P = data.media.map(m => ({ ...m, d: when(m.t) })).filter(m => m.d.getFullYear() === 2026).sort((a, b) => a.d - b.d);
  const n = P.length, s = { me: data.me, posts: P, n, now: +now, more: !!data.more, commentsOk: data.commentsOk !== false };
  if (!n) return s;
  s.byMonth = Array(12).fill(0); s.byDay = Array(7).fill(0); s.byHour = Array(24).fill(0); s.cal = {};
  P.forEach(p => { s.byMonth[p.d.getMonth()]++; s.byDay[p.d.getDay()]++; s.byHour[p.d.getHours()]++; const k = dayNo(p.d); s.cal[k] = (s.cal[k] || 0) + 1; });
  const top = a => a.indexOf(Math.max(...a));
  s.peakMonth = top(s.byMonth); s.peakDay = top(s.byDay); s.body = bodyClock(P);
  s.late = Math.round(sum(s.byHour.filter((_, h) => h >= 22 || h < 5)) / n * 100);
  const days = Object.keys(s.cal).map(Number).sort((a, b) => a - b);
  let run = 1; s.streak = 1; days.forEach((d, i) => { run = i && d === days[i - 1] + 1 ? run + 1 : 1; s.streak = Math.max(s.streak, run); });
  const wk = [...new Set(days.map(d => Math.floor((d + 3) / 7)))]; run = 1; s.weeks = 1; wk.forEach((w, i) => { run = i && w === wk[i - 1] + 1 ? run + 1 : 1; s.weeks = Math.max(s.weeks, run); });
  // time away: between posts, plus the wait since the last one
  const today = Math.min(dayNo(now), dayNo(new Date(2026, 11, 31))); s.gap = 0;
  [...days, Math.max(today, days.at(-1))].forEach((d, i, a) => { if (i && d - a[i - 1] > s.gap) { s.gap = d - a[i - 1]; s.gapFrom = a[i - 1]; s.gapTo = i === a.length - 1 ? null : d; } });
  const max = top(Object.values(s.cal)), bd = +Object.keys(s.cal)[max]; s.busiest = { day: bd, n: s.cal[bd] };
  s.reels = P.filter(p => p.type === 'reel').length; s.odd = s.more || s.me.posts > 0 && n > s.me.posts; /* Instagram gave more posts for 2026 than it counts on the profile, so some may be ones that followers don't see. No total is shown then, because it would clash with the profile */ s.albums = P.filter(p => p.type === 'album').length; s.photos = n - s.reels - s.albums;
  const liked = P.filter(p => p.likes != null); s.likes = liked.length ? sum(liked.map(p => p.likes)) : null; s.comments = sum(P.map(p => p.comments));
  s.best = [...P].sort((a, b) => (b.likes ?? -1) - (a.likes ?? -1) || b.comments - a.comments)[0];
  s.talked = [...P].sort((a, b) => b.comments - a.comments)[0];
  // captions
  const caps = P.map(p => tender(p.caption) ? '' : said(p)), words = wordsIn;
  const wc = caps.map(c => words(c).length); s.words = Math.round(sum(wc) / n * 10) / 10; s.typed = sum(wc); s.blank = P.filter(p => !said(p)).length;
  const li = top(wc); s.longest = { words: wc[li], text: caps[li], post: P[li] };
  s.emoji = count(caps.flatMap(emojis)); s.emojiTotal = sum(s.emoji.map(e => e[1]));
  s.word = count(caps.flatMap(c => [...new Set(words(c))]).filter(w => w.length > 2 && !STOP.has(w))).filter(w => w[1] > 1)[0] || null;
  s.tags = sum(P.map(p => (p.caption.match(/#[\p{L}\p{N}_]+/gu) || []).length));
  // comments
  const all = P.flatMap(p => p.list.map(c => ({ ...c, post: p }))), others = all.filter(c => c.u && c.u.toLowerCase() !== me);
  s.read = others.length; s.fans = count(others.map(c => c.u)); s.jokers = {}; others.forEach(c => { const l = laughs(c.x); if (l) s.jokers[c.u] = (s.jokers[c.u] || 0) + l; });
  s.laughs = sum(others.map(c => laughs(c.x) + sum(c.r.filter(r => r.u.toLowerCase() !== me).map(r => laughs(r.x)))));
  const seen = new Set(); s.funniest = others.map(c => ({ ...c, f: funny(c) })).filter(c => c.f > 3).sort((a, b) => b.f - a.f).filter(c => !seen.has(c.u) && seen.add(c.u)).slice(0, 5);
  s.loudest = others.filter(c => c.x.length > 7 && c.x.replace(/[^A-Z]/g, '').length > c.x.length * .6).sort((a, b) => b.x.length - a.x.length)[0] || null;
  s.replies = sum(all.map(c => c.r.filter(r => r.u.toLowerCase() === me).length)); s.replyRate = others.length ? Math.round(others.filter(c => c.r.some(r => r.u.toLowerCase() === me)).length / others.length * 100) : 0;
  const first = {}; P.forEach(p => { const f = p.list.filter(c => c.u && c.u.toLowerCase() !== me).sort((a, b) => when(a.t) - when(b.t))[0]; if (f) (first[f.u] ||= []).push((when(f.t) - p.d) / 6e4); });
  const ff = Object.entries(first).sort((a, b) => b[1].length - a[1].length)[0]; s.first = ff && ff[1].length > 1 ? { u: ff[0], n: ff[1].length, min: Math.max(1, Math.round(ff[1].sort((a, b) => a - b)[ff[1].length >> 1])) } : null;
  deeper(s, P); s.type = kind(s); return s;
}

/* The titles. Each one has a score for how much this year stands out in that way: about .5 is a usual year, 1.2 is rare. The highest score wins, so the title comes from what is most unusual about a friend, not from how much they posted.
   Every title also says why, with the number that won it. name, film, genre and line can hang on the year too. Only what Instagram really gives */
const hint = (v, usual, rare, most = 1.7) => v == null || !(v > 0) ? 0 : Math.min(most, Math.max(0, .5 + (v - usual) / (rare - usual) * .7)), few = s => s.n < 9;
const mine = (k, s) => s.odd ? `${Math.round(k / s.n * 100)}% of your posts` : k === s.n && !s.more ? `All ${s.n.toLocaleString('en-IN')} of your posts` : `${k.toLocaleString('en-IN')} of your ${s.more ? 'latest ' : ''}${s.n.toLocaleString('en-IN')} posts`, short = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : n.toLocaleString('en-IN'), times = x => x >= 10 ? Math.round(x) : Math.round(x * 10) / 10;
const PARTS = [['The Winter Special', 'Fog and Filters', 'the winter'], ['The Summer Special', 'Forty Degrees', 'the summer'], ['The Monsoon Special', 'Wet Shoes', 'the monsoon'], ['The Year-End Special', 'The Last Reel', 'the last three months']];
const burst = s => { const c = s.seasons.map(g => g.length), k = c.indexOf(Math.max(...c)); return [k, c[k]]; }, star = (s, G) => G?.up.filter(u => u.k === 'likes' || u.k === 'views').sort((a, b) => b.x - a.x)[0], early = s => s.posts.filter(p => p.d.getHours() >= 4 && p.d.getHours() < 9).length, night = s => sum(s.byHour.filter((_, h) => h >= 22 || h < 5));
const TYPES = [
  { name: 'The Beautiful Ghost', film: 'Last Seen Recently', genre: 'Mystery', line: 'You post rarely, so every post is an event. People gasp a little.', of: s => few(s) ? 1.9 : hint(s.every, 8, 20), why: s => few(s) ? `${s.n === 1 ? 'One post' : s.n + ' posts'} in the whole of 2026.` : `One post about every ${s.every} days.` },
  { name: 'The Comeback Kid', film: 'The Second Half', genre: 'Drama', line: 'You took your time, and you came back as yourself. Best entry of the year.', of: s => s.gapTo ? hint(s.gap, Math.max(24, s.every * 6), Math.max(64, s.every * 14)) : 0, why: s => `You were away for ${s.gap} days, and then you came back.` },
  { name: 'The Photo Dumper', film: 'Swipe for More', genre: 'Epic in ten slides', line: 'You have never met a moment that fits in one picture, and we are glad.', of: s => hint(s.albums / s.n, .4, .75), why: s => `${mine(s.albums, s)} were carousels.` },
  { name: 'The Director', film: 'Reel Life', genre: 'Musical', line: 'Life gives you footage and you give it a soundtrack. The rest of us just live here.', of: s => hint(s.reels / s.n, .5, .85), why: s => `${mine(s.reels, s)} were reels.` },
  { name: 'The Night Shift', film: 'After Dark', genre: 'After-hours drama', line: 'Your best ideas arrive when everyone sensible is asleep.', of: s => hint(night(s) / s.n, .25, .5), why: s => `${mine(night(s), s)} went up between 10 PM and 5 AM.` },
  { name: 'The Novelist', film: 'Caption Continues', genre: 'Literary drama', line: 'Other people write captions. You write chapters, and we read them.', of: s => hint(s.words, 12, 34), why: s => `Your captions run to about ${Math.round(s.words)} words each.` },
  { name: 'The Quiet One', film: 'No Caption Needed', genre: 'Silent film', line: 'You explain nothing. It somehow makes everything cooler.', of: s => hint(s.blank / s.n, .2, .5), why: s => `${mine(s.blank, s)} had no caption at all.` },
  { name: 'The Main Character', film: 'Another One', genre: 'Franchise', line: 'You showed up all year, and the feed was better for it.', of: s => hint(s.n, 70, 330, 1.02), why: s => { if (s.odd) return `You posted on ${s.daysOn} different days in 2026.`; const w = s.n / Math.max(1, (Math.min(s.now, +new Date(2026, 11, 31)) - new Date(2026, 0, 1)) / 6048e5); return `You posted ${s.more ? 'more than ' : ''}${s.n.toLocaleString('en-IN')} times in 2026${w >= 1.5 && !s.more ? `, about ${Math.round(w)} times a week` : ''}.`; } },
  { name: 'The Comment Magnet', film: 'Comments Section', genre: 'Ensemble comedy', line: 'People don’t just like your posts. They pull up a chair.', of: s => s.comments / s.n < 4 ? 0 : s.usual > 0 ? hint(s.talkLikes / s.likes, .05, .13) : hint(s.comments / s.n, 8, 26, 1.3), why: s => s.usual > 0 ? `One comment for every ${Math.max(1, Math.round(s.likes / Math.max(1, s.talkLikes)))} likes. People stay to talk.` : `About ${Math.round(s.comments / s.n)} comments on every post.` },
  { name: 'The Emoji Poet', film: 'Lost in Translation, Found in Emoji', genre: 'Experimental', line: 'You say in one tiny face what others need a paragraph for.', of: s => hint(s.emojiTotal / s.n, 1.4, 3.4), why: s => `${s.emojiTotal.toLocaleString('en-IN')} emoji in ${s.odd ? 'one year of' : s.n.toLocaleString('en-IN')} posts.` },
  { name: 'The Rising Star', film: 'Part One', genre: 'Success story', line: 'Same you, bigger room. Remember us when you need a bigger one.', of: (s, G) => few(s) ? 0 : hint(star(s, G)?.x, 1.6, 2.8, 1.5), why: (s, G) => { const u = star(s, G), [a, b] = G.sides; return `${u.k === 'likes' ? 'A usual post' : 'A usual reel'} went from ${short(u.a)} ${u.k} in ${a} to ${short(u.b)} in ${b}.`; } },
  { name: 'The Showstopper', film: 'House Full', genre: 'Blockbuster', line: 'One post walked in, and the whole room turned around. You made that.', of: s => s.bestX >= 5 ? hint(s.bestX, 7, 16, 1.5) : 0, why: s => `One post got ${times(s.bestX)} times your usual likes.` },
  { name: 'The Crowd Favourite', film: 'Everybody Knows You', genre: 'Feel-good film', line: 'People don’t scroll past you. They stop, smile and tap.', of: s => s.me.followers >= 300 && s.usual > 0 ? hint(s.usual / s.me.followers, .07, .17) : 0, why: s => { const k = Math.round(s.me.followers / s.usual); return k > 1 ? `A usual post gets ${short(Math.round(s.usual))} likes. That’s one for every ${k} followers.` : `A usual post gets ${short(Math.round(s.usual))} likes, about as many as you have followers.`; } },
  { name: 'The Crowd Puller', film: 'Now Showing Everywhere', genre: 'Mass entertainer', line: 'Strangers stopped for you. Some of them are still watching.', of: s => s.me.followers >= 300 && s.usualViews ? hint(s.usualViews / s.me.followers, 1.6, 5) : 0, why: s => `A usual reel gets ${short(Math.round(s.usualViews))} views, ${times(s.usualViews / s.me.followers)} times your followers.` },
  { name: 'The Early Bird', film: 'Before the Milk', genre: 'Morning show', line: 'The rest of us were on snooze. You had already posted.', of: s => hint(early(s) / s.n, .1, .28), why: s => `${mine(early(s), s)} went up before 9 AM.` },
  { name: 'The Unstoppable', film: 'No Interval', genre: 'Action', line: 'Some people plan to start. You just kept going.', of: s => { const luck = Math.log(365) / -Math.log(Math.min(.97, s.daysOn / 365)), usual = Math.max(6, luck * 1.4); return hint(s.streak, usual, usual * 2.4); }, why: s => `You posted ${s.streak} days in a row.` },
  { name: 'The Clockwork', film: 'Every Single Week', genre: 'Long-running serial', line: 'The trains should learn from you. You were never late.', of: s => hint(s.weeks, 24, 50, 1.05), why: s => `You posted every single week for ${s.weeks} weeks in a row.` },
  { name: 'The Team Player', film: 'With Special Thanks To', genre: 'Buddy film', line: 'You never take a bow alone. That’s why people keep turning up for you.', of: s => hint(s.shared / s.n, .18, .42), why: s => `You named someone else in ${mine(s.shared, s).replace(/^All/, 'all')}.` },
  { name: 'The Shapeshifter', film: 'A Bit of Everything', genre: 'Masala', line: 'Photos, reels, carousels. Nobody ever knows what’s next, and we like it.', of: s => s.n > 11 ? hint(Math.min(s.photos, s.reels, s.albums) / s.n, .2, .33, 1.2) : 0, why: s => s.odd ? 'Photos, reels and carousels, in almost equal parts.' : `${s.photos} photos, ${s.reels} reels and ${s.albums} carousels. Almost a tie.` },
  { name: 'The Grand Entry', film: 'Worth the Wait', genre: 'Drama', line: 'Everyone else had already used up their best ideas. You had saved yours.', of: s => hint(s.openDay, 80, 160), why: s => `Your first post of 2026 came on ${s.posts[0].d.getDate()} ${MON[s.posts[0].d.getMonth()]}.` },
  { name: s => PARTS[burst(s)[0]][0], film: s => PARTS[burst(s)[0]][1], genre: 'Limited series', line: 'Some years have one big season, and you gave yours everything.', of: s => s.n > 9 ? hint(burst(s)[1] / s.n, .48, .75) : 0, why: s => `${mine(burst(s)[1], s)} came in ${PARTS[burst(s)[0]][2]}.` },
  { name: s => `The ${DAY[s.peakDay]} Release`, film: s => `See You on ${DAY[s.peakDay]}`, genre: 'Weekly show', line: 'Films have their big day of the week. So do you.', of: s => s.n > 11 ? hint(s.byDay[s.peakDay] / s.n, .22, .36) : 0, why: s => `${mine(s.byDay[s.peakDay], s)} came out on a ${DAY[s.peakDay]}.` },
  { name: 'The Natural', film: 'Unscripted', genre: 'Slice of life', line: 'No gimmicks, no strategy. Just you, and it worked all year.', of: () => .72, why: s => s.odd ? 'We looked at all of it. No single habit took over.' : `${s.n} posts, and no single habit took over.` }];
const say = (x, s) => typeof x === 'function' ? x(s) : x;
export const kind = (s, last) => { const G = growth(s, last), [, t] = TYPES.map(t => [t.of(s, G) || 0, t]).sort((a, b) => b[0] - a[0])[0]; return { name: say(t.name, s), film: say(t.film, s), genre: say(t.genre, s), line: say(t.line, s), why: t.why(s, G) }; };
export const TAP_TITLES = ['The Landlord', 'The Regular', 'The Streak Keeper', 'The Loop', 'The Sad Hero', 'The Baraat', 'The Fifteen-Second Fan', 'The Professor'];
export const TITLES = [...TYPES.map(t => t.name).filter(n => typeof n === 'string'), ...PARTS.map(p => p[0]), ...DAY.map(d => `The ${d} Release`)];

const mix = (a, r) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
export const time = d => (d.getHours() % 12 || 12) + ':' + String(d.getMinutes()).padStart(2, 0) + (d.getHours() < 12 ? ' AM' : ' PM');
export const date = d => d.getDate() + ' ' + MON[d.getMonth()];
const oclock = h => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');
/* questions with a real answer in this person's own posts. `at` is the card that shows the answer, so the question comes right before it */
const tiny = n => n < 1e4 ? n.toLocaleString('en-IN') : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
export function quiz(s, r = Math.random) {
  const Q = [], near = (v, k, least = 1) => { const o = new Set([v]); for (const f of mix([.5, .7, 1.4, 1.8, 2.3], r)) { if (o.size === 3) break; const x = Math.max(least, Math.round(v * f)); if (x !== v) o.add(x); } for (let i = 1; o.size < 3; i++) o.add(v + i * 2); return mix([...o], r).map(x => [k(x), x === v]); };
  const add = (at, q, opts, tell, more) => { if (opts.length > 1 && new Set(opts.map(o => o[0])).size === opts.length) Q.push({ at, q, opts, tell, ...more }); };
  const P = s.posts, liked = [...P].filter(p => p.likes != null).sort((a, b) => b.likes - a.likes), days = new Set, own = liked.filter(p => { const k = date(p.d); return !days.has(k) && days.add(k); });
  if (own.length > 3 && own[0].likes > own[1].likes) { const top = s.ranked.slice(0, 3), rest = own.slice(1).filter(p => p.likes < own[0].likes * .85), others = rest.filter(p => !top.includes(p)), wrong = mix(others.length > 1 ? others : rest, r).slice(0, 2); if (wrong.length === 2) add('best', 'Guess your most loved post', mix([own[0], ...wrong], r).map(p => [date(p.d), p === own[0], p.id]), `${date(own[0].d)}, with ${own[0].likes.toLocaleString('en-IN')} likes.`, { pics: true }); }
  const cut = c => { const w = c.x.split(' '), k = Math.ceil(w.length / 2); return [w.slice(0, k).join(' '), w.slice(k).join(' ')]; }, whole = [], ends = new Set; s.quotes.filter(c => c.k > 3 && c.x.length < 70 && !/[@"“]|https?:/.test(c.x)).forEach(c => { const [a, b] = cut(c); if (b && !ends.has(b.toLowerCase())) { ends.add(b.toLowerCase()); whole.push([a, b]); } });
  if (whole.length > 2) { const [c, x, y] = mix(whole, r); add('reply', `Finish your own caption: “${c[0]}…”`, mix([[c[1], true], [x[1], false], [y[1], false]], r), `“${c[0]} ${c[1]}”`); }
  if (s.n > 7) { const m = s.byMonth, b = m[s.peakMonth], rest = [...Array(12).keys()].filter(i => m[i] < b); if (rest.length === 11) add('year', 'Which month did you post the most?', mix([s.peakMonth, ...mix(rest, r).slice(0, 2)], r).map(i => [MON[i], i === s.peakMonth]), `${MON[s.peakMonth]}, with ${b} posts.`); }
  if (s.n > 2 && !s.odd) add('numbers', 'How many times did you post in 2026?', near(s.n, x => x.toLocaleString('en-IN') + (x === 1 ? ' post' : ' posts')), `It was ${s.n.toLocaleString('en-IN')}.`);
  if (s.views > 999 && !s.hiddenLikes) add('views', 'Guess: how many views did your reels get?', near(s.views, tiny).map(([x, k]) => [x + ' views', k]), `${tiny(s.views)} views.`); if (s.likes > 199 && !s.hiddenLikes) add('hearts', 'Guess: how many likes did you get in all?', near(s.likes, tiny).map(([x, k]) => [x + ' likes', k]), `${tiny(s.likes)} likes.`);
  if (s.emoji.length > 2 && s.emoji[0][1] > s.emoji[1][1]) add('emoji', 'Which emoji carried your captions?', mix(s.emoji.slice(0, 3).map(([e, c]) => [e, c === s.emoji[0][1]]), r), `Used ${s.emoji[0][1]} times.`, { big: s.emoji[0][0] });
  if (s.body) { const h = s.body.hour; add('clock', 'When do you post the most?', mix([h, (h + 7) % 24, (h + 14) % 24], r).map(x => [`Around ${oclock(x)}`, x === h]), `Around ${oclock(h)}.`); }
  if (s.latest) { const t = s.latest.d, o = m => time(new Date(+t + m * 6e4)); add('late', 'How late did you post, at your worst?', mix([[o(0), true], [o(-83), false], [o(97), false]], r), `${o(0)}, on ${date(t)}.`); }
  if (s.gap > 9 && s.gap < 45) add('missing', 'What was your longest break from posting?', near(s.gap, x => x + ' days'), `${s.gap} days.`);
  if (s.fans.length > 2) add('fans', 'Who commented on you the most?', mix(s.fans.slice(0, 3).map(([u, c]) => ['@' + u, c === s.fans[0][1]]), r), `@${s.fans[0][0]}, ${s.fans[0][1]} times.`);
  if (s.longest.words > 14) add('long', 'How many words was your longest caption?', near(s.longest.words, x => x + ' words'), `${s.longest.words} words.`);
  { const t = P[0].d, o = [t, new Date(+t - 23 * 864e5), new Date(+t + 31 * 864e5), new Date(+t + 58 * 864e5), new Date(+t - 47 * 864e5)].filter((d, i) => !i || d.getFullYear() === 2026 && d < new Date(2026, 11, 27)).slice(0, 3); add('open', s.n === 1 ? 'You posted once in 2026. When was it?' : 'When was your first post of 2026?', mix(o.map((d, i) => [date(d), !i]), r), `${date(t)}.`); }
  return Q;
}

export const summary = (s, extra = {}) => ({ posts: s.n, likes: s.likes || 0, comments: s.comments, gap: s.gap, streak: s.streak, late: s.late, words: s.words, emoji: s.emojiTotal, albums: s.albums, reels: s.reels, laughs: s.laughs, replies: s.replies, score: 0, type: s.type.name, title: s.type.film, fans: Object.fromEntries(s.fans.slice(0, 40)), jokers: Object.fromEntries(Object.entries(s.jokers).sort((a, b) => b[1] - a[1]).slice(0, 40)), ...extra });

// awards across the friend group
export function awards(M) {
  if (M.length < 2) return [];
  const out = [], names = new Set(M.map(m => m.u)), best = (title, k, say, min = 1) => { const m = [...M].sort((a, b) => k(b) - k(a))[0]; if (k(m) >= min) out.push({ title, u: m.u, say: say(k(m), m) }); };
  best('Content machine', m => m.posts, n => `${n} posts. Somebody hide the phone.`);
  best('Missing person of the year', m => m.gap, n => `Vanished for ${n} days without explanation.`, 14);
  best('Vampire', m => m.late, n => `${n}% of posts came after 10 PM.`, 15);
  best('Longest streak', m => m.streak, n => `Posted ${n} days in a row.`, 2);
  best('Novelist in residence', m => m.words, n => `Averages ${n} words a caption.`, 8);
  best('Emoji addict', m => m.emoji, n => `${n} emoji in captions alone.`, 5);
  best('Funniest comment section', m => m.laughs, n => `Made people laugh ${n} times.`, 3);
  best('Employee of the year at Instagram', m => m.scroll, n => `About ${clock(n)} a day, by their own confession.`, 30);
  best('Actually replies', m => m.replies, n => `${n} replies. Raised right.`, 3);
  best('Sponsored by food delivery', m => m.orders || 0, n => `${n} orders. The kitchen is decorative.`, 5);
  best('Biggest spender on dinner', m => m.spent || 0, n => `₹${n.toLocaleString('en-IN')} on delivery. No regrets, some regrets.`, 1000);
  const jok = {}; M.forEach(m => Object.entries(m.jokers || {}).forEach(([u, n]) => { if (names.has(u) && u !== m.u) jok[u] = (jok[u] || 0) + n; })); const j = Object.entries(jok).sort((a, b) => b[1] - a[1])[0]; if (j && j[1] > 1) out.push({ title: 'Loudest laugh', u: j[0], say: `Laughed ${j[1]} times across everyone’s comments.` });
  const sup = {}; M.forEach(m => Object.entries(m.fans || {}).forEach(([u, n]) => { if (names.has(u) && u !== m.u) sup[u] = (sup[u] || 0) + n; })); const f = Object.entries(sup).sort((a, b) => b[1] - a[1])[0]; if (f) out.push({ title: 'Best hype friend', u: f[0], say: `Left ${f[1]} comments on the rest of you.` });
  let pair = null; M.forEach((a, i) => M.slice(i + 1).forEach(b => { const x = a.fans?.[b.u] || 0, y = b.fans?.[a.u] || 0; if (x && y && (!pair || x + y > pair.n)) pair = { n: x + y, u: a.u + ' and ' + b.u }; }));
  if (pair) out.push({ title: 'Get a room', u: pair.u, say: `${pair.n} comments between the two of them.` });
  return out;
}

// Instagram minutes a day -> a job title
const JOBS = [[10, 'Ghost Employee', 'Nobody has seen you online since the interview.'], [30, 'Unpaid Volunteer', 'Pops in, likes one dog, leaves. Suspicious self-control.'], [60, 'Reels Intern', 'Shows promise. Still remembers to blink.'], [120, 'Junior Scroll Analyst', 'Says “one last reel” in every meeting.'], [180, 'Senior Reels Executive', 'Your thumb has a stronger grip than your career.'], [240, 'Regional Head of Reels', 'Sends 40 reels before breakfast. Leads by example.'], [360, 'Vice President, Scrolling', 'Hasn’t seen sunlight. Has seen every dance trend.'], [1e9, 'Basically Owns Instagram', 'The app calls you to ask if it’s okay to sleep.']];
export const clock = m => m < 60 ? `${m} min` : `${m / 60 | 0}h${m % 60 ? ` ${m % 60}m` : ''}`;
export const job = m => { if (!(m > 0)) return null; const j = JOBS.find(x => m < x[0]); return { m, title: j[1], line: j[2], days: Math.round(m * 365 / 1440) }; };
// Uber receipts found in Gmail. Too few to be a story: nothing to show
export const ENOUGH = 3;
export function rides(list) {
  const L = (list || []).filter(r => r?.d).map(r => ({ a: r.a || 0, d: new Date(+r.d.slice(0, 4), r.d.slice(5, 7) - 1, +r.d.slice(8, 10), +r.d.slice(11, 13), +r.d.slice(14, 16)) })); if (L.length < ENOUGH) return null;
  const dy = Array(7).fill(0); L.forEach(r => dy[r.d.getDay()]++); const lateness = r => (r.d.getHours() + 19) % 24 * 60 + r.d.getMinutes(); return { n: L.length, spent: Math.round(sum(L.map(r => r.a))), big: Math.max(...L.map(r => r.a)), day: Math.max(...dy) > 1 ? dy.indexOf(Math.max(...dy)) : null, last: [...L].sort((a, b) => lateness(b) - lateness(a))[0].d };
}

// ---- music and food ----
const uniq = a => [...new Set(a)];
export function music(top) {
  const artists = (top.artists || []).filter(a => a?.name), tracks = (top.tracks || []).filter(t => t?.name); if (!artists.length && !tracks.length) return null;
  const by = {}; tracks.forEach(t => (t.artists || []).slice(0, 1).forEach(a => { by[a] = (by[a] || 0) + 1; })); const rep = Object.entries(by).sort((a, b) => b[1] - a[1])[0] || null;
  const hrs = (top.recent || []).map(d => new Date(d).getHours()), genres = count(artists.flatMap(a => a.genres || [])).slice(0, 3).map(g => g[0]);
  return { artists, tracks, genres, rep, late: hrs.length ? Math.round(hrs.filter(h => h >= 23 || h < 5).length / hrs.length * 100) : null, names: uniq(tracks.map(t => t.artists?.[0]).filter(Boolean)).length };
}
// one order per line: 2026-03-14 22:10 | Restaurant | Item; Item | 320
export function orders(text) {
  const out = [], seen = new Set(); for (const l of String(text).split('\n')) {
    const p = l.replace(/^[\s*•`-]+/, '').split('|').map(x => x.trim()), m = p[0]?.match(/^(2026)-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?/); if (!m || p.length < 3 || !p[1]) continue;
    if (seen.has(p.join('|'))) continue; seen.add(p.join('|'));
    out.push({ d: new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 12), +(m[5] || 0)), timed: !!m[4], r: p[1].slice(0, 60), items: p[2].split(/[;,]/).map(x => x.replace(/\s*[x×]\s*\d+$/i, '').replace(/^\d+\s*[x×]?\s*/i, '').trim()).filter(Boolean).slice(0, 12), a: Number(String(p[3] || '').replace(/[^\d.]/g, '')) || 0 });
  } return out.sort((a, b) => a.d - b.d);
}
export function food(list) {
  if (!list.length) return null; const n = list.length, spent = Math.round(sum(list.map(o => o.a))), timed = list.filter(o => o.timed), late = timed.length ? Math.round(timed.filter(o => o.d.getHours() >= 23 || o.d.getHours() < 5).length / timed.length * 100) : null;
  const dy = Array(7).fill(0); list.forEach(o => dy[o.d.getDay()]++); const perDay = count(list.map(o => dayNo(o.d)))[0];
  return { n, spent, late, places: count(list.map(o => o.r)), dishes: count(list.flatMap(o => o.items).filter(x => x !== 'Something tasty')), day: dy.indexOf(Math.max(...dy)), big: [...list].sort((a, b) => b.a - a.a)[0], most: perDay[1], first: list[0].d };
}

// ---- the whole film: guesses mixed with silly questions, each before the card it belongs to ----
export const SILLY = {
  line: ['What did you say all year and never mean?', ['I’m five minutes away.', 'I’ll start on Monday.', 'Just one episode.', 'Let’s plan a trip!', 'This is my last coffee.']],
  money: ['Where did all your money go?', ['Food delivery', 'Outfits for one photo', 'Trips', 'Late-night online orders', 'Honestly, no idea']],
  villain: ['Who was the villain?', ['The algorithm', 'My own brain', 'Monday mornings', 'My alarm', 'Someone who knows who they are']],
  prop: ['What carried you through?', ['My friends', 'Too much coffee', 'My headphones', 'Good lighting', 'Pure delusion']],
  sequel: ['What’s the sequel called?', ['The Comeback', 'Rich This Time', 'Soft Life', 'No Plot Twists, Please', 'Passport Edition']]
};
// things no app will share, so we just ask: one tap, no uploads. Each choice carries its number.
export const TAPS = {
  tune: ['tune', 'What did your headphones suffer through?', [['One song, again and again', 5, 'The same song. Again.', 'The singer has filed a complaint. Your neighbours signed it.'], ['Old sad Hindi songs', 5, 'Rain, window, repeat', 'Nothing happened. You just like staring out of cabs.'], ['Punjabi, at full volume', 4, 'One-person baraat', 'You don’t enter rooms. You arrive.'], ['Whatever reels played', 3, 'Fifteen seconds of everything', 'You know every chorus and not one full song.'], ['Podcasts, to feel clever', 3, 'Two times speed', 'Every sentence starts with “So I was listening to this podcast”.']]],
  swiggytap: ['swiggytap', 'And how often does Swiggy see you?', [['Never. Loyal to Zomato', 0], ['Only when it rains', 12], ['Every weekend', 52], ['3 or 4 times a week', 180], ['Is there another way to eat?', 365]]],
  time: ['scroll', 'How long are you on Instagram every day?', [['Under 30 minutes', 20], ['About an hour', 60], ['Around 2 hours', 120], ['3 to 4 hours', 210], ['5 hours or more', 330], ['I’m never not on it', 600]]],
  zomato: ['zomato', 'How often does Zomato see you?', [['Never. I cook', 0], ['Once a month', 12], ['Once a week', 52], ['3 or 4 times a week', 180], ['Every day. Don’t judge', 365]]],
  streak: ['streak', 'Your longest Snapchat streak alive right now?', [['I don’t do streaks', 0], ['Under 50 days', 30], ['50 to 200 days', 120], ['200 to 500 days', 350], ['Over 500 days', 600]]]
};
export const tapped = (k, A) => { const [key, , o] = TAPS[k]; return o.find(x => x[0] === A[key]) || o[2]; };
export const BINGO = ['Cancelled a plan last minute', 'Cried to one song', 'Ordered food after midnight', 'Planned a trip that never happened', 'Joined a gym, briefly', 'Said “new me” and meant it', 'Missed a train or flight', 'Finished a show in one night', 'Liked a very old post by mistake'];
export const RAPID = [['Chai', 'Coffee'], ['Call', 'Text only'], ['Has a plan', 'Will figure it out'], ['Leaves early', 'Last one to go']];
export function flow(D, ids, r = Math.random) {
  const Q = {}, has = id => ids.includes(id), three = (list, i = 0) => mix(list.slice(0, 3).map((x, k) => [x, k === i]), r);
  if (D.s?.n) quiz(D.s, r).forEach(q => { Q[q.at] = q; }); if (Q.reply && !has('reply')) { const k = ['topic', 'mention', 'thennow', 'work'].find(k => has(k) && !Q[k]); if (k) Q[k] = { ...Q.reply, at: k }; }
  if (D.music?.artists.length > 2) Q.music = { at: 'music', q: 'Who was your number one artist?', opts: three(D.music.artists.map(a => a.name)), tell: `${D.music.artists[0].name}. As if you didn’t know.` };
  const g = D.swiggy;
  if (g?.dishes.length > 2 && g.dishes[0][1] > g.dishes[1][1]) Q.swiggy = { at: 'swiggy', q: 'What do you order on Swiggy without even thinking?', opts: three(g.dishes.map(p => p[0])), tell: `${g.dishes[0][0]}, ${g.dishes[0][1]} times.` };
  if (g && g.places.length > 2 && g.places[0][1] > g.places[1][1] && !Q.swiggy) Q.swiggy = { at: 'swiggy', q: 'Which kitchen basically raised you this year?', opts: three(g.places.map(p => p[0])), tell: `${g.places[0][0]}, ${g.places[0][1]} times.` };
  const out = [], silly = k => out.push({ kind: 'ask', key: k, q: SILLY[k][0], opts: SILLY[k][1].map(o => [o, null]) });
  ids.forEach(id => { if (TAPS[id]) out.push({ kind: 'oath', key: TAPS[id][0], q: TAPS[id][1], opts: TAPS[id][2].map(o => [o[0], null]) }); if (id === 'line') silly('line'); if (id === 'bingo') out.push({ kind: 'multi', key: 'bingo', q: 'Tap everything you did in 2026', opts: BINGO.map(o => [o, null]) }); if (id === 'rapid') RAPID.forEach((o, k) => out.push({ kind: 'quick', key: 'r' + k, q: k ? 'Quick, pick one' : 'Rapid fire. Don’t think', opts: o.map(x => [x, null]) })); if (id === 'report') ['money', (has('evidence') || has('credits')) && 'villain', (has('flags') || has('credits')) && 'prop'].filter(Boolean).forEach(silly); if (id === 'credits') silly('sequel'); if (Q[id]) out.push({ kind: 'guess', ...Q[id] }); if (has(id)) out.push({ kind: 'card', id }); });
  return out;
}
/* the whole story for someone with Instagram: the cards, with a few questions about real facts in between, each right before its answer and never two close together */
const SHORT = ['best', 'views', 'hearts', 'reply', 'numbers', 'late', 'open', 'emoji', 'clock'];
const FIRST = ['best', 'reply', 'numbers', 'year', 'emoji', 'clock', 'late', 'missing', 'music', 'open', 'swiggy', 'long', 'fans'];
export function factual(D, ids, r = Math.random, games = []) {
  const F = flow(D, ids, r).filter(x => x.kind === 'card' || x.kind === 'guess' && (!D.short || SHORT.includes(x.at))), n = D.s.n, most = n === 1 || D.about ? 1 : n < 7 ? 2 : D.short ? 3 : 4, by = D.short ? SHORT : FIRST, far = D.short ? 1 : 2, at = [], pos = q => ids.indexOf(q.at), dark = p => /^b-/.test(ids[p - 1]); // nothing comes between a dark screen and what it opens
  F.filter(x => x.kind === 'guess').sort((a, b) => by.indexOf(a.at) - by.indexOf(b.at)).forEach(q => { if (at.length < most && !dark(pos(q)) && at.every(k => Math.abs(pos(k) - pos(q)) > 2)) at.push(q); });
  // and the flag games, away from the other questions and from each other, all of them before the flag report
  const play = [...games].slice(0, D.short ? 3 : 9), end = ids.indexOf('flagreport'), spots = []; if (end > 0 && !D.short) for (const id of ['status', 'pivot', 'wall', 'work', 'reply', 'became1', 'box', 'monsoon', 'talked', 'thennow', 'tags', 'open', 'winter', 'finale', 'summer', 'year', 'best', 'hearts', 'numbers']) { const p = ids.indexOf(id); if (play.length > spots.length && p > 1 && p < end - 1 && !dark(p) && [...at.map(pos), ...spots].every(k => Math.abs(k - p) > far)) spots.push(p); }
  // in the short wrap the game runs along with the year: its questions stand evenly between the numbers and the report, and leave room for the others
  if (D.short) { spots.length = 0; const free = ids.map((_, p) => p).filter(p => p > 2 && p < end && !dark(p) && at.every(q => Math.abs(pos(q) - p) > 1)), n = Math.min(play.length, free.length > 4 ? 3 : free.length > 2 ? 2 : 1), lo = free.find(p => p >= end * .36) ?? free[0], hi = free.at(-1); for (let k = 0; k < n && free.length; k++) { const to = n < 2 ? lo : lo + k * (hi - lo) / (n - 1), p = free.filter(p => !spots.length || p - spots.at(-1) > 1).sort((a, b) => Math.abs(a - to) - Math.abs(b - to) || a - b)[0]; if (p != null) spots.push(p); } }
  spots.sort((a, b) => a - b); return F.filter(x => x.kind === 'card' || at.includes(x)).flatMap(x => { const k = x.kind === 'card' ? spots.indexOf(ids.indexOf(x.id)) : -1; return k < 0 ? [x] : [...(k || !D.short || spots.length < 2 ? [] : [{ kind: 'card', id: 'game' }]), play[k], x]; }); // before the first one, a screen that says what the game is
}
// verdicts for people who only tapped: the strongest answer wins
const TAPPED = [ // score, the title, and the answer that won it
  [A => tapped('time', A)[1] > 300 && 6, ['The Landlord', 'Reel Estate', 'Saga', 'Instagram is your house. The rest of us are just renting.'], A => `Your own answer about Instagram: “${A.scroll}”.`],
  [A => Math.max(tapped('zomato', A)[1], A.swiggytap ? tapped('swiggytap', A)[1] : 0) > 300 && 5.5, ['The Regular', 'Table for One, Again', 'Culinary drama', 'Every delivery rider in the city knows your gate. That is a kind of fame.'], A => tapped('zomato', A)[1] > 300 ? `Your own answer about Zomato: “${A.zomato}”.` : `Your own answer about Swiggy: “${A.swiggytap}”.`],
  [A => tapped('streak', A)[1] > 300 && 5.2, ['The Streak Keeper', 'Photo of a Ceiling', 'Survival drama', 'You never miss a day. You also never say anything.'], A => `Your own answer about Snapchat streaks: “${A.streak}”.`],
  [A => A.tune === TAPS.tune[2][0][0] && 5, ['The Loop', 'From the Top', 'Musical', 'You found one good song and saw no reason to keep looking.'], A => `Your own answer about music: “${A.tune}”.`],
  [A => A.tune === TAPS.tune[2][1][0] && 5, ['The Sad Hero', 'Rain, Window, Repeat', 'Romance', 'Nobody broke your heart. You keep it ready, just in case.'], A => `Your own answer about music: “${A.tune}”.`],
  [A => A.tune === TAPS.tune[2][2][0] && 4, ['The Baraat', 'Volume Is a Lifestyle', 'Action musical', 'Wherever you go, a wedding seems to be starting.'], A => `Your own answer about music: “${A.tune}”.`],
  [A => A.tune === TAPS.tune[2][3][0] && 3, ['The Fifteen-Second Fan', 'Chorus Only', 'Trailer', 'You love music. You have never heard the second half of it.'], A => `Your own answer about music: “${A.tune}”.`],
  [A => A.tune === TAPS.tune[2][4][0] && 3, ['The Professor', 'As I Was Saying', 'Documentary', 'You have facts. You will share them. Nobody asked.'], A => `Your own answer about music: “${A.tune}”.`]];
export function verdict(D) {
  if (D.s?.n) return kind(D.s, D.last);
  if (D.food && (!D.music || D.food.n > 60)) return { name: 'The Regular', film: 'Table for One, Again', genre: 'Culinary drama', line: 'Every delivery rider in the city knows your gate. That is a kind of fame.', why: `We found ${D.food.n} food orders in your inbox.` };
  if (D.music) return { name: 'The Soundtrack', film: 'On Repeat', genre: 'Musical', line: 'You didn’t live through 2026. You scored it.', why: D.music.artists[0] ? `Spotify says ${D.music.artists[0].name} was your number one.` : 'Spotify told us what you played.' };
  if (D.answers?.scroll) { const w = TAPPED.map(([f, v, y]) => [f(D.answers) || 0, v, y]).sort((a, b) => b[0] - a[0])[0]; if (w[0]) return { name: w[1][0], film: w[1][1], genre: w[1][2], line: w[1][3], why: w[2](D.answers) }; }
  return { name: 'The Natural', film: 'Unscripted', genre: 'Slice of life', line: 'No gimmicks, no strategy. Just you, and it worked all year.', why: 'None of your answers went to an extreme.' };
}

// ---- circle codes: friends swap one line of text, no server needed ----
const NUMS = ['posts', 'likes', 'comments', 'gap', 'streak', 'late', 'words', 'emoji', 'albums', 'reels', 'laughs', 'replies', 'scroll', 'score', 'orders', 'spent'];
export function clean(b) {
  const o = {}; for (const k of NUMS) { const n = Number(b?.[k]); o[k] = Number.isFinite(n) ? Math.max(0, Math.min(1e9, Math.round(n * 10) / 10)) : 0; }
  o.u = String(b?.u || '').toLowerCase().slice(0, 30); const i = String(b?.i || '').replace(/\W/g, '').slice(0, 8); if (i) o.i = i; o.type = String(b?.type || '').slice(0, 40); o.title = String(b?.title || '').slice(0, 40);
  const m = src => Object.fromEntries(Object.entries(src && typeof src === 'object' ? src : {}).filter(([u, n]) => /^[\w.]{1,30}$/.test(u) && Number.isFinite(n)).slice(0, 12).map(([u, n]) => [u.toLowerCase(), Math.max(0, Math.min(1e5, n))]));
  o.fans = m(b?.fans); o.jokers = m(b?.jokers); return o;
}
export const encode = o => 'M26.' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(clean(o))))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const decode = text => { const M = new Map(); for (const [, c] of String(text).matchAll(/M26\.([\w-]+)/g)) try { const o = clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(c.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt())))); if (/^[\p{L}\p{M}\p{N}_. '’-]{1,30}$/u.test(o.u)) M.set(o.i || o.u, o); } catch { } return [...M.values()]; };
