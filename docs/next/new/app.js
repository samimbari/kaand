import { analyse, music, orders, food, flow, factual, verdict, growth, rides, ENOUGH } from './stats.js?v=117';
import { story, facts, withSong } from './story.js?v=117';
import { gift } from './gift.js?v=117';
import { games } from './flags.js?v=117';
import { PLACES, clean } from './words.js?v=117';
import { sound } from './sound.js?v=117';
import { sample } from './sample.js?v=117';
import { build, scene, flat, fonts, THEMES } from './cards.js?v=117';
import { box, linked, findIg, picture, canLogin, login, returning, reading, testing, lastYear, brandNumbers } from './connect.js?v=117';
import * as helper from './connect.js?v=117'; // wittyLines may not be there yet
import { NAME, OPENING, OPEN, SHOW } from './name.js?v=117';
document.title = NAME + ' 2026';
import { scroll } from './scroll.js?v=117';
import { play, photo, give, canShare } from './player.js?v=117';
const app = document.getElementById('app'), $ = s => app.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const btn = (a, l, c = 'go') => `<button class="${c}" data-a="${a}">${l}</button>`;
let msg = '', D = null, art = null, cards = [], busy = null, demo = false, pack = null, vf = null, run = 0;
const show = (h, f = true) => { hush(); const on = document.activeElement, k = app.contains(on) && on.dataset.k, y = scrollY; app.innerHTML = h; if (!f) { scrollTo(0, y); if (k) $(`[data-k="${k}"]`)?.focus({ preventScroll: true }); return; } app.classList.remove('screen'); void app.offsetWidth; app.classList.add('screen'); scrollTo(0, 0); app.querySelector('[tabindex]')?.focus({ preventScroll: true }); };

