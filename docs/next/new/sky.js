// The live sky behind the scroll. Every chapter has its own few glows (SKIES in cards.js). They wander slowly by themselves, each card leans the whole mix its own way, and at the big moment it swells once and settles.
// Only transform and opacity ever change, so the phone's graphics chip does the work. A chapter that isn't showing rests, and with "reduce motion" on nothing moves.
import { SKIES, glow, cv } from './cards.js?v=174';
const turn = k => { const x = Math.sin(k * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; // always the same for a number, spread between 0 and 1
/* where one glow goes: [x, y, size, strength], x and y in percent of its own size. It ends where it began, so it loops without a jump */
export const wander = (name, i) => { const k = [...name].reduce((h, c) => h + c.charCodeAt(0), 0) + i * 31, a = turn(k) * 6.283, p = n => { const b = a + n * 2.1; return [Math.cos(b) * 7, Math.sin(b) * 8, 1 + .12 * Math.sin(b * 1.7), .86 + .14 * Math.cos(b * 1.3)]; }, first = p(0); return [first, p(1), p(2), first]; };
export const spell = i => 15000 + i * 4200; // how long one round takes
/* how a card leans the mix: [x, y, turn, size] */
export const lean = j => [(turn(j + 1) - .5) * 14, (turn(j + 40) - .5) * 9, (turn(j + 80) - .5) * 20, 1 + turn(j + 120) * .1];
export function heaven(box, calm) {
  const all = new Map; let now = null, swell = null, T = 0;
  const make = name => { const el = document.createElement('div'); el.className = 'sky'; const A = SKIES[name].map((g, i) => { const [, , cx, cy, rx, ry] = g, c = glow(g); c.style.cssText = `left:${cx - rx}%;top:${cy - ry}%;width:${rx * 2}%;height:${ry * 2}%`; el.append(c); if (calm) return null; const an = c.animate(wander(name, i).map(([x, y, s, o]) => ({ transform: `translate3d(${x.toFixed(2)}%,${y.toFixed(2)}%,0) scale(${s.toFixed(3)})`, opacity: o.toFixed(3), easing: 'ease-in-out' })), { duration: spell(i), iterations: Infinity }); an.pause(); return an; }).filter(Boolean); box.prepend(el); const k = { el, A }; all.set(name, k); return k; };
  return {
    has: name => all.has(name) || make(name),
    show(name, at) {
      if (name !== now) { const old = all.get(now), k = all.get(name) || make(name); now = name; k.el.style.display = ''; void k.el.offsetWidth; k.el.classList.add('on'); k.A.forEach(a => a.play()); old?.el.classList.remove('on'); clearTimeout(T); T = setTimeout(() => all.forEach((o, n) => { if (n !== now) { o.A.forEach(a => a.pause()); o.el.style.display = 'none'; } }), 1300); }
      if (calm) return; const j = Math.max(0, Math.floor(at)), f = Math.min(1, Math.max(0, at - j)), a = lean(j), b = lean(j + 1), m = a.map((v, i) => v + (b[i] - v) * f); all.get(name).el.style.transform = `translate3d(${m[0].toFixed(2)}%,${m[1].toFixed(2)}%,0) rotate(${m[2].toFixed(2)}deg) scale(${m[3].toFixed(3)})`;
    },
    swell(after) { if (calm) return; swell?.cancel(); swell = box.animate([{ transform: 'scale(1)', easing: 'cubic-bezier(.35,.2,.3,1)' }, { transform: 'scale(1.2)', offset: .28, easing: 'ease-in-out' }, { transform: 'scale(1)' }], { duration: 3400, delay: after }); }
  };
}
