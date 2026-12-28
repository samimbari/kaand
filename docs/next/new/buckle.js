// The screen while everything loads: the friend's photo beats with the song, rings of light spread from it, and their own 2026 pictures fly past behind it as they arrive. When all is there, everything snaps back into the photo.
// It only watches the loading and never holds it up. Only transform and opacity move, a handful of small pictures at a time. With "reduce motion" on it stands still.
import { TRACK } from './songs.js?v=241';
const BEAT = TRACK?.bpm ? 60 / TRACK.bpm : .48, MOST = 11, W = 100, H = 128, GLOW = ['#ffc46b', '#ff8f9a', '#d3a6ff'];
/* where the k-th thing flies to: left and right by turns, always a little higher or lower than the one before, and out over the edge. [x, y, turn] */
export const way = (k, w, h) => { const a = ((k >> 1) * .618 + (k % 2) * .4) % 1 * 1.9 - .95, far = w * .5 + 110; return [Math.cos(a) * far * (k % 2 ? -1 : 1), Math.sin(a) * h * .62, Math.sin(k * 1.7) * 14]; };
export function buckle(box, sound, calm = matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const sky = document.createElement('div'), face = box.querySelector('.face'); sky.className = 'fly'; box.prepend(sky); let k = 0, t = 0, over = false, ready = false, next = 0, got = 0; const pics = [], live = new Set;
  /* something leaves from behind the photo and comes towards you */
  const send = (el, ms, big) => { const [x, y, turn] = way(k++, box.clientWidth, box.clientHeight); el.className = big ? 'shot1' : 'spark'; sky.append(el); live.add(el); const a = el.animate([{ transform: 'translate3d(0,0,0) scale(.25)', opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { transform: `translate3d(${x}px,${y}px,0) rotate(${turn}deg) scale(${big ? 1.35 : 1})`, opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.3,.2,.75,.8)', fill: 'both' }); a.onfinish = () => { live.delete(el); el.remove(); }; };
  const spark = () => { const i = document.createElement('i'); i.style.background = GLOW[k % 3]; send(i, 1500); }, ring = () => { const i = document.createElement('i'); i.className = 'ring'; box.append(i); i.animate([{ transform: 'scale(1)', opacity: .8 }, { transform: 'scale(2.9)', opacity: 0 }], { duration: 1500, easing: 'cubic-bezier(.2,.6,.4,1)' }).onfinish = () => i.remove(); };
  const hit = () => {
    if (over || !box.isConnected) return stop(); if (!document.hidden) { face.animate([{ transform: 'scale(1.075)' }, { transform: 'scale(1)' }], { duration: BEAT * 900, easing: 'cubic-bezier(.2,.7,.3,1)' }); if (next % 2 === 0) ring(); if (live.size < MOST) { if (pics.length && (!ready || next % 2)) { for (let n = ready ? 1 : 2; n--;) { const p = pics[got++ % pics.length]; if (!p.isConnected) send(p, 2600, true); } } else spark(); } if (!pics.length) spark(); }
    next++; const d = sound?.beat?.(.3); t = setTimeout(hit, 1000 * (sound?.heard && d < 1 ? d : BEAT));
  };
  const stop = () => { over = true; clearTimeout(t); };
  if (!calm) t = setTimeout(hit, 200);
  return {
    stop,
    /* one of their pictures has arrived. Small copies of the first dozen are enough */
    async photo(u) { if (calm || over || pics.length > 11) return; const i = new Image; i.crossOrigin = 'anonymous'; i.src = u; try { await i.decode(); } catch { return; } if (over || pics.length > 11) return; const c = document.createElement('canvas'), z = 3; c.width = W * z; c.height = H * z; const s = Math.max(c.width / i.naturalWidth, c.height / i.naturalHeight), w = i.naturalWidth * s, h = i.naturalHeight * s; c.getContext('2d').drawImage(i, (c.width - w) / 2, (c.height - h) * .35, w, h); pics.push(c); },
    /* all is here: everything flies back into the photo, one bright ring, and the words land */
    snap(words) {
      ready = true; if (calm) return; for (const el of [...live]) { const from = getComputedStyle(el), a = el.getAnimations()[0]; const f = { transform: from.transform, opacity: from.opacity }; if (a) { a.onfinish = null; a.cancel(); } el.animate([f, { transform: 'translate3d(0,0,0) scale(.1)', opacity: 0 }], { duration: 260, easing: 'ease-in' }).onfinish = () => { live.delete(el); el.remove(); }; }
      setTimeout(() => { if (over || !box.isConnected) return; ring(); setTimeout(ring, 110); face.animate([{ transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 500, easing: 'cubic-bezier(.2,.8,.2,1)' }); }, 240); words?.animate([{ transform: 'scale(1.35)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 420, delay: 200, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
    }
  };
}
