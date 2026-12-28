// Signing up to Kaand with Google. One route, POST /join, in plain lines: what to do, then what it needs. It is off until the setting JOIN is exactly on.
// Google proves which Google account somebody has, and nothing about Instagram. So a username that was typed is never kept with an account. The one way it gets there is a code in that profile's own bio (code and check below), and that part stays off until PROVE is exactly bio.
// What is kept, in the free D1 database bound as SEEN: people (a fingerprint of Google's account number, name, email, the day, and a username once proven), people_keys (fingerprints of the keys of signed-in browsers, 60 days), people_codes (a bio code's fingerprint, 15 minutes), people_used and people_tries (so nothing works twice or without end, a day). No picture, no Google key, no address.
// The way in: start gives a number for one browser, good for ten minutes and signed here. Google puts that number in its answer (nonce). in takes the answer once, with the secret that only that browser has. So an answer that is forged, old, meant for another app, taken from another browser or sent twice opens nothing.
// Settings: JOIN, PROVE, JOINS (new accounts a day, 300 if left out).
const MIN = 6e4, HOUR = 36e5, DAY = 864e5, WAY = 10 * MIN, CARRY = HOUR, STAY = 60 * DAY, CODE = 15 * MIN, LOOKS = 6, PHONES = 5, ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
const TABLES = ['people (id TEXT PRIMARY KEY, name TEXT, mail TEXT, at INTEGER, ig TEXT UNIQUE, igat INTEGER)', 'people_keys (h TEXT PRIMARY KEY, id TEXT, until INTEGER)', 'people_codes (id TEXT PRIMARY KEY, name TEXT, mark TEXT, until INTEGER, tries INTEGER)', 'people_used (h TEXT PRIMARY KEY, t INTEGER)', 'people_tries (who TEXT, t INTEGER)'].map(t => 'CREATE TABLE IF NOT EXISTS ' + t);
const WORD = /^[\w-]{43}$/, tidy = (x, n) => [...String(x ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, n).join('').trim();
const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), random = n => b64(crypto.getRandomValues(new Uint8Array(n)));
const code = () => { let c = ''; while (c.length < 8) for (const x of crypto.getRandomValues(new Uint8Array(16))) if (x < 248 && c.length < 8) c += ABC[x % 31]; return c; }; // every letter equally likely: 850 billion codes, six looks
/* tools: what index.js already has. claims reads a Google login and gives null unless Google really made it for this app */
export function joiner({ claims, hash, hmac, same, spot, fail, sql, holder, unlock, username, bio }) {
  let made = null; const table = env => made ||= env.SEEN.batch(TABLES.map(x => env.SEEN.prepare(x))).catch(e => { made = null; throw e; });
  const tally = async (env, who, most, span) => (await sql(env, 'INSERT INTO people_tries (who, t) SELECT ?1, ?2 WHERE (SELECT COUNT(*) FROM people_tries WHERE who = ?1 AND t > ?3) < ?4 RETURNING t', who, Date.now(), Date.now() - span, most)).length > 0; // counted in one step, so many at once don't slip through
  const sign = (env, ...x) => hmac('join' + env.IG_TOKEN, x.join('|')), mark = key => hash('kaand people|' + key), view = p => ({ name: p.name, mail: p.mail, at: p.at, ig: p.ig || null });
  const mine = async (env, key) => { const [p] = WORD.test(key || '') ? await sql(env, 'SELECT p.* FROM people_keys k JOIN people p ON p.id = k.id WHERE k.h = ?1 AND k.until > ?2', await mark(key), Date.now()) : []; if (!p) throw fail('key'); return p; };
  /* who may make a new account: somebody with a wrap open, with the invite link, with the owner's test link, or with the hour-long pass that one of these got */
  const door = async (env, kind, key, ip) => {
    if (kind === 'none') return false; if (kind === 'ticket') { if (await holder(env, key)) return true; throw fail('key'); }
    if (kind === 'pass') { const [, end, s] = /^(\d{13})\.([0-9a-f]{64})$/.exec(key || '') || []; if (end && +end > Date.now() && same(s, await sign(env, 'pass', end))) return true; throw fail('key'); }
    if (kind === 'x-invite' || kind === 'x-test') { await unlock(env, kind === 'x-invite' ? 'invite' : env.CODE_CHECK === 'off' ? 'test' : 'off', key || '', ip); return true; } throw fail('no');
  };
  const DO = {
    async start(env, ip, [secret, kind, key]) { if (!WORD.test(secret || '')) throw fail('no'); const g = +await door(env, kind, key, ip), r = random(16), end = Date.now() + WAY; return { nonce: `${r}.${end}.${g}.${await sign(env, 'way', r, end, g, await hash(secret))}` }; },
    async carry(env, ip, [kind, key]) { /* a pass can't get another pass */ if (kind === 'pass' || !await door(env, kind, key, ip)) throw fail('key'); const end = Date.now() + CARRY; return { pass: `${end}.${await sign(env, 'pass', end)}`, until: end }; },
    async in(env, ip, [secret, proof]) {
      const c = WORD.test(secret || '') && await claims(env, proof), [, r, end, g, s] = /^([\w-]{22})\.(\d{13})\.([01])\.([0-9a-f]{64})$/.exec(typeof c?.nonce === 'string' ? c.nonce : '') || []; if (!r || typeof c.sub !== 'string' || !/^[\x21-\x7e]{1,255}$/.test(c.sub) || !(+end > Date.now()) || !same(s, await sign(env, 'way', r, end, g, await hash(secret)))) throw fail('login');
      if (!(await sql(env, 'INSERT INTO people_used (h, t) VALUES (?1, ?2) ON CONFLICT DO NOTHING RETURNING t', await mark(r), Date.now())).length) throw fail('login'); // once only
      const id = await hash('kaand google|' + c.sub), now = Date.now(), name = tidy(c.name || c.given_name, 80), mail = tidy(c.email, 254), had = (await sql(env, 'UPDATE people SET name = ?2, mail = ?3 WHERE id = ?1 RETURNING id', id, name, mail)).length > 0;
      if (!had) { if (g !== '1') throw fail('invite'); if (!await tally(env, 'all', +env.JOINS || 300, DAY)) throw fail('full'); await sql(env, 'INSERT INTO people (id, name, mail, at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT DO NOTHING', id, name, mail, now); }
      const key = random(32); await env.SEEN.batch([['INSERT INTO people_keys (h, id, until) VALUES (?1, ?2, ?3)', await mark(key), id, now + STAY], ['DELETE FROM people_keys WHERE id = ?1 AND h NOT IN (SELECT h FROM people_keys WHERE id = ?1 ORDER BY until DESC, h LIMIT ?2)', id, PHONES]].map(([q, ...a]) => env.SEEN.prepare(q).bind(...a)));
      return { key, fresh: !had, me: view(await mine(env, key)) };
    },
    me: async (env, ip, [key]) => ({ me: view(await mine(env, key)) }),
    async out(env, ip, [key]) { if (WORD.test(key || '')) await sql(env, 'DELETE FROM people_keys WHERE h = ?1', await mark(key)); return { ok: true }; },
    async delete(env, ip, [key]) { const { id } = await mine(env, key); await env.SEEN.batch(['people_keys', 'people_codes', 'people'].map(t => env.SEEN.prepare(`DELETE FROM ${t} WHERE id = ?1`).bind(id))); return { ok: true }; },
    /* is that Instagram profile theirs? A code for this account alone goes into the profile's own bio, where only its owner can write. The username that is kept is the one Instagram gives back */
    async code(env, ip, [key, typed]) {
      if (env.PROVE !== 'bio') throw fail('off'); const { id } = await mine(env, key), name = username(typed); if (!name) throw fail('name'); if (!await tally(env, 'c:' + id, 5, HOUR)) throw fail('slow'); const c = code(), until = Date.now() + CODE;
      await sql(env, 'INSERT INTO people_codes (id, name, mark, until, tries) VALUES (?1, ?2, ?3, ?4, 0) ON CONFLICT DO UPDATE SET name = ?2, mark = ?3, until = ?4, tries = 0', id, name, await hash(`kaand code|${id}|${name}|${c}`), until); return { code: 'kaand-' + c, name, until };
    },
    async check(env, ip, [key]) {
      if (env.PROVE !== 'bio') throw fail('off'); const { id } = await mine(env, key), now = Date.now(), [row] = await sql(env, 'UPDATE people_codes SET tries = tries + 1 WHERE id = ?1 AND until > ?2 AND tries < ?3 RETURNING name, mark, tries', id, now, LOOKS); if (!row) throw fail('old');
      const b = await bio(env, row.name), name = String(b.username || '').toLowerCase(); if (name !== row.name) throw fail('personal'); let hit = false; for (const [, c] of [...String(b.biography || '').toLowerCase().matchAll(/kaand-([a-z0-9]{8})(?![a-z0-9])/g)].slice(0, 5)) if (same(await hash(`kaand code|${id}|${name}|${c}`), row.mark)) hit = true;
      if (!hit) return { found: false, left: LOOKS - row.tries }; if (!(await sql(env, 'DELETE FROM people_codes WHERE id = ?1 AND mark = ?2 RETURNING id', id, row.mark)).length) throw fail('old');
      await env.SEEN.batch([env.SEEN.prepare('UPDATE people SET ig = NULL, igat = NULL WHERE ig = ?1').bind(name), env.SEEN.prepare('UPDATE people SET ig = ?2, igat = ?3 WHERE id = ?1').bind(id, name, now)]); return { found: true, me: view(await mine(env, key)) }; // whoever can write in the bio now is the owner now
    }
  };
  return {
    async join(env, text, ip) {
      if (env.JOIN !== 'on' || !env.SEEN || !env.IG_TOKEN || !env.GOOGLE_CLIENT_ID) throw fail('off'); const [what, ...a] = String(text).split('\n'); if (!Object.hasOwn(DO, what)) throw fail('no'); await table(env);
      if (!await tally(env, 'v:' + (await hmac('visitor' + env.IG_TOKEN, spot(ip))).slice(0, 12), 240, HOUR)) throw fail('slow'); return DO[what](env, ip, a); // high, because a phone company puts many phones behind one address
    },
    /* for the owner's page */
    async list(env) { if (env.JOIN !== 'on') return null; await table(env); return (await sql(env, 'SELECT name, mail, at, ig FROM people ORDER BY at DESC LIMIT 2000')).map(view); },
    async sweep(env) { if (env.JOIN !== 'on' || !env.SEEN) return; await table(env); const now = Date.now(); await env.SEEN.batch([['people_keys', 'until', now], ['people_codes', 'until', now], ['people_used', 't', now - HOUR], ['people_tries', 't', now - DAY]].map(([t, c, x]) => env.SEEN.prepare(`DELETE FROM ${t} WHERE ${c} < ?1`).bind(x))); }
  };
}
export const STATUS = { off: 403, no: 400, name: 400, login: 401, key: 401, invite: 403, old: 410, personal: 404, slow: 429, full: 429, locked: 429, busy: 429 };
