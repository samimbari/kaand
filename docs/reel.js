// A reel on a card plays with its own sound. It opens on the whole screen with nothing written on it, and after two seconds it slides up, melts into the dark, and the words and the button come on the dark below. The song of the wrap steps aside for it and comes back with the next card.
// The picture of the reel lies under the video all the time, so nothing is empty while the video loads, and a reel that Instagram gives no video for makes the same moves as a still picture.
// Only transform and opacity ever change. The video is never cut, masked or resized while it moves: what melts it is a dark layer on top.
import { BASE, UNDER, DEEP, light, spot, grain } from './light.js?v=79';
import { wander, spell } from './sky.js?v=79';
export const REEL = { full: 2.2, up: 1.3 }; // how long it has the whole screen, and how long it slides, in seconds
const TRAVEL = 'cubic-bezier(.45,0,.2,1)', OK = u => /^https:\/\/[\w.-]+\.(cdninstagram\.com|fbcdn\.net)\//.test(u || '');
const slow = () => { const net = navigator.connection; return !!net && (net.saveData || /2g|3g/.test(net.effectiveType || '')); };
/* can this phone, on this line, play this address at all? */
export const able = u => OK(u) && !slow();
/* Three players for the whole wrap: one for the reel on the screen, two for the next ones, which load and show their first picture to themselves long before their card comes, so a reel begins the moment it is asked for. A phone lets a page play sound only after a touch, and it remembers that for the player that was touched, so these are woken by the tap that opens the wrap and used again and again */
let pool = [], soon = []; const player = () => { const v = document.createElement('video'); Object.assign(v, { playsInline: true, loop: true, preload: 'auto', disableRemotePlayback: true }); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); return v; };
const crew = () => { if (!pool.length && globalThis.document && !slow()) pool = [player(), player(), player()]; return pool; };
/* it plays to itself, silent and unseen, until its first picture is there. Then it waits */
const prime = v => { v.muted = true; const p = v.play(); p?.then?.(() => { if (!v.host?.on) v.pause(); }).catch(() => { }); }, give = (v, url) => { v.url = url; v.since = Date.now(); v.src = url; v.load(); prime(v); };
export const wakeUp = () => crew().forEach(v => { if (v.url) prime(v); else { v.load(); v.play()?.catch?.(() => { }); } });
/* the reels that come next, the nearest first */
export const warm = urls => { soon = urls.filter(OK).slice(0, 3); if (!soon.length) return; crew(); for (const u of soon) { if (pool.some(p => p.url === u)) continue; const p = pool.find(p => !p.host && !soon.includes(p.url)); if (!p) return; give(p, u); } };
/* true while a reel is on its way, for six seconds at most: no photo is fetched in that time */
export const loading = () => pool.some(v => v.url && !v.error && v.readyState < 3 && Date.now() - v.since < 6000);
/* this one could begin right now */
export const can = url => pool.some(v => v.url === url && !v.error && v.readyState > 2);
const free = v => { v.onplaying = v.onerror = v.onprogress = null; v.pause(); v.url = ''; v.removeAttribute('src'); v.load(); v.remove(); v.host = null; };
const BARS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 10v4"/><path d="M8.5 7v10"/><path d="M13 9v6"/><path d="M17.5 5v14"/><path d="M21.5 10v4"/></svg>';
/* a reel that doesn't come is asked for again at the same address, only while its card is on the screen, and only this often. An error waits a little longer each time. Without an error it counts as stuck when nothing at all arrived for a while: a slow line that still brings something is left alone. A reel without a cover gets one more try, because its screen is empty meanwhile */
export const RETRY = { waits: [700, 2000, 4500], stuck: 6000 };
export const next = ({ tries, max, error, still }) => !error && still < RETRY.stuck ? { wait: RETRY.stuck - still } : tries < max ? { again: error ? RETRY.waits[tries] : 0 } : { stop: true };
/* what one screen needs. card says how it opens, pic is the still, at() gives [width, height, where the words begin, where the label goes], sound is the song */
export function stage(card, pic, { calm, sound, press, at, sky, blank }) {
  const el = document.createElement('div'), open = card.reel === 'open' && !calm; el.className = 'reel'; el.innerHTML = `<div class="mv"><canvas></canvas></div><i class="melt"></i><canvas class="lo"></canvas><button class="snd" hidden>${BARS}<span></span></button>`;
  const $ = s => el.querySelector(s), mv = $('.mv'), melt = $('.melt'), lo = $('.lo'), snd = $('.snd'), from = light(sky, false, UNDER), run = []; lo.width = from.width; lo.height = from.height; lo.getContext('2d').drawImage(from, 0, 0); melt.style.setProperty('--grain', `url(${grain().toDataURL()})`);
  let v = null, on = false, begun = false, fromTop = false, playing = false, heard = false, t = 0, how = '', tries = 0, spent = false, due = false, moved = 0;
  const url = OK(card.clip) && !slow() ? card.clip : '';
  const fit = () => {
    const [W, H, m, y] = at(), c = mv.firstChild, d = Math.min(2, window.devicePixelRatio || 1), k = pic ? Math.max(W / pic.width, H / pic.height) : 1, [X, , a, b] = spot(false, W, H); c.width = Math.min(W * d, 900); c.height = c.width * H / W; const q = c.width / W; if (pic) c.getContext('2d').drawImage(pic, (W - pic.width * k) / 2 * q, (H - pic.height * k) * .4 * q, pic.width * k * q, pic.height * k * q);
    el.style.setProperty('--up', `${-Math.round((H - m) * .36)}px`); el.style.setProperty('--m', `${m}px`); snd.style.top = `${y}px`; lo.style.cssText = `left:${X}px;width:${a}px;bottom:${-b * UNDER / DEEP}px;height:${b * (1 + UNDER / DEEP)}px;transform-origin:50% 100%`;
  };
  const say = s => { how = s; snd.hidden = !s; if (s) { snd.lastChild.textContent = s; snd.classList.toggle('still', s !== 'Sound on'); } };
  const tell = () => { if (!v || !playing) return; if (!heard) { say(''); return sound?.duck?.(0); } say(v.muted ? (sound?.muted ? 'Sound off' : 'Tap for sound') : 'Sound on'); sound?.duck?.(v.muted ? 0 : 2); };
  /* does this one have any sound at all? Without it the song may go on */
  const listen = () => { const a = v.audioTracks, n = v.webkitAudioDecodedByteCount; heard = a ? a.length > 0 : v.mozHasAudio ?? (n == null || n > 0); tell(); };
  /* looks after a reel that hasn't begun. The cover stays, and the song plays on until the reel really does */
  const look = ms => { clearTimeout(t); t = setTimeout(() => { if (playing || !on) return; sound?.duck?.(0); if (!pic) return blank?.(); if (v && how !== 'Tap to play') retry(false); }, ms); };
  const retry = error => {
    const n = next({ tries, max: pic ? RETRY.waits.length : 1, error, still: Date.now() - moved }); if (n.wait) return look(n.wait); clearTimeout(t); playing = false; if (v) v.style.opacity = 0; say(''); sound?.duck?.(0);
    if (n.stop) { spent = true; me.lose(); if (!pic) blank?.(); return; } tries++; t = setTimeout(() => { if (!on || !v) return; if (v.error || v.readyState < 3) give(v, url); if (due) go(); }, n.again);
  };
  const go = () => { due = true; if (!on) return; if (!v) take(); /* it failed right before its turn */ if (!v) return; if (!fromTop) { fromTop = true; try { if (v.currentTime > .3) v.currentTime = 0; } catch { } } /* the song stays as it is until the reel really plays */ v.muted = !!sound?.muted; const p = v.play(); p?.catch?.(e => { if (!on || !v) return; if (['AbortError', 'NotSupportedError'].includes(e?.name) || v.error) return; /* it didn't load: that is for retry */ if (v.muted) { heard = true; if (!pic) v.style.opacity = 1; sound?.duck?.(0); return say('Tap to play'); } v.muted = true; v.play().catch(e => { if (!v || e?.name === 'AbortError' || v.error) return; sound?.duck?.(0); say('Tap to play'); }); }); moved = Date.now(); look(RETRY.stuck); };
  const take = () => { if (!url || v || spent || !pool.length) return; const p = pool.find(p => !p.host && p.url === url && !p.error) || pool.find(p => !p.host && !soon.includes(p.url)) || pool.find(p => !p.host) || pool.find(p => !p.host.on); if (!p) return; if (p.host) p.host.lose(); v = p; v.host = me; v.style.opacity = 0; v.muted = true; v.onplaying = () => { if (!on) return; playing = true; v.style.opacity = 1; setTimeout(() => { if (v && on) listen(); }, 350); }; v.onprogress = () => { moved = Date.now(); }; v.onerror = () => { if (!v?.src) return; if (on) retry(true); else me.lose(); /* not its turn yet: it is asked for again when its card comes */ }; mv.append(v); if (v.url !== url || v.error) give(v, url); };
  const anim = (e, frames, o) => { const a = e.animate(frames, { fill: 'backwards', ...o }); run.push(a); return a; };
  snd.onclick = e => { e.stopPropagation(); if (!v) return; if (how === 'Tap to play') { v.muted = !!sound?.muted; v.play().catch(() => { }); } else if (how === 'Tap for sound') { v.muted = false; tell(); } else press(); };
  const off = sound?.watch?.(() => { if (v && on && playing) { v.muted = !!sound.muted; tell(); } });
  const me = {
    el, open, run, fit, get on() { return on; }, get up() { return playing; }, /* it is there and will sing the moment it comes */ get sings() { return !!v && v.readyState > 1 && !v.error && !sound?.muted; },
    ready: take,
    /* a reel can begin without its cover. When the cover comes later it goes in under the video */ get bare() { return !pic; }, cover(p) { if (p) { pic = p; fit(); } },
    lose() { if (!v) return; const p = v; v = null; playing = false; clearTimeout(t); free(p); say(''); if (on) sound?.duck?.(0); },
    /* go is the moment it comes, in seconds from now. A pick has shown its run of posts before that */
    start(wait) {
      if (begun) return me.play(); begun = true; el.classList.add('set'); el.classList.remove('later'); const w = wait * 1000, a = w + REEL.full * 1000, up = REEL.up * 1000;
      if (calm) return me.play(); if (w) anim(el, [{ opacity: 0 }, { opacity: 1 }], { duration: 450, delay: w, easing: 'ease-out' });
      if (open) { anim(mv, [{ transform: `translate3d(0,0,0) scale(${w ? 1.08 : 1})`, easing: 'cubic-bezier(.16,1,.3,1)' }, { transform: 'translate3d(0,0,0)' }], { duration: REEL.full * 1000, delay: w }); anim(mv, [{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(0,var(--up),0)' }], { duration: up, delay: a, easing: TRAVEL, fill: 'none' }); anim(melt, [{ opacity: 0 }, { opacity: 1 }], { duration: up, delay: a, easing: 'ease-in-out' }); anim(lo, [{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: a + 150, easing: 'ease-out' }); }
      setTimeout(() => { if (on) go(); }, Math.max(0, w - 150)); on = true;
    },
    /* it has been here before: everything stands where it ended */
    rest() { begun = true; el.classList.add('set'); el.classList.remove('later'); me.play(); },
    play() { if (on && playing && !v?.paused) return; on = true; take(); go(); },
    pause() { if (!on) return; on = false; due = spent = false; tries = 0; clearTimeout(t); if (v?.error) me.lose(); v?.pause(); playing = false; say(''); sound?.duck?.(0); },
    off() { me.pause(); me.lose(); off?.(); run.forEach(a => a.cancel()); el.remove(); }
  };
  if (!calm) { const a = lo.animate(wander(sky, 0).map(([x, y, s, o]) => ({ transform: `translate3d(${x.toFixed(2)}%,${y.toFixed(2)}%,0) scale(${s.toFixed(3)})`, easing: 'ease-in-out' })), { duration: spell(0), iterations: Infinity }); /* a cover that has no video, or not yet, never stands still */ mv.firstChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.09)' }], { duration: 9000, direction: 'alternate', easing: 'ease-in-out', iterations: Infinity }); }
  fit(); if (!open) el.classList.add('set'); return me;
}
