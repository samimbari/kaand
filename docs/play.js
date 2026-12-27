// The screens a friend does something on: hold, swipe or scratch, and then the card comes. best.js says which cards have one, about one in every six.
// Nothing here can hold anyone up: scrolling goes on past it, a tap works too, and after a while the answer comes by itself. With "reduce motion" on there are none, and the card just shows.
import { cv } from './cards.js?v=37';
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), EASE = 'cubic-bezier(.3,.3,.1,1)', IDLE = 9000;
const HAND = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11V5.5a1.5 1.5 0 013 0V11m0-1.5a1.5 1.5 0 013 0V11m0-.5a1.5 1.5 0 013 0V15a6 6 0 01-6 6h-1a6 6 0 01-5-2.7L4 14.6a1.5 1.5 0 012.4-1.8L9 15.5V11"/></svg>';
export const WAYS = { hold: 'Press and hold the circle', swipe: 'Swipe them away', scratch: 'Scratch it with your finger' };
/* a finger that is busy with the game never moves the page: iPhones look at touchmove, the others at touch-action in style.css. when() says whether this finger is busy */
const mine = (el, when = () => true) => { let x = 0, y = 0; el.addEventListener('touchstart', e => { [{ clientX: x, clientY: y }] = e.touches; if (when(0, 0, true) === true && e.cancelable) e.preventDefault(); }, { passive: false }); el.addEventListener('touchmove', e => { const t = e.touches[0]; if (e.cancelable && when(t.clientX - x, t.clientY - y)) e.preventDefault(); }, { passive: false }); };
const buzz = p => { try { navigator.vibrate?.(p); } catch { } };
/* how much of a panel is scratched off, on a coarse grid: which of the cells a line has touched */
export const cells = (hit, x, y, w, h, n = 10, m = 6) => { const a = Math.min(n - 1, Math.max(0, x / w * n | 0)), b = Math.min(m - 1, Math.max(0, y / h * m | 0)); hit.add(b * n + a); return hit.size / (n * m); };

