// The live light behind the scroll. Every chapter has two of its own (LIGHTS in light.js), one along the bottom and one in the top corner. They breathe slowly along their edge, each card leans them a little its own way, and at the big moment they swell once and settle. The middle stays plain, for the words.
// Only transform and opacity ever change, so the phone's graphics chip does the work. A chapter that isn't showing rests, and with "reduce motion" on nothing moves.
import { light, spot, grain, DEEP, UNDER } from './light.js?v=82';
const turn = k => { const x = Math.sin(k * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }; // always the same for a number, spread between 0 and 1
/* where one light goes: [x, y, size, strength], x and y in percent of its own size, y only ever out towards its edge. It ends where it began, so it loops without a jump */
export const wander = (name, i) => { const k = [...name].reduce((h, c) => h + c.charCodeAt(0), 0) + i * 31, a = turn(k) * 6.283, p = n => { const b = a + n * 2.1; return [Math.cos(b) * 3, 5 + Math.sin(b) * 5, 1.03 + .07 * Math.sin(b * 1.7), .88 + .12 * Math.cos(b * 1.3)]; }, first = p(0); return [first, p(1), p(2), first]; };
export const spell = i => 12000 + i * 4200; // how long one round takes
/* how a card leans the two: [sideways in percent, how wide] */
export const lean = j => [(turn(j + 1) - .5) * 6, 1.03 + turn(j + 120) * .1];
/* the light in the top corner goes on above the screen: a browser that shrinks its address bar can leave a gap there, and then the light fills it */
const OVER = .35, RIM = OVER / (1 + OVER) * 100;
export function heaven(box, calm) {
  const all = new Map, size = () => [box.clientWidth || innerWidth, box.clientHeight || innerHeight]; let now = null, swell = [], T = 0, was = '';
  const set = k => { const [w, h] = size(); k.P.forEach((p, i) => { const [X, , a, b] = spot(!!i, w, h); p.style.cssText = `left:${X}px;${i ? `top:${-b * OVER}px` : `bottom:${-b * UNDER / DEEP}px`};width:${a}px;height:${i ? b * (1 + OVER) : b * (1 + UNDER / DEEP)}px;transform-origin:50% ${i ? RIM : 100}%`; }); };
  const make = name => { const el = document.createElement('div'); el.className = 'sky'; const P = [], A = [0, 1].map(i => { const p = document.createElement('i'), from = light(name, !!i, i ? 0 : UNDER), c = document.createElement('canvas'), up = i ? Math.round(from.height * OVER) : 0, g = c.getContext('2d'); c.width = from.width; c.height = from.height + up; if (up) g.drawImage(from, 0, 0, from.width, 1, 0, 0, from.width, up); g.drawImage(from, 0, up); c.style.transformOrigin = `50% ${i ? RIM : 100}%`; p.append(c); el.append(p); P.push(p); if (calm) return null; const an = c.animate(wander(name, i).map(([x, y, s, o]) => ({ transform: `translate3d(${x.toFixed(2)}%,${(i ? -y / (1 + OVER) : y).toFixed(2)}%,0) scale(${s.toFixed(3)})`, opacity: o.toFixed(3), easing: 'ease-in-out' })), { duration: spell(i), iterations: Infinity }); an.pause(); return an; }).filter(Boolean); const k = { el, A, P }; set(k); box.prepend(el); all.set(name, k); return k; };
  return {
    has: name => all.has(name) || make(name),
    fit() { const s = size().join(); if (s === was) return; was = s; all.forEach(set); },
    show(name, at) {
      if (name !== now) { const old = all.get(now), k = all.get(name) || make(name); now = name; k.el.style.display = ''; void k.el.offsetWidth; k.el.classList.add('on'); k.A.forEach(a => a.play()); old?.el.classList.remove('on'); clearTimeout(T); T = setTimeout(() => all.forEach((o, n) => { if (n !== now) { o.A.forEach(a => a.pause()); o.el.style.display = 'none'; } }), 1300); }
      if (calm) return; const j = Math.max(0, Math.floor(at)), f = Math.min(1, Math.max(0, at - j)), a = lean(j), b = lean(j + 1), m = a.map((v, i) => v + (b[i] - v) * f); all.get(name).el.style.transform = `translate3d(${m[0].toFixed(2)}%,0,0) scaleX(${m[1].toFixed(3)})`;
    },
    swell(after) { if (calm) return; swell.forEach(s => s.cancel()); swell = (all.get(now)?.P || []).map((p, i) => p.animate([{ transform: 'scale(1)', easing: 'cubic-bezier(.35,.2,.3,1)' }, { transform: i ? 'scale(1.35)' : 'scale(1.08,1.3)', offset: .28, easing: 'ease-in-out' }, { transform: 'scale(1)' }], { duration: 3400, delay: after })); }
  };
}
/* the same light and the same grain behind the two pages before the wrap: the username and "Buckle up". The page stands there first, on the still colours of style.css, and this melts in over them when the phone has a moment. It is taken away once the wrap covers it, so nothing runs unseen */
let below = null, soon = 0; export function porch(on, calm = matchMedia('(prefers-reduced-motion:reduce)').matches) {
  clearTimeout(soon); if (!on) { if (!below) return; const { el, fit } = below; below = null; removeEventListener('resize', fit); el.remove(); return; } if (below) return;
  soon = setTimeout(() => { const el = document.createElement('div'), box = document.createElement('div'), g = document.createElement('i'); el.className = 'porch'; el.setAttribute('aria-hidden', 'true'); box.className = 'skies'; g.className = 'grain'; g.style.backgroundImage = `url(${grain().toDataURL()})`; el.append(box, g); document.body.append(el); const H = heaven(box, calm), fit = () => H.fit(); H.show('open', 0); fit(); addEventListener('resize', fit); below = { el, fit }; }, 250);
}
