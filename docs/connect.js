// Talks to Instagram and Spotify straight from this browser. Access lasts until the tab closes.
import { SPOTIFY_CLIENT_ID, GOOGLE_CLIENT_ID, INSTAGRAM_SERVER, SNAPCHAT_CLIENT_ID } from './config.js';
import { when, toText, fromText, blend } from './lines.js';
const KEY = 'kaand26';
export const box = (() => { let o = {}; try { o = JSON.parse(sessionStorage.getItem(KEY)) || {}; } catch { } return { era: 0, get: k => o[k], set(k, v) { if (v == null) delete o[k]; else o[k] = v; try { sessionStorage.setItem(KEY, JSON.stringify(o)); } catch { } }, clear() { this.era++; o = {}; try { sessionStorage.removeItem(KEY); } catch { } } }; })();
const here = location.origin + location.pathname;
async function call(url, opt) { let r; try { r = await fetch(url, opt); } catch { throw Error('net'); } const o = await r.json().catch(() => ({})); if (!r.ok || o.error) { const e = Error(r.status === 401 || o.error?.code === 190 ? 'login' : 'api'); e.status = r.status; e.detail = o.error?.message || o.error_description || String(r.status); throw e; } return o; }

// ---- Instagram ----
const G = 'https://graph.instagram.com/';
const ig = (path, p, t) => call(G + path + '?' + new URLSearchParams({ ...p, access_token: t }));
const igServer = INSTAGRAM_SERVER.replace(/\/$/, '');
async function igConnect(token) { const me = await ig('me', { fields: 'user_id,username' }, token); box.set('ig', token); box.set('igUser', me.username); return me.username; }
export async function igData(tick) {
  const t = box.get('ig'), me = await ig('me', { fields: 'user_id,username,name,profile_picture_url,followers_count,media_count' }, t), media = []; let after = '', done = false, F = 'id,caption,media_type,media_product_type,media_url,thumbnail_url,timestamp,like_count,comments_count';
  for (let p = 0; p < 12 && !done; p++) {
    const page = f => ig('me/media', { fields: f, limit: '50', ...(after && { after }) }, t); let r; try { r = await page(F); } catch (e) { if (e.message !== 'api' || !F.includes('caption')) throw e; r = await page(F = F.replace('caption,', '')); } // Meta's own pages disagree on whether this login may read captions
    media.push(...(r.data || []).filter(m => new Date(m.timestamp).getFullYear() === 2026)); const last = r.data?.at(-1); after = r.paging?.cursors?.after; done = !r.paging?.next || !after || !last || new Date(last.timestamp).getFullYear() < 2026; tick(.1 + p * .05);
  }
  const busy = media.filter(m => m.comments_count).sort((a, b) => b.comments_count - a.comments_count).slice(0, 60), C = {}; let ok = true, i = 0;
  await Promise.all(Array.from({ length: 5 }, async () => { while (i < busy.length) { const m = busy[i++]; try { C[m.id] = (await ig(m.id + '/comments', { fields: 'text,timestamp,username,like_count,replies{username,text,timestamp}', limit: '50' }, t)).data || []; } catch { ok = false; } } }));
  if (busy.length && !Object.values(C).some(l => l.length)) ok = false;
  return { me: { username: me.username, name: me.name || me.username, pic: me.profile_picture_url || null }, commentsOk: ok, media: media.map(m => ({ id: m.id, caption: m.caption || '', type: m.media_product_type === 'REELS' || m.media_type === 'VIDEO' ? 'reel' : m.media_type === 'CAROUSEL_ALBUM' ? 'album' : 'photo', img: (m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url || m.thumbnail_url) || null, t: m.timestamp, likes: m.like_count ?? null, comments: m.comments_count || 0, list: (C[m.id] || []).map(c => ({ u: c.username || '', x: c.text || '', t: c.timestamp, l: c.like_count || 0, r: (c.replies?.data || []).map(r => ({ u: r.username || '', x: r.text || '', t: r.timestamp })) })) })) };
}
const load = (u, ms = 12000) => new Promise(r => { const i = new Image, t = setTimeout(() => r(null), ms); i.crossOrigin = 'anonymous'; i.onload = () => { clearTimeout(t); r(i); }; i.onerror = () => { clearTimeout(t); r(null); }; i.src = u; });
export async function picture(u) { const i = await load(u) || (igServer && /instagram|fbcdn/.test(u) ? await load(`${igServer}/img?u=${encodeURIComponent(u)}`) : null); if (!i) return null; const k = Math.min(1, 1300 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.max(1, i.width * k | 0); c.height = Math.max(1, i.height * k | 0); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c; }

// ---- Spotify (PKCE, so no secret is needed) ----
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const spId = () => SPOTIFY_CLIENT_ID;
async function spRead(token) {
  const h = { headers: { Authorization: 'Bearer ' + token } }, A = 'https://api.spotify.com/v1/me/', soft = p => p.catch(e => { if (e.message === 'login') throw e; return { items: [], err: e }; });
  const [a, t, r] = await Promise.all([soft(call(A + 'top/artists?time_range=long_term&limit=10', h)), soft(call(A + 'top/tracks?time_range=long_term&limit=20', h)), soft(call(A + 'player/recently-played?limit=50', h))]);
  if (a.err && t.err) throw a.err;
  return { artists: (a.items || []).map(x => ({ name: x.name, genres: x.genres || [], img: x.images?.[0]?.url || null })), tracks: (t.items || []).map(x => ({ name: x.name, artists: (x.artists || []).map(y => y.name) })), recent: (r.items || []).map(x => x.played_at) };
}

// ---- one login flow for every service: go to its own page, approve, come back ----
const random = n => b64(crypto.getRandomValues(new Uint8Array(n))), GMAIL = 'https://www.googleapis.com/auth/gmail.readonly';
const AUTH = {
  ig: { name: 'Instagram', on: () => !!igServer, url: st => igServer + '/login?st=' + st },
  sp: { name: 'Spotify', on: () => !!spId(), url: async (st, v) => 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: spId(), response_type: 'code', redirect_uri: here, scope: 'user-top-read user-read-recently-played', state: st, code_challenge_method: 'S256', code_challenge: b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))) }) },
  sc: { name: 'Snapchat', on: () => !!SNAPCHAT_CLIENT_ID, url: st => 'https://accounts.snapchat.com/accounts/oauth2/auth?' + new URLSearchParams({ client_id: SNAPCHAT_CLIENT_ID, response_type: 'token', redirect_uri: here, scope: ['display_name', 'bitmoji.avatar', 'external_id'].map(x => 'https://auth.snapchat.com/oauth2/api/user.' + x).join(' '), state: st }) },
  google: { name: 'Google', on: () => !!GOOGLE_CLIENT_ID, url: st => 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: GOOGLE_CLIENT_ID, response_type: 'token', redirect_uri: here, scope: 'openid profile ' + GMAIL, state: st, prompt: 'select_account' }) }
};
export const canLogin = k => !!AUTH[k]?.on();
export async function login(k) { const v = random(48), st = random(16); box.set('auth', { k, v, st }); location.href = await AUTH[k].url(st, v); }
/* coming back: finishes the login and says which one, whether it worked, and what to tell the person */
export async function returning(tick) {
  const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), has = k => q.get(k) || h.get(k); if (!['code', 'error', 'access_token', 'ig', 'igerror'].some(has)) return null; history.replaceState(null, '', location.pathname);
  const era = box.era, a = box.get('auth') || {}, gone = () => new Promise(() => { }), notes = []; let shut = false; const name = AUTH[a.k]?.name || 'That'; box.set('auth', null);
  try {
    if (!a.st || a.st !== has('state')) throw Error(`${name} login was cancelled or timed out. Please try again.`);
    if (h.get('igerror')) throw Error(h.get('igerror') === 'friends' ? 'This login is only for a small circle. Ask for your Instagram username to be added, or tap “Just ask me”.' : 'Instagram login didn’t finish. It needs a creator or business account and an invite. If you don’t have those, tap “Just ask me”.');
    if (h.get('ig')) { await igConnect(h.get('ig')); box.set('next', ['sp', 'google', 'sc'].filter(k => canLogin(k) && (k !== 'sp' || h.get('sp')))); }
    else {
      if (has('error')) throw Error(`${name} login was cancelled or timed out. Please try again.`);
      if (a.k === 'sp') box.set('sp', await spRead((await call('https://accounts.spotify.com/api/token', { method: 'POST', body: new URLSearchParams({ client_id: spId(), grant_type: 'authorization_code', code: q.get('code'), redirect_uri: here, code_verifier: a.v }) })).access_token));
      if (a.k === 'sc') { const m = (await call('https://kit.snapchat.com/v1/me', { method: 'POST', headers: { Authorization: 'Bearer ' + h.get('access_token'), 'Content-Type': 'application/json' }, body: JSON.stringify({ query: '{me{displayName bitmoji{avatar} externalId}}' }) })).data?.me || {}; box.set('sc', { name: m.displayName || '', pic: m.bitmoji?.avatar || null }); if (m.displayName && !box.get('name')) box.set('name', m.displayName.split(' ')[0].slice(0, 18)); }
      if (a.k === 'google') { if (!(h.get('scope') || '').includes('gmail.readonly')) throw Error('Google signed you in, but reading your receipts wasn’t ticked. Try again and tick that box.'); const r = await inbox(h.get('access_token'), tick); if (box.era !== era) return gone(); if (r.orders.length) box.set('swiggy', toText(blend(fromText(box.get('swiggy')), r.orders))); if (r.name && !box.get('name')) box.set('name', r.name.slice(0, 18)); box.set('google', r.counts); }
    }
  } catch (e) { console.error(e.detail || e); shut = a.k === 'sp' && e.status === 403; notes.push(shut ? 'Spotify only lets six people into this app, and this account isn’t one of them. No problem, we’ll ask you about music instead.' : e.message === 'net' ? `Couldn’t reach ${name}. Check your connection and try again.` : a.k === 'google' && e.status === 403 ? 'Google receipts aren’t switched on for this app yet.' : /^(api|login)$/.test(e.message) ? `${name} didn’t accept the login. ${e.detail && e.detail.length < 160 ? e.detail : 'Please try again.'}` : e.message); }
  if (box.era !== era) return gone();
  return { k: a.k, ok: !notes.length, shut, msg: notes.join(' ') };
}

