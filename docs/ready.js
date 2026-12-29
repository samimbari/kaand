// Everything is fetched before the wrap opens, so a weak signal in the middle of it does no harm. Only the friend's own posts are a must. Anything else has a time limit, and the wrap goes on without it.
export const within = (job, ms, or = null) => Promise.race([Promise.resolve(job).catch(() => or), new Promise(r => setTimeout(r, ms, or))]), nap = ms => new Promise(r => setTimeout(r, ms));
/* asks again a few times, a little later each time, as long as the answer says that asking again may help */
export async function again(ask, worth, waits = [900, 2500, 5000]) { let r = await ask(); for (const ms of waits) { if (!worth(r)) break; await nap(ms); r = await ask(); } return r; }

/* what to call somebody: the name on their profile when it reads like a name, or else the username */
const TITLE = /^(dr|mr|mrs|ms|miss|md|mohd|mohammad|sk|sri|smt|er|ca|adv|prof)\.?\s+(?=\S)/i, NOT = /\b(official\w*|real|the|with|by|my|your|its|it’s|of|and|food\w*|eats?|travel\w*|wander\w*|vlog\w*|blog\w*|diar(y|ies)|photo\w*|studios?|creat\w+|make ?up|mua|artist\w*|art|fitness|fit|gym|page|shop|store|style\w*|fashion|kitchen|bakes?|bakery|life\w*|stor(y|ies)|world|queen|king|girls?|boys?|music|dance\w*|media|digital|content|reels?|memes?|brand|india|kolkata|mumbai|delhi|bangalore|club|house|home|decor|jewel\w*|boutique|salon|academy|classes|institute)\b/i;
export function called(me) {
  const whole = String(me.name || '').normalize('NFKC'); for (const part of whole.split(/[|•·:~,/()[\]–—✦★]| - /)) { let t = part.replace(/[^\p{L}\p{M}.'’\s-]/gu, ' ').replace(/\s+/g, ' ').trim(); t = t.replace(TITLE, ''); const W = t.split(' '); if (!/^\p{L}[\p{L}\p{M}'’.-]+$/u.test(W[0]) || W[0].length < 3 || W[0].length > 14 || W.length > 4 || NOT.test(t)) continue; return t === t.toUpperCase() || t === t.toLowerCase() ? t.toLowerCase().replace(/(^|\s)\p{L}/gu, c => c.toUpperCase()) : t; } return me.username;
}

/* The photos of a wrap, kept on the phone as the small files they came as, and unpacked only when their screen is near (pictures() in app.js).
   want(list) gives them all at once, in the order they are needed. Each one is waiting, coming, here or failed. A photo is tried three times, and a failed one again later when its card comes near.
   No wrap has more than MOST photos, spares included, and no more than ASKS requests go out (with the friend's own picture and a twin's that stays under a hundred), whatever the cards want and however bad the line is. */
export const MOST = 80, ASKS = 95, SPARE = 8, BEFORE = 8, DURING = 2;
export function stock({ most = MOST, asks = ASKS, limit = 15e3, naps = [500, 1500], probe = 3000 } = {}) {
  const all = new Map; let queue = [], busy = 0, sent = 0, wide = BEFORE, bad = 0, down = 0, t = 0, t0 = 0, quiet = () => false, news = () => { };
  const add = p => { let e = all.get(p.id); if (e || !p.img || all.size >= most) return e; e = { id: p.id, img: p.img, state: 'waiting', left: 1 + naps.length, wait: [] }; all.set(p.id, e); queue.push(e); return e; };
  const end = (e, state) => { e.state = state; e.wait.splice(0).forEach(ok => ok(e.url || null)); news(e.id, state); };
  const fetch1 = async u => { const stop = new AbortController, t = setTimeout(() => stop.abort(), limit); try { const r = await fetch(u, { signal: stop.signal }); if (!r.ok) return null; const b = await r.blob(); return /^image\//.test(b.type) && b.size > 200 ? b : null; } catch { return null; } finally { clearTimeout(t); } };
  const later = ms => { clearTimeout(t); t = setTimeout(pump, ms); };
  async function load(e) {
    e.state = 'coming'; e.left--; busy++; sent++; const b = await fetch1(e.img); busy--;
    if (b) { bad = 0; down = 0; e.file = b; e.url = URL.createObjectURL(b); end(e, 'here'); }
    else { if (++bad > 5) down = Math.min(6e4, down * 2 || probe); /* six in a row: the line is gone, so only one at a time asks whether it is back */ if (e.left > 0) { e.state = 'waiting'; e.due = Date.now() + naps[naps.length - e.left]; queue.unshift(e); } else { e.at = Date.now(); end(e, 'failed'); } }
    pump();
  }
  function pump() {
    if (sent >= asks) { queue.splice(0).forEach(e => end(e, 'failed')); return; }
    if (!queue.length) return; if (quiet()) return later(250); if (down) { if (!busy && !t0) { t0 = setTimeout(() => { t0 = 0; const e = queue.shift(); if (e && sent < asks) load(e); }, down); } return; }
    while (busy < wide && sent < asks) { const i = queue.findIndex(e => !(e.due > Date.now())); if (i < 0) { if (queue.length) later(Math.max(20, Math.min(...queue.map(e => e.due)) - Date.now())); return; } load(queue.splice(i, 1)[0]); }
  }
  return {
    get sent() { return sent; }, get busy() { return busy > 0 || queue.length > 0; }, knows: p => all.has(p.id), state: p => all.get(p.id)?.state || '', file: p => all.get(p.id)?.file, of: p => all.get(p.id)?.url || p.img,
    /* the photos in the order they are needed. Asked again with another order, only the order changes */
    want(list) { const at = new Map; list.forEach((p, i) => { if (add(p)) at.set(p.id, i); }); queue.sort((a, b) => (at.get(a.id) ?? 1e9) - (at.get(b.id) ?? 1e9)); pump(); },
    /* one photo, now: it goes first. The answer is its address on the phone, or null */
    get(p) { const e = add(p); if (!e) return Promise.resolve(null); if (e.state === 'here') return Promise.resolve(e.url); if (e.state === 'failed') { if (sent >= asks || Date.now() - e.at < 4000) return Promise.resolve(null); e.left = 1; e.due = 0; e.state = 'waiting'; queue.push(e); } const i = queue.indexOf(e); if (i > 0) { queue.splice(i, 1); queue.unshift(e); } const w = new Promise(ok => e.wait.push(ok)); pump(); return w; },
    /* how many come at the same time, and when none may: while a reel loads */
    pace(n, hush) { wide = n; if (hush) quiet = hush; pump(); }, on(f) { news = f; }
  };
}
/* waits until test() is true, or ms are over. True when it was in time */
export async function until(test, ms, step = 60) { const end = Date.now() + ms; while (!test()) { if (Date.now() >= end) return false; await nap(Math.min(step, Math.max(1, end - Date.now()))); } return true; }
