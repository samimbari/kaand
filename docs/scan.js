// Reads food orders out of screenshots or a screen recording, on this device. Nothing is uploaded.
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], MN = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?', TM = "[\\s,]*(?:'?(20\\d\\d))?[\\s,|]*(?:at\\s*)?(\\d{1,2})[:.](\\d\\d)\\s*([ap])\\.?m";
const DM = RegExp('(\\d{1,2})(?:st|nd|rd|th)?\\s*' + MN + TM, 'i'), MD = RegExp(MN + '\\s*(\\d{1,2})(?:st|nd|rd|th)?' + TM, 'i');
export function when(s) {
  let m = s.match(DM), d, mo; if (m) [d, mo] = [m[1], m[2]]; else if ((m = s.match(MD))) [mo, d] = [m[1], m[2]]; else return null;
  const h = +m[4] % 12 + (/p/i.test(m[6]) ? 12 : 0), o = { mo: MONTHS.indexOf(mo.slice(0, 3).toLowerCase()), d: +d, h, mi: +m[5], y: m[3] ? +m[3] : null }; return o.d > 0 && o.d < 32 && o.mi < 60 && +m[4] < 13 ? o : null;
}
const NOISE = /^\W*(delivered|re-?order|rate|rated|rating|your (orders?|rating)|past orders|order placed|view (menu|details)|track|help|search|cancelled|orders?\b|food|instamart|dineout|you rated|poor|repeat)/i, DEAD = /\b(cancell?ed|refunded|rejected|payment failed)\b/i;
const letters = s => (s.match(/[a-z]/gi) || []).length, tidy = s => s.replace(/^[^a-z0-9]+|[^a-z0-9)!.]+$/gi, '').replace(/\s+(delivered|cancelled)\W*\w?$/i, '').replace(/\s+/g, ' ').trim();
const DISH = /^(?:.{0,6}?[\s\])|])?(\d{1,2})\s*[x×]\s+([a-z].{2,})$/i, DISH2 = /([^,()]{3,}?)\s*[(\[]\s*[x×]?\s*\d{1,2}\s*[)\]]/g;
/* one screen of text -> the orders on it. lines: [{ text, price }] where price was read separately */
const junk = l => NOISE.test(l.text) || letters(l.text) < 3 || (/\d[\d,]*\.\d\d\W*$/.test(l.text) && letters(l.text) < 9);
export function cards(lines) {
  const at = lines.map((l, i) => ({ i, w: when(l.text) })).filter(x => x.w), out = [];
  at.forEach(({ i, w }, n) => {
    let a = n ? at[n - 1].i + 1 : 0; while (a < i && junk(lines[a])) a++;
    const end = at[n + 1]?.i ?? lines.length; let b = i + 1; while (b < end && junk(lines[b])) b++;
    const top = lines.slice(a, i), menu = top.findIndex(l => /view menu/i.test(l.text)); if (!n && menu > 1) top.splice(0, menu - 2);
    const items = top.flatMap(l => { const m = l.text.match(DISH); return m ? [tidy(m[2])] : [...l.text.matchAll(DISH2)].map(x => tidy(x[1])); }).filter(x => letters(x) > 2);
    const own = [...lines.slice(a, b)], price = [...own].reverse().find(l => l.price)?.price || 0, name = top.find(l => !junk(l) && !DISH.test(l.text) && letters(l.text) > 1);
    out.push({ ...w, r: name ? tidy(name.text).slice(0, 60) : '', items, a: price, dead: own.some(l => DEAD.test(l.text)), first: !n });
  });
  return out;
}
/* the same order shows up in several frames, so every frame votes */
export function tally(year = 2026, today = new Date()) {
  const M = new Map(); let older = false; const day = o => o.mo * 31 + o.d, limit = today.getFullYear() === year ? today.getMonth() * 31 + today.getDate() : 999, vote = (m, k, n) => k && m.set(k, (m.get(k) || 0) + n), best = m => [...m].sort((a, b) => b[1] - a[1])[0]?.[0];
  return {
    add(list) {
      let last = null; const key = o => [o.mo, o.d, o.h, o.mi].join('-'), sure = list.findLastIndex(o => M.has(key(o))); for (const [i, o] of list.entries()) { // anything listed above a known 2026 order is newer than it
        const id = key(o); if (o.y && o.y !== year) continue; if (!o.y) { if (last !== null && day(o) > last + 45) older = true; last = day(o); if (day(o) > limit || (older && i > sure)) continue; }
        const e = M.get(id) || { ...o, R: new Map, A: new Map, I: new Map, n: 0, dead: 0 }; e.n++; if (o.dead) e.dead++; vote(e.R, o.r, o.first ? 1 : 3); vote(e.A, o.a, 1); vote(e.I, o.items.join('; '), (o.first ? 1 : 3) * o.items.length); M.set(id, e);
      } return M.size;
    },
    get count() { return M.size; },
    list: () => [...M.values()].filter(e => e.dead * 2 < e.n && best(e.R)).map(e => { const p = n => String(n).padStart(2, 0); return { d: `${year}-${p(e.mo + 1)}-${p(e.d)} ${p(e.h)}:${p(e.mi)}`, r: best(e.R).replace(/\|/g, ' '), items: (best(e.I) || 'Something tasty').replace(/\|/g, ' '), a: best(e.A) || 0 }; }).sort((a, b) => a.d < b.d ? 1 : -1)
  };
}
const id = o => o.d.length > 10 ? o.d.slice(0, 16) : o.d + '|' + o.r + '|' + o.a; // without a time, the place and price tell orders apart
export const blend = (old, add) => { const M = new Map(old.map(o => [id(o), o])); add.forEach(o => { const was = M.get(id(o)); M.set(id(o), was?.a ? { ...o, a: was.a } : o); }); return [...M.values()].sort((a, b) => a.d < b.d ? 1 : -1); };
export const toText = l => l.map(o => `${o.d} | ${o.r} | ${o.items} | ${o.a || ''}`).join('\n');
export const fromText = t => String(t || '').split('\n').map(l => l.replace(/^[\s*•`-]+/, '').split('|').map(x => x.trim())).filter(p => /^2026-\d\d-\d\d/.test(p[0]) && p[1]).map(p => ({ d: p[0], r: p[1], items: p[2] || '', a: Number(String(p[3] || '').replace(/[^\d.]/g, '')) || 0 }));

// ---- pictures ----
const W = 1100, canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
let ready = null, fail = () => { };
const engine = () => ready ||= (async () => { const T = (await import('./ocr/tesseract.esm.min.js')).default, at = new URL('./ocr/', import.meta.url).href.replace(/\/$/, ''); for (const f of ['worker.min.js', 'tesseract-core-simd-lstm.wasm.js', 'eng.traineddata.gz']) { const r = await fetch(`${at}/${f}`); if (!r.ok) throw Error(f); await r.arrayBuffer(); } // a failed download shows up here instead of hanging
  return Promise.race([new Promise((_, no) => { fail = no; }), T.createWorker('eng', 1, { errorHandler: e => fail(e), workerPath: at + '/worker.min.js', corePath: at + '/tesseract-core-simd-lstm.wasm.js', langPath: at, workerBlobURL: false })]); })().catch(e => { ready = null; throw e; });
let page = null; function clean(src, w, h) { // black text on white, whatever the theme. One canvas, reused, because iPhones run out of them
  const c = page ||= canvas(1, 1); c.width = W; c.height = Math.round(h * W / w); const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, c.width, c.height); const im = x.getImageData(0, 0, c.width, c.height), p = im.data; let s = 0, n = 0; for (let i = 0; i < p.length; i += 404) { s += p[i + 1]; n++; } const flip = s / n < 110;
  for (let i = 0; i < p.length; i += 4) { const v = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; p[i] = p[i + 1] = p[i + 2] = flip ? 255 - v : v; } x.putImageData(im, 0, 0); return c;
}
function digits(c, b) { // the picture of a price without its rupee sign, which the reader mistakes for a digit
  const x = c.getContext('2d', { willReadFrequently: true }), H = b.y1 - b.y0, y0 = Math.max(0, b.y0 - 2), h = Math.min(c.height - y0, H + 4), from = Math.max(0, Math.round(b.x0 - H * 2.2)), w = Math.min(c.width, b.x1 + 4) - from; if (w < 8 || h < 8) return null;
  const p = x.getImageData(from, y0, w, h).data, ink = Array.from({ length: w }, (_, i) => { for (let j = 0; j < h; j++) if (p[(j * w + i) * 4] < 165) return true; return false; }), runs = []; ink.forEach((on, i) => { if (on && !ink[i - 1]) runs.push([i, i]); if (on) runs.at(-1)[1] = i; });
  const G = []; runs.forEach((q, i) => { if (!i || q[0] - runs[i - 1][1] > H * .34) G.push([]); G.at(-1).push(q); }); while (G.length > 1 && G.at(-1).length < 2) G.pop(); const g = G.at(-1); if (!g || g.length < 2) return null; // drops a trailing arrow
  const x0 = from + Math.round((g[0][1] + g[1][0]) / 2), x1 = from + g.at(-1)[1] + 3, o = canvas(x1 - x0 + 40, h + 40), q = o.getContext('2d'); q.fillStyle = '#fff'; q.fillRect(0, 0, o.width, o.height); q.drawImage(c, x0, y0, x1 - x0, h, 20, 20, x1 - x0, h); return o;
}
const MONEY = /^[^\d\s]{0,2}[\d,]*\d(?:\.\d{1,2})?$/;
async function read(c) {
  const w = await engine(); await w.setParameters({ tessedit_pageseg_mode: '6', tessedit_char_whitelist: '' }); const r = await w.recognize(c, {}, { blocks: true, text: false }), L = (r.data.blocks || []).flatMap(b => b.paragraphs.flatMap(p => p.lines)).map(l => ({ text: l.words.map(v => v.text).join(' '), words: l.words })), todo = [];
  for (const l of L) { let v = [...l.words]; while (v.length && !/\d/.test(v.at(-1).text)) v.pop(); const z = v.at(-1), t = z?.text.replace(/[^\d.,]+$/, ''); if (z && MONEY.test(t) && !/[ap]m/i.test(z.text) && !(/:/.test(z.text)) && (v.length < 3 || /\.\d\d$/.test(t) || /delivered/i.test(l.text)) && !/^\d+\s*[x×]/i.test(l.text)) todo.push([l, z.bbox]); }
  if (todo.length) { await w.setParameters({ tessedit_pageseg_mode: '7', tessedit_char_whitelist: '0123456789.,' }); for (const [l, b] of todo) { const o = digits(c, b); if (!o) continue; const t = (await w.recognize(o)).data.text.replace(/\s/g, ''), m = t.replace(/,(?=\d{2,3}(?:\D|$))/g, '').match(/^\d+(?:\.\d{1,2})?/); if (m && +m[0] >= 10 && +m[0] < 50000) l.price = +m[0]; } }
  return cards(L);
}
const seek = (v, t) => new Promise(r => { const done = () => { v.removeEventListener('seeked', done); clearTimeout(z); r(); }, z = setTimeout(done, 3000); v.addEventListener('seeked', done); v.currentTime = t; });
const strip = (src, c) => { const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(src, 0, 0, 24, 240); const p = x.getImageData(0, 0, 24, 240).data; return Float32Array.from({ length: 240 * 24 }, (_, i) => p[i * 4 + 1]); };
function moved(a, b) { // how far the list scrolled between two frames, as a share of the screen
  let top = [1e9, 0]; for (let s = -150; s <= 200; s += 2) { let e = 0, n = 0; for (let y = 30; y < 215; y += 2) { const q = y + s; if (q < 30 || q > 214) continue; for (let i = 0; i < 24; i += 2) { e += Math.abs(b[y * 24 + i] - a[q * 24 + i]); n++; } } if (n > 150 && e / n < top[0]) top = [e / n, s]; } return top[0] > 14 ? 1 : Math.abs(top[1]) / 240;
}
/* files: screenshots and recordings. tick(share done, orders so far) */
export async function scan(files, tick, stop = () => false) {
  const T = tally(), L = [...files].sort((a, b) => a.lastModified - b.lastModified || a.name.localeCompare(b.name, 'en', { numeric: true })); tick(0, 0); await engine(); let bad = 0;
  for (let i = 0; i < L.length && !stop(); i++) {
    const f = L[i], url = URL.createObjectURL(f), part = q => tick((i + q) / L.length, T.count); try {
      if (/^video/.test(f.type) || /\.(mov|mp4|m4v|webm)$/i.test(f.name)) {
        const v = document.createElement('video'); v.muted = v.playsInline = true; v.preload = 'auto'; await new Promise((r, no) => { const z = setTimeout(() => no(Error('video')), 20000); v.onloadeddata = () => { clearTimeout(z); r(); }; v.onerror = () => { clearTimeout(z); no(Error('video')); }; v.src = url; v.load(); v.play().then(() => v.pause()).catch(() => { }); }); // iPhones only load a video once it plays
        const s = canvas(24, 240), D = v.duration, gap = Math.max(.25, D / 700); let last = null, held = null; const keep = canvas(W, Math.round(v.videoHeight * W / v.videoWidth)), kx = keep.getContext('2d'), look = async c => T.add(await read(clean(c, c.videoWidth || c.width, c.videoHeight || c.height))); for (let t = 0; t < D && !stop(); t += gap) {
          await seek(v, Math.min(t, D - .05)); const now = strip(v, s), far = last ? moved(last, now) : 1; if (far > .52 && held && last && moved(last, held.s) > .08) { await look(keep); last = held.s; part(t / D); if (moved(last, now) > .52) { await look(v); last = now; held = null; continue; } }
          else if (far > .52 || !last) { await look(v); last = now; held = null; part(t / D); continue; }
          held = { s: now }; kx.drawImage(v, 0, 0, keep.width, keep.height); part(t / D);
        } if (held && last && moved(last, held.s) > .03) await look(keep); v.removeAttribute('src'); v.load();
      } else { const im = new Image; im.src = url; await im.decode(); const tall = im.height / im.width, n = Math.max(1, Math.ceil((tall - .4) / 2)); for (let k = 0; k < n && !stop(); k++) { const h = Math.min(im.height, im.width * 2.4), y = n < 2 ? 0 : (im.height - h) * k / (n - 1), c = canvas(im.width, h); c.getContext('2d').drawImage(im, 0, -y); T.add(await read(clean(c, c.width, c.height))); part((k + 1) / n); } }
    } catch (e) { console.error(e); bad++; } URL.revokeObjectURL(url); part(1);
  }
  return { list: T.list(), bad };
}

// ---- Snapchat's Chat screen: a name, then a line like "Received · 2h · 124" with a flame ----
export function streaks(lines) {
  const out = []; lines.forEach((t, i) => { if (!i || !/(received|opened|delivered|new (snap|chat)|tap to|replay|screenshot|viewed|pending|sent)|(^|[^a-z0-9])\d{1,2}\s?[smhdw]([^a-z0-9]|$)/i.test(t)) return; const n = [...t.matchAll(/(?:^|[^\da-z])(\d{1,4})(?![\da-z:])/gi)].map(m => +m[1]).filter(x => x > 2).at(-1), who = tidy(lines[i - 1]).slice(0, 28); if (n && letters(who) > 1) out.push({ who, streak: n }); });
  return [...new Map(out.map(x => [x.who, x])).values()].sort((a, b) => b.streak - a.streak);
}
// ---- the phone's Screen Time page: minutes a day on Instagram ----
const span = s => { const h = s.match(/(\d{1,3})\s*h/i), m = s.match(/(\d{1,2})\s*m(?!on)/i); return h || m ? (h ? +h[1] * 60 : 0) + (m ? +m[1] : 0) : 0; };
export function minutes(lines) {
  const all = lines.join(' '), i = lines.findIndex(l => /insta\s?gram/i.test(l)), week = /\b(average|week|last 7 days)\b/i.test(all) && !/\b(today|yesterday)\b/i.test(all); let v = 0;
  if (i >= 0) v = span(lines[i].replace(/.*insta\s?gram/i, '')) || span(lines[i + 1] || ''); if (v) return Math.round(week || v > 960 ? v / 7 : v);
  const d = lines.findIndex(l => /daily average/i.test(l)); return d >= 0 ? span(lines[d].replace(/.*daily average/i, '')) || span(lines[d + 1] || '') || span(lines[d - 1] || '') : 0;
}
export async function screenTime(files, stop = () => false) {
  const w = await engine(); await w.setParameters({ tessedit_pageseg_mode: '6', tessedit_char_whitelist: '' }); for (const f of files) { if (stop()) return 0; const im = new Image, url = URL.createObjectURL(f); im.src = url; await im.decode(); const m = minutes((await w.recognize(clean(im, im.width, im.height))).data.text.split('\n').map(l => l.trim()).filter(Boolean)); URL.revokeObjectURL(url); if (m) return Math.min(m, 1200); } return 0;
}
export async function snapScreens(files, stop = () => false) {
  const w = await engine(), all = []; await w.setParameters({ tessedit_pageseg_mode: '6', tessedit_char_whitelist: '' }); for (const f of files) { if (stop()) return []; const im = new Image, url = URL.createObjectURL(f); im.src = url; await im.decode(); const c = canvas(im.width, im.height), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), p = d.data, dark = p[(20 * c.width + 20) * 4 + 1] < 110, bg = dark ? 0 : 255; for (let i = 0; i < p.length; i += 4) if (Math.max(p[i], p[i + 1], p[i + 2]) - Math.min(p[i], p[i + 1], p[i + 2]) > 45) p[i] = p[i + 1] = p[i + 2] = bg; x.putImageData(d, 0, 0); // emoji and avatars go, grey and black text stays
    all.push(...streaks((await w.recognize(clean(c, c.width, c.height))).data.text.split('\n').map(l => l.trim()).filter(Boolean))); URL.revokeObjectURL(url); }
  return [...new Map(all.map(x => [x.who, x])).values()].sort((a, b) => b.streak - a.streak).slice(0, 8);
}
