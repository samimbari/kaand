import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
const html = fs.readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8'), live = +html.match(/app\.js\?v=(\d+)/)[1], page = n => html.replace(/(\?v=)\d+/g, '$1' + n);
let k = 0; const tab = () => { const m = new Map; return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
const open = async (answer, store = tab(), v = 50) => { let asked = 0, loads = 0; globalThis.sessionStorage = store; globalThis.location = { href: 'https://x.y/?a=1#k', reload() { loads++; } }; globalThis.fetch = async (u, o) => { asked++; assert.equal(u, 'https://x.y/?a=1'); assert.equal(o.cache, 'reload'); return answer(); }; const m = await import(`../docs/fresh.js?v=${v}&t=${k++}`); return { ...m, store, asked: () => asked, loads: () => loads }; }, says = t => () => ({ ok: true, text: async () => t });
test('a page finds out that there is a newer Kaand, and only from the real page', async () => {
  const f = await open(says(page(51))); assert.equal(f.version(html), live); assert.equal(await f.look(), 51); assert.equal(f.known(), 51); await f.look(); assert.equal(f.asked(), 1);
  for (const a of [says(page(50)), says(page(49)), says('<p>Sign in to this wifi</p>'), says(''), () => ({ ok: false }), () => { throw new Error('offline'); }]) { const g = await open(a); assert.equal(await g.look(), 0); assert.equal(g.jump({ do: 'start' }), false); assert.equal(g.loads(), 0); }
});
test('it loads itself again once, takes the username along, and never goes round in circles', async () => {
  const f = await open(says(page(51))); await f.look(); assert.equal(f.jump({ do: 'who', name: 'mira.wav' }), true); assert.equal(f.loads(), 1);
  const g = await open(says(page(51)), f.store); assert.deepEqual(g.noted(), { do: 'who', name: 'mira.wav' }); assert.equal(g.noted(), null); await g.look(); assert.equal(g.jump({}), false, 'still the old page: it stays'); assert.equal(g.loads(), 0);
  const h = await open(says(page(52)), f.store); await h.look(); assert.equal(h.jump({}), true, 'an even newer one is worth a try');
  const shut = { getItem() { throw 1; }, setItem() { throw 1; }, removeItem() { throw 1; } }, i = await open(says(page(51)), shut); await i.look(); assert.equal(i.jump({ name: 'x' }), false, 'nowhere to keep the name'); assert.equal(i.noted(), null);
});
test('nobody waits long for it', async () => { const f = await open(() => new Promise(r => setTimeout(r, 1500, { ok: true, text: async () => page(51) }))), t = Date.now(); assert.equal(await f.soon(100), 0); assert.ok(Date.now() - t < 400); });
