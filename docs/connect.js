// Talks to Instagram and Spotify straight from this browser. Access lasts until the tab closes.
import { NAME } from './name.js?v=85';
import { GOOGLE_LOGIN, SPOTIFY_LOGIN, SPOTIFY_CLIENT_ID, GOOGLE_CLIENT_ID, INSTAGRAM_SERVER, TRY_SERVER, SNAPCHAT_CLIENT_ID } from './config.js?v=85';
import { when, toText, fromText, blend } from './lines.js?v=85';
const KEY = 'kaand26';
export const box = (() => { let o = {}; try { o = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { } return { era: 0, get: k => o[k], set(k, v) { if (v == null) delete o[k]; else o[k] = v; try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch { } }, clear() { this.era++; o = {}; try { sessionStorage.removeItem(KEY); } catch { } } }; })();
/* a wrap in this tab opens again only while its pass, twelve hours long, has an hour left. After that no photo would come, so it is fetched anew */
export const lasts = (ig, now = Date.now()) => !ig?.ticket || +String(ig.ticket).slice(0, 13) > now + 36e5;
const here = location.origin + location.pathname;
async function call(url, opt) { let r; try { r = await fetch(url, opt); } catch { throw Error('net'); } const o = await r.json().catch(() => ({})); if (!r.ok || o.error) { const e = Error(r.status === 401 || o.error?.code === 190 ? 'login' : 'api'); e.status = r.status; e.detail = o.error?.message || o.error_description || String(r.status); throw e; } return o; }

// ---- Instagram: the helper in /worker opens a friend's public posts when their Google login, username and mailed code all match ----
const TRY = 'kaand-try', PASS = 'kaand-pass', hush = () => history.replaceState(null, '', location.pathname), kept = k => { try { return sessionStorage.getItem(k) || ''; } catch { return ''; } };
/* a private link carries a key in place of any login. #k= is the one friends get, #test= is the owner's own. The key leaves the address bar at once. The friends' key is remembered on this phone, so the bare address opens too, until the helper says that the link has ended or a newer link is opened. The owner's own key stays in this tab only. #try alone uses the helper before it is switched on for everyone */
const HASH = /^#(try$|test=|k=)/, MINE = 'kaand-invite', keep = k => { try { if (k) localStorage.setItem(MINE, k); else localStorage.removeItem(MINE); } catch { } }; try { if (HASH.test(location.hash)) { const [, kind, k] = location.hash.match(/^#(\w+)=?(.*)$/); hush(); box.clear(); sessionStorage.removeItem(PASS); sessionStorage.setItem(TRY, '1'); if (k) sessionStorage.setItem(PASS, (kind === 'k' ? 'x-invite ' : 'x-test ') + k); if (k && kind === 'k') keep(k); } else if (!sessionStorage.getItem(PASS) && !sessionStorage.getItem(TRY)) { const k = localStorage.getItem(MINE); if (k) { sessionStorage.setItem(TRY, '1'); sessionStorage.setItem(PASS, 'x-invite ' + k); } } } catch { }
globalThis.addEventListener?.('hashchange', () => { if (HASH.test(location.hash)) location.reload(); }); // opened in a page that is already there, it doesn't load by itself
const igServer = (INSTAGRAM_SERVER || (kept(TRY) ? TRY_SERVER : '')).replace(/\/$/, '');
export const linked = !!igServer && !!GOOGLE_CLIENT_ID, testing = () => !!igServer && !!kept(PASS); // opened with a private link, the friends' or the owner's
const WHY = { key: 'This link has ended. Ask for a new one.', nomatch: 'That username, code and Gmail don’t go together. Check the mail you got, and try again.', locked: 'That was a lot of tries in a row. Come back in an hour and it will work again.', stranger: 'This Gmail isn’t on the friends’ list, so we’ll go by your taps.', personal: `Instagram shows ${NAME} only creator and business accounts, so we’ll go by your taps.`, login: 'That Google login has run out. Please connect again.', slow: 'A lot of friends are opening theirs right now. Come back in a bit and yours will start.', busy: 'A lot of friends are here right now.', full: `${NAME} has made all the wraps it can for today. Come back tomorrow for yours.`, net: `Couldn’t reach ${NAME} just now. Check your connection, or come back in a bit.`, store: `${NAME} needs a short break. Come back in a bit and try again.`, off: `${NAME} is resting right now. Please tell the friend who sent you the link.`, x: 'Instagram is taking a short break. Come back in a bit and try again.' };
/* asks the helper. With no name and code it only says whether this Gmail is on the list ('code'), or the owner's own while the code check is off ('name'), so nobody else is asked to type anything */
const patient = async (u, how) => { for (let k = 0; ; k++) { const stop = new AbortController, t = setTimeout(() => stop.abort(), 6e4); try { return await fetch(u, { ...how, signal: stop.signal }); } catch (e) { if (k) throw e; await new Promise(r => setTimeout(r, 1500)); } finally { clearTimeout(t); } } }; // a minute at most, and one more try when the line drops
export async function findIg(name = '', code = '') {
  const clean = x => String(x).trim().slice(0, 120).replace(/[^\x21-\x7e]/g, ''), [head, key] = kept(PASS).split(' '); let r; try { r = await patient(igServer + '/wrap', { headers: { ...(testing() ? { [head]: clean(key) } : { 'x-login': box.get('proof') || '' }), ...(name && { 'x-name': clean(name), 'x-code': clean(code) }) } }); } catch { return { why: 'net', msg: WHY.net }; }
  const o = await r.json().catch(() => ({})); if (o.error === 'key') { try { sessionStorage.removeItem(PASS); } catch { } if (head === 'x-invite') keep(null); } if (!r.ok || !o.me) return { why: o.error || 'x', at: +o.at || 0, msg: WHY[o.error] || WHY.x }; const { sp, ...data } = o; if (testing()) ['swiggy', 'google', 'sp', 'sc', 'name'].forEach(k => box.set(k, null)); box.set('ig', data); box.set('proof', null); box.set('next', ['sp', 'sc'].filter(k => canLogin(k) && (k !== 'sp' || sp))); asking = null; lastYear(); return { ok: true };
}
/* 2025 up to the same day, for comparing: { posts, reels, days, likes, comments, views }, the last three medians. Null when there is none, or no room for it. It starts by itself after the login, and nobody waits more than a moment for it */
let asking = null; export function lastYear(ms = 1500) {
  const ig = box.get('ig'); if (!ig?.ticket || ig.last !== undefined) return Promise.resolve(ig?.last || null); const era = box.era;
  asking ||= fetch(igServer + '/past', { headers: { 'x-past': ig.ticket, 'x-zone': String(-new Date().getTimezoneOffset()) } }).then(r => r.json()).then(o => { const now = box.get('ig'), last = o.last || null; if (box.era === era && now?.ticket === ig.ticket) box.set('ig', { ...now, last }); return last; }).catch(() => null).finally(() => { asking = null; });
  return Promise.race([asking, new Promise(r => setTimeout(r, ms, null))]);
}
/* the free AI: said() gives what to ask ({ sheet, jokes, award, title, topic }) and the sheet of photos. The answer is kept with the wrap, so opening it again asks nothing. Null when there is none */
export async function askAI(said, jpeg) {
  const ig = box.get('ig'); if (!ig?.ticket) return null; if (ig.ai) return ig.ai; const era = box.era, body = [ig.ticket, JSON.stringify(said), jpeg || ''].join('\n');
  const go = n => fetch(igServer + '/ai', { method: 'POST', body }).then(r => r.ok ? r.json() : {}).then(o => o.wait && n ? new Promise(r => setTimeout(r, 3000)).then(() => go(n - 1)) : o); /* the helper may still be saving the wrap */
  const o = await go(1).catch(() => ({})), now = box.get('ig'), ai = o.lines && typeof o.lines === 'object' ? o.lines : null; if (box.era === era && now?.ticket === ig.ticket && ai) box.set('ig', { ...now, ai }); return ai;
}
/* the addresses of the photos this wrap shows, asked once for all of them. They stay the same from one opening to the next, so the phone still has what it loaded before. An older helper has none, and then the addresses that came with the wrap do */
export async function links(ids) { const t = box.get('ig')?.ticket; if (!t || !ids.length || !igServer) return {}; try { const r = await fetch(igServer + '/links', { method: 'POST', body: t + '\n' + JSON.stringify(ids.slice(0, 100)) }), o = r.ok ? await r.json() : {}; return Object.fromEntries(Object.entries(o.links || {}).filter(([, u]) => String(u).startsWith(igServer + '/img?'))); } catch { return {}; } }
/* tells the helper that this friend opened their wrap, reached the end or tapped Share: count('open'), count('end'), count('share'). Only that and the username are kept, for the owner. Nobody waits for it, and a failure changes nothing */
export function count(what) { const t = box.get('ig')?.ticket; if (t) fetch(igServer + '/did', { headers: { 'x-past': t, 'x-did': what + (kept(PASS).startsWith('x-test') ? ' test' : '') }, keepalive: true }).catch(() => { }); }
/* how far this friend got, so the owner can see which card loses people. The wrap calls place('best', 7, 25) on every screen: the card's own short name, its place, and how many there are. Nothing is sent while they watch. The furthest place goes out once, when they leave the page, or by left() when they close the wrap */
let far = null; export function place(card, i, n) { if (/^[A-Za-z0-9-]{1,24}$/.test(card) && i > 0 && i <= n && n < 100 && (!far || i * far.n > far.i * n)) far = { card, i, n }; }
export function left() { const t = box.get('ig')?.ticket, f = far; far = null; if (t && f) fetch(igServer + '/did', { method: 'POST', body: `${t}\nat:${f.card}:${f.i}:${f.n}${kept(PASS).startsWith('x-test') ? ' test' : ''}`, keepalive: true }).catch(() => { }); }
globalThis.document?.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') left(); }); globalThis.addEventListener?.('pagehide', left);
/* the creator list (docs/join.js). join sends what they typed after they tapped Join, undo deletes it again. The key that comes back stays on this phone, and only it can change or delete the row */
const LISTKEY = () => 'kaand-list-' + box.get('ig')?.me?.username?.toLowerCase(), listKey = () => { try { return localStorage.getItem(LISTKEY()) || ''; } catch { return ''; } };
export const list = { open: () => !!(igServer && box.get('ig')?.ticket && box.get('ig').list), joined: () => !!listKey(), async send(what, typed) {
  const t = box.get('ig')?.ticket, at = LISTKEY(); if (!t || !igServer) return { error: 'no' };
  try { const r = await fetch(igServer + '/join', { method: 'POST', body: [t, what, listKey(), JSON.stringify(typed || null)].join('\n'), signal: AbortSignal.timeout(15e3) }), o = await r.json(); if (!r.ok || !o.state) return { error: o.error || 'store' }; try { if (o.key) localStorage.setItem(at, o.key); else if (what === 'undo') localStorage.removeItem(at); } catch { } return { state: o.state }; } catch { return { error: 'net' }; }
} };
/* known brands' public numbers, for the card that sets a best reel beside a brand's. Null when they aren't there yet, and nobody waits more than a moment for them */
export function brandNumbers(ms = 1500) { const ig = box.get('ig'); if (!ig?.ticket) return Promise.resolve(null); return Promise.race([fetch(igServer + '/brands', { headers: { 'x-past': ig.ticket } }).then(r => r.ok ? r.json() : {}).then(o => o.brands && typeof o.brands === 'object' ? o.brands : null).catch(() => null), new Promise(r => setTimeout(r, ms, null))]); }
const claims = t => { try { return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt()))); } catch { return {}; } };
const load = (u, ms = 12000) => new Promise(r => { const i = new Image, t = setTimeout(() => r(null), ms); i.crossOrigin = 'anonymous'; i.onload = () => { clearTimeout(t); r(i); }; i.onerror = () => { clearTimeout(t); r(null); }; i.src = u; });
/* Instagram twins (README, Instagram twins). look asks where things stand, yes joins, no takes it back. Gives { state, head, line, ... } with the words to show, { state: 'off' } when there are no twins for this friend, and then the card is left out, or null when it didn't work this time and asking again may help. The key that comes with a yes stays on this phone, and only it can see the match */
export async function twin(what = 'look') {
  const ig = box.get('ig'), name = ig?.me?.username?.toLowerCase(), at = 'kaand-twin-' + name; if (!ig?.ticket || !name || !igServer) return { state: 'off' }; let key = ''; try { key = localStorage.getItem(at) || ''; } catch { }
  try { const r = await fetch(igServer + '/twin', { method: 'POST', body: `${ig.ticket}\n${what}\n${key}`, signal: AbortSignal.timeout(15e3) }), o = await r.json(); if (r.status >= 400 && r.status < 500 && r.status !== 429 || o.state === 'off') return { state: 'off' }; if (!r.ok || !o.state) return null; try { if (o.key) localStorage.setItem(at, o.key); else if (what === 'no') localStorage.removeItem(at); } catch { } delete o.key; return o; } catch { return null; }
}
export async function picture(u) { const i = await load(u); if (!i) return null; const k = Math.min(1, 1300 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, i.width * k | 0); c.height = Math.max(1, i.height * k | 0); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c; }

