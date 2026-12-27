// The wrap as one long scroll. Every piece of a screen is a small picture of its own that only moves and fades, so the phone's graphics chip does the work and the scroll stays smooth.
// Behind the screens lies one sky for each chapter. They melt into each other and drift a little with the finger.
import { NAME } from './name.js?v=16';
import { plan, paint, seconds, sky, grain, cv, ease, EASE, MOVES, THEMES } from './cards.js?v=16';
import { tube, songScreen } from './tube.js?v=16';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const BAR = 56; // room for the buttons at the bottom
/* a big enough picture without cutting any words: Instagram's own bars need empty space at the top and bottom of a card, a screen doesn't */
export const size = (w, h) => Math.min(Math.max(w / 1080, h / 1920), (h - BAR) / 1440, w / 984);
export const lift = (h, k) => Math.max(Math.min(0, h - 1920 * k), Math.min(Math.max(0, (h - 1920 * k) / 2), (h - BAR) / 2 - 880 * k)); // where the card's top goes, so the words sit in the middle of what is left above the buttons
/* where a layer stands on its card, in percent, and how it comes in. All of it is position, size and strength, nothing a browser has to lay out again */
export const place = l => `left:${l.x / 10.8}%;top:${l.y / 19.2}%;width:${l.w / 10.8}%;height:${l.h / 19.2}%;transform-origin:${(l.cx - l.x) / l.w * 100}% ${(l.cy - l.y) / l.h * 100}%`;
const shift = (l, dy, s = 1, r = 0) => `translate3d(0,${dy / l.h * 100}%,0) rotate(${r}rad) scale(${s})`;
export function entrance(l) { const [dy, s, dur] = MOVES[l.kind] || MOVES.still, d = l.kind === 'slide' ? l.dur : dur; if (l.out) { const end = l.out + l.gone, at = t => (t - l.at) / (end - l.at); return [[{ opacity: 0, easing: EASE }, { opacity: 1, offset: at(l.at + d) }, { opacity: 1, offset: Math.max(at(l.at + d), at(l.out)), easing: 'ease-in-out' }, { opacity: 0 }], { duration: (end - l.at) * 1000, delay: l.at * 1000, fill: 'both' }]; } return [[{ opacity: 0, transform: shift(l, dy, s) }, { opacity: 1, transform: shift(l, 0) }], { duration: d * 1000, delay: l.at * 1000, easing: EASE, fill: 'both' }]; }
const NOTE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="w" d="M16.5 9a4 4 0 010 6"/><path class="n" d="M3 3l18 18"/></svg>';
const screen = (card, i) => `<section data-i="${i}" aria-label="${esc(card.alt)}"><div class="pin"><p class="read">${esc(card.alt)}</p></div></section>`;

export const question = it => `<div class="qin"><p>${it.kind === 'guess' ? 'Guess first' : 'Be honest'}</p><h2 tabindex="-1">${esc(it.q)}</h2><div class="opts ${it.kind}${it.opts[0][3] ? ' pics' : ''}">${it.opts.map((o, j) => `<button data-o="${j}">${o[3] ? `<img src="${o[3]}" alt="">` : ''}<span>${esc(o[0])}</span></button>`).join('')}</div>${it.kind === 'multi' ? '<button class="go" data-p="done">Done</button>' : ''}<div class="tell" role="status"></div></div>`;
export const reveal = (root, it, j) => { const right = it.kind === 'guess' ? !!it.opts[j][1] : null; root.querySelectorAll('.opts button').forEach((b, k) => { if (it.kind === 'guess' ? it.opts[k][1] : k === j) b.className = 'yes'; else if (it.kind === 'guess' && k === j) b.className = 'no'; }); if (it.kind === 'guess') root.querySelector('.tell').textContent = (right ? 'Correct. ' : 'Nope. ') + it.tell; return right; };