const APPS = [['google', 'Google'], ['ig', 'Instagram'], ['sp', 'Spotify'], ['sc', 'Snapchat']], INAPP = /Instagram|FBAN|FBAV|Snapchat|\bLine\//.test(navigator.userAgent);
const progress = (f, t) => { if (!busy) return; busy.f = f; busy.t = t; const e = $('#scan'); if (e) { e.textContent = t; $('.load i').style.width = f * 100 + '%'; } };
const ON = { google: g => { const n = orders(box.get('swiggy') || '').length, r = g.rides?.length || 0, few = (k, one) => k && `${k} ${one}${k === 1 ? '' : 's'}`; return [few(n, 'Swiggy order'), few(r, 'Uber ride')].filter(Boolean).join(' and ') + (n || r ? ' found' : 'No receipts found, so we’ll skip those cards'); }, ig: g => '@' + g.me.username, sp: () => 'Connected', sc: s => s.name || 'Connected' };
for (const [k, mine] of [['sp', ['sp']], ['google', ['google', 'swiggy', 'name', 'proof']]]) if (!canLogin(k)) mine.forEach(x => box.set(x, null)); // switched off in config.js: nothing left over from an older visit
box.set('next', (box.get('next') || []).filter(k => k === 'ig' || canLogin(k)));
const LOGINS = ['ig', 'sp', 'google', 'sc'], any = () => LOGINS.some(k => box.get(k)), note = () => msg ? `<p class="note" role="alert">${esc(msg)}</p>` : '';
const inapp = () => INAPP ? `<p class="note">Open this page in Safari or Chrome first. Logins don’t work inside other apps. ${btn('link', 'Copy the link', 'txt')}</p>` : '';
/* what is true for everyone who opens it */
const SMALL = `<p class="small by">${NAME}, for friends. Not made by Instagram.</p>`;
/* first screen: one main button, and seven taps for everyone else. Until the helper is set up, the logins that are ready come first. */
function start() {
  if (testing()) { box.set('own', true); box.set('next', ['ig']); return who(); }
  if (!canLogin('google')) return show(`<div class="con"><header><h1 tabindex="-1">${OPENING}</h1><p>${NAME} is invite only. Open the link a friend sent you, type your Instagram username, and your year starts.</p></header><div class="part">${note()}<div class="acts">${btn('demo', 'See a sample')}${btn('ask', 'No link? Answer seven questions', 'txt')}</div>${SMALL}</div></div>`);
  const other = ['sp', 'google', 'sc'].some(canLogin);
  show(`<div class="con"><header><h1 tabindex="-1">${OPENING}</h1><p>${linked ? 'Your Instagram year, as a short film about you.' : 'Your year, as a few honest cards.'}</p></header><div class="part">${note()}${linked ? inapp() : ''}<div class="acts">${linked ? btn('google', 'Continue with Google') : other ? btn('apps', 'Connect my apps') : ''}${btn('ask', 'Just ask me instead', linked || other ? 'txt' : 'go')}${btn('demo', 'See a sample', 'txt')}</div>${linked ? `<details><summary>What ${NAME} can see</summary><p>Google will ask to let ${NAME} read your mail. It opens only Swiggy order mails, and sees just the first line of Uber receipts, right here on your phone. You can leave that box empty and still get your Instagram cards. A few of your captions go to an AI at Cloudflare, which writes some of the lines and doesn’t keep them. The last screen plays a song in Spotify’s own player, which comes straight from Spotify and needs no login. Nothing is posted anywhere, and your logins are forgotten when you close the tab.</p></details>` : '<p class="small">Nothing is posted anywhere. Your logins are forgotten when you close the tab.</p>'}${SMALL}</div></div>`);
}
/* after Google: the friend's username and the code from their mail. Only the two of them together, with that Gmail, open the wrap */
const PRO = 'Works only with creator or business accounts. You can switch in Instagram’s settings and back again anytime, but your profile becomes public.';
function who(typed = '', plain = false) {
  if (testing()) return show(`<div class="con"><header><h1 tabindex="-1">${OPENING}</h1></header><div class="part">${note()}<form id="who" novalidate><label for="u">Your Instagram username</label><div class="at"><span aria-hidden="true">@</span><input id="u" name="u" value="${esc(typed)}" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" enterkeyhint="go" maxlength="120" aria-describedby="pro"></div><p class="${plain ? 'note' : 'small'}" id="pro"${plain ? ' role="alert"' : ''}>${plain ? 'Instagram isn’t showing that account to ${NAME}. Check the spelling first. ' : ''}${PRO}</p><button class="go all" type="submit">${OPEN}</button></form>${plain || msg ? `<div class="acts">${btn('skip', 'Answer seven questions instead', 'txt')}</div>` : ''}<details><summary>What ${NAME} can see</summary><p>Only what anyone can see on your profile. A few of your captions go to an AI at Cloudflare, which writes some of the lines and doesn’t keep them. The song at the end plays in Spotify’s own player. Nothing is posted anywhere.</p></details>${SMALL}</div></div>`); // an invite link: a username is all it takes
  const own = box.get('own'); show(`<div class="con"><header><h1 tabindex="-1">${own ? 'Whose year is it?' : 'Now prove it’s you'}</h1><p>${own ? 'Testing as the owner, so no code is needed.' : 'Your username, and the code from the mail you got.'}</p></header><div class="part">${note()}<form id="who" novalidate><label for="u">Instagram username</label><div class="at"><span aria-hidden="true">@</span><input id="u" name="u" value="${esc(typed)}" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" inputmode="email" enterkeyhint="${own ? 'go' : 'next'}" maxlength="120" aria-describedby="pro"></div><p class="${plain ? 'note' : 'small'}" id="pro"${plain ? ' role="alert"' : ''}>${plain ? 'Instagram isn’t showing that account to ${NAME}. Check the spelling first. ' : ''}${PRO}</p>${own ? '' : `<label for="k">Code</label><div class="at"><input id="k" name="k" autocomplete="one-time-code" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="40"></div>`}<button class="go all" type="submit">${OPEN}</button></form><div class="acts">${btn('skip', 'Skip to the questions', 'txt')}</div></div></div>`);
}
async function look(name, code) {
  const me = ++run, bare = name.replace(/^\s*@/, ''), lack = !name.trim() ? ['#u', 'Type your Instagram username first.'] : !code.trim() && !box.get('own') ? ['#k', 'Type the code from your mail too.'] : 0; msg = lack ? lack[1] : ''; if (lack) { who(bare); return $(lack[0])?.focus(); }
  if (testing()) sound.open(); /* the tap that sent the name is the one that may start the music */ wait('Finding your year'); const r = await findIg(name, code); if (me !== run) return; if (r.ok) return testing() ? roll() : step(); sound.close();
  msg = r.msg; if (r.why === 'nomatch') box.set('own', null); if (r.why === 'login' || r.why === 'key') { box.set('next', null); return start(); } if (r.why === 'personal') { msg = ''; return who(bare, true); } if (['nomatch', 'net', 'slow'].includes(r.why)) return who(bare); if (r.why === 'busy' && r.at) return queue(name, code, r.at); done('ig'); step();
}
/* Instagram answers Kaand only so many times an hour. The helper keeps this friend's place, and the page opens by itself when their time comes */
function queue(name, code, at) {
  const me = run, t = new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), left = () => Math.max(1, Math.ceil((at - Date.now()) / 6e4)), mins = () => `${left()} ${left() === 1 ? 'minute' : 'minutes'} to go`; msg = '';
  show(`<div class="con"><header><h1 tabindex="-1">You’re in at ${esc(t)}</h1><p>A lot of friends are here right now, so we’ve kept your place. Leave this page open and your year starts by itself.</p></header><div class="part"><p class="small" id="left">${mins()}</p><p class="small">If you close it, come back after ${esc(t)} and log in again. Your place stays for an hour.</p><div class="acts">${btn('skip', 'Skip to the questions', 'txt')}</div></div></div>`);
  const tick = setInterval(() => { if (me !== run || !$('#left')) return clearInterval(tick); if (Date.now() > at + 1500) { clearInterval(tick); look(name, code); } else $('#left').textContent = mins(); }, 2000);
}
// something to read while Instagram answers
const CHAT = ['Reading your captions. No judgement yet.', 'Counting likes, one by one.', 'Asking the watchman about your late nights.', 'Arranging samosas for the interval.', 'Writing jokes. You gave us plenty.', 'Ironing the red carpet.', 'Making chai for the jury.'];
let talk = 0; function wait(h) { clearInterval(talk); let k = Math.random() * CHAT.length | 0; show(`<div class="mid"><h2 tabindex="-1" role="status">${h}</h2><p id="chat">${CHAT[k]}</p><div class="load"><i class="hunt"></i></div></div>`); talk = setInterval(() => { const e = $('#chat'); if (!e) return clearInterval(talk); e.textContent = CHAT[++k % CHAT.length]; e.classList.remove('screen'); void e.offsetWidth; e.classList.add('screen'); }, 2600); }
const STEP = { sp: ['Now your music', `Your most played artists and songs of the year. ${NAME} only reads them.`], google: ['Now your receipts', `Google’s screen says “read your email”. ${NAME} opens only Swiggy order mails, and sees just the first line of your Uber receipts.`], sc: ['Now your face', 'Your Bitmoji, on every card that hurts.'] };
/* then one page per login this person can use, and the cards */
function step() {
  if (busy) return show(`<div class="mid"><h2 tabindex="-1" id="scan" role="status">${busy.t}</h2><div class="load"><i style="width:${busy.f * 100}%"></i></div></div>`);
  const k = (box.get('next') || [])[0]; if (k === 'ig') return who(); const job = reading(); if (job) { busy = { f: .5, t: 'Finding your receipts' }; job.then(t => { busy = null; if (t) msg = (msg + ' ' + t).trim(); step(); }); return step(); } if (!k) return any() ? ready() : start(); const [, n] = APPS.find(a => a[0] === k), [h, p] = STEP[k];
  show(`<div class="con"><header><h1 tabindex="-1">${h}</h1><p>${p}</p></header><div class="part">${note()}${inapp()}<div class="acts">${btn('go', 'Connect ' + n)}${btn('skip', 'Skip this', 'txt')}</div></div></div>`);
}
function ready() {
  const ig = !!box.get('ig'); show(`<div class="con"><header><h1 tabindex="-1">Your film is ready</h1><p>${ig ? 'Scroll, and your year comes in.' : 'A few quick taps, then the cards.'}</p></header><div class="part">${note()}<ul class="src">${APPS.filter(([k]) => box.get(k)).map(([k, n]) => `<li><div><h3>${n}</h3><p>${esc(ON[k](box.get(k)))}</p></div><button class="b" data-a="src" data-k="${k}" aria-label="Switch ${n} account">Switch</button></li>`).join('')}</ul><div class="acts">${btn('roll', SHOW)}</div><div class="acts">${btn('clear', 'Disconnect everything', 'txt')}</div></div></div>`);
}
let tune = null; const hush = () => { tune?.(); tune = null; }; // the dedicated song, when it is still playing after the film
async function roll(back) {
  const me = ++run, real = !demo && any(); msg = ''; wait('Finding your seat');
  let ig = null, sp = null, sw = [], sc = null, gm = null, bad = [];
  if (demo) { ig = sample(7 + Math.random() * 90 | 0); ig.media.forEach(m => { m.list = []; }); /* Instagram gives friends no comment texts, so the sample has none either */  }
  else {
    ig = box.get('ig') || null; if (ig) { const [last, brands] = await Promise.all([lastYear(), brandNumbers()]); ig = { ...ig, last, brands }; } // 2025 and the brands, or null
    sp = canLogin('sp') && box.get('sp') || null; sw = orders(box.get('swiggy') || ''); sc = box.get('sc') || null; gm = box.get('google') || null;
  }
  if (me !== run) return; if (bad.length) { msg = bad.join(' '); return step(); }
  const s = ig ? analyse(ig) : null, mu = sp && music(sp), fo = sw.length >= ENOUGH ? food(sw) : null; const empty = real && ig && !s?.n ? `There are no 2026 posts on @${ig.me.username}, so we’ll go by your taps.` : '';
  D = { empty, name: ig && (ig.me.name || ig.me.username) || box.get('name') || sc?.name || 'You', handle: ig?.me.username || box.get('name') || 'you', s: s?.n ? s : null, music: mu, food: fo, swiggy: fo, rides: rides(gm?.rides), moji: sc?.pic || null, answers: {}, score: 0, asked: 0, commentsOk: ig?.commentsOk !== false, last: ig?.last || null, brands: ig?.brands || null };
  D.type = verdict(D); await fonts(); if (me !== run) return;
  // with Instagram there is nothing to tap in: the story plays, with a few questions about real facts on the way. Without it, the taps come first, because the cards are made of them
  const wit = real && D.s && Promise.resolve(helper.wittyLines?.(facts(D))).then(a => clean(a, facts(D))).catch(() => ({})); // free AI lines, asked for early. The written ones stand until they come
  if (D.s) { const film = factual(D, story(D).filter(c => !c.extra).map(c => c.id), Math.random, games(D.s, (k, a) => a[[...(D.handle + k)].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7) % a.length])); art = pictures(); cards = build(D, art); const quiz = film.find(i => i.pics); if (quiz) art.fetch(quiz.opts.map(o => D.s.posts.find(p => p.id === o[2])), 360).then(() => { if (quiz.opts.every(o => art.of({ id: o[2] }))) quiz.opts.forEach(o => { o[3] = tiny(art.of({ id: o[2] })); }); quiz.fresh?.(); }); await Promise.race([art.ahead(cards.slice(0, 4)), new Promise(r => setTimeout(r, 1500))]); if (me !== run) return; const F = scroll(withSong(film, gift(D)), cards, { answer, open: share, art, sound, from: back, leave: real ? id => { if ((box.get('at') || null) !== id) box.set('at', id); } : null, end: (done, stop) => { if (me === run) results(stop); else stop?.(); } });
    if (wit) wit.then(W => { if (me === run) for (const k in W) { const c = [PLACES[k].card, PLACES[k].or].map(id => id && cards.find(c => c.id === id)).find(Boolean); if (c && typeof c.line === 'string') F.say(c, W[k]); } });
    if (real && !D.last) lastYear(6e4).then(l => { if (me !== run || !l) return; const old = cards.filter(c => c.id.startsWith('grew')), next = build({ ...D, last: l }, art).filter(c => c.id.startsWith('grew')); if (F.swap(next)) { D.last = l; cards.splice(old.length ? cards.indexOf(old[0]) : cards.findIndex(c => c.id === 'pat'), old.length, ...next); } }).catch(() => { }); return; } // 2025 came late: its screens still get in, if the friend isn't there yet
  art = pictures(); let g = 0; const Q = flow(D, story(D).map(c => c.id)).filter(i => i.kind !== 'card' && (i.kind !== 'guess' || g++ < 2));
  play(Q, [], { answer, end(ok) { if (me !== run) return; if (!ok) return home(); D.type = verdict(D); cards = build(D, art); scroll(withSong(cards.map(c => ({ kind: 'card', id: c.id })), gift(D)), cards, { answer() { }, open: share, art, sound, end: (done, stop) => results(stop) }); } });
}
const home = () => { run++; demo = false; msg = ''; box.get('next')?.length || any() ? step() : start(); };
function answer(it, v, right) { if (it.kind === 'flag') (D.flags ||= {})[it.key] = it.out[it.opts.findIndex(o => o[0] === v)]; else if (it.kind === 'guess') { if (!it.counted) { it.counted = 1; D.asked++; if (right) D.score++; } } else D.answers[it.key] = v; }
const tiny = c => { const s = document.createElement('canvas'); s.width = 240; s.height = 300; const k = Math.max(240 / c.width, 300 / c.height); s.getContext('2d').drawImage(c, (240 - c.width * k) / 2, (300 - c.height * k) * .4, c.width * k, c.height * k); return s.toDataURL('image/jpeg', .8); };
// the phone unpacks the photo beside the scroll, not in the middle of it, and it is made small once
const grab = async (u, max) => { const i = new Image; i.crossOrigin = 'anonymous'; i.src = u; try { await Promise.race([i.decode(), new Promise((_, no) => setTimeout(no, 12e3))]); const k = Math.min(1, max / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, i.naturalWidth * k | 0); c.height = Math.max(1, i.naturalHeight * k | 0); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c; } catch { return null; } };
/* pictures come a few screens ahead of the scroll, never all at once, and no bigger than a card shows them. One that doesn't come stays empty, and its card shows the date instead */
function pictures() {
  const got = new Map, asked = new Map, queue = []; let busy = 0, k = 0; const shrink = (c, max) => { const m = Math.max(c.width, c.height); if (m <= max) return c; const s = document.createElement('canvas'); s.width = c.width * max / m | 0; s.height = c.height * max / m | 0; s.getContext('2d').drawImage(c, 0, 0, s.width, s.height); c.width = 0; return s; };
  const next = () => { while (busy < 5 && queue.length) { const [p, max, ok] = queue.shift(); busy++; (async () => { const c = p.img ? await grab(p.img, max) || await new Promise(r => setTimeout(r, 1500)).then(() => grab(p.img, max)) : demo ? scene(k++, [290, 200, 20, 330][k % 4]) : null; const s = c && shrink(c, max); if (!got.get(p.id) || s && s.width > got.get(p.id).width) got.set(p.id, s); busy--; ok(); art.news?.(p); next(); })(); } };
  const one = (p, max) => { const was = asked.get(p.id); if (was && was.max >= max) return was.done; const done = new Promise(ok => queue.unshift([p, max, ok])); asked.set(p.id, { max, done }); return done; };
  const fetch = (L, max) => { const w = Promise.all([...L].reverse().map(p => one(p, max))); next(); return w; }, art = { of: p => p && got.get(p.id) || null, news: null, fetch, has: c => c.needs.every(p => got.has(p.id)), ahead: C => Promise.all([...C].reverse().map(c => { const m = c.main && c.needs.find(p => p.id === c.main), w = fetch(c.needs.filter(p => p !== m), c.px); return m ? Promise.all([w, fetch([m], 1100)]) : w; })), lead: D.s ? null : scene(3, Math.random() * 360 | 0), pic: null, moji: null, artist: null };
  for (const [key, u] of [['pic', D.s?.me.pic], ['moji', D.moji], ['artist', D.music?.artists?.[0]?.img]]) if (u) picture(u).then(c => { art[key] = c && shrink(c, 800); }).catch(() => { }); return art;
}