// ---- Spotify (PKCE, so no secret is needed) ----
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const spId = () => SPOTIFY_LOGIN && SPOTIFY_CLIENT_ID;
async function spRead(token) {
  const h = { headers: { Authorization: 'Bearer ' + token } }, A = 'https://api.spotify.com/v1/me/', soft = p => p.catch(e => { if (e.message === 'login') throw e; return { items: [], err: e }; });
  const [a, t, r] = await Promise.all([soft(call(A + 'top/artists?time_range=long_term&limit=10', h)), soft(call(A + 'top/tracks?time_range=long_term&limit=20', h)), soft(call(A + 'player/recently-played?limit=50', h))]);
  if (a.err && t.err) throw a.err;
  return { artists: (a.items || []).map(x => ({ name: x.name, genres: x.genres || [], img: x.images?.[0]?.url || null })), tracks: (t.items || []).map(x => ({ id: x.id || null, name: x.name, artists: (x.artists || []).map(y => y.name) })), recent: (r.items || []).map(x => x.played_at) };
}

// ---- one login flow for every service: go to its own page, approve, come back ----
const random = n => b64(crypto.getRandomValues(new Uint8Array(n))), GMAIL = 'https://www.googleapis.com/auth/gmail.readonly';
const AUTH = {
  sp: { name: 'Spotify', on: () => !!spId(), url: async (st, v) => 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: spId(), response_type: 'code', redirect_uri: here, scope: 'user-top-read user-read-recently-played', state: st, code_challenge_method: 'S256', code_challenge: b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))) }) },
  sc: { name: 'Snapchat', on: () => !!SNAPCHAT_CLIENT_ID, url: st => 'https://accounts.snapchat.com/accounts/oauth2/auth?' + new URLSearchParams({ client_id: SNAPCHAT_CLIENT_ID, response_type: 'token', redirect_uri: here, scope: ['display_name', 'bitmoji.avatar', 'external_id'].map(x => 'https://auth.snapchat.com/oauth2/api/user.' + x).join(' '), state: st }) },
  google: { name: 'Google', on: () => GOOGLE_LOGIN && !!GOOGLE_CLIENT_ID, url: (st, v) => 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: GOOGLE_CLIENT_ID, response_type: linked ? 'token id_token' : 'token', redirect_uri: here, scope: `openid ${linked ? 'email ' : ''}profile ` + GMAIL, state: st, prompt: 'select_account', ...(linked && { nonce: v }) }) }
};
export const canLogin = k => !!AUTH[k]?.on();
export async function login(k) { const v = random(48), st = random(16); box.set('auth', { k, v, st }); location.href = await AUTH[k].url(st, v); }
const trouble = (e, k, name) => e.message === 'net' ? `Couldn’t reach ${name}. Check your connection and try again.` : k === 'google' && e.status === 403 ? 'Google receipts aren’t switched on for this app yet.' : /^(api|login)$/.test(e.message) ? `${name} didn’t accept the login. ${e.detail && e.detail.length < 160 ? e.detail : 'Please try again.'}` : e.message;
/* receipts being read while the person types their username. Gives a promise of what to tell them ('' when all is well), or null when nothing is running */
let mail = null; export const reading = () => mail && mail.era === box.era ? mail.job : null;
function readMail(token, tick) {
  const era = box.era, save = r => { if (box.era !== era) return new Promise(() => { }); if (r.orders.length) box.set('swiggy', toText(blend(fromText(box.get('swiggy')), r.orders))); if (r.name && !box.get('name') && !box.get('own')) box.set('name', r.name.slice(0, 18)); box.set('google', { rides: r.rides }); };
  const job = inbox(token, tick).then(save).then(() => '', e => { console.error(e.detail || e); return trouble(e, 'google', 'Google'); }).finally(() => { if (mail?.job === job) mail = null; }); mail = { era, job }; return job;
}
/* coming back: finishes the login and says which one, whether it worked, and what to tell the person */
export async function returning(tick) {
  if (testing()) { const r = await findIg(); return r.why === 'name' ? { k: 'test', ok: true, msg: '' } : { k: 'test', ok: false, msg: r.msg }; }
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), has = k => q.get(k) || h.get(k); if (!['code', 'error', 'access_token'].some(has)) return null; history.replaceState(null, '', location.pathname);
  const era = box.era, a = box.get('auth') || {}, gone = () => new Promise(() => { }), notes = []; let shut = false; const name = AUTH[a.k]?.name || 'That'; box.set('auth', null);
  try {
    if (!a.st || a.st !== has('state')) throw Error(`${name} login was cancelled or timed out. Please try again.`);
      if (has('error')) throw Error(`${name} login was cancelled or timed out. Please try again.`);
      if (a.k === 'sp') box.set('sp', await spRead((await call('https://accounts.spotify.com/api/token', { method: 'POST', body: new URLSearchParams({ client_id: spId(), grant_type: 'authorization_code', code: q.get('code'), redirect_uri: here, code_verifier: a.v }) })).access_token));
      if (a.k === 'sc') { const m = (await call('https://kit.snapchat.com/v1/me', { method: 'POST', headers: { Authorization: 'Bearer ' + h.get('access_token'), 'Content-Type': 'application/json' }, body: JSON.stringify({ query: '{me{displayName bitmoji{avatar} externalId}}' }) })).data?.me || {}; box.set('sc', { name: m.displayName || '', pic: m.bitmoji?.avatar || null }); if (m.displayName && !box.get('name')) box.set('name', m.displayName.split(' ')[0].slice(0, 18)); }
      if (a.k === 'google') { const proof = h.get('id_token') || '', may = (h.get('scope') || '').includes('gmail.readonly'); let job; if (linked) { if (claims(proof).nonce !== a.v) throw Error('Google login was cancelled or timed out. Please try again.'); box.set('proof', proof); job = may && readMail(h.get('access_token'), tick); /* both at once */ const r = await findIg(); if (box.era !== era) return gone(); const own = r.why === 'name', mine = own || r.why === 'code'; box.set('own', own || null); if (own) box.set('name', null); if (!mine) { notes.push(r.msg); box.set('proof', null); } box.set('next', [...(mine ? ['ig'] : []), ...(canLogin('sc') ? ['sc'] : [])]); if (!own && !box.get('name')) box.set('name', (claims(proof).given_name || '').slice(0, 18) || null); if (mine) return { k: a.k, ok: true, msg: '' }; }
        if (!may) { if (!linked) throw Error('Google signed you in, but reading your receipts wasn’t ticked. Try again and tick that box.'); return { k: a.k, ok: true, msg: notes.join(' ') }; } const sad = await (job || readMail(h.get('access_token'), tick)); if (box.era !== era) return gone(); if (sad) notes.push(sad); }
  } catch (e) { console.error(e.detail || e); shut = a.k === 'sp' && e.status === 403; notes.push(shut ? 'Spotify only lets six people into this app, and this account isn’t one of them. No problem, we’ll ask you about music instead.' : trouble(e, a.k, name)); }
  if (box.era !== era) return gone();
  return { k: a.k, ok: !notes.length || linked && !!box.get('google'), shut, msg: notes.join(' ') };
}

