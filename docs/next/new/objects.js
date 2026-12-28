// The 3D objects. The pictures are clean and small; the film grain is laid on here, once, when a picture arrives.
// Put the .webp files in docs/3d/ and this file beside cards.js. Nothing is loaded until load() asks for it.
export const AT = new URL('./3d/', import.meta.url).href, NO = new URL(import.meta.url).search;
/* the objects that are made so far. An id that isn't here is never asked for, and its card stays as it was */
export const MADE = 'gym sport dance fashion makeup food cafe photo music art books comedy travel pets family lock medal flag_green flag_red'.split(' ');
/* the emoji that stood in a card before, and the object that takes its place */
export const OBJECT = { '🏋️': 'gym', '🏏': 'sport', '💃': 'dance', '👗': 'fashion', '💄': 'makeup', '🍜': 'food', '☕': 'cafe', '📷': 'photo', '🎤': 'music', '🎨': 'art', '📚': 'books', '😂': 'comedy', '🧭': 'travel', '🐾': 'pets', '🏠': 'family', '🏆': 'trophy', '🔒': 'lock', '🏅': 'medal' };
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), all = new Map;
/* one grey tile of soft noise, about one and a half pixels a grain */
let sand; const tile = () => { if (sand) return sand; const n = 192, v = new Float32Array(n * n).map(() => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / .707; }), at = (x, y) => v[(y + n) % n * n + (x + n) % n]; sand = canvas(n, n); const g = sand.getContext('2d'), d = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const s = (at(x, y) * 4 + (at(x - 1, y) + at(x + 1, y) + at(x, y - 1) + at(x, y + 1)) * 1.6) / 5.1, i = (y * n + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 128 + s * 128 * .19; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return sand; };
/* strength 1 for a large object, .6 for a badge: more than that looks like dirt */
function grainy(img, strength) { const c = canvas(img.naturalWidth || img.width, img.naturalHeight || img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0); g.globalCompositeOperation = 'overlay'; g.globalAlpha = strength; g.fillStyle = g.createPattern(tile(), 'repeat'); g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(img, 0, 0); return c; }
/* load('gym-s') a badge, load('gym') a large one, load('gym-turn') the turn. Gives null, never an error, when a picture doesn't come: draw the emoji then */
export const load = name => all.get(name) || all.set(name, new Promise(ok => { const i = new Image; i.crossOrigin = 'anonymous'; i.onload = () => ok(grainy(i, /-(s|turn|turn-l)$/.test(name) ? .6 : 1)); i.onerror = () => { all.delete(name); ok(null); }; i.src = `${AT}${name}.webp${NO}`; }).then(c => { if (c) ready.set(name, c); return c; })).get(name);
const ready = new Map; export const FRAMES = 8;
/* draws an object that has been loaded, X, Y the middle, z the width. t from 0 to 1 is how far it has turned. False when it isn't there yet */
export function draw(x, id, X, Y, z, { small = true, t = 1 } = {}) {
  const strip = t < 1 && ready.get(id + (z > 260 ? '-turn-l' : '-turn')), c = strip || solid(id, small); if (!c) return false;
  if (strip) { const w = c.height, at = t * (FRAMES - 1), k = Math.min(FRAMES - 2, Math.floor(at)), f = at - k, one = (i, a) => { x.globalAlpha = a; x.drawImage(c, i * w, 0, w, w, X - z / 2, Y - z / 2, z, z); }, was = x.globalAlpha; one(k, 1); if (f > .02) one(k + 1, f); x.globalAlpha = was; } /* one picture melts into the next */ else x.drawImage(c, X - z / 2, Y - z / 2, z, z); return true;
}
/* the picture itself, the small one or the large one, or nothing when it didn't come */
export const solid = (id, small) => id && (ready.get(id + (small ? '-s' : '')) || ready.get(id) || ready.get(id + '-s')) || null;
/* a turn has to be as sharp as the picture it ends on, so a large object only turns with large frames */
export const turns = (id, w) => ready.has(id + (w > 260 ? '-turn-l' : '-turn'));
