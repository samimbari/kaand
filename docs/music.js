// Original, filmi-style music played live by the browser: dhol, claps, harmonium, tumbi, bansuri and strings.
// Nothing here is a recording or a tune from a film, so there is nothing to license.
// m: tempo, sc: scale, r: chord roots as scale steps, D/N: dhol bass and treble, c: claps, v: lead voice, l: 32-step tune (scale steps, a-g = octave up), sw: swing
const SC = { bhairavi: [0, 1, 3, 5, 7, 8, 10], khamaj: [0, 2, 4, 5, 7, 9, 10], kafi: [0, 2, 3, 5, 7, 9, 10], yaman: [0, 2, 4, 6, 7, 9, 11], bhairav: [0, 1, 4, 5, 7, 8, 11], bilawal: [0, 2, 4, 5, 7, 9, 11] };
const BHANGRA = { D: '1..1..1.1..1..1.', N: '..1.11.1..1.11.1' }, FILMI = { D: '1.....1.1...1...', N: '..11..1...11..11' }, SLOW = { D: '1.......1..1....', N: '....1.1.....1.11' };
const MOODS = {
  poster: { m: 104, sc: 'kafi', r: [0, 5, 6, 0], ...FILMI, c: '....1.......1...', v: 'strings', l: '4...3.2.4...6...5.4.3.2.3.......' },
  numbers: { m: 112, sc: 'khamaj', r: [0, 3, 6, 0], ...BHANGRA, c: '....1.......1...', v: 'tumbi', l: '0.2.4.4.5.4.2...4.4.6.5.4.2.0...', sw: .22 },
  year: { m: 118, sc: 'bilawal', r: [0, 4, 5, 3], ...BHANGRA, c: '....1.......1.1.', v: 'tumbi', l: '4.4.5.4.2.4...0.2.2.4.2.1.0.....', sw: .2 },
  missing: { m: 72, sc: 'bhairavi', r: [0, 0, 5, 4], ...SLOW, c: '................', v: 'bansuri', l: '4.....5.4...2...3...2.1.0.......', sw: .25 },
  clock: { m: 80, sc: 'kafi', r: [0, 3, 6, 0], ...SLOW, c: '............1...', v: 'bansuri', l: '0...2.3.4.......6...5.4.2.......', sw: .32 },
  best: { m: 96, sc: 'yaman', r: [0, 4, 5, 1], ...FILMI, c: '....1.......1...', v: 'strings', l: '2...3.4.6.....4.5...4.3.2.......' },
  comment: { m: 126, sc: 'khamaj', r: [0, 0, 3, 4], ...BHANGRA, c: '..1...1...1...1.', v: 'tumbi', l: '4.4.4.2.5.5.4...2.2.4.2.0.0.....', sw: .18 },
  fans: { m: 100, sc: 'bilawal', r: [0, 3, 4, 0], ...BHANGRA, c: '....1.......1...', v: 'strings', l: '0.0.4...5.4.2...3.3.5...4.2.0...', sw: .22 },
  words: { m: 116, sc: 'khamaj', r: [0, 5, 3, 4], ...FILMI, c: '....1..1....1...', v: 'tumbi', l: 'a...6.5.4.5.6...5.4.2.4.0.......' },
  music: { m: 122, sc: 'kafi', r: [0, 0, 5, 6], ...BHANGRA, c: '....1.......1...', v: 'tumbi', l: '0.0.3.2.0...6.5.4.4.3.2.3...2...', sw: .12 },
  zomato: { m: 108, sc: 'khamaj', r: [0, 0, 6, 0], ...BHANGRA, c: '....1.1.....1.1.', v: 'tumbi', l: '2.4.4...5.4.5.6.4.2.2...1.2.0...', sw: .28 },
  swiggy: { m: 114, sc: 'kafi', r: [0, 3, 0, 6], ...BHANGRA, c: '....1.......1..1', v: 'strings', l: '0.0.2.3.4...3.2.4.4.6.5.4.3.2...', sw: .2 },
  rides: { m: 128, sc: 'khamaj', r: [0, 3, 0, 4], ...BHANGRA, c: '..1...1...1...1.', v: 'tumbi', l: '0.2.0.2.4...4.5.4.2.0.2.4...2...', sw: .16 },
  time: { m: 110, sc: 'bilawal', r: [0, 4, 3, 4], ...FILMI, c: '....1.......1.1.', v: 'strings', l: '0...2.4.5...4.2.4...5.6.a...6...', sw: .18 },
  tune: { m: 122, sc: 'kafi', r: [0, 0, 5, 6], ...BHANGRA, c: '....1.......1...', v: 'tumbi', l: '0.0.3.2.0...6.5.4.4.3.2.3...2...', sw: .12 },
  swiggytap: { m: 114, sc: 'kafi', r: [0, 3, 0, 6], ...BHANGRA, c: '....1.......1..1', v: 'strings', l: '0.0.2.3.4...3.2.4.4.6.5.4.3.2...', sw: .2 },
  streak: { m: 92, sc: 'bilawal', r: [0, 4, 3, 0], ...FILMI, c: '....1.......1...', v: 'bansuri', l: '4...4.5.4.2.....0.2.4...5.4.2...', sw: .24 },
  line: { m: 76, sc: 'bhairav', r: [0, 1, 0, 0], ...SLOW, c: '................', v: 'bansuri', l: '4.......5...4...2...1...0.......' },
  evidence: { m: 94, sc: 'bhairav', r: [0, 1, 0, 6], ...FILMI, c: '....1.......1..1', v: 'strings', l: '0.0.1...0.0.2...1.1.2.1.0.......' },
  verdict: { m: 116, sc: 'bilawal', r: [0, 3, 4, 0], ...BHANGRA, c: '....1.......1111', v: 'strings', l: '4.4.4.5.6...a...6.5.4.5.4.......', sw: .2 },
  bingo: { m: 124, sc: 'bilawal', r: [0, 3, 4, 0], ...BHANGRA, c: '..1...1...1...1.', v: 'tumbi', l: '4.2.0.2.4.4.4...3.1.3.4.2.......', sw: .18 },
  thennow: { m: 88, sc: 'bilawal', r: [0, 5, 3, 4], ...SLOW, c: '....1.......1...', v: 'bansuri', l: '2...4...5.4.....3...2.1.2.......', sw: .24 },
  rapid: { m: 132, sc: 'kafi', r: [0, 0, 6, 5], ...BHANGRA, c: '....1..1....1..1', v: 'tumbi', l: '0.4.0.4.3.2.0...6.5.4.3.2.0.....', sw: .1 },
  report: { m: 98, sc: 'khamaj', r: [0, 4, 0, 3], ...FILMI, c: '....1.......1...', v: 'strings', l: '0.2.4.2.5...4...0.2.4.6.5.4.....' },
  flags: { m: 106, sc: 'bhairavi', r: [0, 5, 6, 0], ...BHANGRA, c: '....1.......1.1.', v: 'tumbi', l: '4.4.5.4.2...1...2.2.4.2.1.0.....', sw: .2 },
  horoscope: { m: 82, sc: 'yaman', r: [0, 1, 4, 0], ...SLOW, c: '............1...', v: 'bansuri', l: '0.2.4...6...5...4.3.2...1...0...', sw: .3 },
  credits: { m: 84, sc: 'yaman', r: [0, 5, 1, 4], ...SLOW, c: '....1.......1...', v: 'bansuri', l: '4...6.a.6...4...3.4.2...1.0.....', sw: .2 }
};
// a real song that suits each card, to add with Instagram's own music sticker
export const SONG = { bingo: 'Ilahi', thennow: 'Purani Jeans', rapid: 'Chaiyya Chaiyya', report: 'Papa Kehte Hain', flags: 'Badtameez Dil', horoscope: 'Aane Wala Pal', poster: 'Om Shanti Om', numbers: 'Nagada Sang Dhol', year: 'Chak De! India', missing: 'Kabhi Alvida Naa Kehna', clock: 'Raat Akeli Hai', best: 'Kala Chashma', comment: 'Kuch Toh Log Kahenge', fans: 'Tera Yaar Hoon Main', words: 'Baatein Kuch Ankahee Si', music: 'Dil Chahta Hai', zomato: 'Khaike Paan Banaraswala', swiggy: 'Chicken Kuk-Doo-Koo', time: 'Ek Main Aur Ek Tu', tune: 'Dil Chahta Hai', swiggytap: 'Chicken Kuk-Doo-Koo', rides: 'Musafir Hoon Yaaron', streak: 'Yeh Dosti', line: 'Jhooth Bole Kauva Kaate', evidence: 'Dil Toh Baccha Hai Ji', verdict: 'Apna Time Aayega', credits: 'Kal Ho Naa Ho' };
export const moods = Object.keys(MOODS);
const hz = n => 220 * 2 ** (n / 12); let hiss;
const noise = c => { if (hiss?.rate !== c.sampleRate) { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; hiss = { rate: c.sampleRate, b }; } const n = c.createBufferSource(); n.buffer = hiss.b; return n; };
const env = (c, out, t, peak, len, rise = .006) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + len); g.connect(out); return g; };
const tone = (c, out, type, f, t, peak, len, cut, rise) => { const o = c.createOscillator(), g = env(c, out, t, peak, len, rise); o.type = type; o.frequency.setValueAtTime(f, t); if (cut) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.setValueAtTime(cut, t); q.frequency.exponentialRampToValueAtTime(Math.max(140, cut * .4), t + len); o.connect(q).connect(g); } else o.connect(g); o.start(t); o.stop(t + len + .02); return o; };
const burst = (c, out, t, peak, len, type, f, Q = 1) => { const n = noise(c), q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; q.Q.value = Q; n.connect(q).connect(env(c, out, t, peak, len)); n.start(t, Math.random() * .5); n.stop(t + len + .02); };
const PLAY = {
  tumbi(c, o, f, t, len) { const a = tone(c, o, 'sawtooth', f * 2.03, t, .13, .22, 5200); a.frequency.exponentialRampToValueAtTime(f * 2, t + .03); tone(c, o, 'square', f * 2, t, .045, .14, 6000); burst(c, o, t, .05, .02, 'highpass', 5000); },
  bansuri(c, o, f, t, len) { const a = tone(c, o, 'sine', f * 1.94, t, .2, len, 0, .06), v = c.createOscillator(), g = c.createGain(); a.frequency.exponentialRampToValueAtTime(f * 2, t + .08); v.frequency.value = 5.4; g.gain.value = f * .018; v.connect(g).connect(a.frequency); v.start(t + .12); v.stop(t + len); tone(c, o, 'triangle', f * 4, t, .02, len, 0, .06); burst(c, o, t, .03, len * .7, 'bandpass', f * 4, 6); },
  strings(c, o, f, t, len) { for (const [k, d] of [[2, .996], [2, 1.004], [1, 1]]) tone(c, o, 'sawtooth', f * k * d, t, .055, len, 3000, .04); }
};
export function step(c, out, id, i, t) { // schedule one sixteenth note; returns its length in seconds
  const M = MOODS[id] || MOODS.poster, S = SC[M.sc], L = 60 / M.m / 4, n = i % 16, bar = i / 16 | 0, root = M.r[bar % M.r.length], on = p => p[n] === '1', at = k => S[k % 7] + 12 * (k / 7 | 0), full = bar > 0 || n > 7; if (n % 2 && M.sw) t += L * M.sw;
  if (on(M.D)) { const o = tone(c, out, 'sine', 122, t, n ? .5 : .72, .3); o.frequency.exponentialRampToValueAtTime(58, t + .16); burst(c, out, t, .14, .03, 'lowpass', 900); } // dhol, bass side
  if (on(M.N)) { const a = n % 4 === 2 ? .2 : .13; tone(c, out, 'triangle', 392, t, a, .07); burst(c, out, t, a * 1.2, .05, 'bandpass', 3100, 2.5); } // dhol, stick side
  if (on(M.c)) for (const d of [0, .011, .024]) burst(c, out, t + d, .2, .1, 'bandpass', 1500, 1.2); // claps
  if (n % 4 === 2) burst(c, out, t, .05, .04, 'highpass', 8500); // chimta
  if (n === 0) { for (const k of [0, 2, 4]) for (const d of [.997, 1.003]) tone(c, out, 'sawtooth', hz(at(root + k)) * d, t, .026, L * 15.5, 1500, .09); } // harmonium
  if (n % 8 === 0) { tone(c, out, 'sawtooth', hz(-12), t, .035, L * 8, 700, .2); tone(c, out, 'sawtooth', hz(-5), t, .022, L * 8, 700, .2); } // drone
  if (on(M.D)) tone(c, out, 'triangle', hz(at(root) - 24), t, .26, L * 2.4, 600);
  const ch = M.l[i % 32]; if (full && ch !== '.') { let hold = 1; while (hold < 8 && M.l[(i + hold) % 32] === '.') hold++; const k = /[a-g]/.test(ch) ? ch.charCodeAt(0) - 90 : +ch; PLAY[M.v](c, out, hz(at(k)), t, Math.max(.2, L * hold * .95)); }
  return L;
}
let C = null, bus, muff, vol, rec, id = 'poster', i = 0, next = 0, timer = 0, muted = false; try { muted = localStorage.getItem('mute') === '1'; } catch { }
export const music = {
  get muted() { return muted; },
  unlock() { // must run inside a tap, or iPhones stay silent
    try { if (!C) { C = new (window.AudioContext || window.webkitAudioContext)(); bus = C.createGain(); muff = C.createBiquadFilter(); muff.type = 'lowpass'; muff.frequency.value = 18000; const k = C.createDynamicsCompressor(); k.threshold.value = -16; k.ratio.value = 5; vol = C.createGain(); vol.gain.value = 0; bus.connect(muff).connect(k).connect(vol).connect(C.destination); rec = C.createMediaStreamDestination?.(); if (rec) vol.connect(rec); } C.resume(); const s = C.createBufferSource(); s.buffer = C.createBuffer(1, 1, 22050); s.connect(C.destination); s.start(); } catch { C = null; }
  },
  start() { if (!C || timer) return; C.resume(); next = C.currentTime + .08; i = 0; this.level(); timer = setInterval(() => { if (C.state !== 'running') return; if (next < C.currentTime) next = C.currentTime + .05; while (next < C.currentTime + .18) next += step(C, bus, id, i++, next); }, 45); },
  level(on = true) { if (C) vol.gain.setTargetAtTime(on && !muted ? .55 : 0, C.currentTime, .12); },
  scene(k, asking) { if (!C) return; if (k && k !== id) { id = k; i = 0; } muff.frequency.setTargetAtTime(asking ? 620 : 18000, C.currentTime, .12); if (!asking) burst(C, bus, C.currentTime + .01, .16, .5, 'bandpass', 2600); },
  restart() { if (C) { i = 0; next = C.currentTime + .05; } },
  hit() { if (C && timer && !muted) { const t = C.currentTime + .01; tone(C, bus, 'sine', 90, t, .7, .3); burst(C, bus, t, .3, .12, 'lowpass', 1400); } },
  toggle() { muted = !muted; try { localStorage.setItem('mute', muted ? '1' : '0'); } catch { } this.level(); return muted; },
  stop() { clearInterval(timer); timer = 0; this.level(false); },
  hush(b) { if (C) b ? C.suspend() : C.resume(); },
  track() { return !muted && timer && rec ? rec.stream.getAudioTracks()[0] : null; }
};
