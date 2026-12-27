import { analyse, music, orders, food, flow, verdict, rides, ENOUGH, MON } from './stats.js';
import { sample, sampleMusic, sampleSwiggy } from './sample.js';
import { build, scene, flat, thumb, fonts, cv } from './cards.js';
import { box, linked, findIg, picture, canLogin, login, returning } from './connect.js';
import { play, photo, give, canShare } from './player.js';
import { music as band } from './music.js';
import { hive } from './hive.js';
const app = document.getElementById('app'), $ = s => app.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const btn = (a, l, c = 'go') => `<button class="${c}" data-a="${a}">${l}</button>`;
let msg = '', D = null, art = null, cards = [], small = [], busy = null, demo = false, pack = null, vf = null, run = 0;
const site = top === self && location.protocol === 'https:' ? (location.host + location.pathname).replace(/\/(index\.html)?$/, '') : '';
const show = (h, f = true) => { const on = document.activeElement, k = app.contains(on) && on.dataset.k, y = scrollY; app.innerHTML = h; if (!f) { scrollTo(0, y); if (k) $(`[data-k="${k}"]`)?.focus({ preventScroll: true }); return; } app.classList.remove('screen'); void app.offsetWidth; app.classList.add('screen'); scrollTo(0, 0); app.querySelector('[tabindex]')?.focus({ preventScroll: true }); };
const I = { google: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>', ig: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="6" width="16" height="13" rx="3"/><circle cx="12" cy="12.5" r="3.4"/><path d="M8 6l1.500-2h5L16 6"/></svg>', sp: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.500" cy="17" r="2.500"/><circle cx="17" cy="15" r="2.500"/><path d="M10 17V6l9.500-2v11"/></svg>', sc: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M13 3c1 4 6 6 6 11a7 7 0 0 1-14 0c0-3 2-4 3-7 1 1 2 2 2 3 2-1 3-4 3-7z"/></svg>' };

const APPS = [['google', 'Google', '#1a56c4', 'Swiggy orders and Uber rides'], ['ig', 'Instagram', '#c2256b', 'Posts, streaks and captions'], ['sp', 'Spotify', '#0a6b4a', 'Your most played artists and songs'], ['sc', 'Snapchat', '#ffe815;color:#15130a', 'Your Bitmoji, on every card that hurts']], INAPP = /Instagram|FBAN|FBAV|Snapchat|\bLine\//.test(navigator.userAgent);
const progress = (f, t) => { if (!busy) return; busy.f = f; busy.t = t; const e = $('#scan'); if (e) { e.textContent = t; $('.load i').style.width = f * 100 + '%'; } };
const ON = { google: g => { const n = orders(box.get('swiggy') || '').length, r = g.rides?.length || 0, few = (k, one) => k && `${k} ${one}${k === 1 ? '' : 's'}`; return [few(n, 'Swiggy order'), few(r, 'Uber ride')].filter(Boolean).join(' and ') + (n || r ? ' found' : 'No receipts found, so we’ll skip those cards'); }, ig: g => '@' + g.me.username, sp: () => 'Connected', sc: s => s.name || 'Connected' };
const LOGINS = ['ig', 'sp', 'google', 'sc'], any = () => LOGINS.some(k => box.get(k)), note = () => msg ? `<p class="note" role="alert">${esc(msg)}</p>` : '';
const inapp = () => INAPP ? `<p class="note">Open this page in Safari or Chrome first. Logins don’t work inside other apps. ${btn('link', 'Copy the link', 'txt')}</p>` : '';
const tile = (a, h, p, c = '') => `<button class="tile ${c}" data-a="${a}"><b>${h}</b><span>${p}</span></button>`;
/* first screen: one Google login that says who this is and reads their receipts, and seven taps for everyone else. Until the helper is set up, the logins that are ready come first. */
function start() {
  const other = ['sp', 'google', 'sc'].some(canLogin);
  show(`<div class="con"><header><h1 tabindex="-1">What kaand did you do in 2026?</h1><p>${linked ? 'Your Instagram year, your food and your rides, in funny cards and one harsh verdict.' : 'A few funny cards and one harsh verdict.'}</p></header><div class="part">${note()}${linked ? inapp() + tile('google', 'Continue with Google', 'For friends who got a code by mail.', 'dark') : other ? tile('apps', 'Connect my apps', 'For friends on the list. Judged on your real numbers.', 'dark') : ''}${tile('ask', 'Just ask me', 'Seven quick taps, no login.')}<div class="acts">${btn('demo', 'Watch a sample first', 'txt')}</div>${linked ? '<p class="small">Google will ask to let Kaand read your mail. It opens only Swiggy order mails, and sees just the first line of Uber receipts, right here on your phone. You can leave that box empty and still get your Instagram cards.</p>' : ''}<p class="small">Nothing is posted anywhere, and your logins are forgotten when you close the tab.</p></div></div>`);
}
/* after Google: the friend's username and the code from their mail. Only the two of them together, with that Gmail, open the wrap */
const PRO = 'Works only with creator or business accounts. You can switch in Instagram’s settings, and back again anytime, but your profile becomes public.';
function who(typed = '', plain = false) {
  const own = box.get('own'); show(`<div class="con"><header><h1 tabindex="-1">${own ? 'Whose year is it?' : 'Now prove it’s you'}</h1><p>${own ? 'Testing as the owner, so no code is needed.' : 'Your username, and the code from the mail you got.'}</p></header><div class="part">${note()}<form id="who" novalidate><label for="u">Instagram username</label><div class="at"><span aria-hidden="true">@</span><input id="u" name="u" value="${esc(typed)}" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" enterkeyhint="${own ? 'go' : 'next'}" maxlength="120" aria-describedby="pro"></div><p class="${plain ? 'note' : 'small'}" id="pro"${plain ? ' role="alert"' : ''}>${plain ? 'Instagram isn’t showing Kaand this account. ' : ''}${PRO}</p>${own ? '' : `<label for="k">Code</label><div class="at"><input id="k" name="k" autocomplete="one-time-code" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40"></div>`}<button class="go all" type="submit">Open my kaand</button></form><div class="acts">${btn('skip', 'Skip to the questions', 'txt')}</div></div></div>`);
}
async function look(name, code) {
  const me = ++run, bare = name.replace(/^\s*@/, ''), lack = !name.trim() ? ['#u', 'Type your Instagram username first.'] : !code.trim() && !box.get('own') ? ['#k', 'Type the code from your mail too.'] : 0; msg = lack ? lack[1] : ''; if (lack) { who(bare); return $(lack[0])?.focus(); }
  show('<div class="mid"><h2 tabindex="-1" role="status">Finding your year</h2><div class="load"><i class="hunt"></i></div></div>'); const r = await findIg(name, code); if (me !== run) return; if (r.ok) return step();
  msg = r.msg; if (r.why === 'nomatch') box.set('own', null); if (r.why === 'login') { box.set('next', null); return start(); } if (r.why === 'personal') { msg = ''; return who(bare, true); } if (['nomatch', 'net', 'slow'].includes(r.why)) return who(bare); done('ig'); step();
}
const STEP = { sp: ['Now your music', 'Your most played artists and songs of the year. Kaand only reads them.'], google: ['Now your receipts', 'Google’s screen says “read your email”. Kaand opens only Swiggy order mails, and sees just the first line of your Uber receipts.'], sc: ['Now your face', 'Your Bitmoji, on every card that hurts.'] };
/* then one page per login this person can use, and the cards */
function step() {
  if (busy) return show(`<div class="mid"><h2 tabindex="-1" id="scan" role="status">${busy.t}</h2><div class="load"><i style="width:${busy.f * 100}%"></i></div></div>`);
  const k = (box.get('next') || [])[0]; if (!k) return any() ? ready() : start(); if (k === 'ig') return who(); const [, n, c] = APPS.find(a => a[0] === k), [h, p] = STEP[k];
  show(`<div class="con"><header><span class="dot" style="background:${c}" aria-hidden="true">${I[k]}</span><h1 tabindex="-1">${h}</h1><p>${p}</p></header><div class="part">${note()}${inapp()}<div class="acts">${btn('go', 'Connect ' + n)}${btn('skip', 'Skip this', 'txt')}</div></div></div>`);
}
function ready() {
  show(`<div class="con"><header><h1 tabindex="-1">We have enough on you</h1><p>A few quick taps, then the cards.</p></header><div class="part">${note()}<ul class="src">${APPS.filter(([k]) => box.get(k)).map(([k, n, c]) => `<li><span class="dot" style="background:${c}" aria-hidden="true">${I[k]}</span><div><h3>${n}</h3><p>${esc(ON[k](box.get(k)))}</p></div><button class="b on" data-a="src" data-k="${k}" aria-label="Switch ${n} account">Switch</button></li>`).join('')}</ul><div class="acts">${btn('roll', 'Show my kaand')}${btn('clear', 'Disconnect everything', 'txt')}</div></div></div>`);
}
const say = (s, f) => { const t = $('#lt'); if (t) { t.textContent = s; $('.load i').style.width = f * 100 + '%'; } };

async function roll() {
  const me = ++run, real = !demo && any(); msg = ''; show('<div class="mid"><h2 tabindex="-1" id="lt" aria-live="polite">Finding your seat</h2><div class="load"><i></i></div></div>');
  let ig = null, sp = null, sw = [], sc = null, gm = null, bad = [];
  if (demo) { ig = sample(7 + Math.random() * 90 | 0); sp = sampleMusic(); sw = orders(sampleSwiggy()); gm = { rides: Array.from({ length: 41 }, (_, i) => ({ d: `2026-${String(i % 12 + 1).padStart(2, 0)}-${String(i * 7 % 27 + 1).padStart(2, 0)} ${String((i * 5 + 9) % 24).padStart(2, 0)}:${10 + i}`, a: 60 + i * 37 % 340 })) }; await new Promise(r => setTimeout(r, 500)); }
  else {
    ig = box.get('ig') || null;
    sp = box.get('sp') || null; sw = orders(box.get('swiggy') || ''); sc = box.get('sc') || null; gm = box.get('google') || null;
  }
  if (me !== run) return; if (bad.length) { msg = bad.join(' '); return step(); }
  const s = ig ? analyse(ig) : null, mu = sp && music(sp), fo = sw.length >= ENOUGH ? food(sw) : null; const empty = real && ig && !s?.n ? `There are no 2026 posts on @${ig.me.username}, so we’ll go by your taps.` : '';
  D = { empty, name: ig && (ig.me.name || ig.me.username) || box.get('name') || sc?.name || 'You', handle: ig?.me.username || box.get('name') || 'you', s: s?.n ? s : null, music: mu, food: fo, swiggy: fo, rides: rides(gm?.rides), moji: sc?.pic || null, answers: {}, score: 0, asked: 0, commentsOk: ig?.commentsOk !== false };
  // all the taps come first, because the verdict and the poster depend on them. Guesses about real numbers: two at most
  D.type = verdict(D); say('Drawing your cards', .7); await fonts(); art = await pictures(); if (me !== run) return; let g = 0;
  const Q = flow(D, deck().map(c => c.id)).filter(i => i.kind !== 'card' && (i.kind !== 'guess' || g++ < 2)); say('Rolling', 1);
  play(Q, [], { answer, end(ok) { if (me !== run) return; if (!ok) return home(); D.type = verdict(D); cards = deck(); small = []; pack = vf = null; play(cards.map(c => ({ kind: 'card', id: c.id })), cards, { answer() { }, end: () => results() }); } });
}
// the short version. To bring a card back, take its name out of this list: its question comes back with it
const RESTING = ['thennow', 'bingo', 'rapid', 'flags', 'evidence', 'horoscope', 'credits'], deck = () => build(D, art, site).filter(c => !RESTING.includes(c.id));
const home = () => { run++; demo = false; msg = ''; box.get('next')?.length || any() ? step() : start(); };
function answer(it, v, right) { if (it.kind === 'guess') { if (!it.counted) { it.counted = 1; D.asked++; if (right) D.score++; } } else D.answers[it.key] = v; }
async function pictures() {
  const hue = Math.random() * 360 | 0, base = Array.from({ length: 8 }, (_, i) => scene(i, D.s ? 290 : hue)), P = D.s?.posts || [], W = P.length > 300 ? P.filter(p => p.img) : P /* past 300 the helper sends pictures for some only */, must = P.length ? [D.s.best, P[0], P.at(-1)] : [], list = [...new Set([...must, ...W.filter((_, i) => i % Math.max(1, Math.ceil(W.length / 24)) === 0)])], got = new Map(); let i = 0, n = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < list.length) { const k = i++, p = list[k]; got.set(p.id, (p.img && await picture(p.img)) || base[k % 8]); say('Drawing your cards', .7 + .28 * ++n / list.length); } }));
  const artists = await Promise.all((D.music?.artists || []).slice(0, 3).map(a => a.img ? picture(a.img) : null)), posts = P.filter(p => got.has(p.id)), real = posts.map(p => got.get(p.id)), all = real.length ? [...real, ...(real.length < 5 ? base : [])] : [...artists.filter(Boolean), ...base], pic = D.s?.me.pic ? await picture(D.s.me.pic) : null, moji = D.moji ? await picture(D.moji) : null;
  return { moji, all, posts, artists: artists.map(a => a || pic || all[0]), pic, lead: P.length ? got.get(D.s.best.id) : artists.find(Boolean) || base[3], best: P.length ? got.get(D.s.best.id) : null, first: P.length ? got.get(P[0].id) : null, last: P.length ? got.get(P.at(-1).id) : null };
}

