import test from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'; import w from '../worker/index.js'; import { analyse } from '../docs/stats.js?v=87'; import { shares } from '../docs/share.js?v=87'; import { SHORT } from '../docs/config.js?v=87';
// the card page's own way into the helper. Everyone here is made up
const kv = new Map, WRAPS = { get: async (k, t) => t ? JSON.parse(kv.get(k) || 'null') : kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } }, site = 'https://me.github.io', KEY = 'iv_-'.repeat(9); kv.set('invite', createHash('sha256').update('invite|' + KEY).digest('hex') + ' ' + (Date.now() + 9e9));
const env = { SITE: site + '/m/', IG_ID: '99', IG_TOKEN: 'TOK', WRAPS, ROOM: '1000000', NAP: 1 }; let ip = 0, asked = 0;
const post = { id: 'p1', timestamp: '2026-03-01T10:00:00+0000', media_type: 'IMAGE', like_count: 5, comments_count: 2, caption: 'chai', media_url: 'https://a.cdninstagram.com/1', permalink: 'https://www.instagram.com/p/x/' }, face = 'https://a.cdninstagram.com/face'; let posts = [post];
globalThis.fetch = async u => { asked++; return decodeURIComponent(u).includes('private') ? Response.json({ error: { code: 110, message: 'Cannot find user' } }, { status: 400 }) : Response.json({ business_discovery: { username: 'x', followers_count: 900, follows_count: 300, profile_picture_url: face, media: { data: posts } } }); };
const go = async (path, h, e = env) => { const r = await w.fetch(new Request('https://w.dev' + path, { headers: { Origin: site, 'CF-Connecting-IP': '10.1.0.' + ip++ % 250, ...h } }), e); return { s: r.status, ...await r.json() }; }, card = (name, e, h) => go('/card', { 'x-name': name, ...h }, e), wrap = (name, e) => go('/wrap', { 'x-name': name, 'x-invite': KEY }, e);
test('a card gets public numbers and signed photos: no other links, no ticket', async () => {
  const a = await card('@Mira.One'); assert.equal(a.s, 200); assert.equal(a.media.length, 1); assert.equal(a.media[0].caption, 'chai'); assert.match(a.media[0].img, /^https:\/\/w\.dev\/img\?u=.+&s=\w+/); assert.match(a.me.pic, /^https:\/\/w\.dev\/img\?u=.+&s=\w+/); assert.doesNotMatch(JSON.stringify(a).replaceAll(a.media[0].img, '').replaceAll(a.me.pic, ''), /https?:|ticket/);
  const n = asked; await card('mira.one'); assert.equal(asked, n, 'a copy is free'); assert.equal((await card('no spaces here')).s, 400); assert.equal((await card('mira.one', env, { Origin: 'https://evil.example' })).s, 403);
});
test('a personal account is asked for once a day', async () => { assert.deepEqual(await card('private.one'), { s: 404, error: 'personal' }); const n = asked; assert.equal((await card('private.one')).error, 'personal'); assert.equal(asked, n); });
test('cards and friends’ wraps have a limit each, and neither uses up the other', async () => {
  const e = { ...env, CARDS: '4', GUESTS: '2' }; assert.equal((await card('c.three', e)).s, 200); assert.equal((await card('c.four', e)).s, 200); assert.equal((await card('c.five', e)).error, 'full'); // the two above count
  assert.equal((await wrap('f.one', e)).s, 200); assert.equal((await wrap('f.two', e)).s, 200); assert.equal((await wrap('f.three', e)).error, 'full'); assert.equal((await card('c.six', { ...env, CARDS: '5' })).s, 200); assert.equal((await card('c.seven', { ...env, CARDS: '0' })).error, 'full');
});
test('cards stop at half of Instagram’s hour, and a friend still gets in', async () => { const e = { ...env, ROOM: '20' }; let r; for (let i = 0; i < 12; i++) { r = await card('h.' + i, e); if (r.error) break; } assert.equal(r.error, 'full'); });
test('one address can’t use up the day', async () => { let r; for (let i = 0; i < 11; i++) r = await card('same.' + i, env, { 'CF-Connecting-IP': '10.9.9.9' }); assert.equal(r.error, 'slow'); });
test('only the three best-liked photos come along, or one cover when there are only reels', async () => {
  const many = f => Array.from({ length: 9 }, (_, i) => ({ ...post, id: 'm' + i, like_count: i, media_url: 'https://a.cdninstagram.com/' + i, ...f }));
  posts = many({}); const a = await card('many.photos'); assert.deepEqual(a.media.filter(p => p.img).map(p => p.id).sort(), ['m6', 'm7', 'm8']); assert.equal(a.media.length, 9);
  posts = many({ media_type: 'VIDEO', media_product_type: 'REELS', thumbnail_url: 'https://a.cdninstagram.com/t' }); assert.equal((await card('many.reels')).media.filter(p => p.img).length, 1); posts = [post];
});
test('the page and the wrap show the same score card', async () => {
  posts = Array.from({ length: 60 }, (_, i) => ({ ...post, id: 's' + i, timestamp: new Date(Date.UTC(2026, 0, 2 + i * 5, 9)).toISOString().replace('.000Z', '+0000'), like_count: 40 + i, caption: 'coffee at a new cafe', media_url: 'https://a.cdninstagram.com/' + i, ...(i % 3 && { media_type: 'VIDEO', media_product_type: 'REELS', view_count: 900 + i * 40, thumbnail_url: 'https://a.cdninstagram.com/' + i }) }));
  const of = o => { const s = analyse(o); return shares({ s, short: SHORT, name: 'Mira', full: o.me.name, handle: o.me.username, answers: {} }, (k, a) => a[0]).find(c => c[0] === 'creator')[1]; }, a = of(await card('same.card')), b = of(await wrap('same.card')); posts = [post];
  assert.ok(a.stats.length > 2); for (const k of ['stats', 'line', 'kicker', 'hero', 'handle']) assert.deepEqual(a[k], b[k], k); assert.equal(a.post.id, b.post.id);
});
test('the card’s own address gets cards and their photos, and nothing of the wrap', async () => {
  const Origin = 'https://kaand-card.kaand-app.workers.dev', ask = (path, method = 'GET', h = {}) => w.fetch(new Request('https://w.dev' + path, { method, headers: { Origin, 'CF-Connecting-IP': '10.2.0.1', ...h }, ...(method === 'POST' && { body: 'x\ny' }) }), env);
  const r = await ask('/card', 'GET', { 'x-name': 'own.address' }), a = await r.json(); assert.equal(r.status, 200); assert.equal(r.headers.get('Access-Control-Allow-Origin'), Origin); assert.equal((await ask('/card', 'OPTIONS')).headers.get('Access-Control-Allow-Origin'), Origin);
  const real = globalThis.fetch; globalThis.fetch = async () => new Response('x', { headers: { 'Content-Type': 'image/jpeg' } }); const i = await ask(a.media[0].img.replace('https://w.dev', '')); globalThis.fetch = real; assert.equal(i.status, 200); assert.equal(i.headers.get('Access-Control-Allow-Origin'), Origin);
  assert.equal((await ask('/wrap', 'GET', { 'x-name': 'own.address', 'x-invite': KEY })).status, 403); for (const p of ['/past', '/brands', '/did', '/seen', '/img?p=p1&t=x', '/img?u=x&p=p1&t=x']) assert.equal((await ask(p)).status, 403, p); for (const p of ['/did', '/twin', '/pool', '/join', '/links', '/ai']) assert.notEqual((await ask(p, 'POST')).headers.get('Access-Control-Allow-Origin'), Origin, p);
});