const main = () => cards.find(c => c.extra) || cards.find(c => c.id === 'verdict'), LABEL = () => (canShare ? 'Share ' : 'Save ') + (cards.some(c => c.extra) ? 'my story card' : 'my verdict');
async function results(stop) {
  const me = ++run, keep = cards.filter(c => !c.tease).sort((a, b) => !!b.extra - !!a.extra), gifts = keep.filter(c => c.extra), rest = keep.filter(c => !c.extra), tile = c => `<button data-a="one" data-i="${cards.indexOf(c)}" aria-label="Open ${esc(c.alt)}" style="background:${THEMES[c.theme][0]}"></button>`; pack = vf = null;
  show(`<div class="con end"><header><h1 tabindex="-1">${D.name === 'You' ? 'You are' : esc(D.name.split(' ')[0]) + ' is'} ${esc(D.type.name)}</h1><p>${demo ? 'Made-up sample. ' : D.empty ? esc(D.empty) + ' ' : ''}${esc(D.type.line)}</p>${D.type.why ? `<p class="small">Why this title? ${esc(D.type.why)}</p>` : ''}</header><div class="part"><div class="acts">${btn('verdict', LABEL())}${btn('replay', 'Play again', 'txt')}</div></div></div>${gifts.length ? `<div class="part"><h3>Made for your story</h3><p class="small">Each one gives your followers something to do.</p><div class="cards lead">${gifts.map(c => `<div>${tile(c)}<p aria-hidden="true">${esc(c.label)}</p></div>`).join('')}</div></div>` : ''}<div class="part"><h3>All ${rest.length} cards</h3><p class="small">Tap one to share it as a photo or a short video. Add a Hindi song with Instagram’s music sticker.</p><div class="cards">${rest.map(tile).join('')}</div><div class="acts">${btn('all', canShare ? 'Share all photos' : 'Save all photos', 'txt')}${btn('home', 'Back to start', 'txt')}</div><p class="small by">${NAME}, for friends. Not made by Instagram.</p></div>`);
  tune = stop;
  const v = main(); art.ahead([v]).then(() => photo(v, cards.indexOf(v))).then(f => { if (me === run) vf = f; }); // ready before the tap, or iPhones refuse to share
  for (const c of keep) { await art.ahead([c]); await new Promise(r => setTimeout(r)); if (me !== run) return; const b = $(`[data-a="one"][data-i="${cards.indexOf(c)}"]`), i = new Image, size = c.extra ? .45 : .3; i.alt = ''; i.src = flat(c, size).toDataURL('image/jpeg', .84); b?.append(i); if (c.swap) c.changed = () => { i.src = flat(c, size).toDataURL('image/jpeg', .84); pack = null; }; }
}
const share = async c => { await art.ahead([c]); play([{ kind: 'card', id: c.id }], cards, { answer() { }, end() { }, single: true }); }, one = i => share(cards[i]);
async function copy(t, b, done = 'Copied') { try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); } b.textContent = done; }

