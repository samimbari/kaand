// The one song behind Kaand, named in songs.js. Phones allow no sound before a touch, so it starts with the first touch on the first page, quietly, runs on without a break while the wrap gets ready, and lifts when the wrap opens.
// It is fetched and unpacked as soon as the page is there, loops without a gap, goes quiet for the song dedicated to the friend, comes back softly when that one is over, and stops when the wrap is closed or the page is out of sight. Whoever mutes it finds it muted next time.
import { TRACK } from './songs.js?v=249';
const KEY = 'kaand-mute', LOUD = .5, SOFT = .28; // SOFT on the pages before the wrap, once the song's own quiet beginning is over
let ctx = null, gain = null, data = null, src = null, old = null, born = 0, fresh = false, on = false, lobby = false, low = false, faint = false, muted = false, aside = 0, spot = 0; try { muted = localStorage.getItem(KEY) === '1'; } catch { }
const news = new Set, tell = () => news.forEach(f => f()), running = () => ctx?.state === 'running';
const level = s => { if (!ctx) return; const t = ctx.currentTime, g = gain.gain, left = src && TRACK.intro ? born + TRACK.intro - t : 0, all = on && !muted && !low && aside < 2, k = aside ? .3 : 1; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(!all ? 0 : (faint || lobby && left < s + .1 ? SOFT : LOUD) * k, t + s); if (all && lobby && left >= s + .1) { g.setValueAtTime(LOUD, t + left - .1); g.linearRampToValueAtTime(SOFT, t + left); } };
const quit = s => { try { s?.stop(); } catch { } };
const play = () => { if (!on || src || !data || !ctx || aside > 1) return; quit(old); old = null; src = ctx.createBufferSource(); src.buffer = data; src.loop = true; src.loopStart = TRACK.from || 0; src.loopEnd = TRACK.long ? src.loopStart + TRACK.long : data.duration; src.connect(gain); const at = ctx.currentTime + .05, r = src.playbackRate; src.start(at, src.loopStart + spot); born = at - spot; if (spot) { r.setValueAtTime(SLOW, at); r.linearRampToValueAtTime(1, at + BACK); born += BACK * (1 - SLOW) / 2; } /* it gets back to speed like a record under a hand, and the beat is counted from where it really is */ spot = 0; level(1.2); };
const SLOW = .6, BACK = 1;
/* a reel with its own sound: 1 makes the song soft, 2 slows it down and lets it sink into silence, 0 brings it back where it stopped */
const duck = k => { if (k === aside) return; aside = k; if (!ctx) return; if (k === 2 && src) { const t = ctx.currentTime, r = src.playbackRate, s = src, long = src.loopEnd - src.loopStart; spot = long > 0 ? Math.max(0, t - born) % long : 0; r.cancelScheduledValues(t); r.setValueAtTime(1, t); r.linearRampToValueAtTime(SLOW, t + 1); level(1); old = s; src = null; try { s.stop(t + 1.1); } catch { } return; } if (k < 2 && !src) play(); else level(.6); };
/* the file, then the sound in it. Unpacking needs no touch, so the first touch finds it done */
let file = null, job = null;
const bring = () => file ||= fetch(TRACK.file).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).catch(() => { file = null; });
const unpack = b => new Promise((ok, no) => { const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c = ctx || new O(2, 1, 44100); c.decodeAudioData(b.slice(0), ok, no); });
const load = () => job ||= bring().then(b => b ? unpack(b).catch(() => ctx ? unpack(b) : Promise.reject()) : Promise.reject()).then(d => { data = d; play(); }).catch(() => { job = null; });
const ready = () => TRACK && !muted ? load() : Promise.resolve();
/* a phone call, the keyboard or another app can silence the page. It comes back by itself where the phone allows it, and with the next touch where it doesn't */
const revive = () => { if (on && !muted && ctx && !running() && !document.hidden) ctx.resume()?.catch?.(() => { }); };
/* an iPhone on silent plays a page's own sound only when the page says it is playing music, like a player does. Muted or closed, the page lets go again, so whatever she listens to can come back */
const voice = t => { try { if (navigator.audioSession && navigator.audioSession.type !== t) navigator.audioSession.type = t; } catch { } };
/* now and then an iPhone says the sound runs while its clock stands still, after a call or another app. Then only a new start helps */
let clock = -1, stuck = 0, watch = 0; const check = () => { if (!on || muted || !ctx || document.hidden) return; if (!running()) return revive(); stuck = ctx.currentTime === clock ? stuck + 1 : 0; clock = ctx.currentTime; if (stuck < 2) return; stuck = 0; const dead = ctx; dead.onstatechange = null; quit(src); src = old = ctx = null; try { dead.close()?.catch?.(() => { }); } catch { } if (make()) { revive(); play(); } };
const make = () => { if (ctx) return true; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); watch ||= setInterval(check, 1000); watch.unref?.(); ctx.onstatechange = () => { tell(); if (!running()) setTimeout(revive, 300); }; return true; } catch { ctx = null; return false; } };
const begin = () => { if (!on || muted) return; voice('playback'); const cold = !running(); if (!make()) return; if (cold) { fresh = true; revive(); tell(); } load(); play(); }; // some browsers run at once when made inside a touch
const touched = () => ctx || navigator.userActivation?.hasBeenActive;
/* the pages before the wrap: from here on, any touch starts it */
const wait = () => { if (!TRACK) return; const was = on && lobby; on = lobby = true; low = faint = false; if (!was) { if (touched()) begin(); level(1.2); } tell(); };
/* the wrap */
const open = () => { if (!TRACK) return; on = true; lobby = low = faint = false; if (touched()) begin(); level(1.6); tell(); };
const close = () => { if (!on) return; on = lobby = false; aside = spot = 0; level(.8); const s = old = src; src = null; setTimeout(() => { quit(s); if (!on) { ctx?.suspend(); voice('auto'); } }, 900); tell(); };
/* the screen the friend is on. own: the dedicated song has it to itself. soft: that song is over, and this one comes back under the last screens, quieter than before */
const at = (i, card) => { if (!on || !ctx) return; const q = !!card?.own, f = !q && !!card?.soft; if (q === low && f === faint) return; const quick = faint; low = q; faint = f; level(q ? quick ? .4 : 1.2 : 2); };
/* how many seconds until the first beat that is at least t seconds away, so a big moment can land on it. t itself when there is no beat to hear */
export const onBeat = (t, now, bpm, first = 0) => { const b = 60 / bpm, k = Math.ceil((now + t - first) / b - 1e-6); return first + k * b - now; };
const beat = t => TRACK?.bpm && src && running() && !muted && !low ? onBeat(t, ctx.currentTime - born - (ctx.outputLatency || 0), TRACK.bpm) : t;
/* the touch that starts the song may be on the sound button itself: then it has done its work */
const mute = () => { if (!muted && fresh) { fresh = false; return muted; } muted = !muted; try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { } if (!muted) begin(); else setTimeout(() => { if (muted) voice('ambient'); }, 500); fresh = false; level(.4); tell(); return muted; };
if (TRACK && globalThis.document) {
  for (const e of ['pointerdown', 'keydown']) document.addEventListener(e, () => { fresh = false; }, { capture: true, passive: true }); // a new touch
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(e, begin, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else revive(); });
  for (const e of ['focus', 'pageshow']) window.addEventListener(e, revive); window.visualViewport?.addEventListener('resize', revive);
}
/* scratching foil: a soft hiss made here, no file. v is how fast the finger goes, 0 to 1. It fades by itself when no more word comes, and mute silences it too */
let hiss = null; const rub = v => { if (muted || !running()) return hiss?.g.gain.setTargetAtTime(0, ctx?.currentTime || 0, .03); if (hiss?.ctx !== ctx) { const n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0); let k = 0; for (let i = 0; i < n; i++) { if (i % 90 === 0) k = .35 + Math.random() * .65; d[i] = (Math.random() * 2 - 1) * k; } const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .7; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(); hiss = { ctx, g, f }; } const t = ctx.currentTime, a = hiss.g.gain; a.cancelScheduledValues(t); a.setTargetAtTime(v * .16, t, .02); if (v) a.setTargetAtTime(0, t + .09, .05); hiss.f.frequency.setTargetAtTime(2400 + v * 2200, t, .04); };
export const sound = { has: !!TRACK, rub, ready, wait, open, close, at, beat, duck, mute, watch: f => { news.add(f); return () => news.delete(f); }, get muted() { return muted; }, get lobby() { return on && lobby; }, get heard() { return on && !muted && running(); } };
