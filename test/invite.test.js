import test from 'node:test'; import assert from 'node:assert/strict';
/* a phone: what a tab keeps, what the phone keeps, and an address bar */
const store = () => { const m = new Map; return { getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v)), removeItem: k => void m.delete(k), all: () => [...m.values()].join('|') }; };
let n = 0; const open = async (hash = '', tab = store()) => { globalThis.sessionStorage = tab; globalThis.location = { origin: 'https://x.y', pathname: '/', search: '', hash, reload() { } }; globalThis.history = { replaceState(a, b, u) { location.hash = ''; location.now = u; } }; return import('../docs/connect.js?phone=' + ++n); };
const asks = []; let answer = [200, { me: { username: 'a' }, media: [] }]; globalThis.fetch = async (u, o) => { asks.push(o?.headers || {}); return { ok: answer[0] < 400, status: answer[0], json: async () => answer[1] }; };
test('the invite is remembered on the phone, a new one replaces it, and one that has ended is forgotten', async () => {
  globalThis.localStorage = store(); let c = await open(); assert.equal(c.testing(), false, 'no invite, no way in');
  c = await open('#k=first'); assert.equal(c.testing(), true); assert.equal(location.hash, '', 'it leaves the address bar'); assert.equal(location.now, '/');
  c = await open(); assert.equal(c.testing(), true, 'a new tab with the bare address'); await c.findIg('a'); assert.equal(asks.at(-1)['x-invite'], 'first');
  await open('#k=second'); c = await open(); await c.findIg('a'); assert.equal(asks.at(-1)['x-invite'], 'second');
  answer = [403, { error: 'key' }]; const r = await c.findIg('a'); assert.equal(r.why, 'key'); assert.match(r.msg, /link has ended/); assert.equal(c.testing(), false); c = await open(); assert.equal(c.testing(), false, 'no loop');
});
test('the owner’s own key never stays, and never replaces a friend’s; a phone that allows no storage works as before', async () => {
  answer = [200, { me: { username: 'a' }, media: [] }]; globalThis.localStorage = store(); await open('#k=friend'); let c = await open('#test=owner'); await c.findIg('a'); assert.equal(asks.at(-1)['x-test'], 'owner'); assert.doesNotMatch(localStorage.all(), /owner/); assert.match(localStorage.all(), /friend/);
  answer = [403, { error: 'key' }]; await c.findIg('a'); assert.match(localStorage.all(), /friend/, 'an ended test link leaves the invite alone');
  const no = () => { throw Error('blocked'); }; globalThis.localStorage = { getItem: no, setItem: no, removeItem: no }; c = await open('#k=tab'); assert.equal(c.testing(), true); c = await open(); assert.equal(c.testing(), false);
});