// ---- Google: one login that covers every app that emails receipts. It is used once and never kept ----
export function swiggyOrder(lines, sent) {
  const at = r => lines.findIndex(l => r.test(l)), rs = l => Number((String(l || '').match(/₹\s*([\d,]+(?:\.\d+)?)/)?.[1] || '').replace(/,/g, '')) || 0; let r, w, items, a; const j = at(/^order journey$/i);
  if (j >= 0) { r = lines[j + 1]; w = when(lines.slice(j).find(l => when(l)) || ''); const b = at(/^bill details$/i), stop = lines.findIndex((l, i) => i > b && /^(restaurant packaging|platform fee|item total|delivery|discount|taxes|paid via)/i.test(l)); items = lines.slice(b + 1, stop < 0 ? undefined : stop).map(l => l.match(/^(.{2,}?)\s*[x×]\s?\d+$/i)?.[1]).filter(Boolean); a = lines.reduce((s, l, i) => s + (/^paid via/i.test(l) ? rs(lines[i + 1]) : 0), 0); }
  else { r = lines[at(/^ordered from:?$/i) + 1]; w = when(lines[at(/^order placed at:?$/i) + 1] || ''); if (at(/^ordered from:?$/i) < 0) return null; items = lines.filter((l, i) => /^\d{1,2}$/.test(lines[i + 1] || '') && /^₹/.test(lines[i + 2] || '')); a = rs(lines[at(/^order total:?$/i) + 1]); }
  if (!r || !w || (w.y || sent.getFullYear()) !== 2026) return null; const p = n => String(n).padStart(2, 0); return { d: `2026-${p(w.mo + 1)}-${p(w.d)} ${p(w.h)}:${p(w.mi)}`, r: r.replace(/\|/g, ' '), items: items.map(x => x.replace(/[|;]/g, ' ')).join('; ') || 'Something tasty', a };
}
const REAL = ' -category:promotions -in:sent -subject:(refund OR cancelled OR failed) after:2025/12/31 before:2027/01/02';
const SEARCH = {
  rides: 'from:(uber.com OR olacabs.com OR rapido.bike) subject:("trip with" OR invoice OR receipt)' + REAL,
  parcels: 'from:(amazon.in OR flipkart.com OR myntra.com OR ajio.com OR nykaa.com OR meesho.com) subject:delivered' + REAL,
  movies: 'from:(bookmyshow.com OR bookmyshow.email OR district.in OR insider.in OR pvrcinemas.com) subject:(ticket OR tickets OR booking OR confirmed)' + REAL,
  trips: 'from:(irctc.co.in OR makemytrip.com OR goindigo.in OR airindia.com OR akasaair.com OR cleartrip.com OR ixigo.com OR redbus.in OR goibibo.com OR confirmtkt.com) subject:(ticket OR itinerary OR booking OR confirmed)' + REAL,
  zomato: 'from:zomato.com subject:(order OR ordering)' + REAL,
  unread: 'category:promotions is:unread after:2025/12/31 before:2027/01/02'
};
async function inbox(token, tick = () => { }) {
  const G = 'https://gmail.googleapis.com/gmail/v1/users/me/messages', o = { headers: { Authorization: 'Bearer ' + token } }, find = async (q, most) => { const ids = []; let page = ''; do { const r = await call(G + '?' + new URLSearchParams({ q, maxResults: 500, ...(page && { pageToken: page }) }), o); ids.push(...(r.messages || []).map(m => m.id)); page = r.nextPageToken || ''; } while (page && ids.length < most); return ids; };
  const again = async (u, n = 0) => { try { return await call(u, o); } catch (e) { if (n > 2 || !(e.status === 429 || e.status > 499 || e.message === 'net')) return null; await new Promise(r => setTimeout(r, 700 * 2 ** n)); return again(u, n + 1); } };
  tick(.05, 0); const who = call('https://openidconnect.googleapis.com/v1/userinfo', o).then(u => u.given_name || u.name || '').catch(() => ''), counts = {}, [ids] = await Promise.all([find('from:swiggy.in subject:(order delivered) -subject:instamart after:2025/12/31 before:2027/01/02', 1500), ...Object.entries(SEARCH).map(async ([k, q]) => { counts[k] = (await find(q, 5000)).length; })]);
  const html = p => p.mimeType === 'text/html' && p.body?.data ? p.body.data : (p.parts || []).map(html).find(Boolean), out = new Map; let i = 0, n = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < ids.length) { const m = await again(`${G}/${ids[i++]}?format=full`), h = html(m?.payload || {}); if (h) { const d = new DOMParser().parseFromString(new TextDecoder().decode(Uint8Array.from(atob(h.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt())), 'text/html'); d.querySelectorAll('style,script,title').forEach(e => e.remove()); const L = [], W = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT); while (W.nextNode()) { const t = W.currentNode.data.replace(/\s+/g, ' ').trim(); if (t) L.push(t); } const x = swiggyOrder(L, new Date(+m.internalDate)); if (x) out.set(x.d + x.r, x); } tick(++n / ids.length, out.size); } }));
  return { orders: [...out.values()].sort((a, b) => a.d < b.d ? 1 : -1), counts, name: await who };
}