async function results() {
  const me = ++run; show('<div class="mid"><h2 tabindex="-1">Printing your cards</h2></div>'); if (!small.length) for (const c of cards) { const k = .36, f = flat(c, k); small.push({ u: f.toDataURL('image/jpeg', .86), b: thumb(f, c.crop, k) }); await new Promise(r => setTimeout(r)); if (me !== run) return; }
  const posts = art.posts.slice(0, Math.max(0, 37 - cards.length)).map((p, i) => { const c = cv(150, 150), a = art.all[i], k = Math.min(a.width, a.height); c.getContext('2d').drawImage(a, (a.width - k) / 2, (a.height - k) * .4, k, k, 0, 0, 150, 150); return { l: `Post from ${p.d.getDate()} ${MON[p.d.getMonth()]}`, u: c.toDataURL('image/jpeg', .75) }; });
  show(`<div class="part"><h2 tabindex="-1">${D.name === 'You' ? 'You are' : esc(D.name.split(' ')[0]) + ' is'} ${esc(D.type.name)}</h2><p>${demo ? 'Made-up sample. ' : D.empty ? esc(D.empty) + ' ' : ''}${esc(D.type.line)}</p><div class="acts">${btn('verdict', canShare ? 'Share my verdict' : 'Save my verdict')}${btn('replay', 'Play again', 'go dark')}</div></div><div class="end"><div class="hive" id="hive">${[...cards.map((c, i) => ({ k: 1, l: c.label, u: small[i].b })), ...posts].map((c, i) => `<button class="${c.k ? 'k' : ''}" data-i="${i}" aria-label="${esc(c.l)}"><img src="${c.u}" alt="" draggable="false">${c.k ? `<span>${esc(c.l)}</span>` : ''}</button>`).join('')}</div><div class="part"><h3>Every card, ready for your story</h3><p class="small">Tap one to play it, then share it as a photo or a video with music. For a real Hindi song, use Instagram’s music sticker. Each card suggests one.</p><div class="cards">${cards.map((c, i) => `<button data-a="one" data-i="${i}" aria-label="Open ${esc(c.alt)}"><img src="${small[i].u}" alt="" loading="lazy"></button>`).join('')}</div><div class="acts">${btn('all', canShare ? 'Share all photos' : 'Save all photos', 'go dark')}</div>${D.commentsOk ? '' : '<p class="small">Instagram didn’t hand over all your comments, so the comment cards may be missing or short.</p>'}</div></div><div class="acts">${btn('home', 'Back to start', 'txt')}</div>`); hive($('#hive'), one); const vi = cards.findIndex(c => c.id === 'verdict'); photo(cards[vi], vi).then(f => { if (me === run) vf = f; });
}
const one = i => (band.unlock(), play([{ kind: 'card', id: cards[i].id }], cards, { answer() { }, end() { }, single: true }));
async function copy(t, b, done = 'Copied') { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } b.textContent = done; }