// ---- Google: reads Swiggy order mails and the previews of Uber receipts. It is used once and never kept ----
export function swiggyOrder(lines, sent) {
  const at = r => lines.findIndex(l => r.test(l)), rs = l => Number((String(l || '').match(/₹\s*([\d,]+(?:\.\d+)?)/)?.[1] || '').replace(/,/g, '')) || 0; let r, w, items, a; const j = at(/^order journey$/i);
  if (j >= 0) { r = lines[j + 1]; w = when(lines.slice(j).find(l => when(l)) || ''); const b = at(/^bill details$/i), stop = lines.findIndex((l, i) => i > b && /^(restaurant packaging|platform fee|item total|delivery|discount|taxes|paid via)/i.test(l)); items = lines.slice(b + 1, stop < 0 ? undefined : stop).map(l => l.match(/^(.{2,}?)\s*[x×]\s?\d+$/i)?.[1]).filter(Boolean); a = lines.reduce((s, l, i) => s + (/^paid via/i.test(l) ? rs(lines[i + 1]) : 0), 0); }
  else { r = lines[at(/^ordered from:?$/i) + 1]; w = when(lines[at(/^order placed at:?$/i) + 1] || ''); if (at(/^ordered from:?$/i) < 0) return null; items = lines.filter((l, i) => /^\d{1,2}$/.test(lines[i + 1] || '') && /^₹/.test(lines[i + 2] || '')); a = rs(lines[at(/^order total:?$/i) + 1]); }
  if (!r || !w || (w.y || sent.getFullYear()) !== 2026) return null; const p = n => String(n).padStart(2, 0); return { d: `2026-${p(w.mo + 1)}-${p(w.d)} ${p(w.h)}:${p(w.mi)}`, r: r.replace(/\|/g, ' '), items: items.map(x => x.replace(/[|;]/g, ' ')).join('; ') || 'Something tasty', a };
}
/* a ride from the first line of an Uber receipt. It has to have a time and a total, so offers never count */
export function uberRide(text) {
  const t = String(text || '').replace(/\s+/g, ' '), w = t.match(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.? (\d{1,2}), (2026)\b[ ,]*(\d{1,2}):(\d\d) ?([ap])\.?m/i) || (m => m && [m[0], m[2], m[1], m[3], m[4], m[5], m[6]])(t.match(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?,? (2026)\b[ ,]*(\d{1,2}):(\d\d) ?([ap])\.?m/i)), a = t.match(/\bTotal ₹ ?([\d,]+(?:\.\d+)?)/i); if (!w || !a || /\bcancel/i.test(t)) return null;
  const mo = 'janfebmaraprmayjunjulaugsepoctnovdec'.indexOf(w[1].toLowerCase()) / 3, p = n => String(n).padStart(2, 0); return { d: `2026-${p(mo + 1)}-${p(w[2])} ${p(w[4] % 12 + (/p/i.test(w[6]) ? 12 : 0))}:${w[5]}`, a: Number(a[1].replace(/,/g, '')) };
}
const YEAR = ' after:2025/12/31 before:2027/01/02';
async function inbox(token, tick = () => { }) {
  const G = 'https://gmail.googleapis.com/gmail/v1/users/me/messages', o = { headers: { Authorization: 'Bearer ' + token } }, find = async (q, most) => { const ids = []; let page = ''; do { const r = await call(G + '?' + new URLSearchParams({ q, maxResults: 500, ...(page && { pageToken: page }) }), o); ids.push(...(r.messages || []).map(m => m.id)); page = r.nextPageToken || ''; } while (page && ids.length < most); return ids; };
  const again = async (u, n = 0) => { try { return await call(u, o); } catch (e) { if (n > 2 || !(e.status === 429 || e.status > 499 || e.message === 'net')) return null; await new Promise(r => setTimeout(r, 700 * 2 ** n)); return again(u, n + 1); } };
  tick(.05, 0); const who = call('https://openidconnect.googleapis.com/v1/userinfo', o).then(u => u.given_name || u.name || '').catch(() => ''), [ids, trips] = await Promise.all([find('from:swiggy.in subject:(order delivered) -subject:instamart' + YEAR, 1500), find('from:uber.com subject:"trip with Uber"' + YEAR, 1500)]), rides = new Map;
  const html = p => p.mimeType === 'text/html' && p.body?.data ? p.body.data : (p.parts || []).map(html).find(Boolean), out = new Map; let i = 0, n = 0;
  const bills = Promise.all(Array.from({ length: 8 }, async () => { while (i < ids.length) { const m = await again(`${G}/${ids[i++]}?format=full&fields=internalDate,payload(mimeType,body/data,parts(mimeType,body/data,parts(mimeType,body/data,parts(mimeType,body/data))))`), h = html(m?.payload || {}); if (h) { const d = new DOMParser().parseFromString(new TextDecoder().decode(Uint8Array.from(atob(h.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt())), 'text/html'); d.querySelectorAll('style,script,title').forEach(e => e.remove()); const L = [], W = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT); while (W.nextNode()) { const t = W.currentNode.data.replace(/\s+/g, ' ').trim(); if (t) L.push(t); } const x = swiggyOrder(L, new Date(+m.internalDate)); if (x) out.set(x.d + x.r, x); } tick(++n / ids.length, out.size); } }));
  let j = 0; await Promise.all(Array.from({ length: 6 }, async () => { while (j < trips.length) { const m = await again(`${G}/${trips[j++]}?format=metadata&fields=snippet`), x = uberRide(m?.snippet?.replace(/&#(\d+);/g, (_, c) => String.fromCharCode(c))); if (x) rides.set(x.d, x); } })); await bills; // only the short preview: a ride's mail is never opened
  return { orders: [...out.values()].sort((a, b) => a.d < b.d ? 1 : -1), rides: [...rides.values()].sort((a, b) => a.d < b.d ? -1 : 1), name: await who };
}
