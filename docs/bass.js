// The bass drop: a soft riser, and then one deep hit. Made in the page out of tones and noise, so there is no file and nothing to license. The wrap plays it at its few big reveals (sound.js), and the clip for a story has it too.
/* c: the sound engine. out: where it goes. at: the second of the hit. up: how long the riser before it is, 0 for none. k: how strong. Gives back everything that sounds, so it can be stopped */
export function bass(c, out, at, up = 0, k = 1) {
  const all = [], gain = (to, ...points) => { const g = c.createGain(); g.gain.setValueAtTime(points[0][0], points[0][1]); points.slice(1).forEach(([v, t, soft]) => soft ? g.gain.exponentialRampToValueAtTime(v, t) : g.gain.linearRampToValueAtTime(v, t)); g.connect(to); return g; }, run = (s, to, a, b) => { s.connect(to); s.start(a); s.stop(b); all.push(s); return s; };
  const tone = (type, from, to, slide, loud, long) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, at); o.frequency.exponentialRampToValueAtTime(to, at + slide); return run(o, gain(out, [.0001, at], [loud * k, at + .008], [.0001, at + long, true]), at, at + long + .05); };
  const noise = s => { const n = Math.ceil(s * c.sampleRate), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const q = c.createBufferSource(); q.buffer = b; return q; }, filter = (type, f, to) => { const q = c.createBiquadFilter(); q.type = type; q.frequency.value = f; q.connect(to); return q; };
  tone('sine', 115, 44, .2, .6, 1.2); // the deep one, for headphones and speakers
  tone('triangle', 230, 98, .14, .34, .55); tone('sine', 300, 150, .1, .16, .32); // and its warmth, between 90 and 200 Hz, because the small speaker of a phone can't play the deep one
  run(noise(.09), filter('lowpass', 1100, gain(out, [.0001, at], [.2 * k, at + .003], [.0001, at + .08, true])), at, at + .09);
  if (up > .25) { const a = at - up, f = filter('bandpass', 500, gain(out, [.0001, a], [.085 * k, at - .04, true], [.0001, at])); f.Q.value = .8; f.frequency.setValueAtTime(350, a); f.frequency.exponentialRampToValueAtTime(5200, at); run(noise(up), f, a, at); }
  return all;
}
