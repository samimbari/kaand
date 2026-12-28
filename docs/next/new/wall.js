// The screens before a big moment or a new part of the wrap (kind 'before' in best.js): a tilted wall of the friend's own photos drifts past, dark at the bottom, and one line stands on the dark.
// Six photos or more make the wall. With fewer there is one large photo that comes to rest, and with none only the light of the part. All of them are on the phone already, nothing is loaded for it.
// Only transform and opacity ever change, and every column is one picture, painted while nothing moves.
import { grain } from './light.js?v=288'; import { EASE, PACE } from './cards.js?v=288';
export const FEW = 6; const TILT = -.14, LONG = 24000, clean = c => c.width > 0;
/* how the wall is laid out on a screen of w by h: the size of a photo, how many columns and rows, and how far a column travels */
export function lay(w, h) { const t = Math.min(w * .39, h * .235, 250), g = t * .062, b = t * 1.25, s = Math.abs(Math.sin(TILT)), go = b * 1.1; return { t, b, g, go, cols: Math.ceil((w + h * s) / (t + g)), rows: Math.ceil((h + w * s + go) / (b + g)) }; }
/* which photo stands where. The same one is never beside itself */
export const which = (c, r, n) => (c * Math.max(2, Math.floor(n * .42)) + r) % n;
export function wall(pics, tint, { calm, at }) {
  const el = document.createElement('div'), P = pics.filter(clean); el.className = 'wall'; el.setAttribute('aria-hidden', 'true'); el.style.setProperty('--t1', tint + '6b'); el.style.setProperty('--t2', tint + '2b'); el.innerHTML = '<div class="tilt"></div><i></i>'; el.lastChild.style.setProperty('--grain', `url(${grain().toDataURL()})`);
  const box = el.firstChild; let todo = [], cols = [], run = [], on = false; const few = P.length < FEW;
  const cover = (g, p, X, Y, w, h) => { if (!clean(p)) return; const k = Math.max(w / p.width, h / p.height); g.drawImage(p, X + (w - p.width * k) / 2, Y + (h - p.height * k) * .32, p.width * k, p.height * k); };
  const slide = (c, v) => `translate3d(0,${c.dataset.d * v}px,0)`;
  function fit() {
    const [w, h] = at(), d = window.devicePixelRatio || 1; run.forEach(a => a.cancel()); run = []; cols.forEach(c => c.width = 0); box.replaceChildren(); cols = []; if (!P.length) return void (todo = []);
    if (few) { box.classList.add('one'); todo = [() => { const c = document.createElement('canvas'), k = Math.min(d, 1.5, 900 / w); c.width = w * k; c.height = h * k; cover(c.getContext('2d'), P[0], 0, 0, c.width, c.height); c.style.cssText = 'inset:0;width:100%;height:100%'; cols.push(c); box.append(c); }]; return; }
    const { t, b, g, go, cols: n, rows } = lay(w, h), k = Math.min(d, 1.6, Math.sqrt(2.6e6 / (n * t * rows * (b + g)))), all = rows * (b + g) - g, left = w / 2 - (n * (t + g) - g) / 2;
    todo = Array.from({ length: n }, (_, i) => () => { const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.ceil(t * k); c.height = Math.ceil(all * k); x.scale(k, k); for (let r = 0; r < rows; r++) { x.save(); x.beginPath(); x.roundRect(0, r * (b + g), t, b, t * .08); x.clip(); cover(x, P[which(i, r, P.length)], 0, r * (b + g), t, b); x.restore(); }
      c.dataset.d = go / 2 * (i % 2 ? 1 : -1); c.style.cssText = `left:${left + i * (t + g)}px;top:${(h - all) / 2}px;width:${t}px;height:${all}px;transform:${slide(c, 1)}`; cols.push(c); box.append(c); });
  }
  fit();
  return {
    el,
    /* paints one column. True as long as there was one to paint */
    more() { const f = todo.shift(); f?.(); return !!f; },
    start() { if (on || calm) return this.rest(); on = true; el.style.opacity = 1; const go = (e, frames, duration, easing) => { const a = e.animate(frames, { duration, easing, fill: 'backwards' }); run.push(a); };
      go(el, [{ opacity: 0 }, { opacity: 1 }], 1200 * PACE, 'ease-out'); go(box, [{ scale: few ? 1.16 : 1.1 }, { scale: 1 }], few ? 9000 : 2600 * PACE, EASE); if (!few) cols.forEach(c => go(c, [{ transform: slide(c, -1) }, { transform: slide(c, 1) }], LONG, 'cubic-bezier(.25,.5,.5,1)')); },
    rest() { on = true; el.style.opacity = 1; },
    fit() { fit(); while (this.more()); },
    still(v) { run.forEach(a => { if (a.playState !== 'finished') v ? a.pause() : a.play(); }); },
    off() { run.forEach(a => a.cancel()); cols.forEach(c => c.width = 0); cols = todo = []; el.remove(); }
  };
}
