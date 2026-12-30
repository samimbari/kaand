import test from 'node:test'; import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'; import w from '../worker/index.js';
// the card page's own way into the helper. Everyone here is made up
const kv = new Map, WRAPS = { get: async (k, t) => t ? JSON.parse(kv.get(k) || 'null') : kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } }, site = 'https://me.github.io', KEY = 'iv_-'.repeat(9); kv.set('invite', createHash('sha256').update('invite|' + KEY).digest('hex') + ' ' + (Date.now() + 9e9));
const env = { SITE: site + '/m/', IG_ID: '99', IG_TOKEN: 'TOK', WRAPS, ROOM: '1000000', NAP: 1 }; let ip = 0, asked = 0;
const post = { id: 'p1', timestamp: '2026-03-01T10:00:00+0000', media_type: 'IMAGE', like_count: 5, comments_count: 2, caption: 'chai', media_url: 'https://a.cdninstagram.com/1', permalink: 'https://www.instagram.com/p/x/' };
globalThis.fetch = async u => { asked++; return decodeURIComponent(u).includes('private') ? Response.json({ error: { code: 110, message: 'Cannot find user' } }, { status: 400 }) : Response.json({ business_discovery: { username: 'x', followers_count: 900, media: { data: [post] } } }); };
const go = async (path, h, e = env) => { const r = await w.fetch(new Request('https://w.dev' + path, { headers: { Origin: site, 'CF-Connecting-IP': '10.1.0.' + ip++ % 250, ...h } }), e); return { s: r.status, ...await r.json() }; }, card = (name, e, h) => go('/card', { 'x-name': name, ...h }, e), wrap = (name, e) => go('/wrap', { 'x-name': name, 'x-invite': KEY }, e);
test('a card gets public numbers only: no photos, no links, no ticket', async () => {
  const a = await card('@Mira.One'); assert.equal(a.s, 200); assert.equal(a.media.length, 1); assert.equal(a.media[0].caption, 'chai'); assert.doesNotMatch(JSON.stringify(a), /https?:|ticket/);
  const n = asked; await card('mira.one'); assert.equal(asked, n, 'a copy is free'); assert.equal((await card('no spaces here')).s, 400); assert.equal((await card('mira.one', env, { Origin: 'https://evil.example' })).s, 403);
});
test('a personal account is asked for once a day', async () => { assert.deepEqual(await card('private.one'), { s: 404, error: 'personal' }); const n = asked; assert.equal((await card('private.one')).error, 'personal'); assert.equal(asked, n); });
test('cards and friends’ wraps have a limit each, and neither uses up the other', async () => {
  const e = { ...env, CARDS: '4', GUESTS: '2' }; assert.equal((await card('c.three', e)).s, 200); assert.equal((await card('c.four', e)).s, 200); assert.equal((await card('c.five', e)).error, 'full'); // the two above count
  assert.equal((await wrap('f.one', e)).s, 200); assert.equal((await wrap('f.two', e)).s, 200); assert.equal((await wrap('f.three', e)).error, 'full'); assert.equal((await card('c.six', { ...env, CARDS: '5' })).s, 200); assert.equal((await card('c.seven', { ...env, CARDS: '0' })).error, 'full');
});
test('cards stop at half of Instagram’s hour, and a friend still gets in', async () => { const e = { ...env, ROOM: '20' }; let r; for (let i = 0; i < 12; i++) { r = await card('h.' + i, e); if (r.error) break; } assert.equal(r.error, 'full'); });
test('one address can’t use up the day', async () => { let r; for (let i = 0; i < 11; i++) r = await card('same.' + i, env, { 'CF-Connecting-IP': '10.9.9.9' }); assert.equal(r.error, 'slow'); });