const go = k => login(k).catch(() => { msg = 'Logins need the https address. Open the hosted version.'; step(); }), done = k => box.set('next', (box.get('next') || []).filter(x => x !== k));
const A = {
  google: () => go('google'), apps() { box.set('next', ['sp', 'google', 'sc'].filter(canLogin)); msg = ''; step(); }, go: () => go(box.get('next')[0]), skip() { done(box.get('next')[0]); msg = ''; if (testing() && !any()) return A.ask(); step(); }, src: b => testing() ? (box.clear(), start()) : go(b.dataset.k === 'ig' ? 'google' : b.dataset.k), link: b => copy(location.href, b),
  ask() { box.clear(); demo = false; roll(); }, roll() { demo = false; sound.open(); roll(); }, demo() { demo = true; sound.open(); roll(); }, clear() { box.clear(); busy = null; msg = ''; start(); }, home,
  replay: () => { hush(); sound.open(); scroll(withSong(cards.filter(c => !c.extra).map(c => ({ kind: 'card', id: c.id })), gift(D)), cards, { answer() { }, open: share, art, sound, end(done, stop) { tune = stop; } }); }, one: b => one(+b.dataset.i),
  async verdict(b) { const v = main(); if (!vf) { b.textContent = 'Getting it ready'; await art.ahead([v]); vf = await photo(v, cards.indexOf(v)); } b.textContent = await give([vf]) === null ? 'Ready. Tap again' : LABEL(); },
  async all(b) { if (!pack) { b.disabled = true; pack = []; const keep = cards.filter(c => !c.tease).sort((a, b) => !!b.extra - !!a.extra); for (const c of keep) { await art.ahead([c]); b.textContent = `Preparing ${pack.length + 1} of ${keep.length}`; pack.push(await photo(c, pack.length)); } b.disabled = false; b.textContent = 'Ready. Tap to share'; if (canShare) return; } if (await give(pack) !== null) b.textContent = canShare ? 'Share all photos' : 'Saved'; }
};
app.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; A[b.dataset.a](b); });
app.addEventListener('submit', e => { if (e.target.id === 'who') { e.preventDefault(); look($('#u').value, $('#k')?.value || ''); } });
if (testing() || /access_token=|[?&]code=/.test(location.search + location.hash)) busy = { f: 0, t: linked ? 'Finding your year' : 'Finishing the login' };
const left = box.get('at'); if (left && box.get('ig') && !busy) { box.set('at', null); roll(left); } else { box.set('at', null); step(); }
if (!left || busy) returning((f, n) => progress(f, n ? `Read ${n} Swiggy ${n === 1 ? 'order' : 'orders'} so far` : 'Finding your receipts')).then(r => { const was = busy; busy = null; if (r) { msg = r.msg; if (r.ok || r.shut) done(r.k); } if (r || was) step(); });
