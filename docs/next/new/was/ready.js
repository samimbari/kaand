// Everything is fetched before the wrap opens, so a weak signal in the middle of it does no harm. Only the friend's own posts are a must. Anything else has a time limit, and the wrap goes on without it.
export const within = (job, ms, or = null) => Promise.race([Promise.resolve(job).catch(() => or), new Promise(r => setTimeout(r, ms, or))]), nap = ms => new Promise(r => setTimeout(r, ms));
/* asks again a few times, a little later each time, as long as the answer says that asking again may help */
export async function again(ask, worth, waits = [900, 2500, 5000]) { let r = await ask(); for (const ms of waits) { if (!worth(r)) break; await nap(ms); r = await ask(); } return r; }

/* what to call somebody: the name on their profile when it reads like a name, or else the username */
const TITLE = /^(dr|mr|mrs|ms|miss|md|mohd|mohammad|sk|sri|smt|er|ca|adv|prof)\.?\s+(?=\S)/i, NOT = /\b(official\w*|real|the|with|by|my|your|its|it’s|of|and|food\w*|eats?|travel\w*|wander\w*|vlog\w*|blog\w*|diar(y|ies)|photo\w*|studios?|creat\w+|make ?up|mua|artist\w*|art|fitness|fit|gym|page|shop|store|style\w*|fashion|kitchen|bakes?|bakery|life\w*|stor(y|ies)|world|queen|king|girls?|boys?|music|dance\w*|media|digital|content|reels?|memes?|brand|india|kolkata|mumbai|delhi|bangalore|club|house|home|decor|jewel\w*|boutique|salon|academy|classes|institute)\b/i;
export function called(me) {
  const whole = String(me.name || '').normalize('NFKC'); for (const part of whole.split(/[|•·:~,/()[\]–—✦★]| - /)) { let t = part.replace(/[^\p{L}\p{M}.'’\s-]/gu, ' ').replace(/\s+/g, ' ').trim(); t = t.replace(TITLE, ''); const W = t.split(' '); if (!/^\p{L}[\p{L}\p{M}'’.-]+$/u.test(W[0]) || W[0].length < 3 || W[0].length > 14 || W.length > 4 || NOT.test(t)) continue; return t === t.toUpperCase() || t === t.toLowerCase() ? t.toLowerCase().replace(/(^|\s)\p{L}/gu, c => c.toUpperCase()) : t; } return me.username;
}

/* keeps the pictures of a wrap on the phone as they came, small enough to hold, and unpacked only when their screen is near. tell(done, all) after each one. What didn't come after two tries is in lost */
export function stock() {
  const have = new Map, files = new Map, lost = new Set; const one = async u => { for (let k = 0; k < 2; k++) { const stop = new AbortController, t = setTimeout(() => stop.abort(), 15e3); try { const r = await fetch(u, { signal: stop.signal }); if (r.ok) { const b = await r.blob(); if (/^image\//.test(b.type) && b.size > 200) { files.set(u, b); return URL.createObjectURL(b); } } } catch { } finally { clearTimeout(t); } await nap(600); } return null; };
  return { lost, file: p => files.get(p.img), of: p => have.get(p.id) || p.img, async fill(posts, tell = () => { }) { const Q = posts.filter(p => p.img && !have.has(p.id) && !lost.has(p.id)), all = Q.length; let done = 0; tell(0, all); await Promise.all(Array.from({ length: 8 }, async () => { for (let p; (p = Q.shift());) { const u = await one(p.img); if (u) have.set(p.id, u); else lost.add(p.id); tell(++done, all, u); } })); } };
}
