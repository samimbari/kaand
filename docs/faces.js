// Finds the faces in a photo, right on the phone, so the story video never cuts one or writes over it. It only knows that there is a face and where. It can't tell whose it is, or anything about it.
// After pico by Nenad Markuš (github.com/nenadmarkus/pico), whose trained trees are in faces.bin. The MIT License, Copyright (c) 2013 Nenad Markus: its text is in faces-LICENSE.txt.
export function eyes(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), deep = v.getInt32(8, true), n = v.getInt32(12, true), leaves = 1 << deep, codes = new Int8Array(n * 4 * leaves), says = new Float32Array(n * leaves), least = new Float32Array(n); let p = 16;
  for (let t = 0; t < n; t++) { codes.set(new Int8Array(bytes.buffer, bytes.byteOffset + p, 4 * leaves - 4), t * 4 * leaves + 4); p += 4 * leaves - 4; for (let i = 0; i < leaves; i++, p += 4) says[t * leaves + i] = v.getFloat32(p, true); least[t] = v.getFloat32(p, true); p += 4; }
  return (r, c, s, px, wide) => { r *= 256; c *= 256; let at = 0, sum = 0; for (let t = 0; t < n; t++) { let i = 1; for (let d = 0; d < deep; d++) { const k = at + 4 * i; i = 2 * i + (px[(r + codes[k] * s >> 8) * wide + (c + codes[k + 1] * s >> 8)] <= px[(r + codes[k + 2] * s >> 8) * wide + (c + codes[k + 3] * s >> 8)] ? 1 : 0); } sum += says[leaves * t + i - leaves]; if (sum <= least[t]) return -1; at += 4 * leaves; } return sum - least[n - 1]; };
}
const share = (a, b) => { const h = Math.max(0, Math.min(a.y + a.s / 2, b.y + b.s / 2) - Math.max(a.y - a.s / 2, b.y - b.s / 2)), w = Math.max(0, Math.min(a.x + a.s / 2, b.x + b.s / 2) - Math.max(a.x - a.s / 2, b.x - b.s / 2)); return h * w / (a.s * a.s + b.s * b.s - h * w); };
/* px is the photo in grey, w wide and h high. Each face comes as { x, y, s, q }: its middle, its size and how sure it is, as parts of the photo's width and height (s of the height) */
export function faces(look, px, w, h, { from = .07, to = .9, sure = 6 } = {}) {
  const L = []; for (let s = Math.max(24, Math.min(w, h) * from); s < Math.min(w, h) * to; s *= 1.12) { const step = Math.max(1, s * .1 | 0), off = (s / 2 + 1) | 0, S = s | 0; for (let y = off; y <= h - off; y += step) for (let x = off; x <= w - off; x += step) { const q = look(y, x, S, px, w); if (q > 0) L.push({ x, y, s: S, q }); } }
  L.sort((a, b) => b.q - a.q); const out = [], used = new Set; L.forEach((a, i) => { if (used.has(i)) return; let n = 0, x = 0, y = 0, s = 0, q = 0; L.forEach((b, j) => { if (j >= i && !used.has(j) && share(a, b) > .2) { used.add(j); n++; x += b.x; y += b.y; s += b.s; q += b.q; } }); out.push({ x: x / n / w, y: y / n / h, s: s / n / h, q }); });
  return out.filter(f => f.q > sure).sort((a, b) => b.q - a.q);
}
/* the photo in grey, and leaning a little to each side, because people hold their heads that way */
export function grey(d, w, h) { const g = new Uint8Array(w * h); for (let i = 0; i < g.length; i++) g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8; return g; }
export function find(look, px, w, h, o) {
  const all = faces(look, px, w, h, o).map(f => ({ ...f, a: 0 })); for (const a of [-.38, .38]) { const c = Math.cos(a), s = Math.sin(a), T = new Uint8Array(w * h), cx = w / 2, cy = h / 2; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const X = Math.round(c * (x - cx) - s * (y - cy) + cx), Y = Math.round(s * (x - cx) + c * (y - cy) + cy); T[i] = X >= 0 && Y >= 0 && X < w && Y < h ? px[Y * w + X] : 0; }
    for (const f of faces(look, T, w, h, o)) { const x = f.x * w - cx, y = f.y * h - cy; all.push({ ...f, x: (c * x - s * y + cx) / w, y: (s * x + c * y + cy) / h, a }); } }
  all.sort((a, b) => b.q - a.q); const out = []; for (const f of all) { const o = out.find(o => Math.hypot((o.x - f.x) * w / h, o.y - f.y) < Math.max(o.s, f.s) * .55); if (o) { o.q += f.q * .5; continue; } if (f.x > .02 && f.x < .98 && f.y > .02 && f.y < .98) out.push({ ...f }); } return out;
}
