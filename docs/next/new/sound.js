// The one song behind the wrap, named in songs.js. It starts with the tap that opens the wrap, because phones allow no sound before a tap, and there is nothing else to press.
// It is fetched while the wrap gets ready, fades in, loops without a gap, goes quiet at the song dedicated to the friend, and stops when the wrap is closed or the page is out of sight. Whoever mutes it finds it muted next time.
import { TRACK } from './songs.js?v=123';
const KEY = 'kaand-mute', LOUD = .5; let born = 0, ctx = null, gain = null, data = null, src = null, on = false, low = false, muted = false; try { muted = localStorage.getItem(KEY) === '1'; } catch { }
const level = s => { if (!ctx) return; const t = ctx.currentTime; gain.gain.cancelScheduledValues(t); gain.gain.setValueAtTime(gain.gain.value, t); gain.gain.linearRampToValueAtTime(on && !muted && !low ? LOUD : 0, t + s); };
const play = () => { if (!on || src || !data || !ctx) return; src = ctx.createBufferSource(); src.buffer = data; src.loop = true; src.loopStart = TRACK.from || 0; src.loopEnd = TRACK.long ? src.loopStart + TRACK.long : data.duration; src.connect(gain); born = ctx.currentTime + .05; src.start(born, src.loopStart); level(1.2); };
let file = null, job = null; const bring = () => file ||= fetch(TRACK.file).then(r => r.ok ? r.arrayBuffer() : Promise.reject()).catch(() => { file = null; }), load = () => { if (muted || job) return; job = bring().then(b => new Promise((ok, no) => b ? ctx.decodeAudioData(b.slice(0), ok, no) : no())).then(d => { data = d; play(); }).catch(() => { job = null; }); };
/* before the tap: only the file, so the tap finds it here */
const ready = () => TRACK && !muted ? bring() : Promise.resolve();
/* inside a tap */
const open = () => { if (!TRACK) return; try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (!gain) { gain = ctx.createGain(); gain.gain.value = 0; gain.connect(ctx.destination); } ctx.resume(); } catch { ctx = null; return; } on = true; low = false; load(); play(); };
const close = () => { if (!on) return; on = false; level(.8); const s = src; src = null; setTimeout(() => { try { s?.stop(); } catch { } if (!on) ctx?.suspend(); }, 900); };
/* the screen the friend is on */
const at = (i, card) => { if (!on || !ctx) return; const q = !!card?.own; if (q !== low) { low = q; level(q ? 1.2 : 2); } };
/* how many seconds until the first beat that is at least t seconds away, so a big moment can land on it. t itself when there is no beat to hear */
export const onBeat = (t, now, bpm, first = 0) => { const b = 60 / bpm, k = Math.ceil((now + t - first) / b - 1e-6); return first + k * b - now; };
const beat = t => TRACK?.bpm && src && ctx?.state === 'running' && !muted && !low ? onBeat(t, ctx.currentTime - born - (ctx.outputLatency || 0), TRACK.bpm) : t;
const mute = () => { muted = !muted; try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch { } if (ctx) { ctx.resume(); if (!muted) load(); level(.4); } return muted; };
if (TRACK && globalThis.document) document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else if (on) ctx.resume(); });
export const sound = { has: !!TRACK, ready, open, close, at, beat, mute, get muted() { return muted; } };
