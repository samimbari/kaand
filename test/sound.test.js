import test from 'node:test';
import assert from 'node:assert/strict';
/* a phone without a phone: a page that allows no sound before a touch */
const on = {}, listen = o => { o.addEventListener = (e, f) => (on[e] ||= []).push(f); return o; }, touch = () => ['pointerdown', 'pointerup', 'touchend', 'click'].forEach(e => on[e].forEach(f => f({ type: e })));
let allowed = false, ctx, starts = 0, stops = 0; const wait = ms => new Promise(r => setTimeout(r, ms));
class Ctx { constructor() { ctx = this; this.state = allowed ? 'running' : 'suspended'; this.currentTime = 0; } createGain() { const g = { value: 0, cancelScheduledValues() { }, setValueAtTime() { }, linearRampToValueAtTime: v => { g.value = v; } }; this.vol ||= g; return { gain: g, connect() { } }; } createBufferSource() { return { connect() { }, start() { starts++; }, stop() { stops++; } }; } decodeAudioData(b, ok) { ok({ duration: 122 }); } go(s) { if (this.state !== s) { this.state = s; this.onstatechange?.(); } } async resume() { if (allowed) this.go('running'); } async suspend() { this.go('suspended'); } }
Object.assign(globalThis, { window: listen({ AudioContext: Ctx, OfflineAudioContext: Ctx }), document: listen({ hidden: false }), fetch: async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }) });
const { sound } = await import('../docs/sound.js');
globalThis.navigator ||= {}; Object.defineProperty(globalThis.navigator, 'audioSession', { value: { type: 'auto' }, configurable: true }); // what an iPhone goes by when it is on silent
test('the song starts with the first touch on the first page, runs on into the wrap and comes back after a break', async () => {
  await sound.ready(); sound.wait(); assert.ok(sound.lobby && !sound.heard); assert.equal(starts, 0, 'silent until a touch');
  allowed = true; touch(); await wait(5); assert.ok(sound.heard); assert.equal(starts, 1); assert.equal(navigator.audioSession.type, 'playback', 'heard on a silent iPhone too'); const soft = ctx.vol.value; assert.ok(soft > 0);
  assert.equal(sound.mute(), false, 'the touch that starts it never mutes it as well');
  sound.wait(); sound.open(); touch(); assert.equal(starts, 1, 'no second start'); assert.equal(stops, 0); assert.ok(ctx.vol.value > soft, 'louder in the wrap'); assert.ok(!sound.lobby);
  allowed = false; ctx.go('interrupted'); await wait(350); assert.ok(!sound.heard); allowed = true; touch(); await wait(5); assert.ok(sound.heard, 'back with the next touch'); assert.equal(starts, 1);
  allowed = false; ctx.go('interrupted'); allowed = true; await wait(350); assert.ok(sound.heard, 'or by itself');
  sound.at(9, { own: true }); assert.equal(ctx.vol.value, 0, 'quiet for the dedicated song'); sound.at(9, { own: false, soft: true }); assert.equal(ctx.vol.value, soft, 'back, softly, once that song is over'); sound.at(9, { own: true }); assert.equal(ctx.vol.value, 0, 'and away again when it plays on'); sound.at(8, {}); assert.ok(ctx.vol.value > soft);
  touch(); assert.equal(sound.mute(), true); assert.equal(ctx.vol.value, 0); touch(); assert.equal(sound.mute(), false); assert.equal(starts, 1);
  sound.close(); touch(); await wait(950); assert.equal(starts, 1, 'over is over'); assert.equal(stops, 1); assert.ok(!sound.heard); assert.equal(navigator.audioSession.type, 'auto', 'and then lets go');
});
test('three beats: the change waits until the friend stays, fades over, uses the silence when there is one, and falls back to the first song', async () => {
  const at = { memories: 'memories', main: 'main', festival: 'festival' }, plays = []; let gains = []; const was = [ctx.createGain, ctx.createBufferSource];
  ctx.createGain = () => { const ramps = [], g = { ramps, gain: { value: 0, cancelScheduledValues() { }, setValueAtTime(v, t) { ramps.push([v, t]); }, linearRampToValueAtTime(v, t) { ramps.push([v, t]); } }, connect() { } }; gains.push(g); return g; };
  ctx.createBufferSource = () => { const s = { playbackRate: { setValueAtTime() { s.slow = true; }, cancelScheduledValues() { }, linearRampToValueAtTime() { } }, connect() { }, start(t, from) { plays.push(s); s.from = from; }, stop(t) { s.end = t; } }; return s; };
  sound.wait(); sound.open(); touch(); await wait(5); assert.equal(sound.tune, 'main'); const n = plays.length; sound.at(5, { tune: at.memories }); sound.at(6, { tune: at.main }); await wait(1000); assert.equal(plays.length, n, 'scrolled past: nothing changes');
  let asked = 0; const f = globalThis.fetch; globalThis.fetch = async u => { asked++; return f(u); }; sound.need(['memories', undefined, 'memories']); await wait(5); assert.equal(asked, 1, 'only what this friend needs, once');
  ctx.currentTime = 10; gains = []; sound.at(7, { tune: at.memories }); await wait(1000); assert.equal(sound.tune, 'memories'); assert.equal(plays.length, n + 1); const out = plays[n - 1].end, come = gains[0].ramps; assert.ok(out > 11 && out < 12, 'the old one is gone soon'); assert.ok(come.at(-1)[0] === 1 && come.at(-1)[1] > out, 'and the new one is full only after that'); assert.ok(come.at(-2)[0] === 0 && come.at(-2)[1] > 10.4);
  sound.duck(2, true); sound.at(8, { tune: at.main }); sound.duck(0, true); assert.equal(sound.tune, 'memories', 'a dark screen passed in a flash changes nothing yet'); sound.at(8, { tune: at.memories });
  const n2 = plays.length; sound.duck(2, true); ctx.currentTime = 20; assert.equal(sound.tune, ''); sound.at(8, { tune: '' }); sound.at(9, { tune: at.main }); assert.equal(plays.length, n2, 'silent until the moment'); sound.duck(0, true); assert.equal(sound.tune, 'main'); const { TRACK } = await import('../docs/songs.js'); assert.ok(TRACK.drops.some(d => Math.abs(plays.at(-1).from - TRACK.from - d) < .01), 'back on a full beat'); assert.ok(!plays.at(-1).slow);
  sound.duck(2); sound.duck(0); assert.ok(plays.at(-1).slow, 'after a reel with sound it comes back like a record');
  globalThis.fetch = async () => ({ ok: false }); const m = plays.length; sound.at(10, { tune: at.festival }); await wait(1000); assert.equal(sound.tune, 'main', 'never there: the first song plays on'); assert.equal(plays.length, m); globalThis.fetch = f; sound.close(); await wait(950); [ctx.createGain, ctx.createBufferSource] = was;
});
test('the scratch follows the finger, has no file, and mute silences it', () => {
  const calls = []; Object.assign(ctx, { sampleRate: 100, destination: {}, createBuffer: (c, n) => ({ getChannelData: () => new Float32Array(n) }), createBiquadFilter: () => ({ frequency: { setTargetAtTime() { } }, Q: {}, connect() { } }), createGain: () => ({ connect() { }, gain: { value: 0, cancelScheduledValues() { }, setTargetAtTime: v => calls.push(v) } }) });
  if (sound.muted) sound.mute(); ctx.state = 'running'; const n = starts; sound.rub(1); sound.rub(.5); assert.equal(starts, n + 1, 'one hiss, reused'); assert.ok(calls[0] > .1 && calls[2] < calls[0]); assert.equal(calls[1], 0, 'it fades by itself'); calls.length = 0; sound.mute(); sound.rub(1); assert.ok(calls.every(v => v === 0)); sound.mute();
});
