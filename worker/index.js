// Kaand's Instagram helper, a small Cloudflare Worker. Only the owner connects Instagram, once. A friend types a username and this reads that account's public 2026 posts, so nobody else logs in.
// Meta calls this Business Discovery. It works for creator and business accounts, and gives posts and counts, never comments or messages.
// There are two routes, /wrap (one username in, public fields out) and /img (pictures this helper handed out itself). Nothing here can post, comment, message, or be asked for another Meta path or field.
// Settings: SITE (e.g. https://name.github.io/kaand/), IG_ID (the connected Instagram account's number), SPOTIFY_FRIENDS (usernames, commas: who also gets the Spotify page), DAILY (new lookups a day, 200 if left out).
// Secrets: IG_TOKEN (the connected account's access token), LINK_KEY (the ending of the friends' link, 16 characters or more) and, if wanted, APP_SECRET (then Meta refuses the token without it). Optional: a KV store bound as WRAPS, so copies and the daily count outlive a restart.
const API = 'https://graph.facebook.com/v27.0/', FRESH = 12 * 36e5, HOURLY = 20, memory = new Map(), tries = new Map(), nope = new Map(), going = new Map(), count = { day: '', n: 0 };
const same = (a, b) => { a = String(a || ''); b = String(b || ''); let d = a.length ^ b.length; for (let i = 0; i < b.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !!b && !d; };
const hmac = async (key, text) => [...new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), new TextEncoder().encode(text)))].map(x => x.toString(16).padStart(2, 0)).join('');
const FIELDS = ['id', 'timestamp', 'media_type', 'like_count', 'comments_count', 'caption', 'media_url', 'thumbnail_url', 'media_product_type'];
async function ask(env, name, fields) {
  const q = new URLSearchParams({ fields: `business_discovery.username(${name}){${fields}}` }); if (env.APP_SECRET) q.set('appsecret_proof', await hmac(env.APP_SECRET, env.IG_TOKEN));
  const r = await fetch(`${API}${env.IG_ID}?${q}`, { headers: { Authorization: 'Bearer ' + env.IG_TOKEN }, redirect: 'manual' }), o = await r.json().catch(() => ({}));
  if (!r.ok || o.error || !o.business_discovery) throw Object.assign(Error(o.error?.message || String(r.status)), { code: o.error?.code, sub: o.error?.error_subcode }); return o.business_discovery;
}
export async function read(env, name) {
  if (username(name) !== name) throw fail('typo');
  let after = '', me, media = [], F = FIELDS;
  for (let p = 0; p < 12; p++) {
    const page = () => ask(env, name, `${p ? '' : 'username,name,profile_picture_url,media_count,'}media.limit(50)${after ? `.after(${after})` : ''}{${F.join(',')}}`); let b;
    try { b = await page(); } catch (e) { if (e.code !== 100 || F.length < 9 || /user|username/i.test(e.message)) throw e; F = FIELDS.filter(f => f !== 'caption' && f !== 'media_product_type'); b = await page(); } // Meta's pages disagree on who may read these two
    me ||= b; const got = b.media?.data || []; media.push(...got); after = String(b.media?.paging?.cursors?.after || ''); if (!/^[\w=.-]*$/.test(after)) after = ''; if (!after || !got.length || got.at(-1).timestamp < '2025-12-31') break;
  }
  return { me: { username: me.username || name, name: me.name || name, pic: me.profile_picture_url || null }, commentsOk: true, media: media.filter(m => m.timestamp > '2025-12-31' && m.timestamp < '2027-01-02').map(m => ({ id: m.id, caption: m.caption || '', type: m.media_product_type === 'REELS' || m.media_type === 'VIDEO' ? 'reel' : m.media_type === 'CAROUSEL_ALBUM' ? 'album' : 'photo', img: (m.media_type === 'VIDEO' ? m.thumbnail_url : m.media_url || m.thumbnail_url) || null, t: m.timestamp, likes: m.like_count ?? null, comments: m.comments_count || 0, list: [] })) };
}
const fail = why => Object.assign(Error(why), { why });
// new lookups only: copies are free. A few an hour for each visitor, and a daily total for everyone
async function allow(env, ip) {
  const now = Date.now(), who = ip.includes(':') ? ip.split(':').slice(0, 4).join(':') : ip, mine = (tries.get(who) || []).filter(t => now - t < 36e5); if (mine.length >= HOURLY) throw fail('slow'); if (tries.size > 5000) tries.clear(); tries.set(who, [...mine, now]);
  const day = 'd:' + new Date(now).toISOString().slice(0, 10), kept = +(await env.WRAPS?.get(day).catch(() => 0)) || 0; if (count.day !== day) Object.assign(count, { day, n: 0 }); count.n = Math.max(count.n, kept); if (count.n >= (+env.DAILY || 200)) throw fail('full'); const n = ++count.n; await env.WRAPS?.put(day, String(n), { expirationTtl: 2 * 86400 }).catch(() => { });
}
async function wrap(env, name, ip) { // a copy up to twelve hours old will do, and an older one beats an error
  const key = 'w:' + name, old = memory.get(key) || await env.WRAPS?.get(key, 'json').catch(() => null) || null; if (old && Date.now() - old.at < FRESH) return old.data; if (Date.now() - nope.get(name) < 6e5) throw fail('personal');
  try { await allow(env, ip); const w = { at: Date.now(), data: await read(env, name) }; if (memory.size > 200) memory.clear(); memory.set(key, w); await env.WRAPS?.put(key, JSON.stringify(w), { expirationTtl: 7 * 86400 }).catch(() => { }); return w.data; }
  catch (e) { if (old) return old.data; const why = e.why || (e.code === 190 ? 'token' : [4, 17, 32, 613].includes(e.code) ? 'full' : e.code === 110 || e.sub === 2207013 || /cannot find user|invalid user/i.test(e.message) ? 'personal' : 'instagram'); if (nope.size > 5000) nope.clear(); if (why === 'personal') nope.set(name, Date.now()); if (!e.why) console.log('lookup failed', +e.code || 0, +e.sub || 0); /* numbers only: Meta's messages can repeat the token */ throw fail(why); }
}
export const username = x => { const m = String(x || '').trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, '').replace(/^@/, '').replace(/[/?#].*$/, ''); return /^(?!.*\.\.|\.|.*\.$)[a-z0-9._]{1,30}$/.test(m) ? m : ''; };
const SAFE = { 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'", 'Referrer-Policy': 'no-referrer' };
async function answer(req, env) {
  const u = new URL(req.url), site = new URL(env.SITE).origin, H = { ...SAFE, 'Access-Control-Allow-Origin': site, Vary: 'Origin' }, say = (o, status = 200) => Response.json(o, { status, headers: { ...H, 'Cache-Control': 'no-store' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...H, 'Access-Control-Allow-Headers': 'x-kaand', 'Access-Control-Max-Age': '86400' } });
  if (req.method !== 'GET') return say({ error: 'no' }, 405);
  if (!['/wrap', '/img'].includes(u.pathname)) return say({ error: 'no' }, 404);
  if (req.headers.get('Origin') !== site) return say({ error: 'no' }, 403); // stops other websites. Scripts can fake this, so the link's ending and the limits stop those
  if (u.pathname === '/wrap') {
    if (String(env.LINK_KEY || '').length < 16 || !same(req.headers.get('x-kaand'), env.LINK_KEY)) return say({ error: 'link' }, 403); if (!env.IG_TOKEN || !/^\d+$/.test(env.IG_ID)) return say({ error: 'token' }, 502);
    const name = username(u.searchParams.get('u')); if (!name) return say({ error: 'typo' }, 400);
    try {
      if (!going.has(name)) going.set(name, wrap(env, name, req.headers.get('CF-Connecting-IP') || '?').finally(() => going.delete(name))); const data = await going.get(name), sign = async x => x && `${u.origin}/img?u=${encodeURIComponent(x)}&s=${await hmac('img' + env.LINK_KEY + env.IG_TOKEN, x)}`;
      return say({ me: { ...data.me, pic: await sign(data.me.pic) }, commentsOk: data.commentsOk, media: await Promise.all(data.media.map(async m => ({ ...m, img: await sign(m.img) }))), sp: (env.SPOTIFY_FRIENDS || '').split(',').map(username).includes(name) });
    } catch (e) { return say({ error: e.why || 'instagram' }, { personal: 404, slow: 429, full: 429 }[e.why] || 502); }
  }
  // pictures: only addresses signed above, only from Instagram's picture servers, only images
  const link = u.searchParams.get('u') || ''; if (!env.IG_TOKEN || !same(u.searchParams.get('s'), await hmac('img' + env.LINK_KEY + env.IG_TOKEN, link))) return say({ error: 'no' }, 403);
  const p = new URL(link); if (p.protocol !== 'https:' || p.port || !/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(p.hostname)) return say({ error: 'no' }, 403);
  const r = await fetch(p, { redirect: 'manual' }), type = r.headers.get('Content-Type') || ''; if (!r.ok || !/^image\/(jpeg|png|webp)(;|$)/.test(type)) return say({ error: 'instagram' }, 502);
  return new Response(r.body, { headers: { ...H, 'Content-Type': type, 'Cache-Control': 'private, max-age=86400' } });
}
export default { fetch: (req, env) => answer(req, env).catch(() => new Response('{"error":"x"}', { status: 500, headers: { ...SAFE, 'Content-Type': 'application/json' } })) }; // never the reason, which could hold a setting
