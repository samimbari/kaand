// The light behind every card: plain warm near-black in the middle, where the words stand, and a soft field of light at the edges, big at the bottom and small at the top right.
// A light is a shape run through a ramp of colours, from a pale core out into the dark. It is worked out once, very small, and the screen stretches it, so nothing has to be blurred while the wrap runs.
export const BASE = '#1a1617';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const RAMPS = { sun: ['#2a1650', '#6d1f78', '#cf2f68', '#ff6f3f', '#ffc06a', '#fff0d2'], dusk: ['#20184f', '#4a2aa6', '#a433a6', '#ff5c86', '#ffae94', '#ffeadf'], mint: ['#0c3038', '#12605a', '#1f9a72', '#63cf8d', '#c0ecb0', '#f4ffe6'], ember: ['#38123c', '#8f1c4c', '#dc4236', '#ff8a3c', '#ffcf86', '#fff3da'], night: ['#181a4a', '#38309a', '#7a3ccc', '#dc62bc', '#ffb0c4', '#ffeeec'] };
const COLOURS = Object.fromEntries(Object.entries(RAMPS).map(([k, R]) => [k, R.map(rgb)]));
const ball = (u, t, a, b, r, s = 1) => Math.exp(-(((u - a) / s) ** 2 + (t - b) ** 2) / (r * r)), bend = (u, t, k) => .035 * Math.sin(u * 5.2 + k) + .03 * Math.sin(t * 6.1 - k * 1.7 + u * 2.3);
/* u runs over the width, t from the edge of the screen inwards, both in widths of the picture. k makes each one its own */
const SHAPES = {
  sun: (u, t, k) => { const x = u + bend(u, t, k), d = Math.hypot((x - .6) / 1.15, t + .42); return .94 / (1 + Math.exp((d - .47) / .052)) + .34 * ball(u, t, .55, 0, .5, 1.5); }, // a sun half gone behind the edge
  leak: (u, t, k) => { const c = .01 + .2 * u * u + .03 * Math.sin(u * 4 + k), d = t + bend(u, t, k) - c; return 1.02 * Math.exp(-((d / (d < 0 ? .11 : .06)) ** 2)) * (.45 + .55 * u) + .36 * Math.exp(-((d / .27) ** 2)); }, // light through the film door
  burn: (u, t, k) => { const x = u + bend(u, t, k), y = t + bend(t, u, k + 2); return .95 * ball(x, y, .98, .1, .24) + .8 * ball(x, y, .52, -.05, .2, 1.4) + .5 * ball(x, y, .06, .1, .2) + .25 * ball(u, t, .6, 0, .5, 1.4); } // spots where the film was burnt
};
/* Two lights for each chapter: [shape, ramp, which one, strength]. The strengths are as bright as white words at the bottom of a shared picture allow (a test checks that) */
export const LIGHTS = {
  open: { low: ['burn', 'dusk', .4, .82], high: ['sun', 'night', 2.4, .62] },
  fun: { low: ['sun', 'sun', 1.1, .84], high: ['leak', 'dusk', 3.1, .62] },
  awards: { low: ['burn', 'sun', 3.4, .8], high: ['leak', 'ember', 1.2, .62] },
  year: { low: ['leak', 'dusk', 4.6, .78], high: ['burn', 'sun', 2, .62] },
  loved: { low: ['leak', 'ember', 2.2, .7], high: ['burn', 'sun', 4.2, .62] },
  built: { low: ['sun', 'ember', 5.2, .82], high: ['burn', 'dusk', .9, .62] },
  quiet: { low: ['sun', 'night', 2.9, .6], high: ['sun', 'dusk', 5, .42] },
  // the opening screens, each with colours of its own
  'o-back': { low: ['sun', 'sun', .7, .84], high: ['burn', 'ember', 3.3, .62] },
  'o-memories': { low: ['burn', 'dusk', 5.1, .82], high: ['sun', 'dusk', 1.6, .62] },
  'o-wall': { low: ['sun', 'ember', 3.8, .82], high: ['leak', 'sun', 2.7, .62] },
  'o-you': { low: ['leak', 'dusk', 1.4, .78], high: ['sun', 'sun', 4.4, .6] },
  'o-numbers': { low: ['burn', 'ember', 3.4, .72], high: ['burn', 'sun', .6, .62] },
  'o-game': { low: ['leak', 'mint', 3.1, .7], high: ['burn', 'ember', 5.4, .6] },
  'o-twist': { low: ['sun', 'night', 4.2, .74], high: ['leak', 'sun', 1.9, .62] },
  'o-pat': { low: ['sun', 'ember', 1.8, .5], high: ['sun', 'dusk', 3.6, .42] },
  'o-verdict': { low: ['sun', 'night', 2.2, .3], high: ['sun', 'night', 5.6, .26] }, // dark violet: only the lock glows there
  thanks: { low: ['sun', 'sun', 1.1, .84], high: ['leak', 'ember', 4.8, .6] }, // the thank you and the last page: warm
  song: { low: ['sun', 'ember', 5.2, .34], high: ['leak', 'dusk', 2, .24] }, // almost dark, because their photo is the light there
  gift: { low: ['sun', 'ember', 5.2, .3], high: ['sun', 'ember', 1.4, .62] }, // the same screen without a photo: the light comes from above
  wish: { low: ['sun', 'ember', 5.2, .5], high: ['leak', 'dusk', 2, .3] } // the last card, darker than the others, because its words are made of light
};
export const UNDER = .3; // the one along the bottom goes on this far below the screen, for a phone that hides its bars and suddenly shows more
export const DEEP = .72; // how high a light reaches, in widths of its own picture
/* the colour of a light at one spot: [red, green, blue, how much of it] */
export function lit([shape, ramp, k, power], high, u, t) {
  const R = COLOURS[ramp], n = R.length - 1, v = Math.max(0, Math.min(1, SHAPES[shape](u, t, k) * power * Math.min(1, (DEEP - t) / .2) * Math.min(1, u / .03, (1 - u) / (high ? .5 : .03)))), s = v * n, i = Math.min(n - 1, s | 0), m = s - i, a = Math.min(1, v / .42);
  return [...R[i].map((c, j) => c + (R[i + 1][j] - c) * m), a * a * (3 - 2 * a)];
}
const made = {};
export function light(name, high, under = 0, w = 132) {
  const key = name + high + under; if (made[key]) return made[key]; const L = LIGHTS[name][high ? 'high' : 'low'], h = Math.round(w * (DEEP + under)), c = cv(w, h), g = c.getContext('2d'), D = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5) / w, t = (high ? y + .5 : h - y - .5) / w - under, q = lit(L, high, high ? 1 - u : u, t), o = (y * w + x) * 4; D.data[o] = q[0]; D.data[o + 1] = q[1]; D.data[o + 2] = q[2]; D.data[o + 3] = q[3] * 255; }
  g.putImageData(D, 0, 0); return made[key] = c;
}
/* where the two stand on a screen or a picture of this size: [x, y, width, height]. A short, wide screen gets flatter ones, so the middle stays free */
export const spot = (high, w, h) => { const k = Math.min(1, h * .43 / (w * .84)); return high ? [w * .4, 0, w * .95, w * .33 * k] : [-w * .1, h - w * .84 * k, w * 1.2, w * .84 * k]; };
/* film grain, stronger than a phone's own steps between dark colours, so none of them show */
let sand; export const grain = () => { if (sand) return sand; const n = 256; sand = cv(n, n); const g = sand.getContext('2d'), d = g.createImageData(n, n); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() < .5 ? 0 : 255; d.data[i + 3] = Math.random() * 19; } g.putImageData(d, 0, 0); return sand; };