const GAMES = {
  /* a ring that fills while she holds on, and runs back when she lets go early. Two short taps are enough too */
  hold(stage, { say, done }) {
    stage.innerHTML = '<button class="orb" aria-label="Hold to see"><i></i><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55"/><circle class="go1" cx="60" cy="60" r="55" pathLength="1"/></svg><b>Hold</b></button>';
    const b = stage.firstChild, ring = b.querySelector('.go1').animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1300, fill: 'both', easing: 'linear' }), grow = b.querySelector('i').animate([{ transform: 'scale(.72)', opacity: .55 }, { transform: 'scale(1.18)', opacity: 1 }], { duration: 1300, fill: 'both', easing: 'ease-in' }), all = [ring, grow]; all.forEach(a => a.pause()); let taps = 0, from = 0;
    ring.onfinish = () => { if (ring.playbackRate > 0) { buzz(30); done(); } }; const go = r => all.forEach(a => { a.playbackRate = r; a.play(); });
    b.addEventListener('pointerdown', () => { from = performance.now(); buzz(10); go(1); say('Keep holding'); }); const up = () => { if (!from) return; const short = performance.now() - from < 350; from = 0; if (short && ++taps > 1) return done(); go(-2.2); say(WAYS.hold); }; for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, up);
    mine(b); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); } });
  },
  /* their photos as a small pile. Each one flies off to the side she sends it to */
  swipe(stage, { card, art, done }) {
    const L = card.posts.map((p, i) => [art.of(p), card.rows?.[i]?.[0] || '']).filter(([c]) => c).slice(0, 5); if (L.length < 2) return done(true); const W = 420, H = 540, pile = document.createElement('div'), name = document.createElement('p'); pile.className = 'pile'; name.className = 'who'; stage.append(pile, name); let k = 0;
    const T = L.map(([c], i) => { const s = cv(W, H), x = s.getContext('2d'), r = Math.max(W / c.width, H / c.height); x.drawImage(c, (W - c.width * r) / 2, (H - c.height * r) * .35, c.width * r, c.height * r); s.style.zIndex = L.length - i; pile.append(s); return s; }), rest = i => `rotate(${i ? (i % 2 ? 5 : -4) : 0}deg) scale(${1 - i * .03})`;
    const lay = () => { T.forEach((s, i) => { if (i >= k) s.style.transform = rest(i - k); s.classList.toggle('top', i === k); }); name.textContent = L[k][1]; }; lay();
    const off = (s, to, dx = 0) => { if (s.gone) return; s.gone = true; buzz(8); s.animate([{ transform: `translateX(${dx}px) rotate(${dx / 18}deg)` }, { transform: `translateX(${to * 480}px) rotate(${to * 24}deg)`, opacity: 0 }], { duration: 620, easing: EASE, fill: 'forwards' }); if (++k >= L.length) return done(); lay(); };
    let on = null, x0 = 0, dx = 0, side = false; mine(pile, (a, b, first) => { if (first) return side = false; return side ||= Math.abs(a) > 5 && Math.abs(a) > Math.abs(b); }); /* up and down still scrolls, but once she pulls a photo to the side the page holds still */ pile.addEventListener('pointerdown', e => { on = T[k]; x0 = e.clientX; dx = 0; try { pile.setPointerCapture(e.pointerId); } catch { } }); pile.addEventListener('pointermove', e => { if (!on) return; dx = e.clientX - x0; on.style.transition = 'none'; on.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; });
    pile.addEventListener('pointerup', () => { const s = on; on = null; if (!s) return; s.style.transition = ''; if (Math.abs(dx) > 46 || Math.abs(dx) < 5) off(s, dx < 0 ? -1 : 1, dx); else lay(); }); pile.addEventListener('pointercancel', () => { if (on) on.style.transition = ''; on = null; lay(); });
  },
  /* a foil over the words. When about half of it is gone, the rest goes by itself */
  scratch(stage, { card, done }) {
    stage.innerHTML = `<div class="foil"><p>${esc(card.under || card.hero)}</p></div>`; const f = stage.firstChild, w = f.clientWidth || 320, h = f.clientHeight || 200, z = Math.min(2, window.devicePixelRatio || 1), c = cv(w * z, h * z), x = c.getContext('2d'); f.append(c); x.scale(z, z);
    const g = x.createLinearGradient(0, 0, w, h); [[0, '#ffc46b'], [.5, '#ff8f9a'], [1, '#b98cff']].forEach(([t, col]) => g.addColorStop(t, col)); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#ffffff55'; for (let i = 0; i < 90; i++) { const a = i * 137.5 % w, b = i * 71.3 % h, r = .8 + i % 3 * .7; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.fillStyle = '#120c0e'; x.globalAlpha = .75; x.font = '800 24px Syne,system-ui,sans-serif'; x.textAlign = 'center'; x.fillText('Scratch here', w / 2, h / 2 + 8); x.globalAlpha = 1;
    x.globalCompositeOperation = 'destination-out'; x.lineWidth = 46; x.lineCap = x.lineJoin = 'round'; const hit = new Set; let at = null, over = false; const spot = e => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const rub = e => { if (over) return; const [a, b] = spot(e), [a0, b0] = at || [a, b]; x.beginPath(); x.moveTo(a0, b0); x.lineTo(a + .1, b); x.stroke(); at = [a, b]; let part = 0; for (let t = 0; t <= 1; t += .25) for (const d of [-18, 0, 18]) part = cells(hit, a0 + (a - a0) * t, b0 + (b - b0) * t + d, w, h); if (part > .5) { over = true; buzz(20); c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: EASE, fill: 'forwards' }); setTimeout(done, 1300); } };
    mine(f); f.addEventListener('pointerdown', e => { at = null; try { f.setPointerCapture(e.pointerId); } catch { } rub(e); }); f.addEventListener('pointermove', e => { if (at) rub(e); }); for (const e of ['pointerup', 'pointercancel']) f.addEventListener(e, () => { at = null; });
  }
};
/* puts the game on a screen. then() runs once, when it is done or when she would rather just see it */
export function play(card, pin, art, then) {
  const el = document.createElement('div'); el.className = 'play ' + card.play; el.innerHTML = `<h2>${esc(card.intro || card.kicker)}</h2><div class="stage1"></div><button class="ask way">${HAND}<span>${WAYS[card.play]}</span></button>`; let over = false, t = 0; pin.append(el); const text = el.querySelector('.way span');
  const done = now => { if (over) return; over = true; clearTimeout(t); const a = el.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(1.04)' }], { duration: now === true ? 1 : 500, easing: EASE, fill: 'forwards' }); a.onfinish = () => el.remove(); then(); }, idle = () => { clearTimeout(t); t = setTimeout(done, IDLE); };
  el.querySelector('.way').addEventListener('click', () => done()); for (const e of ['pointerdown', 'pointermove']) el.addEventListener(e, idle, { passive: true }); idle(); GAMES[card.play](el.querySelector('.stage1'), { card, art, done: x => done(x === true), say: s => { text.textContent = s; } });
  return { pause() { clearTimeout(t); }, wake: idle, off() { over = true; clearTimeout(t); el.remove(); } };
}

/* the first seconds of a reel, silent, over its own still. Only on a good connection, only while its card is there, and never waited for */
export function clip(card, body, [, X, Y, w, h], round) {
  const u = card.clip, net = navigator.connection; if (!/^https:\/\/[\w.-]+\.(cdninstagram\.com|fbcdn\.net)\//.test(u || '') || net?.saveData || /2g|3g/.test(net?.effectiveType || '')) return null;
  const v = document.createElement('video'); let up = false, seen = false, over = false; Object.assign(v, { muted: true, defaultMuted: true, playsInline: true, preload: 'auto', disableRemotePlayback: true }); v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.setAttribute('aria-hidden', 'true'); v.className = 'clip'; v.style.cssText = `left:${X / 10.8}%;top:${Y / 19.2}%;width:${w / 10.8}%;height:${h / 19.2}%;border-radius:${round}px`;
  const off = () => { if (over) return; over = true; clearTimeout(t); v.style.opacity = 0; setTimeout(() => { v.pause(); v.removeAttribute('src'); v.load(); v.remove(); }, 450); }, show = () => { if (up && seen && !over) { v.style.opacity = 1; try { v.currentTime = 0; } catch { } } }, t = setTimeout(() => { if (!up) off(); }, 6000);
  v.onplaying = () => { if (up) return; up = true; show(); }; v.ontimeupdate = () => { if (v.currentTime > 4) off(); }; v.onended = v.onerror = off; v.src = u + '#t=0,4'; body.append(v); v.play().catch(off); return { el: v, get up() { return up && !over; }, show() { seen = true; show(); }, off };
}