const go = k => login(k).catch(() => { msg = 'Logins need the https address. Open the hosted version.'; step(); }), done = k => box.set('next', (box.get('next') || []).filter(x => x !== k));
const A = {
  google: () => go('google'), apps() { box.set('next', ['sp', 'google', 'sc'].filter(canLogin)); msg = ''; step(); }, go: () => go(box.get('next')[0]), skip() { done(box.get('next')[0]); msg = ''; step(); }, src: b => go(b.dataset.k === 'ig' ? 'google' : b.dataset.k), link: b => copy(location.href, b),
  ask() { box.clear(); demo = false; roll(); }, roll() { demo = false; roll(); }, demo() { demo = true; roll(); }, clear() { box.clear(); busy = null; msg = ''; start(); }, home,
  replay: () => play(cards.map(c => ({ kind: 'card', id: c.id })), cards, { answer() { }, end() { } }), one: b => one(+b.dataset.i),
  async verdict(b) { const i = cards.findIndex(c => c.id === 'verdict'), t = b.textContent; if (!vf) { b.textContent = 'Getting it ready'; vf = await photo(cards[i], i); } b.textContent = await give([vf]) === null ? 'Ready. Tap again' : t.replace('Ready. Tap again', 'Share my verdict'); },
  async all(b) { if (!pack) { b.disabled = true; pack = []; for (const c of cards) { b.textContent = `Preparing ${pack.length + 1} of ${cards.length}`; pack.push(await photo(c, pack.length)); } b.disabled = false; b.textContent = 'Ready. Tap to share'; if (canShare) return; } if (await give(pack) !== null) b.textContent = canShare ? 'Share all photos' : 'Saved'; }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (['roll', 'ask', 'demo', 'one', 'replay'].includes(b.dataset.a)) band.unlock(); A[b.dataset.a](b); });
app.addEventListener('submit', e => { if (e.target.id === 'who') { e.preventDefault(); look($('#u').value, $('#k')?.value || ''); } });
if (/access_token=|[?&]code=/.test(location.search + location.hash)) busy = { f: 0, t: linked ? 'Finding your year' : 'Finishing the login' };
step(); returning((f, n) => progress(f, n ? `Read ${n} Swiggy ${n === 1 ? 'order' : 'orders'} so far` : 'Finding your receipts')).then(r => { const was = busy; busy = null; if (r) { msg = r.msg; if (r.ok || r.shut) done(r.k); } if (r || was) step(); });
