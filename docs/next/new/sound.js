// The one song behind the wrap, named in songs.js. It starts with the tap that opens the wrap, because phones allow no sound before a tap, and there is nothing else to press.
// It is fetched only after the first screens, fades in, loops without a gap, goes quiet on the last page from the owner, and stops when the wrap is closed or the page is out of sight. Whoever mutes it finds it muted next time.
import { TRACK } from './songs.js?v=104';
const KEY = 'kaand-mute', LOUD = .5; let ctx = null, gain = null, data = null, src = null, on = false, low = false, muted = false; try { muted = localStorage.getItem(KEY) === '1'; } catch { }
const level = s => { if (!ctx) return; const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(on && !muted && !low ? LOUD : 0, t + s); };
const play = () => { if (!on || src || !data || !ctx) return; src = ctx.createBufferSource(); src.buffer = data; src.loop = true; src.connect(gain); src.start(); level(2.5); };
let job = null; const load = () => { if (muted || job) return; job = fetch(TRACK.file).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).then(b => new Promise((ok, no) => ctx.decodeAudioData(b, ok, no))).then(d => { data = d; play(); }).catch(() => { job = null; }); };
/* inside a tap */
const open = () => { if (!TRACK) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (!gain) { gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); } ctx.resume(); } catch { ctx = null; return; } on = true; low = false; play(); };
const close = () => { if (!on) return; on = false; level(.8); const s = src; src = null; setTimeout(() => { try { s?.stop(); } catch { } if (!on) ctx?.suspend(); }, 900); };
/* the screen the friend is on */
const at = (i, card) => { if (!on || !ctx) return; if (i > 1) load(); const q = !!card?.own; if (q !== low) { low = q; level(q ? 1.2 : 2); } };
const mute = () => { muted = !muted; try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { } if (ctx) { ctx.resume(); if (!muted) load(); level(.4); } return muted; };
if (TRACK) document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
export const sound = { has: !!TRACK, open, close, at, mute, get muted() { return muted; } };
