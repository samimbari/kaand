// What the story video says and which photos it takes. No page and no pictures in here, only their numbers, words and measures, so it runs in a worker and in the tests. film.js draws what this file decides.
// It is the friend's own trailer: they are the star, Kaand is the friend who is proud of them. Only true numbers, never he or she, and no advice.
// Everybody gets the bold style. What changes is what it says to them, and that follows their year: the answers to the five questions first, then what they post about and how they write. When that isn't clear, the soft words are right for anybody.
import { tender, said, emojis } from './stats.js?v=64';
import { become } from './become.js?v=64';
import { called } from './ready.js?v=64';
import { film } from './film.js?v=64';
export const TAG = '@kaand.wrap', FEW = 3; // fewer good photos than this, and there is no video
/* the words of each personality. say stands over photos of them alone, after comes under their number. eye is for somebody whose photos show no face: food, places, art. Every line has to be true of a man and a woman, never names a part of the body, and all four are equally strong */
export const VOICES = {
  soft: { say: ['Unfairly beautiful, all year.', 'Beautiful. Again and again.', 'Beautiful in every light.', 'So beautiful, the year slowed down.'], after: ['No wonder.', 'Of course it was.', 'We looked twice too.'], eye: ['You make the world look beautiful.', 'Beautiful, the way you see it.'] },
  bold: { say: ['Too hot for one feed.', 'The camera had no chance.', 'Hot in every season.', 'Dangerously good looking.'], after: ['Casual.', 'As expected.', 'Just another post.'], eye: ['Nobody has an eye like yours.', 'Too good for one feed.'] },
  playful: { say: ['Illegally cute. We checked.', 'Too cute. Case closed.', 'So cute, it’s suspicious.', 'Cute. All 12 months of it.'], after: ['Yes, we counted twice.', 'Totally normal. Sure.', 'We blame your charm.'], eye: ['Illegally good. We checked.', 'So good, it’s suspicious.'] },
  adventurous: { say: ['Prettier than the view. And the view tried.', 'The view came second.', 'Best view of the year: you.', 'We forgot to look at the view.'], after: ['That one went places.', 'It travelled further than most.', 'No map needed.'], eye: ['You find the best views.', 'Every road looks better with you.'] }
};
const ANSWERS = { taught: { softer: { soft: 3 }, braver: { bold: 2, adventurous: 1 }, louder: { playful: 2, bold: 1.5 }, patient: { soft: 2 } }, want: { peace: { soft: 2 }, love: { soft: 2 }, adventure: { adventurous: 3 }, dreams: { bold: 2 } }, where: { dance: { playful: 1.5, bold: 1.5 }, road: { adventurous: 3 }, close: { soft: 2 }, dream: { bold: 2 } }, kept: { nailed: { bold: 1 }, half: { playful: 1 }, what: { playful: 1.5 }, better: { adventurous: .5 } } };
const ABOUT = { travel: { adventurous: 3 }, dance: { bold: 2, playful: 1 }, gym: { bold: 3 }, fashion: { bold: 2 }, makeup: { bold: 2 }, sport: { bold: 2 }, comedy: { playful: 3 }, food: { playful: 1.5 }, cafe: { soft: 1, playful: .5 }, pets: { playful: 2 }, music: { soft: 1, bold: 1 }, books: { soft: 2 }, art: { soft: 2 }, family: { soft: 2 }, photo: { soft: 1, adventurous: 1 } };
const WORDS = { soft: /\b(love\w*|soft\w*|slow\w*|peace\w*|grateful|gratitude|blessed|calm|quiet|gentle|moon\w*|dream\w*|bloom\w*|sukoon|pyaar)\b|[🌸🤍🕊🌷🌙🥰💕💗🌼]/iu, bold: /\b(boss|slay\w*|own it|fierce|unbothered|main character|hustle|grind\w*|no excuses|level up|savage|attitude|power\w*|iconic)\b|[🔥😎💪👑🖤⚡😏💯]/iu, playful: /\b(lol|lmao|haha+|hehe+|oops|send help|not me|mood|bro|yaar|drama|chaos\w*|weird|silly)\b|[😂🤣😜🤪😝🙈😅🤭]/iu, adventurous: /\b(travel\w*|trips?|road ?trip|mountains?|beach\w*|trek\w*|hik(e|ing)|wander\w*|explor\w*|adventure\w*|safar|pahad\w*|somewhere|airport)\b|[✈🏔⛰🏖🌊🧭🚗🏕]/iu };
/* their personality, and how clear it is. Nothing here is ever shown to them by name */
export function spirit(D, any) {
  const T = { soft: 0, bold: 0, playful: 0, adventurous: 0 }, add = (o, k = 1) => { for (const m in o || {}) T[m] += o[m] * k; }; for (const q in ANSWERS) add(ANSWERS[q][D.you?.[q]]);
  const s = D.s, B = become(s, any); add(ABOUT[B[0]?.id]); add(ABOUT[B[1]?.id], .4); const Q = s.posts.filter(p => p.caption && !tender(p.caption)); if (Q.length > 3) for (const m in WORDS) T[m] += Math.min(2, Q.filter(p => WORDS[m].test(p.caption)).length / Q.length * 6);
  if (Q.length > 7) { const len = Q.map(p => said(p).length).sort((a, b) => a - b)[Q.length >> 1]; if (len > 140) T.soft += .7; else if (len < 25) T.bold += .5; if (Q.filter(p => /[😂🤣]/u.test(emojis(p.caption).join(''))).length / Q.length > .25) T.playful += 1; }
  const [a, b] = Object.entries(T).sort((x, y) => y[1] - x[1]); return a[1] >= 1.8 && a[1] - b[1] >= .4 ? a[0] : 'soft';
}
/* what is said to them, once their answers are in */
export function voice(D, any) { const v = VOICES[spirit(D, any)], months = D.s.months === 12; return { say: any('film-say', v.say.filter(t => months || !/12 months|every season/.test(t))), after: any('film-after', v.after), eye: any('film-eye', v.eye) }; }
const nice = n => n < 1e4 ? n.toLocaleString('en-IN') : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
const OTHERS = /happy (birthday|anniversary)|\b(hbd|birthday (girl|boy)|congrat\w*|welcome to the world|wedding of|bride|groom)\b/iu;
/* the friend, their one number, their award, the warm line and the photos worth a look, the best first. Only plain values, so it can be handed to the worker */
export function star(D, any) {
  const s = D.s, me = s.me, own = me.username.toLowerCase(), whole = called(me), name = whole.toLowerCase() === own ? whole : whole.split(' ')[0], at = '@' + me.username, real = name.toLowerCase() !== own, open = s.posts.filter(p => p.img && !tender(p.caption)), B = become(s, any)[0];
  const loved = open.filter(p => p.likes > 0).sort((a, b) => b.likes - a.likes), seen = open.filter(p => p.views > 0).sort((a, b) => b.views - a.views)[0], best = loved[0];
  const stat = seen?.views >= 1000 && seen.views > (best?.likes || 0) * 3 ? { id: seen.id, how: 'watched', n: nice(seen.views) + ' times.' } : best?.likes >= 50 ? { id: best.id, how: 'loved', n: nice(best.likes) + ' times.' } : { id: best?.id || open[0]?.id, how: '', n: '' };
  const warm = s.months === 12 ? { big: '12 out of 12', line: `Not one month went by without ${name}.` } : !s.odd && s.n >= 40 && s.gem ? { over: `This year, ${name} showed up`, big: nice(s.n) + ' times.', line: 'The quiet days too.' } : s.gapTo && s.gap >= 30 ? { over: `After ${s.gap} quiet days,`, big: `${name} came back.`, line: 'Best entry of the year.' } : { over: '2026 had', big: name + '.', line: 'Lucky year.' };
  /* what people loved counts most. A reel's cover often has words on it, and a photo about somebody else may not be of them */
  const rank = new Map(loved.map((p, i) => [p.id, 1 - i / loved.length])), posts = open.map(p => { const tags = (p.caption.match(/@[a-z0-9._]+/gi) || []).some(m => m.toLowerCase().replace(/[@.]+$/g, '').replace('@', '') !== own), others = OTHERS.test(p.caption); return { id: p.id, day: p.d.toDateString(), solo: !others && !tags, base: (rank.get(p.id) ?? .4) - (p.type === 'reel' ? .45 : 0) - (others ? .5 : 0) - (tags ? .08 : 0) }; }).sort((a, b) => b.base - a.base);
  return { name, at: real ? at : '', stat, award: B?.name || 'The one and only', warm, posts, tag: TAG };
}
/* the photos looked at, a few at a time: the ones on top first */
export const look = (b, most = 26) => { const L = b.posts.slice(0, most), i = b.posts.find(p => p.id === b.stat.id); return i && !L.includes(i) ? [i, ...L] : L; };
/* m is what the worker measured: { w, h, faces: [{ x, y, s, q }], sharp, light, hash }. This says what the photo is good for, or null */
const W = 1080, H = 1920, NONE = [.5, .4, 0];
const near = (a, b) => a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0) / a.length;
export function weigh(p, m) {
  if (!m || Math.min(m.w, m.h) < 480 || m.w > m.h * 1.12 || m.sharp < 3 || m.light < 28 || m.light > 235) return null; const F = m.faces.filter(f => f.q >= 9), sure = F.filter(f => f.q >= 14 && f.q >= F[0].q * .16), one = sure[0]; let face = null, group = false;
  if (one) { const L = sure.filter(f => f.s > one.s * .4); group = L.length > 1; const x0 = Math.min(...L.map(f => f.x - f.s * .5 * m.h / m.w)), x1 = Math.max(...L.map(f => f.x + f.s * .5 * m.h / m.w)), y0 = Math.min(...L.map(f => f.y - f.s * .62)), y1 = Math.max(...L.map(f => f.y + f.s * .6)); face = [(x0 + x1) / 2, (y0 + y1) / 2, Math.max((y1 - y0) / 2, group ? (x1 - x0) / 2 / .75 * m.w / m.h : 0)]; }
  return { id: p.id, day: p.day, hash: m.hash, pic: { width: m.w, height: m.h }, face, group, alone: !!face && !group && p.solo && F.length === 1, score: p.base + (face ? .55 : 0) + (group ? -.15 : 0) + Math.min(.15, m.sharp / 100) + (Math.min(m.w, m.h) >= 1000 ? .1 : 0) };
}
/* the same moment twice is one photo */
export const apart = L => { const out = []; for (const a of [...L].sort((a, b) => b.score - a.score)) if (!out.some(b => a.hash && b.hash && near(a.hash, b.hash) < 7)) out.push(a); return out; };
/* finds a place for one photo in one shot: how close, and where on the screen the face stands, so that nothing is cut and no word lies over it. big is how tall the face should be, half of it, in pixels. The camera moves a little all the time. null when there is no such place */
export function fit(x, s, p, big, sharpest = 2.3) {
  const cover = Math.max(W / p.pic.width, H / p.pic.height), most = Math.max(1.03, sharpest / cover), drift = s.beats >= 4 ? .09 : .03, photo = { pic: p.pic, face: p.face || NONE, id: p.id };
  if (!p.face) return { ...s, photo, on: [.5, .42], at: [.5, .42], zoom: s.back ? [1.01 + drift, 1.01] : [1.01, 1.01 + drift], blind: 1 };
  const want = Math.min(most, Math.max(1.01, big / (p.face[2] * p.pic.height * cover))), Z = [...new Set([want, want * .88, want * .76, want * 1.15, want * 1.3, 1.01, 1.12, 1.25, 1.4, 1.6].map(z => Math.min(most, Math.max(1.01, z))))].sort((a, b) => Math.abs(Math.log(a / want)) - Math.abs(Math.log(b / want)));
  for (const z of Z) for (const ay of [.36, .32, .4, .28, .44, .24, .48, .54]) for (const ax of [.5, .42, .58]) { const at = [ax, ay], zoom = s.back ? [z * (1 + drift), z] : [z, z * (1 + drift)], t = { ...s, photo, at, zoom }; if (!film({ mood: 'bold', shots: [{ ...t, by: 'cut', words: null }] }).clear(x).length) return t; }
  return null;
}
/* the whole plan. x measures the words. words may be missing: then the parts that wait for the answers are left open (late: true), and all others come out the same as they will with them */
export function cut(x, b, photos, words = null) {
  const P = apart(photos.filter(Boolean)); if (P.length < FEW) return null; const faces = P.filter(p => p.face), used = new Map, own = P.find(p => p.id === b.stat.id) || photos.find(p => p?.id === b.stat.id), top = P[0], size = t => { for (const z of [132, 118, 106, 94]) { x.font = `800 ${z}px Syne,"Syne Ext",system-ui,sans-serif`; let n = 1, row = ''; for (const w of t.split(' ')) { const r = row ? row + ' ' + w : w; if (row && x.measureText(r).width > W - 144) { n++; row = w; } else row = r; } if (n < 4) return z; } return 84; }, year = () => ({ rows: [['name', '2026', -9, 250]], y: 1500, dark: .4 }), name = (z, a, c) => [['name', b.name, a, z], ...(b.at ? [['at', b.at, c, z < 200 ? 44 : 50]] : [])];
  /* takes the best photo that fits: not one of its neighbours, and rather one that wasn't seen yet */
  const pick = (s, big, { not = [], want = () => 0, from = P, close = 2.3 } = {}) => { const L = from.map(p => ({ p, v: p.score + want(p) - (used.get(p.id) || 0) * .7 - (not.includes(p.id) ? 5 : 0) - (p === own ? .6 : 0) })).sort((a, c) => c.v - a.v); for (const { p } of L) { const t = fit(x, s, p, big, close); if (t) { used.set(p.id, (used.get(p.id) || 0) + 1); return t; } } return null; };
  const tall = p => p.face ? p.face[2] * p.pic.height * Math.max(W / p.pic.width, H / p.pic.height) : 90, wide = p => p.face ? -tall(p) / 700 : -.1, tight = p => p.face ? Math.min(.3, tall(p) / 700) : -.6, id = s => s?.photo.id;
  const last = pick({ beats: 8, by: 'left', mark: b.tag, back: 1, say: { rows: name(260, .6, 1.3), y: 1500, dark: .36 } }, 190); if (!last) return null;
  const hero = pick({ beats: 4, by: 'cut', hit: 1.6, back: 1, say: { rows: name(330, .05, .7), y: 1510, dark: .45 } }, 185, { not: [id(last)] });
  const start = pick({ beats: 4, by: 'left', say: { rows: [['text', 'starring', .5, 92]], y: 1500, dark: .42 } }, 95, { not: [id(hero)], want: wide });
  const warm = pick({ beats: 8, by: 'up', say: { rows: [...(b.warm.over ? [['text', b.warm.over, .5, 58]] : []), ['number', b.warm.big, .8], ['head', b.warm.line, b.warm.over ? 3.4 : 2.6, 68], ['mark', b.tag, 4.2]], y: 1540, dark: .48 } }, 120, { not: [id(last)], want: wide });
  const award = pick({ beats: 4, by: 'right', back: 1, say: { rows: [['text', b.award, .4, 62], ...name(170, .6, 1.1)], y: 1520, dark: .44 } }, 200, { not: [id(warm)], want: tight }); if (!hero || !start || !warm || !award) return null;
  const run = (n, beats, say, big, before, after, from) => { const R = []; for (let i = 0; i < n; i++) { const s = pick({ beats, by: 'cut', hit: beats < 1 ? 1 : .6, back: i % 2, say: say?.(i) }, big, { not: [id(R.at(-1)) || before, i === n - 1 ? after : null], want: p => tight(p) - (R.some(r => id(r) === p.id) ? .8 : 0), from, close: 2.7 }); if (!s) return null; R.push(s); } return R; };
  const open = run(4, 1, year, 235, null, id(start), faces.length > 2 ? faces : P), quick = run(4, .5, null, 260, id(warm), id(last), P); if (!open || !quick) return null;
  /* the number, on its own photo when that can be shown. Otherwise the words don't point at the picture */
  const rows = after => b.stat.n ? [['text', own ? `This one was ${b.stat.how}` : `One post was ${b.stat.how}`, .4], ['number', b.stat.n, .7], ['head', after, 3], ['mark', b.tag, 3.5]] : [['text', own ? 'This is the one' : 'One of the ones', .4], ['head', 'people loved most.', .8, 104], ['head', after, 3], ['mark', b.tag, 3.5]];
  const count = after => { const s = { beats: 6, by: 'up', say: { rows: rows(after), y: 1540, dark: .48 } }; let t = own && fit(x, s, own, 170); if (!t && own) { const o = { ...s, say: { ...s.say, rows: rows(after).map((r, i) => i ? r : [r[0], b.stat.n ? `One post was ${b.stat.how}` : 'One of the ones', r[2]]) } }; t = pick(o, 170, { not: [id(award)] }); } return t || pick(s, 170, { not: [id(award)] }); };
  /* the compliment, only over photos with exactly one face, and not about somebody else */
  const solo = P.filter(p => p.alone), n = solo.length > 2 ? Math.min(4, solo.length) : solo.length || 1, praise = w => { const text = solo.length ? w.say : w.eye, z = size(text), say = i => ({ rows: [['head', text, i ? -9 : -.1, z]], y: 1500, dark: .42 }), R = run(n, 4 / n, say, 210, id(hero), id(stat), solo.length ? solo : P); if (R) R[0].by = 'left'; return R; };
  const stat = count(words?.after || 'It travelled further than most.'), kind = praise(words || { say: 'Prettier than the view. And the view tried.', eye: 'You make the world look beautiful.' }); if (!stat || !kind) return null;
  const late = [...kind, stat], shots = [...open, start, hero, ...late, award, warm, ...quick, last]; late.forEach(s => { s.late = true; }); return shots;
}
/* the plan in parts, in frames. The middle one waits for the answers, and so do the frames where it still slides in and out */
export function parts(shots, fps, bpm = 126, push = [.46, .2]) { const beat = 60 / bpm; let b = 0, from = 0, to = 0; for (const s of shots) { if (s.late && !from) from = b; b += s.beats; if (s.late) to = b; } const all = Math.round(b * beat * fps), a = Math.floor((from * beat - push[1]) * fps) - 1, z = Math.ceil((to * beat - push[1] + push[0]) * fps) + 1; return { all, first: [0, a], late: [a, z], last: [z, all] }; }
