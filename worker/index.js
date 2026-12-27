// Kaand's helper, a small Cloudflare Worker. For now friends come by one private invite link: whoever has its key types a username and gets that wrap (see the invite row below). The login with a mailed code is still here, switched off: a friend logs in with Google. This checks that login with Google's own keys, and opens a wrap only when the Gmail, the Instagram username they type and the code they were mailed all match one friend on the owner's list. Then it returns that one person's public 2026 posts.
// Posts come from Meta's Business Discovery through one connected account. It works for creator and business accounts, and gives posts and counts, never comments or messages.
// There are five routes for a wrap: /wrap (a key or a Google login in, one person's public fields out), /past (a ticket from /wrap in, that friend's 2025 in six numbers out), /jokes (the same ticket in, a few lines about that friend out), /brands (the same ticket in, six known brands' public numbers out) and /img (pictures this helper handed out itself). Two more are for counting: /did (the same ticket, and open, end, share or the last card) and /seen (the owner's own key in, who has used it out). Nothing here can post, comment, message, or be asked for another person, Meta path or field. The login it gets can't read mail.
// Settings: SITE (e.g. https://name.github.io/kaand/), ALSO (the address friends get, https://kaand2026.pages.dev if left out), GOOGLE_CLIENT_ID, IG_ID (the connected Instagram account's number), DAILY (new lookups a day, 200 if left out).
// CODE_CHECK: leave it out, and friends need their code. Only the exact word off turns the check off, and then only OWNER's Gmail gets in.
// A test link, for the owner alone: a row called test in the store holds a key's fingerprint and the time it dies. Whoever has the key gets in without Google, for TESTS wraps an hour, and only while CODE_CHECK is off. Delete the row, or switch the check on, and the link is dead.
// The invite link, for friends: a row called invite, made by dev/invite.js, holds its key's fingerprint and the time it stops. GUESTS caps the new wraps in a day (80 if left out), and one address gets GUEST new names an hour. That is kept high, because a phone company puts many phones behind one address: the daily cap is the real guard. Delete the row and the link is dead within a minute or two. A new row makes a new link.
// The owner's page: a row called owner, made by dev/invite.js owner, holds the fingerprint of its key and its last day. Only that key reads who has used Kaand. SEEN: the free D1 database for that. MINE: the owner's own username, whose visits don't count (samimbari if left out).
// Secrets: OWNER (the owner's Gmail, for those tests), IG_TOKEN (the connected account's access token) and, if wanted, APP_SECRET (then Meta refuses the token without it).
// AI: Cloudflare's own free models, bound under that name, for the jokes. Left out, there are none, and the page's written lines stay. JOKES_DAILY caps what a day may use (8,000 of the free 10,000 neurons if left out). AI_MODEL picks another model. AI_FROM=openrouter asks OpenRouter instead, and then the secret OPENROUTER_KEY and AI_MODEL are needed.
// ROOM: how much of Meta's hourly allowance to use (150 if left out).
// KV store, bound as WRAPS: the friends' list, one row each (key: friend:name@gmail.com, value: their code's fingerprint, then " spotify" for the few who also get the Spotify page, then " | " and the owner's line for them; dev/add-friend.js makes all of it), plus copies (key: w2:username, public posts only, gone after two days), locks, and use: the last hour's lookups, for pacing. No code is readable there, and no Gmail stands beside a username.
import { jokes } from './jokes.js';
const API = 'https://graph.facebook.com/v27.0/', FRESH = 12 * 36e5, HOURLY = 20, GUEST = 30, WRONG = 10, TESTS = 10, memory = new Map(), nope = new Map(), wrong = new Map(), book = { log: {}, who: {}, until: 0, used: 0 }, certs = { at: 0, keys: [] }, going = new Map();
const same = (a, b) => { a = String(a || ''); b = String(b || ''); let d = a.length ^ b.length; for (let i = 0; i < b.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !!b && !d; };
const lastKey = {}, hkey = key => { if (lastKey.is !== key) Object.assign(lastKey, { is: key, k: crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']) }); return lastKey.k; };
const hmac = async (key, text) => [...new Uint8Array(await crypto.subtle.sign('HMAC', await hkey(key), new TextEncoder().encode(text)))].map(x => x.toString(16).padStart(2, 0)).join('');
const FIELDS = ['id', 'timestamp', 'media_type', 'like_count', 'comments_count', 'caption', 'media_url', 'thumbnail_url', 'media_product_type'];
// extras, asked for on top, the most wanted first. If Meta refuses one, the wrap goes on without it. Tried on Dec 27, 2026 and refused for other people's accounts: shares, saves, audio type, alt text, collaborators, shared to feed. Left out: totals with ads and shared copies in them, which a profile doesn't show
const MORE = ['view_count', 'reposts_count', 'children{media_type}', 'permalink'], ABOUT = ['followers_count', 'follows_count', 'biography', 'website'], MOST = 1500, CALLS = 24, SHOWN = 300, START = Date.UTC(2025, 11, 31) / 1000, END = Date.UTC(2027, 0, 2) / 1000;
const hid = m => !Number.isFinite(m.like_count); // the owner hid this post's likes. Instagram hides its views with them, so nobody is told those either
const nobody = e => e.code === 110 || e.sub === 2207013 || /cannot find user|invalid user/i.test(e.message), stop = e => nobody(e) || [190, ...LIMIT].includes(e.code); // no such account, a dead token or a full quota: asking for less won't help
// one question to Meta, with a time limit. A hiccup (no answer, a broken one, or Meta's own "try again") gets up to two more tries, a little apart, out of a few that the whole reading shares. WAIT and NAP shorten both for the tests
const LIMIT = [4, 17, 32, 613], nap = ms => new Promise(r => setTimeout(r, ms));
async function ask(env, name, fields, spare = { n: 2 }, ms = 12e3) {
  for (let k = 0; ; k++) try { return await once(env, name, fields, ms); } catch (e) { if (e.code && e.code !== 2 || k > 1 || spare.n < 1) throw e; spare.n--; await nap(env.NAP ?? [400, 1500][k]); }
}
async function once(env, name, fields, ms) {
  const q = new URLSearchParams({ fields: `business_discovery.username(${name}){${fields}}` }); if (env.APP_SECRET) q.set('appsecret_proof', await hmac(env.APP_SECRET, env.IG_TOKEN));
  const r = await fetch(`${API}${env.IG_ID}?${q}`, { headers: { Authorization: 'Bearer ' + env.IG_TOKEN }, redirect: 'manual', signal: AbortSignal.timeout(+env.WAIT || ms) }), o = await r.json().catch(() => ({})); try { book.used = Math.max(0, ...Object.values(JSON.parse(r.headers.get('x-app-usage'))).filter(Number.isFinite)); } catch { } // Meta's own word on the hour, in percent
  if (!r.ok || o.error || !o.business_discovery) throw Object.assign(Error(o.error?.message || String(r.status)), { code: o.error?.code, sub: o.error?.error_subcode }); return o.business_discovery;
}
export async function read(env, name) {
  if (username(name) !== name) throw fail('typo');
  const spare = { n: 6 }, late = Date.now() + 40e3; let F = FIELDS, X = MORE, A = ABOUT, calls = 0, all = true, part = false; // part: Instagram failed on the way, and some of the year is missing
  const media = new Map(), secs = t => Date.parse(String(t).replace(/([+-]\d\d)(\d\d)$/, '$1:$2')) / 1000;
  const page = (head, from, to, size, fields = [...F, ...X].join(','), after = '') => (calls++, ask(env, name, `${head}media.since(${from}).until(${to}).limit(${size})${after ? `.after(${after})` : ''}{${fields}}`, spare)), keep = b => (b.media?.data || []).forEach(m => media.set(m.id, m));
  // two questions at once: the newest fifty with the profile, and a bare list of the whole year, which is quick however long it is
  const list = (async () => { const L = []; let next = ''; do { const b = await page('', START, END, 1000, 'id,timestamp', next), got = b.media?.data || []; L.push(...got); next = got.length ? String(b.media?.paging?.cursors?.after || '') : ''; if (!/^[\w=.-]*$/.test(next)) next = ''; } while (next && L.length < MOST); if (next || L.length > MOST) all = false; return L.slice(0, MOST); })(); list.catch(() => { });
  let me; while (!me) try { if (Date.now() > late) throw Error('late'); me = await page([...'username,name,profile_picture_url,media_count'.split(','), ...A].join(',') + ',', START, END, 50); } catch (e) {
    if (stop(e) || Date.now() > late) throw e; const less = () => F = FIELDS.filter(f => f !== 'caption' && f !== 'media_product_type'), had = F.includes('caption'); if (had && e.code === 100 && /\b(caption|media_product_type)\b/.test(e.message)) { less(); continue; } /* Meta's pages disagree on who may read these two */ const left = l => l.filter(f => !e.message.includes(f.split('{')[0])), x = left(X), a = left(A);
    if (X.length + A.length) { if (x.length + a.length < X.length + A.length && e.code === 100) { X = x; A = a; } else if (A.length) A = []; else X = e.code === 100 ? X.slice(0, X.length >> 1) : []; } // without the one Meta names. It often names none: then without the profile's, then half of the posts', and so on
    else if (had && e.code === 100) less(); else throw e;
  }
  keep(me); const soft = e => { if (e.code === 190 || nobody(e)) throw e; part = true; if (LIMIT.includes(e.code)) book.until = Math.max(book.until, clear(Date.now() + 9e5)); }, L = await list.catch(e => { soft(e); return []; }); // no list: the newest fifty are still a wrap
  // then the rest of the year in slices, six at a time. Meta allows about 200 questions an hour for everyone together, so slices grow with the year: 1,000 posts take twelve. The list says where each one starts and ends, and whether any post is still missing
  for (let go = 0; go < 2 && Date.now() < late && !(book.until > Date.now()); go++) {
    const rest = L.filter(m => !media.has(m.id)), size = Math.max(40, Math.min(100, Math.ceil(rest.length / 6))), slices = []; for (let i = 0; i < rest.length; i += size) slices.push(rest.slice(i, i + size).map(m => secs(m.timestamp)));
    let k = 0; await Promise.all(Array.from({ length: Math.min(6, slices.length) }, async () => { while (k < slices.length && calls < CALLS && Date.now() < late) { const t = slices[k++]; try { keep(await page('', Math.min(...t) - 1, Math.max(...t) + 1, 200)); } catch (e) { if (go || stop(e)) { soft(e); k = slices.length; } } } })); // a hiccup gets one more try, on the second round
  }
  if (L.some(m => !media.has(m.id))) { all = false; if (calls < CALLS) part = true; } if (part) all = false;
  const num = x => Number.isFinite(x) ? x : null, link = (x, re) => { try { const u = new URL(x); return u.protocol === 'https:' && re.test(u.hostname) ? u.href : null; } catch { return null; } };
  return { calls, me: { username: me.username || name, name: me.name || name, pic: me.profile_picture_url || null, followers: num(me.followers_count), following: num(me.follows_count), posts: num(me.media_count), bio: String(me.biography || '').slice(0, 300), site: String(me.website || '').slice(0, 200) }, commentsOk: true, more: !all, part, media: clips([...media.values()].filter(m => m.timestamp > '2025-12-31' && m.timestamp < '2027-01-02').sort((a, b) => a.timestamp < b.timestamp ? 1 : -1).map(m => ({ id: m.id, caption: m.caption || '', type: m.media_product_type === 'REELS' || m.media_type === 'VIDEO' ? 'reel' : m.media_type === 'CAROUSEL_ALBUM' ? 'album' : 'photo', img: (m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url || m.thumbnail_url) || null, t: m.timestamp, likes: m.like_count ?? null, comments: m.comments_count || 0, views: hid(m) ? null : num(m.view_count), reposts: num(m.reposts_count), slides: m.children?.data?.length || null, clips: m.children?.data ? m.children.data.filter(c => c.media_type === 'VIDEO').length : null, link: link(m.permalink, /^(www\.)?instagram\.com$/), clip: link(m.media_type === 'VIDEO' && m.media_url, /\.(cdninstagram\.com|fbcdn\.net)$/), list: [] }))) };
}
// a reel's own video, for a few silent seconds on its card. Instagram leaves it out when the music is licensed or the owner turned downloads off, so many reels have none. The address is long and lives about a day and a half, so only the top reels by each number carry one
const clips = L => { const top = new Set(['likes', 'comments', 'views'].flatMap(k => L.filter(m => m.type === 'reel').sort((a, b) => (b[k] || 0) - (a[k] || 0)).slice(0, 4))); return L.map(m => { const { clip, ...rest } = m; return clip && top.has(m) ? { ...rest, clip } : rest; }); };
// signing a picture costs time the free plan is short of, so past 300 posts only these get a signed address: the top ones by each number, and the rest spread over the year. Any other picture is asked for by its post's id and the friend's ticket
const shown = L => { if (L.length <= SHOWN) return new Set(L); const S = new Set([L[0], L.at(-1)]); for (const k of ['likes', 'comments', 'views', 'reposts', 'slides']) [...L].sort((a, b) => (b[k] || 0) - (a[k] || 0)).slice(0, 12).forEach(m => S.add(m)); const step = L.length / (SHOWN - S.size); for (let i = 0; i < L.length; i += step) S.add(L[i | 0]); return S; };
const fail = why => Object.assign(Error(why), { why });
const HOUR = 36e5, spot = ip => ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip, bytes = x => Uint8Array.from(atob(x.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), json = x => JSON.parse(new TextDecoder().decode(bytes(x)));
async function googleKey(kid) { // Google's public keys, asked for again when a new one shows up, once a minute at most
  if (!certs.keys.some(k => k.kid === kid) && Date.now() - certs.at > 6e4 || Date.now() - certs.at > 6 * HOUR) { certs.at = Date.now(); certs.job = fetch('https://www.googleapis.com/oauth2/v3/certs', { redirect: 'manual' }).then(r => r.json()).then(o => { if (Array.isArray(o.keys)) certs.keys = o.keys; }, () => { certs.at = Date.now() - 5e4; }); }
  await certs.job; // people who log in at the same moment wait for the same answer
  return certs.keys.find(k => k.kid === kid && k.kty === 'RSA');
}
export async function whoIs(env, proof) { // the verified Gmail behind a Google login, or ''
  try {
    const p = String(proof || ''), [h, b, s, more] = p.split('.'); if (!s || more !== undefined || p.length > 4096 || !env.GOOGLE_CLIENT_ID) return ''; const head = json(h); if (head.alg !== 'RS256') return ''; const jwk = await googleKey(head.kid); if (!jwk) return '';
    const key = await crypto.subtle.importKey('jwk', { kty: 'RSA', n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']); if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(s), new TextEncoder().encode(h + '.' + b))) return '';
    const c = json(b), now = Date.now() / 1000; if (!['https://accounts.google.com', 'accounts.google.com'].includes(c.iss) || c.aud !== env.GOOGLE_CLIENT_ID || (c.azp && c.azp !== env.GOOGLE_CLIENT_ID) || !(c.exp > now) || !(c.iat < now + 300) || c.iat < now - 3700 || c.email_verified !== true || typeof c.email !== 'string') return ''; return c.email.toLowerCase();
  } catch { return ''; }
}
export const gmail = m => { const [a, d] = String(m || '').split('@'); return /^(gmail|googlemail)\.com$/.test(d) ? a.split('+')[0].replace(/\./g, '') + '@gmail.com' : m; }; // Gmail ignores dots
const plain = x => String(x || '').slice(0, 40).toUpperCase().replace(/[^A-Z0-9]/g, '');
const hash = async x => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(x)))].map(x => x.toString(16).padStart(2, 0)).join('');
export const print = (mail, name, code) => hash(['kaand', gmail(mail.toLowerCase()), name, plain(code)].join('|'));
// the two private links. A wrong, old or deleted key opens nothing, and counts as a wrong try
export const seal = (row, key) => hash(row + '|' + key);
const rows = new Map(), rowOf = async (env, k) => { try { const v = await env.WRAPS.get(k); rows.set(k, v); return v; } catch { if (rows.has(k)) return rows.get(k); throw fail('store'); } }; // with the store down, the last thing it said about a link still counts
async function unlock(env, row, key, ip) {
  const now = Date.now(), v = 'v:' + spot(ip), old = (wrong.get(v) || []).filter(t => now - t < HOUR); if (old.length >= HOURLY) throw fail('locked');
  const [mark, until] = String(await rowOf(env, row) || '').trim().split(/\s+/), ok = /^[\w-]{32,64}$/.test(key) && /^[0-9a-f]{64}$/.test(mark) && same(await seal(row, key), mark) && now < +until;
  if (!ok) { if (wrong.size > 5000) wrong.clear(); wrong.set(v, [...old, now]); throw fail('key'); }
}
async function keyed(env, row, key, typed, ip) { await unlock(env, row, key, ip); if (!typed) throw fail('name'); const name = username(typed); if (!name) throw fail('personal'); return name; }
async function tester(env, key, typed, ip) { // the owner's test link
  const now = Date.now(), name = await keyed(env, env.CODE_CHECK === 'off' ? 'test' : 'off', key, typed, ip);
  const used = Object.entries(await env.WRAPS.get('tests', 'json').catch(() => null) || {}).filter(([, t]) => now - t < HOUR); if (!used.some(([n]) => n === name) && used.length >= TESTS) throw Object.assign(fail('busy'), { at: clear(Math.min(...used.map(u => u[1])) + HOUR) });
  await env.WRAPS.put('tests', JSON.stringify({ ...Object.fromEntries(used), [name]: now }), { expirationTtl: 7200 }).catch(() => { }); return { name, sp: false };
}
const guest = async (env, key, typed, ip) => ({ name: await keyed(env, 'invite', key, typed, ip), sp: false, guest: true }); // a friend with the invite link: any username, inside the limits in place()
/* the owner's line for a friend: plain text, 140 characters at most */
export const line = x => [...String(x || '').replace(/[\p{C}\s]+/gu, c => /\u200d/.test(c) ? c : ' ').trim()].slice(0, 140).join('').trim();
// all three have to belong together: Google's word for the Gmail, the username, and that friend's code. A wrong username and a wrong code get the same answer
async function friend(env, proof, typed, code, ip) {
  const now = Date.now(), fresh = k => (wrong.get(k) || []).filter(t => now - t < HOUR), miss = k => { if (wrong.size > 5000) wrong.clear(); wrong.set(k, [...fresh(k), now]); return wrong.get(k).length; }, v = 'v:' + spot(ip); if (fresh(v).length >= HOURLY) throw fail('locked');
  const mail = gmail(await whoIs(env, proof)); if (!mail) { miss(v); throw fail('login'); }
  if (env.CODE_CHECK === 'off') { // for the owner's own tests. Only the owner's Gmail gets in, for any username and without a code, and the friends' list opens nothing
    if (!same(mail, gmail(String(env.OWNER || '').trim().toLowerCase()))) { miss(v); throw fail('stranger'); } if (!typed) throw fail('name'); const name = username(typed); if (!name) throw fail('personal'); return { name, sp: true };
  }
  const [front, ...said] = String(await env.WRAPS.get('friend:' + mail) || '').split('|'), [mark, extra] = front.trim().split(/\s+/); if (!/^[0-9a-f]{64}$/.test(mark)) { miss(v); throw fail('stranger'); }
  if (fresh('m:' + mail).length >= WRONG || await env.WRAPS.get('lock:' + mail)) throw fail('locked'); if (!typed && !code) throw fail('code'); // on the list: the page now asks for the username and the code
  const name = username(typed); if (name && plain(code).length > 7 && same(await print(mail, name, code), mark)) return { name, sp: /^spotify$/i.test(extra || ''), note: line(said.join('|')) }; miss(v); if (miss('m:' + mail) >= WRONG) await env.WRAPS.put('lock:' + mail, '1', { expirationTtl: 3600 }).catch(() => { }); throw fail('nomatch');
}
// new lookups only: copies are free. A few an hour for each visitor, a daily total for everyone, and never more than Meta allows in an hour. When the hour is full, a friend gets a time and keeps that place: the book holds it under a fingerprint of the username
const GUESS = 4, clear = at => Math.ceil(at / 6e4) * 6e4;
async function reread(env) { // the book as another of Cloudflare's machines left it
  const now = Date.now(), kept = await env.WRAPS?.get('use', 'json').catch(() => null);
  if (kept) { for (const [x, [t, c, w]] of Object.entries(kept.log || {})) if (!book.log[x] || t > book.log[x][0]) book.log[x] = [t, c, w]; book.until = Math.max(book.until, kept.until || 0); }
  for (const [x, L] of Object.entries(kept?.who || {})) book.who[x] = [...new Set([...book.who[x] || [], ...L])];
  for (const x in book.log) if (book.log[x][0] < now - 864e5) delete book.log[x];
  for (const x in book.who) if (!(book.who[x] = book.who[x].filter(t => now - t < HOUR)).length) delete book.who[x];
}
async function place(env, name, ip, guest) {
  const now = Date.now(), who = (await hmac('visitor' + env.IG_TOKEN, spot(ip))).slice(0, 12), /* never the address itself */ room = +env.ROOM || 150, id = (await print('', name, '')).slice(0, 12);
  await reread(env);
  const all = Object.entries(book.log).filter(([x]) => x !== id).map(x => x[1]), last = book.log[id], none = last?.[2] === 3, mine = none ? last.slice(0, 2) : last, own = mine && !mine[2] && mine[0] > now - HOUR ? mine[1] : 0; if (none && last[0] > now - 6e5) throw fail('personal'); /* another machine asked just now, and there is no such account */ if (mine?.[2] && mine[0] > now) throw Object.assign(fail('busy'), { at: mine[0] });
  if (!mine?.[2] || mine[0] < now - HOUR) { // not someone whose turn has come
    const seen = book.who[who] || []; if (seen.length >= (guest ? GUEST : HOURLY)) throw fail('slow'); if (all.filter(([t, , w]) => t > now - 864e5 && w !== 2).length >= (guest ? +env.GUESTS || 80 : +env.DAILY || 200)) throw fail('full'); book.who[who] = [...seen, now];
    const full = at => all.reduce((n, [t, c]) => n + (t > at - HOUR && t <= at ? c : 0), GUESS + own) > room, start = Math.max(now, book.until), at = [start, ...all.map(([t]) => t + HOUR + 1)].filter(t => t >= start).sort((a, b) => a - b).find(at => !full(at) && !all.some(([t]) => t > at && t < at + HOUR && full(t))) || start + HOUR;
    if (at > now) { const t = clear(at); book.log[id] = [t, GUESS, 1]; throw Object.assign(fail('busy'), { at: t, book: 1 }); }
  } else if (book.until > now) { const t = clear(book.until); book.log[id] = [t, GUESS, 1]; throw Object.assign(fail('busy'), { at: t, book: 1 }); }
  book.log[id] = [now, GUESS + own]; return id; // the same name asked again and again still adds up
}
async function wrap(env, name, ip, later, guest) { // a copy up to twelve hours old will do, and an older one, kept two days, beats an error. It is handed out only after friend() above
  const key = 'w2:' + name, old = memory.get(key) || await env.WRAPS?.get(key, 'json').catch(() => null) || null; if (old && Date.now() - old.at < FRESH) return old.data; if (Date.now() - nope.get(name) < 6e5) throw fail('personal'); let id = '', wrote = false; const note = () => { wrote = true; later(env.WRAPS?.put('use', JSON.stringify(book), { expirationTtl: 2 * 86400 })); };
  try { id = await place(env, name, ip, guest); const { calls, ...data } = await read(env, name), w = { at: Date.now() - (data.part ? FRESH - 6e5 : 0), data }; /* an unfinished one is read again after ten minutes */ book.log[id] = [Date.now(), book.log[id][1] - GUESS + Math.max(calls, Math.ceil(data.media.length / 27))]; /* big answers count for more with Meta */ if (book.used > 89) book.until = Date.now() + 6e5; if (memory.size > 200) memory.clear(); memory.set(key, w); note(); later(env.WRAPS?.put(key, JSON.stringify(w), { expirationTtl: 2 * 86400 })); return data; }
  catch (e) {
    let { at } = e; if (old) return old.data; const why = e.why || (e.code === 190 ? 'off' : LIMIT.includes(e.code) ? 'busy' : nobody(e) ? 'personal' : 'instagram'); if (nope.size > 5000) nope.clear(); if (why === 'personal') nope.set(name, Date.now()); if (!e.why) console.log('lookup failed', +e.code || 0, +e.sub || 0); /* numbers only: Meta's messages can repeat the token */
    if (why === 'busy' && !at) { at = book.until = clear(Date.now() + 9e5); book.log[id] = [at, GUESS, 1]; } /* Meta said stop: leave it alone for a quarter of an hour */ else if (id && !wrote) book.log[id] = [Date.now(), book.log[id][1] - GUESS + 2, ...(why === 'personal' ? [3] : [])]; if (!wrote && (id || e.book)) note(); throw Object.assign(fail(why), { at });
  }
}
// last year, for comparing: only counts and medians, up to the same day. It never takes room that this year's wraps may need: with the hour half full, or anyone waiting, it is left out
const mid = L => { const a = L.filter(Number.isFinite).sort((x, y) => x - y), n = a.length; return n < 5 ? null : n % 2 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2; }; // too few to go by: nothing
async function past(env, name, zone, later) {
  const now = Date.now(), key = 'p1:' + name, off = zone * 6e4, start = Date.UTC(2025, 0, 1) - off, end = Date.UTC(2026, 0, 1) - off, today = new Date(Math.min(now, Date.UTC(2027, 0, 1) - off - 1) + off), same = Date.UTC(2025, today.getUTCMonth(), today.getUTCDate() + 1) - off, old = await env.WRAPS.get(key, 'json').catch(() => null); if (old) return old;
  await reread(env); const L = Object.values(book.log), used = L.reduce((n, [t, c]) => n + (t > now - HOUR && t <= now ? c : 0), 0); if (used > (+env.ROOM || 150) / 2 || book.used > 50 || book.until > now || L.some(([t, , w]) => w === 1 && t > now)) return null;
  const P = []; let next = '', calls = 0; try { do { const b = await ask(env, name, `media.since(${start / 1000}).until(${end / 1000}).limit(500)${next ? `.after(${next})` : ''}{timestamp,media_type,media_product_type,like_count,comments_count,view_count}`, undefined, 2e4), got = b.media?.data || []; calls++; P.push(...got); next = got.length ? String(b.media?.paging?.cursors?.after || '') : ''; if (!/^[\w=.-]*$/.test(next)) next = ''; } while (next && calls < 3); }
  catch (e) { if (LIMIT.includes(e.code)) book.until = clear(now + 9e5); console.log('last year failed', +e.code || 0, +e.sub || 0); return null; }
  book.log['p' + (await print('', name, '')).slice(0, 11)] = [now, Math.max(calls, Math.ceil(P.length / 100)), 2]; if (next) return null; // more than 1,500 posts: half a year would be a wrong comparison
  const S = P.map(m => ({ ...m, t: Date.parse(String(m.timestamp).replace(/([+-]\d\d)(\d\d)$/, '$1:$2')), reel: m.media_product_type === 'REELS' || m.media_type === 'VIDEO' })).filter(m => m.t >= start && m.t < Math.min(end, same)), R = S.filter(m => m.reel);
  const o = { posts: S.length, reels: R.length, days: new Set(S.map(m => new Date(m.t + off).toISOString().slice(0, 10))).size, likes: mid(S.map(m => m.like_count)), comments: mid(S.map(m => m.comments_count)), views: mid(R.filter(m => !hid(m)).map(m => m.view_count)) };
  later(env.WRAPS.put(key, JSON.stringify(o), { expirationTtl: 43200 })); later(env.WRAPS.put('use', JSON.stringify(book), { expirationTtl: 2 * 86400 })); return o;
}
// six known brands, for the card that sets a friend's best reel beside a brand's. The list is fixed here and no request can name another account. Each is on the brand's own website, or gives that website on its profile. Cloudflare's clock calls refresh() every ten minutes. It reads one brand at most, once a day each, and only when friends have left plenty of room and nobody is loading a wrap
export const BRANDS = { food: ['zomato', 'Zomato'], gym: ['wearecult', 'Cult'], fashion: ['myntra', 'Myntra'], makeup: ['mynykaa', 'Nykaa'], travel: ['makemytrip', 'MakeMyTrip'], films: ['netflix_in', 'Netflix India'] };
export async function refresh(env) {
  if (!env.IG_TOKEN || !env.WRAPS) return; const now = Date.now(), row = await env.WRAPS.get('brands', 'json').catch(() => null) || {}, due = k => Math.max((row[k]?.liked !== undefined && row[k].at || 0) + 24 * HOUR, (row[k]?.no || 0) + 3 * HOUR), key = Object.keys(BRANDS).filter(k => due(k) <= now).sort((a, b) => due(a) - due(b))[0]; if (!key) return;
  await reread(env); const L = Object.values(book.log); if (L.reduce((n, [t, c]) => n + (t > now - HOUR && t <= now ? c : 0), 0) > (+env.ROOM || 150) / 3 || book.used > 30 && L.some(([t]) => t > now - HOUR) || book.until > now || L.some(([t, , w]) => w === 1 && t > now || t > now - 3e5 && w !== 2)) return;
  const [user, name] = BRANDS[key], P = [], start = Date.UTC(2025, 11, 31, 18, 30) / 1000, end = Date.UTC(2026, 11, 31, 18, 30) / 1000; let me = null, next = '', calls = 0, size = 500; // the year in India
  do try { calls++; const b = await ask(env, user, `${me ? '' : 'name,website,followers_count,'}media.since(${start}).until(${end}).limit(${size})${next ? `.after(${next})` : ''}{timestamp,media_type,media_product_type,like_count,comments_count,view_count,permalink}`, { n: 0 }, 25e3), got = b.media?.data || []; me ||= b; P.push(...got); next = got.length ? String(b.media?.paging?.cursors?.after || '') : ''; if (!/^[\w=.-]*$/.test(next)) next = ''; }
  catch (e) { if (LIMIT.includes(e.code)) book.until = clear(now + 9e5); if (!stop(e) && size > 100) { size = 100; continue; } console.log('brand failed', key, +e.code || 0, +e.sub || 0); P.length = 0; break; } while ((next || !me) && calls < 6);
  const num = x => Number.isFinite(x) ? x : null, R = P.filter(m => (m.media_product_type === 'REELS' || m.media_type === 'VIDEO') && m.view_count > 0), by = k => R.sort((a, b) => (b[k] || 0) - (a[k] || 0))[0], top = me?.followers_count > 1e5 && by('view_count'), liked = by('like_count'), pack = m => ({ t: m.timestamp, views: m.view_count, likes: num(m.like_count), comments: num(m.comments_count), link: /^https:\/\/www\.instagram\.com\/[\w./-]+$/.test(m.permalink) ? m.permalink : null }); // a real brand has the followers: a name that changed hands doesn't
  row[key] = top ? { at: now, name, user, site: String(me.website || '').slice(0, 200), followers: num(me.followers_count), reels: R.length, from: next ? P.at(-1).timestamp : null, best: pack(top), liked: liked.like_count > 0 ? pack(liked) : null } : { ...row[key], no: now };
  book.log['b' + key] = [now, Math.max(calls, Math.ceil(P.length / 100)), 2]; await env.WRAPS.put('brands', JSON.stringify(row)); await env.WRAPS.put('use', JSON.stringify(book), { expirationTtl: 2 * 86400 });
}
// who has opened Kaand, for the owner alone: the username, first and last time, opens, whether they reached the end, and share taps. Nothing else is kept: no address, no device, no posts. It sits in a free D1 database bound as SEEN, and is emptied on its last day. The owner's own tests are marked, and not counted. With no database, or a broken one, wraps go on as if nothing happened
const LAST = Date.UTC(2027, 1, 25), TABLE = 'CREATE TABLE IF NOT EXISTS seen (name TEXT, test INTEGER, first INTEGER, last INTEGER, opens INTEGER DEFAULT 1, done INTEGER DEFAULT 0, shares INTEGER DEFAULT 0, PRIMARY KEY (name, test))', STOPS = 'CREATE TABLE IF NOT EXISTS stops (name TEXT, test INTEGER, card TEXT, i INTEGER, n INTEGER, t INTEGER, PRIMARY KEY (name, test))', DID = { open: 'opens = opens + 1, last = ?3 WHERE last < ?3 - 10000', end: 'done = 1 WHERE done = 0', share: 'shares = shares + 1 WHERE shares < 500' }; let made = null;
const table = env => made ||= env.SEEN.batch([TABLE, STOPS].map(x => env.SEEN.prepare(x))).catch(e => { made = null; throw e; });
// 'at:best:7:25' says how far they got: the card's own short name, its place, and how many cards there are. Only the furthest is kept, one row each
async function count(env, who, did) {
  const [what, kind] = String(did).split(' '), test = kind === 'test' || who === (env.MINE || 'samimbari') ? 1 : 0, [, card, i, n] = what.match(/^at:([A-Za-z0-9-]{1,24}):(\d{1,2}):(\d{1,2})$/) || []; if (!env.SEEN || !(card ? +i > 0 && +i <= +n : Object.hasOwn(DID, what)) || Date.now() > LAST) return; await table(env);
  if (card) return env.SEEN.prepare('INSERT INTO stops (name, test, card, i, n, t) VALUES (?1, ?2, ?3, ?4, ?5, ?6) ON CONFLICT DO UPDATE SET card = ?3, i = ?4, n = ?5, t = ?6 WHERE ?4 * n > i * ?5').bind(who, test, card, +i, +n, Date.now()).run(); await env.SEEN.prepare(`INSERT INTO seen (name, test, first, last, done, shares) VALUES (?1, ?2, ?3, ?3, ?4, ?5) ON CONFLICT DO UPDATE SET ${DID[what]}`).bind(who, test, Date.now(), +(what === 'end'), +(what === 'share')).run();
}
async function seen(env) { await table(env); const { results: L } = await env.SEEN.prepare('SELECT a.name, a.test, first, last, opens, done, shares, card, i, n FROM seen a LEFT JOIN stops b ON a.name = b.name AND a.test = b.test ORDER BY last DESC LIMIT 1000').all(), F = L.filter(x => !x.test), sum = k => F.reduce((n, x) => n + x[k], 0), left = new Map; for (const x of F) if (x.card && !x.done) left.set(x.card, (left.get(x.card) || 0) + 1); return { people: F.length, opens: sum('opens'), finished: sum('done'), shared: F.filter(x => x.shares).length, shares: sum('shares'), stops: [...left].sort((a, b) => b[1] - a[1]), list: L, until: LAST }; } // stops: the cards where people who didn't reach the end got to, most first
const ticket = async (env, name, end) => `${end}.${await hmac('past' + env.IG_TOKEN, end + '|' + name)}.${name}`;
const holder = async (env, t) => { const [, end, , who] = String(t || '').match(/^(\d{13})\.([0-9a-f]{64})\.([a-z0-9._]{1,30})$/) || []; return env.IG_TOKEN && env.WRAPS && end && same(t, await ticket(env, who, end)) && +end >= Date.now() ? who : ''; }; // the friend a ticket names, or ''. Only this helper can write one
const saved = async (env, who) => { const k = 'w2:' + who; let w = memory.get(k); if (!w && (w = await env.WRAPS.get(k, 'json').catch(() => null))) memory.set(k, w); return w; };
export const username = x => { const m = String(x || '').trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, '').replace(/^@/, '').replace(/[/?#].*$/, ''); return /^(?!.*\.\.|\.|.*\.$)[a-z0-9._]{1,30}$/.test(m) ? m : ''; };
const SAFE = { 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'", 'Referrer-Policy': 'no-referrer' };
const sites = env => [env.SITE, ...String(env.ALSO || 'https://kaand2026.pages.dev').split(' ')].map(x => new URL(x).origin); // the two addresses of the page
async function answer(req, env, ctx) {
  const later = p => { p = Promise.resolve(p).catch(() => { }); ctx?.waitUntil?.(p); }; // the store is written after the answer has gone
  const u = new URL(req.url), site = sites(env).find(x => x === req.headers.get('Origin')) || sites(env)[0], H = { ...SAFE, 'Access-Control-Allow-Origin': site, Vary: 'Origin' }, say = (o, status = 200) => Response.json(o, { status, headers: { ...H, 'Cache-Control': 'no-store' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...H, 'Access-Control-Allow-Headers': 'x-login, x-name, x-code, x-test, x-invite, x-past, x-zone, x-facts, x-did, x-owner', 'Access-Control-Max-Age': '86400' } });
  if (req.method === 'POST' && u.pathname === '/did' && req.headers.get('Origin') === site) { const size = +req.headers.get('Content-Length'), [t, did] = size > 0 && size < 400 ? (await req.text()).split('\n') : [], who = await holder(env, t); if (!who) return say({ error: 'no' }, 403); later(count(env, who, did)); return say({ ok: true }); } // the same as below, in a form that a closing page can still send
  if (req.method !== 'GET') return say({ error: 'no' }, 405);
  if (!['/wrap', '/past', '/jokes', '/brands', '/did', '/seen', '/img'].includes(u.pathname)) return say({ error: 'no' }, 404);
  if (req.headers.get('Origin') !== site) return say({ error: 'no' }, 403); // stops other websites. Scripts can fake this, but they still need a key or a friend's Google login
  if (u.pathname === '/wrap') {
    const ip = req.headers.get('CF-Connecting-IP') || '?';
    try {
      if (!env.IG_TOKEN || !env.WRAPS || !/^\d+$/.test(env.IG_ID)) throw fail('off'); const h = k => req.headers.get(k), { name, sp, note, guest: out } = await (h('x-invite') ? guest(env, h('x-invite'), h('x-name'), ip) : h('x-test') ? tester(env, h('x-test'), h('x-name'), ip) : friend(env, req.headers.get('x-login'), req.headers.get('x-name'), req.headers.get('x-code'), ip)); if (!going.has(name)) going.set(name, wrap(env, name, ip, later, out).finally(() => going.delete(name))); const data = await going.get(name), sign = async x => x && `${u.origin}/img?u=${encodeURIComponent(x)}&s=${await hmac('img' + env.IG_TOKEN, x)}`;
      const seen = shown(data.media), pass = await ticket(env, name, Date.now() + 12 * HOUR); return say({ ...data, me: { ...data.me, pic: await sign(data.me.pic) }, media: await Promise.all(data.media.map(async m => ({ ...m, img: seen.has(m) ? await sign(m.img) : m.img && `${u.origin}/img?p=${m.id}&t=${pass}` }))), sp, ...(note && { note }), ticket: pass });
    } catch (e) { return say({ error: e.why || 'instagram', ...(e.at && { at: e.at }) }, { login: 401, key: 401, code: 401, name: 401, stranger: 403, nomatch: 403, locked: 429, personal: 404, slow: 429, full: 429, busy: 429, store: 503 }[e.why] || 502); }
  }
  if (u.pathname === '/seen') try { await unlock(env, 'owner', req.headers.get('x-owner') || '', req.headers.get('CF-Connecting-IP') || '?'); return say(await seen(env)); } catch (e) { return say({ error: e.why || 'store' }, { key: 401, locked: 429 }[e.why] || 503); }
  if (['/past', '/jokes', '/brands', '/did'].includes(u.pathname)) {
    const who = await holder(env, req.headers.get('x-past')), z = Number(req.headers.get('x-zone') || 0), zone = Number.isInteger(z) && Math.abs(z) <= 840 ? z : 0; if (!who) return say({ error: 'no' }, 403);
    if (u.pathname === '/did') { later(count(env, who, req.headers.get('x-did'))); return say({ ok: true }); }
    if (u.pathname === '/brands') return say({ brands: Object.fromEntries(Object.entries(await env.WRAPS.get('brands', 'json').catch(() => null) || {}).filter(([k, b]) => Object.hasOwn(BRANDS, k) && b.best)) }); // only what is saved, so it never waits for Instagram
    if (u.pathname === '/jokes') { const w = await saved(env, who), k = 'jokes ' + who; let said; try { said = JSON.parse(decodeURIComponent(String(req.headers.get('x-facts') || '').slice(0, 2000))); } catch { said = null; } if (!w) return say({ lines: null, wait: true }); if (!going.has(k)) going.set(k, jokes(env, who, w, said, later).catch(() => null).finally(() => going.delete(k))); return say({ lines: await going.get(k) }); }
    const k = 'past ' + who; if (!going.has(k)) going.set(k, past(env, who, zone, later).finally(() => going.delete(k))); return say({ last: await going.get(k) });
  }
  // pictures: only addresses signed above, or one of the posts in the wrap a ticket names. Only from Instagram's picture servers, only images
  let link = u.searchParams.get('u') || ''; if (u.searchParams.has('p')) { const who = await holder(env, u.searchParams.get('t')); link = who && (await saved(env, who))?.data.media.find(m => m.id === u.searchParams.get('p'))?.img; if (!link) return say({ error: 'no' }, 403); } else if (!env.IG_TOKEN || !same(u.searchParams.get('s'), await hmac('img' + env.IG_TOKEN, link))) return say({ error: 'no' }, 403);
  const p = new URL(link); if (p.protocol !== 'https:' || p.port || !/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(p.hostname)) return say({ error: 'no' }, 403);
  const r = await fetch(p, { redirect: 'manual' }), type = r.headers.get('Content-Type') || ''; if (!r.ok || !/^image\/(jpeg|png|webp)(;|$)/.test(type)) return say({ error: 'instagram' }, 502);
  return new Response(r.body, { headers: { ...H, 'Content-Type': type, 'Cache-Control': 'private, max-age=86400' } });
}
export default { scheduled: (_, env, ctx) => ctx.waitUntil(Promise.allSettled([refresh(env), env.SEEN && Date.now() > LAST && env.SEEN.batch(['seen', 'stops'].map(x => env.SEEN.prepare('DROP TABLE IF EXISTS ' + x)))])), fetch: (req, env, ctx) => answer(req, env, ctx).catch(() => new Response('{"error":"x"}', { status: 500, headers: { ...SAFE, 'Content-Type': 'application/json' } })) }; // never the reason, which could hold a setting
