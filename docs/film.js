// The story video: a year as a short trailer, with the friend as its star. It only draws. Nothing here knows a page, so it can run in a worker while the wrap is being watched.
// Their photos fill the screen, in their own colors. The words are few and Kaand says them, as a friend would. Kaand's own name stands small in a corner of the last picture and nowhere else.
// Every cut lands on the beat. A photo comes with the place of its face, and the camera keeps that face whole, on the screen and clear of the words: clear() proves it for every frame.
// Instagram lays its own bars over the top 250 and the bottom 340 pixels of a story, so words stay between them.
export const W = 1080, H = 1920, FPS = 30, TOP = 250, LOW = 1580;
const L0 = 84, WIDE = W - 2 * L0, INK = '#fffaf3';
const serif = (z, it) => `${it ? 'italic ' : ''}500 ${z}px "Cormorant Garamond",Georgia,serif`, sans = z => `600 ${z}px Figtree,system-ui,sans-serif`, tall = z => `400 ${z}px "Six Caps","Arial Narrow",sans-serif`;
/* melt is how long one picture takes to become the next. It is 0, a clean cut, because halfway through a melt a face has four eyes */
/* how each mood moves and which letters it wears. The words are the friend's, so they come with the kit */
export const MOODS = {
  soft: { bpm: 123, calm: true, melt: 0, ease: .9, name: serif, most: 400, small: (z) => serif(z * 1.18, true), line: z => serif(z * 1.22), credit: z => serif(z * 1.25) },
  bold: { bpm: 126, melt: 0, ease: .32, name: tall, most: 760, small: z => sans(z * .92), line: z => sans(z), credit: z => tall(z * 2.3) }
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, go = (t, from, long) => clamp((t - from) / long), out = k => 1 - (1 - k) ** 3, both = k => k * k * (3 - 2 * k);
/* where the photo stands. at is the place on the screen the face goes to, as far as the photo's edges allow */
export function place(s, k) {
  const { pic, face } = s.photo, [fx, fy] = s.on || face, z = Math.max(W / pic.width, H / pic.height) * mix(s.zoom[0], s.zoom[1], k), w = pic.width * z, h = pic.height * z, [ax, ay] = s.at || [.5, .36];
  return { X: clamp(ax * W - fx * w, W - w, 0), Y: clamp(ay * H - fy * h, H - h, 0), w, h };
}
/* breaks a line so that its rows are about as long as each other */
function rows(x, text, wide) { const w = text.split(' '); for (let n = 1; ; n++) { let best = null; const cut = (from, left, L) => { if (left === 1) { const R = [...L, w.slice(from).join(' ')], m = Math.max(...R.map(r => x.measureText(r).width)); if (!best || m < best.m) best = { m, R }; return; } for (let i = from + 1; i <= w.length - left + 1; i++) cut(i, left - 1, [...L, w.slice(from, i).join(' ')]); }; cut(0, n, []); if (best.m <= wide || n >= w.length || n > 3) return best.R; } }
const fitted = (x, font, text, w, most) => { x.font = font(100); return Math.min(most, 100 * w / x.measureText(text).width); };
/* kit: { mood, name, shots: [{ photo: { pic, face: [x, y, half its height] }, beats, zoom: [from, to], at, on, say }], black: beats of dark before the last shot } */
export function film(kit) {
  const M = MOODS[kit.mood] || MOODS.soft, beat = 60 / M.bpm; let b = 0; const S = kit.shots.map(s => { const o = { ...s, from: b * beat, to: (b + s.beats) * beat }; b += s.beats; return o; }), long = b * beat;
  const box = (x, s) => { // the words of a shot, measured once: rows with their size, place and the second they come
    if (s.words) return s.words; const y = s.say, R = []; if (!y) return s.words = R; const left = y.left ?? L0, al = y.mid ? 'center' : 'left', X = y.mid ? W / 2 : left, put = (font, z, text, at, a = 1) => R.push({ f: font, z, text, at: at * beat, a, X, al }); const wide = y.wide || WIDE;
    if (y.small) put(M.small(y.sz || 58), y.sz || 58, y.small, y.at || .1, .96);
    if (y.name) { const z = fitted(x, M.name, y.name, wide, y.most || M.most); put(M.name(z), z, y.name, y.nat ?? (y.at || 0) + .1); }
    for (const l of y.lines || []) { const z = l.z || 78; x.font = M.line(z); rows(x, l.t, wide).forEach((r, i) => put(M.line(z), z, r, l.at + i * .35)); }
    if (y.credit) { const z = y.cz || 84; x.font = M.credit(z); rows(x, y.credit, wide).forEach((r, i) => put(M.credit(z), kit.mood === 'bold' ? z * 2.1 : z * 1.2, r, (y.at || .1) + .9 + i * .35)); }
    let Y = y.y || LOW - 40; for (let i = R.length - 1; i >= 0; i--) { x.font = R[i].f; const m = x.measureText(R[i].text); R[i].y = Y; R[i].up = m.actualBoundingBoxAscent; R[i].w = m.width; Y -= Math.max(R[i].up, R[i].z * .72) + (R[i - 1]?.f === R[i].f ? R[i].z * .42 : y.gap ?? 44); } return s.words = R;
  };
  const top = R => Math.min(...R.map(r => r.y - r.up)), low = R => Math.max(...R.map(r => r.y)) + 24;
  function shot(x, s, t) {
    const k = go(t, 0, s.to - s.from), p = place(s, M.calm ? k : mix(k, out(go(t, 0, .5)), .45)); x.imageSmoothingQuality = 'high'; x.drawImage(s.photo.pic, p.X, p.Y, p.w, p.h); const R = box(x, s); if (!R.length) return;
    // a shadow only as tall as the words, soft at both ends, so the rest of the photo keeps its own light. Words on a bright sky are dark instead and need none
    if (!s.say.ink) { const a = both(go(t, R[0].at, .5)) * (s.say.dark ?? .5), down = R.at(-1).y > 1200, y0 = top(R) - 400, y1 = down ? H : low(R) + 210, g = x.createLinearGradient(0, y0, 0, y1), full = down ? (top(R) + 40 - y0) / (y1 - y0) : .5; for (let i = 0; i <= 16; i++) { const v = i / 16; g.addColorStop(v, `rgba(16,10,8,${a * both(clamp(v / full)) * (down ? 1 : both(clamp((1 - v) / full)))})`); } x.fillStyle = g; x.fillRect(0, y0, W, y1 - y0); }
    for (const r of R) { const q = go(t, r.at, M.ease); if (q <= 0) continue; x.save(); x.font = r.f; x.textAlign = r.al; x.fillStyle = s.say.ink || INK; x.globalAlpha = r.a * both(q); x.fillText(r.text, r.X, r.y + (M.calm ? 0 : (1 - out(q)) * 18)); x.restore(); }
    if (s.mark) { x.save(); x.font = sans(33); x.textAlign = 'right'; x.globalAlpha = .72 * both(go(t, 2 * beat, .8)); x.fillStyle = INK; x.fillText(s.mark, W - 60, LOW + 46); x.restore(); }
  }
  return {
    long, beat, shots: S,
    draw(x, t) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; let i = S.findIndex(s => t < s.to - 1e-6); if (i < 0) i = S.length - 1; const s = S[i], dt = t - s.from;
      if (s.black) { const p = S[i - 1], k = both(go(dt, 0, s.fade || .7)); shot(x, p, t - p.from); x.fillStyle = `rgba(8,5,4,${k})`; x.fillRect(0, 0, W, H); return; }
      shot(x, s, dt); const m = Math.min(M.melt, (s.to - s.from) / 3), n = S[i + 1], p = S[i - 1];
      // one picture melts into the next, half before the beat and half after it
      if (m && n && !n.black && t > s.to - m / 2) over(x, n, 0, both((t - s.to + m / 2) / m)); else if (m && p && dt < m / 2) { if (p.black) { x.fillStyle = `rgba(8,5,4,${1 - both(go(dt, 0, 1))})`; x.fillRect(0, 0, W, H); } else { x.globalAlpha = 1; shot(x, p, t - p.from); over(x, s, dt, both((dt + m / 2) / m)); } } else if (p?.black && dt < 1.1) { x.fillStyle = `rgba(8,5,4,${1 - both(go(dt, 0, M.calm ? 1.1 : .12))})`; x.fillRect(0, 0, W, H); }
    },
    /* the frames where a face is cut or stands behind a word. There must be none */
    clear(x) {
      const bad = []; for (const [i, s] of S.entries()) { if (s.black || s.detail) continue; for (const k of [0, .25, .5, .75, 1]) { const p = place(s, k), [fx, fy, r] = s.photo.face, X = p.X + fx * p.w, Y = p.Y + fy * p.h, q = r * p.h; if (X - q * .75 < 0 || X + q * .75 > W || Y - q < 60 || Y + q > H) bad.push([i, k, 'cut']); for (const w of box(x, s)) { const l = w.al === 'center' ? w.X - w.w / 2 : w.X; if (Y + q > w.y - w.up && Y - q < w.y && X + q * .75 > l && X - q * .75 < l + w.w) bad.push([i, k, 'covered: ' + w.text]); if (w.y - w.up < TOP || w.y > LOW || l < 40 || l + w.w > W - 40) bad.push([i, k, 'outside: ' + w.text]); } } } return bad;
    }
  };
  function over(x, s, dt, a) { layer ||= surface(); const y = layer.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.globalAlpha = 1; shot(y, s, dt); x.save(); x.globalAlpha = a; x.drawImage(layer, 0, 0); x.restore(); }
}
let layer; const surface = () => { const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(W, H) : document.createElement('canvas'); c.width = W; c.height = H; return c; };
