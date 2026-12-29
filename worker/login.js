// Login with Instagram, reading only. It proves one thing: which account the person is logged in to. The wrap itself is then read the usual way, so nothing else changes.
// It needs a Meta app of its own: Meta lets one app use either Facebook Login, which the wraps are read through, or Instagram Login, never both.
// Settings: LOGIN_ID (that app's Instagram app ID) and the secret LOGIN_SECRET. Without both, these routes don't exist.
// The way round: /login sends the person to Instagram, Instagram sends them to /login/back with a code, and the helper trades it for a token, asks for the username and forgets the token. It is never kept, logged or given to the page. The page gets a pass for that one username, good for twelve hours, and only the browser that started can use it: it holds a secret (x-nonce) whose fingerprint is in the pass.
const HOUR = 36e5, HEX = /^[0-9a-f]{64}$/, enc = x => new TextEncoder().encode(x), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, 0)).join('');
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < b.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return !!b && !d; };
const sign = async (env, text) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc(env.LOGIN_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc(text)));
export const print = async nonce => hex(await crypto.subtle.digest('SHA-256', enc(nonce)));
export const ready = env => /^\d{6,}$/.test(env.LOGIN_ID || '') && !!env.LOGIN_SECRET;
const pages = env => [env.SITE, ...String(env.ALSO || 'https://kaand2026.pages.dev/').split(' ')].map(x => new URL(x).href.split('#')[0]);
const go = to => new Response(null, { status: 302, headers: { Location: to, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
/* the two steps in the address bar. The page to go back to is a number from our own list, so nobody can be sent anywhere else */
export async function login(env, u, clean) {
  const q = k => u.searchParams.get(k) || '', back = u.origin + '/login/back', P = pages(env);
  if (u.pathname === '/login') {
    const h = q('h'), i = q('s'); if (!HEX.test(h) || !/^\d$/.test(i) || !P[i]) return null; const body = `${Date.now() + HOUR / 4}.${i}.${h}`;
    return go('https://www.instagram.com/oauth/authorize?' + new URLSearchParams({ client_id: env.LOGIN_ID, redirect_uri: back, response_type: 'code', scope: 'instagram_business_basic', state: `${body}.${await sign(env, 'state|' + body)}` }));
  }
  const [, body, end, i, h, mac] = q('state').match(/^((\d{13})\.(\d)\.([0-9a-f]{64}))\.([0-9a-f]{64})$/) || []; if (!body || !same(mac, await sign(env, 'state|' + body)) || !P[i]) return null; const say = x => go(`${P[i]}#ig=${x}`);
  if (+end < Date.now() || !q('code')) return say('no'); // too slow, or they said no
  try {
    const ask = async (url, how) => { const r = await fetch(url, { ...how, redirect: 'manual', signal: AbortSignal.timeout(12e3) }), o = await r.json().catch(() => ({})); if (!r.ok || o.error || o.error_type) throw Error(r.status); return o; };
    const o = await ask('https://api.instagram.com/oauth/access_token', { method: 'POST', body: new URLSearchParams({ client_id: env.LOGIN_ID, client_secret: env.LOGIN_SECRET, grant_type: 'authorization_code', redirect_uri: back, code: q('code').replace(/#_$/, '') }) }), token = (o.data?.[0] || o).access_token; if (!token) throw Error('token');
    const me = await ask('https://graph.instagram.com/v27.0/me?' + new URLSearchParams({ fields: 'user_id,username', access_token: token })), name = clean((me.data?.[0] || me).username); if (!name) throw Error('name');
    const pass = `${Date.now() + 12 * HOUR}.${h}.${name}`; return say(`${await sign(env, 'pass|' + pass)}.${pass}`);
  } catch (e) { console.log('login failed', parseInt(e?.message) || 0); return say('x'); } // a number only: a message could hold the token
}
/* the username a pass is for, or '' */
export async function holds(env, pass, nonce) {
  const [, mac, body, end, h] = String(pass).match(/^([0-9a-f]{64})\.((\d{13})\.([0-9a-f]{64})\.[a-z0-9._]{1,30})$/) || [];
  return ready(env) && body && /^[\w-]{32,64}$/.test(nonce || '') && same(mac, await sign(env, 'pass|' + body)) && +end > Date.now() && same(h, await print(nonce)) ? body.slice(79) : '';
}
