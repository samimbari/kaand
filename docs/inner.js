// Some posts are a picture on a blurred or plain frame. As a large background that shows a hard edge inside the photo. This finds the frame, so only the picture in it is used.
/* L: brightness of w x h points, row by row. Gives [x, y, w, h] of the picture inside in parts of 1, 'odd' when there may be a frame but it isn't certain, or null */
export function inner(L, w, h) {
  const side = turned => { // the lines straight across, seen from the top (or, turned, from the left)
    const n = turned ? w : h, m = turned ? h : w, at = (i, j) => turned ? L[j * w + i] : L[i * w + j], line = [0], busy = []; for (let i = 0; i < n; i++) { let hit = 0, own = 0; for (let j = 0; j < m; j++) { if (i && Math.abs(at(i, j) - at(i - 1, j)) > 9) hit++; if (j) own += Math.abs(at(i, j) - at(i, j - 1)); } if (i) line[i] = hit / m; busy[i] = own / (m - 1); }
    const mean = (a, b) => { let s = 0; for (let i = a; i < b; i++) s += busy[i]; return s / Math.max(1, b - a); }, rough = (a, b) => { let s = 0; for (let i = Math.max(1, a); i < b; i++) s = Math.max(s, line[i]); return s; };
    const calm = (a, b, c, d) => mean(a, b) < 4 && mean(a, b) < .45 * mean(c, d) && rough(a + 1, b) < .3; let top = 0, end = n; const from = Math.max(2, Math.round(n * .04)), to = Math.round(n * .42);
    for (let i = from; i <= to; i++) if (line[i] > .55 && calm(0, i - 1, i + 1, Math.round(n / 2))) { top = i; break; } for (let i = n - from; i >= n - to; i--) if (line[i] > .55 && calm(i + 1, n, Math.round(n / 2), i - 1)) { end = i; break; }
    return !top && end === n ? null : top && end < n && Math.abs(top - (n - end)) <= Math.max(2, n * .04) ? [(top + 1) / n, (end - top - 2) / n] : 'odd'; };
  const a = side(false), b = side(true); if (!a && !b) return null; if (a === 'odd' || b === 'odd') return 'odd'; return [b ? b[0] : 0, a ? a[0] : 0, b ? b[1] : 1, a ? a[1] : 1];
}
const known = new WeakMap;
/* the same for a loaded photo, worked out once. A photo that can't be read counts as one without a frame */
export function within(img) {
  if (!img || typeof document === 'undefined') return null; if (known.has(img)) return known.get(img); let r = null;
  try { const w = 96, h = Math.max(24, Math.min(200, Math.round(w * img.height / img.width))), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h); const D = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h); for (let i = 0; i < L.length; i++) L[i] = .3 * D[i * 4] + .59 * D[i * 4 + 1] + .11 * D[i * 4 + 2]; r = inner(L, w, h); } catch { }
  known.set(img, r); return r;
}