/* art brings the pictures: art.ahead(cards) asks for the next few, art.has(card) says whether a card's own are here, art.news is called when one arrives */
export function scroll(items, cards, { answer, end, open, art, sound }) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, el = document.createElement('div'), before = document.activeElement; el.className = 'film'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Your ' + NAME + ' 2026');
  const spot = items.findIndex(i => i.kind === 'song'), song = spot < 0 ? null : { it: { ...items[spot], done: true }, card: null }; items = items.filter(i => i.kind !== 'song');
  const S = items.map(it => ({ it, card: it.kind === 'card' ? cards.find(c => c.id === it.id) : null }));
  el.innerHTML = `<div class="skies" aria-hidden="true"></div><div class="roll" tabindex="0">${S.map(({ it, card }, i) => card ? screen(card, i) : `<section class="q" data-i="${i}">${question(it)}</section>`).join('')}<section class="q last"><div class="qin"><h2>That was your 2026</h2><button class="go" data-p="end">See and share all cards</button></div></section></div><i class="line" aria-hidden="true"></i><button class="hint" data-p="next" aria-label="Next"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button><button class="ic x" data-p="close" aria-label="Close">×</button>${sound?.has ? `<button class="ic mute${sound.muted ? ' off' : ''}" data-p="mute" aria-label="Mute the song" aria-pressed="${sound.muted}">${NOTE}</button>` : ''}<button class="share" data-p="share">Share</button>`;
  document.body.append(el); document.documentElement.classList.add('still'); const $ = q => el.querySelector(q), box = $('.roll'), line = $('.line'); let secs = [...el.querySelectorAll('section')]; S.forEach((x, i) => { x.el = secs[i]; if (x.it.pics) x.it.fresh = () => { if (!x.it.done) x.el.innerHTML = question(x.it); }; });
  let V = 1, X = 1, K = 1, now = -1, raf = 0, moved = 0, alive = true, todo = 0; const counts = new Set;

  /* the skies: small pictures, stretched. The one of the chapter you are in shows, the others wait unseen */
  const skies = new Map; const paintSkies = () => { let last = 'open'; S.forEach((x, i) => { last = x.sky = x.card?.sky || last; let k = skies.get(last); if (!k) { const c = cv(135, 240); sky(c.getContext('2d'), last, 135, 240, false); $('.skies').append(c); skies.set(last, k = { c, on: false }); } k.from = Math.min(k.from ?? i, i); k.to = Math.max(k.to ?? i, i); }); }; paintSkies();
  if (!$('.grain')) { const g = document.createElement('i'); g.className = 'grain'; g.style.backgroundImage = `url(${grain().toDataURL()})`; $('.skies').append(g); }
  const drift = at => { const name = S[Math.min(S.length - 1, Math.max(0, Math.round(at)))].sky; for (const [n, k] of skies) { const on = n === name; if (on !== k.on) { k.on = on; k.c.classList.toggle('on', on); } if (on && !calm) k.c.style.transform = `translate3d(0,${((Math.min(1, Math.max(0, (at - k.from) / Math.max(1, k.to - k.from))) - .5) * -7).toFixed(2)}%,0)`; } };

  /* building a screen: first its plan, then its layers, one by one while nothing moves, so no single moment gets long */
  const drop = x => { x.anims?.forEach(a => a.cancel()); x.L?.forEach(l => { counts.delete(l); if (l.c) l.c.width = 0; }); x.body?.remove(); x.L = x.body = x.anims = null; x.on = false; clearTimeout(x.t); };
  const fine = () => Math.min(1, K * (window.devicePixelRatio || 1));
  function step(x) { // one bit of work. True when the screen is ready
    if (!x.L) { x.L = plan(x.card, true); x.body = document.createElement('div'); x.body.className = 'card'; x.body.setAttribute('aria-hidden', 'true'); fitBody(x); x.el.firstElementChild.append(x.body); return false; }
    const l = x.L.find(l => !l.c); if (!l) return true; paint(l, fine()); l.c.style.cssText = place(l); x.body.append(l.c); return !x.L.some(l => !l.c);
  }
  const whole = x => { while (!step(x)); }, fitBody = x => { if (x.body) x.body.style.cssText = `width:${1080 * K}px;height:${1920 * K}px;top:${lift(V, K)}px;left:${(X - 1080 * K) / 2}px`; };
  const soon = () => { const L = [now, now + 1, now + 2, now - 1].map(i => S[i]).filter(x => x?.card && !(x.L && x.L.every(l => l.c))); return L.find(x => art.has(x.card) || x.L) || null; };
  function work() { todo = 0; if (!alive) return; const t = performance.now(); if (t - moved < 120) { todo = requestAnimationFrame(work); return; } let x; while ((x = soon()) && performance.now() - t < 4) step(x); if (x) todo = requestAnimationFrame(work); }
  const later = () => { todo ||= requestAnimationFrame(work); };

  const rest = (l, x) => { const hide = l.out || l.kind === 'thap' && !x.pat || l.kind === 'ask' && x.pat, s = l.c.style; s.opacity = hide ? 0 : 1; s.transform = l.kind === 'lid' && x.lid ? shift(l, -230, 1, -.3) : ''; }; // how a layer stands once it has come in
  function start(x) {
    if (x.on) return; whole(x); x.on = true; const first = !x.seen && !calm; x.seen = true;
    if (!first) { x.L.forEach(l => rest(l, x)); x.came = true; return ui(); }
    x.anims = x.L.filter(l => l.kind !== 'thap').map(l => { const a = l.c.animate(...entrance(l)); a.onfinish = () => { rest(l, x); a.cancel(); }; if (l.count) { l.from = performance.now() + l.at * 1000; l.count(l.g, 0); counts.add(l); } return a; }); if (counts.size) wake();
    const long = seconds(x.L); x.t = setTimeout(() => { x.came = true; ui(); if (x.want) pat(x); }, Math.min(2, long) * 1000); // long ones don't hold anyone back
  }
  const ready = x => !x.card || x.on || calm || art.has(x.card) || performance.now() - (x.since ||= performance.now()) > 1800; // the picture first, but not for ever

  function ui() { const here = S[now], end = now >= S.length, c = here?.card; $('.share').hidden = end || !c || c.tease || c.own || !here.came; $('.hint').hidden = end || (c ? !here.came : !here.it.done); el.style.setProperty('--ac', c ? THEMES[c.theme][2] : THEMES.dark[2]); }
  function draw(n) {
    raf = 0; if (!alive) return; const top = box.scrollTop / V, still = n - moved > 160, i = Math.round(top); let busy = !still;
    if (i !== now) { now = i; ui(); sound?.at(i, S[i] === song ? { own: true } : S[i]?.card); art.ahead(S.slice(Math.max(0, now), now + 6).map(x => x.card).filter(Boolean)); S.forEach((x, j) => { if (x.L && Math.abs(j - now) > 2) drop(x); }); later(); }
    for (const j of new Set([Math.floor(top), Math.ceil(top)])) { const x = S[j]; if (!x?.card || x.on) continue; if (1 - Math.abs(j - top) > .35) { if (ready(x)) start(x); else busy = true; } }
    line.style.transform = `scaleX(${Math.min(1, top / Math.max(1, secs.length - 1))})`; drift(top); if (still) tune(top); else if (song?.near) tune(top);
    for (const l of counts) { const v = Math.min(1, Math.max(0, (performance.now() - l.from) / 1100)); if (l.v !== v) { l.v = v; l.count(l.g, ease(v)); } if (v >= 1) counts.delete(l); } if (busy || counts.size) wake();
  }
  const wake = () => { raf ||= requestAnimationFrame(draw); }, go = i => box.scrollTo({ top: Math.min(secs.length - 1, i) * V, behavior: calm ? 'auto' : 'smooth' });
  const measure = () => { const at = now, w = box.clientWidth, h = box.clientHeight, within = V > 1 ? box.scrollTop / V - at : 0; if (w === X && h === V) return; const turned = V > 1; X = w; V = h; K = size(X, V); el.style.setProperty('--v', V + 'px'); S.forEach(fitBody); if (turned) box.scrollTop = (at + within) * V; wake(); }; // turning the phone, or the browser's bars moving, keeps the same card
  box.addEventListener('scroll', () => { moved = performance.now(); wake(); }, { passive: true }); const ro = new ResizeObserver(measure); ro.observe(box);
  function close(done) { alive = false; if (vid) vid.off(); sound?.close(); art.news = null; cancelAnimationFrame(raf); cancelAnimationFrame(todo); ro.disconnect(); removeEventListener('keydown', key); document.documentElement.classList.remove('still'); S.forEach(drop); el.remove(); before?.focus?.({ preventScroll: true }); end(done); }
  const key = e => { if (el.inert || document.querySelector('.player')) return; if (e.key === 'Escape') close(false); else if (e.key === 'Tab') { const f = [...el.querySelectorAll('button, .vid iframe')].filter(b => b.offsetParent && !b.hidden && (!b.closest('section') || b.closest('section') === secs[now] || b.closest('.last'))), a = f.indexOf(document.activeElement); e.preventDefault(); f.at(e.shiftKey ? (a < 0 ? -1 : a - 1) : (a + 1) % f.length)?.focus(); } }; addEventListener('keydown', key);

  /* the two screens that answer a tap */
  const layer = (x, kind) => x.L?.find(l => l.kind === kind), run = (l, frames, ms, done) => { if (!l) return done?.(); const a = l.c.animate(frames, { duration: calm ? 1 : ms, easing: 'ease-in-out', fill: 'both' }); a.onfinish = () => { done?.(); a.cancel(); }; };
  function pat(x) { if (!x.came) { x.want = true; return; } if (x.busy) return; x.busy = true; const h = layer(x, 'hand'), t = layer(x, 'thap'), q = layer(x, 'ask'), first = !x.pat; x.pat = true; try { navigator.vibrate?.([30, 330, 45]); } catch { } run(h, [0, -90, 0, -90, 0].map((d, i) => ({ transform: shift(h, d, 1, i % 2 ? -.12 : 0) })), 900, () => { x.busy = false; }); if (!first) return; if (t) run(t, [{ opacity: 0 }, { opacity: 1 }], 320, () => rest(t, x)); if (q) run(q, [{ opacity: 1 }, { opacity: 0 }], 240, () => rest(q, x)); }
  function unbox(x, i) { if (x.lid || !x.on) return; x.lid = true; const l = layer(x, 'lid'); if (l) run(l, [{ transform: shift(l, 0) }, { transform: shift(l, -230, 1, -.3) }], 480, () => rest(l, x)); setTimeout(() => { if (alive && now === i) go(i + 1); }, 1300); }
  el.addEventListener('click', e => { const sec = e.target.closest('section'), i = sec ? +sec.dataset.i : -1, x = S[i]; if (x?.card?.kind === 'pat' && !e.target.closest('button')) return pat(x); if (x?.card?.kind === 'box' && !x.lid) return unbox(x, i); const o = e.target.closest('[data-o]'), p = e.target.closest('[data-p]')?.dataset.p; if (o) { const it = x.it, j = +o.dataset.o; if (it.done) return; it.done = true; answer(it, it.opts[j][0], reveal(x.el, it, j)); ui(); setTimeout(() => { if (alive && now === i) go(i + 1); }, 2000); } else if (p === 'mute') { const m = sound.mute(), b = $('.mute'); b.setAttribute('aria-pressed', m); b.classList.toggle('off', m); } else if (p === 'close') close(false); else if (p === 'end') close(true); else if (p === 'next') go(now + 1); else if (p === 'share') open(S[now].card); });

  /* a screen that is already up gets a fresh copy, which fades in over the old one */
  function redo(x) { if (!x.L) return; if (!x.on) { drop(x); return later(); } const old = x.body, was = x.L; x.anims?.forEach(a => a.cancel()); was.forEach(l => counts.delete(l)); x.L = x.body = x.anims = null; whole(x); x.L.forEach(l => rest(l, x)); const a = x.body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 1 : 500, easing: EASE }); a.onfinish = () => { old.remove(); was.forEach(l => { if (l.c) l.c.width = 0; }); }; }
  art.news = p => { S.forEach(x => { if (x.L && x.card.uses(p)) { if (x.on && art.has(x.card)) redo(x); else if (!x.on) drop(x); } }); later(); wake(); }; // a late picture still finds its place
  /* growth against last year can arrive while the friend is already scrolling. If they haven't got that far, its screens take their place without a jump */
  const number = () => { S.forEach((x, i) => { x.el.dataset.i = i; }); secs = [...el.querySelectorAll('section:not(.wait)')]; for (const k of skies.values()) k.from = k.to = undefined; paintSkies(); later(); wake(); };
  const swap = fresh => { const old = S.filter(x => x.card?.id.startsWith('grew')), at = old.length ? S.indexOf(old[0]) : S.findIndex(x => x.card?.id === 'pat'); if (!alive || at < 0 || now > at - 2) return false; const next = S[at + old.length].el, add = fresh.map(card => ({ it: { kind: 'card', id: card.id }, card })); old.forEach(x => { drop(x); x.el.remove(); }); add.forEach(x => { next.insertAdjacentHTML('beforebegin', screen(x.card, 0)); x.el = next.previousElementSibling; }); S.splice(at, old.length, ...add); number(); return true; };
  /* the song of the year: its player is fetched a few screens ahead, while nothing moves, and its screen joins the others only once the video is there. No video, or a friend who is faster: no screen */
  let vid = null; const next = song && S[spot]; function tune(top) { if (!song || !next?.el || vid === false) return; const at = S.indexOf(next); if (!vid) { if (now < at - 7 || at < 0) return; if (now >= at) { vid = false; return; } const d = document.createElement('section'); d.className = 'q wait'; d.innerHTML = songScreen(song.it.video); song.el = d; next.el.before(d); vid = tube(d.querySelector('.vid'), song.it.video, () => { const at = S.indexOf(next); if (!alive || now >= at) { vid.off(); d.remove(); vid = false; return; } d.classList.remove('wait'); S.splice(at, 0, song); number(); song.up = true; }, () => { d.remove(); vid = false; }); } else if (song.up && Math.abs(top - S.indexOf(song)) > .45) { if (song.near) vid.pause(); song.near = false; } else if (song.up) song.near = true; }
  /* a better line for a screen nobody has seen yet. Too late: the written one stays */
  const say = (card, line) => { const x = S.find(x => x.card === card); if (!alive || !x || S.indexOf(x) <= now || x.on || x.seen) return false; card.alt = card.alt.replace(card.line, () => line); card.line = line; drop(x); x.el.setAttribute('aria-label', card.alt); x.el.querySelector('.read').textContent = card.alt; later(); return true; };
  measure(); box.focus({ preventScroll: true }); return { swap, say };
}
