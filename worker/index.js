// Optional helper for a one-tap "Connect Instagram" button. GitHub Pages can't keep a secret, so this small Cloudflare Worker does that part.
// Settings: IG_APP_ID, SITE (e.g. https://name.github.io/kaand/), FRIENDS (usernames, commas), SPOTIFY_FRIENDS (up to five of them, plus you). Secret: IG_APP_SECRET.
const back = (env, h, set) => new Response(null, { status: 302, headers: { Location: env.SITE + '#' + new URLSearchParams(h), 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', ...(set && { 'Set-Cookie': set }) } });
const cookie = (v, age) => `st=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;
const get = async (u, o) => { const r = await fetch(u, o), j = await r.json().catch(() => ({})); if (!r.ok || j.error || j.error_type) throw new Error(j.error?.message || j.error_message || r.status); return j; };
export default {
  async fetch(req, env) {
    const u = new URL(req.url), redirect = u.origin + '/callback';
    if (u.pathname === '/login') {
      const st = crypto.randomUUID() + '.' + (u.searchParams.get('st') || '').replace(/[^\w-]/g, '').slice(0, 64); // ours, then the page's own
      return new Response(null, { status: 302, headers: { 'Set-Cookie': cookie(st, 600), Location: 'https://www.instagram.com/oauth/authorize?' + new URLSearchParams({ client_id: env.IG_APP_ID, redirect_uri: redirect, response_type: 'code', scope: 'instagram_business_basic,instagram_business_manage_comments', state: st }) } });
    }
    if (u.pathname === '/callback') {
      const st = (req.headers.get('Cookie') || '').match(/(?:^|; )st=([\w.-]+)/)?.[1], code = u.searchParams.get('code');
      const state = st?.split('.')[1] || ''; if (!code || !st || st !== u.searchParams.get('state')) return back(env, { igerror: 'login', state }, cookie('', 0));
      try {
        const r = await get('https://api.instagram.com/oauth/access_token', { method: 'POST', body: new URLSearchParams({ client_id: env.IG_APP_ID, client_secret: env.IG_APP_SECRET, grant_type: 'authorization_code', redirect_uri: redirect, code }) }), token = r.access_token || r.data?.[0]?.access_token;
        const me = await get('https://graph.instagram.com/me?' + new URLSearchParams({ fields: 'username', access_token: token })), names = k => (env[k] || '').toLowerCase().split(/[,\s@]+/).filter(Boolean), who = String(me.username).toLowerCase(), music = names('SPOTIFY_FRIENDS').includes(who);
        if (!music && !names('FRIENDS').includes(who)) return back(env, { igerror: 'friends', state }, cookie('', 0));
        return back(env, { ig: token, state, ...(music && { sp: 1 }) }, cookie('', 0)); // short-lived token, about an hour, in the part of the address that never reaches a server
      } catch (e) { console.log('login failed', e.message); return back(env, { igerror: 'login', state }, cookie('', 0)); }
    }
    if (u.pathname === '/img') { // only needed if Instagram's picture servers refuse to share with other sites
      const site = new URL(env.SITE).origin; let p; try { p = new URL(u.searchParams.get('u')); } catch { return new Response(null, { status: 400 }); }
      if (req.headers.get('Origin') !== site || p.protocol !== 'https:' || !/(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(p.hostname)) return new Response(null, { status: 403 });
      const r = await fetch(p, { redirect: 'manual' }), type = r.headers.get('Content-Type') || ''; if (!r.ok || !/^image\/(jpeg|png|webp)/.test(type)) return new Response(null, { status: 502 });
      return new Response(r.body, { headers: { 'Content-Type': type, 'Access-Control-Allow-Origin': site, Vary: 'Origin', 'Cache-Control': 'private, max-age=86400' } });
    }
    return new Response('Not found', { status: 404 });
  }
};
