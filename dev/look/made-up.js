// Made-up answers in place of the helper and of Google, so every sign-up screen can be looked at. Nothing leaves this page.
(() => {
  const at = new URLSearchParams(location.search).get('at') || 'end', mem = {}, P = Storage.prototype; P.getItem = k => k in mem ? mem[k] : null; P.setItem = (k, v) => { mem[k] = String(v); }; P.removeItem = k => { delete mem[k]; };
  mem['kaand-try'] = '1'; mem['kaand-pass'] = 'x-invite made-up'; const me = { name: 'Mira Sen', mail: 'mira@example.com', at: Date.UTC(2026, 11, 28), ig: null }, F = window.fetch, ok = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json' } });
  if (at === 'inapp') Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 410.0.0' });
  const wait = ms => new Promise(r => setTimeout(r, ms)); let looks = 0;
  window.fetch = async (u, o = {}) => {
    u = String(u); if (!/workers\.dev/.test(u)) return F(u, o); await wait(300); if (!/\/join$/.test(u)) return ok({ error: 'x' }, 500); const what = String(o.body).split('\n')[0];
    if (what === 'in') return at === 'cancel' ? ok({ error: 'login' }, 401) : ok({ key: 'made-up', fresh: true, me }); if (what === 'me') return ok({ me }); if (what === 'code') return ok({ code: 'kaand-7hqx4mpt', name: 'mira.wav', until: Date.now() + 9e5 }); if (what === 'check') return looks++ ? ok({ found: true, me: { ...me, ig: 'mira.wav' } }) : ok({ found: false, left: 5 }); if (what === 'carry') return ok({ pass: 'made-up', until: Date.now() + 36e5 }); if (what === 'start') return ok({ nonce: 'made-up' }); return ok({ ok: true });
  };
  if (['end', 'inapp', 'done', 'code', 'linked', 'delete', 'cancel'].includes(at)) { mem['kaand-join'] = JSON.stringify({ secret: 's', state: 'join.look', at: Date.now(), to: 'cards' }); history.replaceState(null, '', location.pathname + location.search + '#state=join.look&' + (['cancel', 'end', 'inapp'].includes(at) ? 'error=access_denied' : 'id_token=made-up')); }
  if (at === 'join') history.replaceState(null, '', location.pathname + location.search + '#join=made.up');
  /* a made-up wrap that is already open, so that the last page can be made from it. Its pictures are drawn by the page */
  const ready = import(new URL('sample.js?v=59', document.baseURI).href).then(m => { const g = m.sample(7); g.media.forEach(p => { p.list = []; }); if (at !== 'gate') mem.kaand26 = JSON.stringify({ ig: { ...g, me: { ...g.me, followers: 8400 }, ticket: 'made-up' } }); }); ready.then(() => { const a = document.createElement('script'); a.type = 'module'; a.src = 'app.js?v=59'; document.body.append(a); });
  const find = async (s, n = 200) => { for (; n--;) { const e = document.querySelector(s); if (e) return e; await wait(100); } };
  addEventListener('load', async () => { if (at === 'code' || at === 'linked') { (await find('#prove button')).click(); if (at === 'linked') { (await find('[data-a=joincheck]')).click(); await wait(700); document.querySelector('[data-a=joincheck]').click(); } } if (at === 'delete') (await find('[data-a=joindel]')).click(); if (at === 'end' || at === 'inapp') { (await find('[data-a=joincards]')).click(); await wait(500); await find('.join', 600); document.querySelector('.join').scrollIntoView({ block: 'center' }); } });
})();
