// Trying the sign-up on a real phone, away from the live site: one free Cloudflare Worker of its own, called kaand-try, with its own database. It serves this branch's page and this branch's helper.
// Google's login is the real one. Instagram is not: every username gets the same made-up friend, so nothing here needs the Instagram key or uses its hourly allowance.
// Open /go on its address. The page's files come from this branch on GitHub, or from the ones uploaded along with it (ASSETS). It needs one thing on Cloudflare: a D1 database bound as SEEN. Put it up with: npx wrangler deploy -c dev/tryout/wrangler.toml (README, Signing up). Take it away again with: npx wrangler delete -c dev/tryout/wrangler.toml
import helper, { seal } from '../../worker/index.js'; import { sample } from '../../docs/sample.js';
const FILES = 'https://raw.githubusercontent.com/samimbari/kaand/google-signup/docs', TYPE = { html: 'text/html', js: 'text/javascript', css: 'text/css', webmanifest: 'application/manifest+json', txt: 'text/plain', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' }, MINE = { GOOGLE_CLIENT_ID: '1097975767539-b5us4rf5r7d9m4e1u82g6bhc96c0mqpf.apps.googleusercontent.com', JOIN: 'on', JOINS: '20' };
const DOOR = 'only-for-trying-out-the-signup-page', ROUTES = /^\/(wrap|past|jokes|brands|did|seen|img|twin|pool|join)$/;
const friend = sample(7), posts = friend.media.map(m => ({ id: m.id, timestamp: m.t.replace(/\.\d+Z$/, '+0000'), media_type: m.type === 'reel' ? 'VIDEO' : m.type === 'album' ? 'CAROUSEL_ALBUM' : 'IMAGE', media_product_type: m.type === 'reel' ? 'REELS' : 'FEED', like_count: m.likes, comments_count: m.comments, caption: m.caption })).reverse(), real = globalThis.fetch;
const secs = p => Date.parse(p.timestamp.replace('+0000', 'Z')) / 1000, meta = q => { const n = k => +(new RegExp(`\\.${k}\\((\\d+)\\)`).exec(q)?.[1] || 0), name = /username\(([^)]*)\)/.exec(q)?.[1]; return Response.json({ business_discovery: { username: name, name: friend.me.name, followers_count: friend.me.followers, follows_count: 310, media_count: posts.length, biography: 'made-up friend', media: { data: posts.filter(p => secs(p) >= n('since') && secs(p) < n('until')).slice(0, n('limit')) } } }); };
globalThis.fetch = (u, o) => { const x = new URL(u?.url || u); return x.hostname === 'graph.facebook.com' ? Promise.resolve(meta(x.searchParams.get('fields') || '')) : real(u, o); };
/* a file of the page */
const file = async (req, env) => {
  if (env.ASSETS) return env.ASSETS.fetch(req); let p = new URL(req.url).pathname; if (p.endsWith('/')) p += 'index.html'; const kind = TYPE[/\.(\w+)$/.exec(p)?.[1]]; if (!kind || !/^(GET|HEAD)$/.test(req.method) || /%|\.\.|\/\//.test(p)) return new Response('Nothing here', { status: 404 });
  const r = await real(FILES + p, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 60, '300-599': 0 } } }); return r.ok ? new Response(r.body, { headers: { 'Content-Type': kind + (/^text|manifest/.test(kind) ? '; charset=utf-8' : ''), 'Cache-Control': 'public, max-age=60', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex' } }) : new Response('Nothing here', { status: 404 });
};
/* the helper's store, kept in the same small database */
const shelf = db => ({ async get(k, t) { const r = await db.prepare('SELECT v FROM shelf WHERE k = ?1').bind(k).first(); return r ? t === 'json' ? JSON.parse(r.v) : r.v : null; }, put: (k, v) => db.prepare('INSERT INTO shelf (k, v) VALUES (?1, ?2) ON CONFLICT DO UPDATE SET v = ?2').bind(k, String(v)).run(), delete: k => db.prepare('DELETE FROM shelf WHERE k = ?1').bind(k).run() });
let ready = null; const setUp = async env => { const db = env.SEEN; await db.prepare('CREATE TABLE IF NOT EXISTS shelf (k TEXT PRIMARY KEY, v TEXT)').run(); await db.batch([['secret', crypto.randomUUID() + crypto.randomUUID()], ['invite', await seal('invite', DOOR) + ' ' + Date.UTC(2027, 0, 31)]].map(x => db.prepare('INSERT INTO shelf (k, v) VALUES (?1, ?2) ON CONFLICT DO NOTHING').bind(...x))); return { WRAPS: shelf(db), IG_TOKEN: await shelf(db).get('secret'), IG_ID: '1' }; };
export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url); if (u.pathname === '/go') return new Response(null, { status: 302, headers: { Location: `/#k=${DOOR}`, 'Cache-Control': 'no-store' } });
    if (/^\/config\.js$/.test(u.pathname)) { const r = await file(req, env); return new Response((await r.text()).replace(/(TRY_SERVER = )'[^']*'/, `$1'${u.origin}'`), { headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-store' } }); }
    if (!ROUTES.test(u.pathname)) return file(req, env);
    const own = await (ready ||= setUp(env).catch(e => { ready = null; throw e; })), H = new Headers(req.headers); if (!H.has('Origin') && H.get('Sec-Fetch-Site') === 'same-origin') H.set('Origin', u.origin); // the page and the helper share an address here, and then browsers leave this out
    return helper.fetch(new Request(req, { headers: H }), { ...MINE, ...env, ...own, SITE: u.origin + '/', ALSO: u.origin }, ctx);
  }
};
