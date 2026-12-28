// The story video: a year as a short trailer, with the friend as its star. It only draws. Nothing here knows a page, so it can run in a worker while the wrap is being watched.
// Their photos fill the screen, in their own colors. The words are few and Kaand says them, as a friend would, in the letters of the wrap: Syne for names and numbers, Figtree for the rest.
// Their @name stands under their name, and @kaand.wrap small under a number.
// Every picture lands on the beat. A photo comes with the place of its face, and the camera keeps that face whole, on the screen and clear of the words: clear() lists every shot where it doesn't.
// Instagram lays its own bars over the top 250 and the bottom 340 pixels of a story, so words stay between them.
export const W = 1080, H = 1920, FPS = 30, TOP = 250, LOW = 1580;
const L0 = 72, WIDE = W - 2 * L0, INK = '#fffaf3', SYNE = z => `800 ${z}px Syne,"Syne Ext",system-ui,sans-serif`, FIG = z => `600 ${z}px Figtree,"Figtree Ext",system-ui,sans-serif`;
/* how each mood moves. push: how long one picture takes to push the last one away, and how much of that is before the beat. punch: how close the camera starts. rise: how long a letter takes, and the wait before the next one */
export const MOODS = {
  soft: { bpm: 123, push: [.95, .4], punch: .06, settle: 1.6, rise: [1.05, .035], blur: 9, power: 3 },
  bold: { bpm: 126, push: [.46, .2], punch: .14, settle: .7, rise: [.62, .022], blur: 9, power: 4 }
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, go = (t, from, long) => clamp((t - from) / long), both = k => k * k * (3 - 2 * k), land = k => k >= 1 ? 1 : 1 - 2 ** (-10 * k) * (1 - k);
/* slow, very fast, slow: the push */
const sweep = (k, p) => k < .5 ? (2 * k) ** p / 2 : 1 - (2 - 2 * k) ** p / 2;
/* where the photo stands. at is the place on the screen the face goes to, as far as the photo's edges allow */
export function place(s, k, more = 1) {
  const { pic, face } = s.photo, [fx, fy] = s.on || face, z = Math.max(W / pic.width, H / pic.height) * mix(s.zoom[0], s.zoom[1], k) * more, w = pic.width * z, h = pic.height * z, [ax, ay] = s.at || [.5, .36];
  return { X: clamp(ax * W - fx * w, W - w, 0), Y: clamp(ay * H - fy * h, H - h, 0), w, h };
}
/* breaks a line so that its rows are about as long as each other */
function rows(x, text, wide) { const w = text.split(' '); for (let n = 1; ; n++) { let best = null; const cut = (from, left, L) => { if (left === 1) { const R = [...L, w.slice(from).join(' ')], m = Math.max(...R.map(r => x.measureText(r).width)); if (!best || m < best.m) best = { m, R }; return; } for (let i = from + 1; i <= w.length - left + 1; i++) cut(i, left - 1, [...L, w.slice(from, i).join(' ')]); }; cut(0, n, []); if (best.m <= wide || n >= w.length || n > 3) return best.R; } }
/* the kinds of words: their letter, their size, how strong they are, and the room above them as a part of their size */
const KIND = { name: [SYNE, 330, 1, .3], number: [SYNE, 215, 1, .32], head: [SYNE, 76, 1, .62], text: [FIG, 66, 1, .62], at: [FIG, 50, .9, .85], mark: [FIG, 36, .8, 1.35] };
/* kit: { mood, shots: [{ photo: { pic, face: [x, y, half its height] }, beats, zoom: [from, to], at, on, by: 'up' | 'left' | 'right' | 'cut', say: { rows: [[kind, words, beat, size]], y, ink, dark } } | { black, beats }] } */
export function film(kit) {
  const M = MOODS[kit.mood] || MOODS.soft, beat = 60 / M.bpm; let b = 0; const S = kit.shots.map(s => { const o = { ...s, from: b * beat, to: (b + s.beats) * beat }; b += s.beats; return o; }), long = b * beat;
  const box = (x, s) => { // the words of a shot, measured once
    if (s.words) return s.words; const R = []; for (const [kind, text, at = 0, size] of s.say?.rows || []) { const [font, most, a, room] = KIND[kind], one = kind === 'name' || kind === 'number'; let z = size || most; x.font = font(100); if (one) z = Math.min(z, 100 * WIDE / (x.measureText(text).width * .97)); x.font = font(z); (one ? [text] : rows(x, text, WIDE)).forEach((r, i) => R.push({ kind, f: font(z), z, a, text: r, at: (at + i * .3) * beat, room: i ? .3 : room })); }
    let Y = s.say?.y || LOW - 30; for (let i = R.length - 1; i >= 0; i--) { const r = R[i]; x.font = r.f; const m = x.measureText(r.text), tight = r.f.includes('Syne') ? -.03 * r.z : 0; r.y = Y; r.up = m.actualBoundingBoxAscent; r.down = Math.max(m.actualBoundingBoxDescent, 2); let n = 0; r.bits = [...r.text].map((c, j, all) => { const X = x.measureText(all.slice(0, j + 1).join('')).width - x.measureText(c).width + tight * j, o = { c, X, n }; n += r.f.includes('Syne') ? 1 : c === ' ' ? 2.2 : .0; return o; }); r.w = m.width + tight * (r.bits.length - 1); Y -= r.up + r.z * r.room + (R[i - 1]?.down || 0) * .8; } return s.words = R;
  };
  const top = R => R[0].y - R[0].up;
  /* a row of words comes up from behind an edge, letter by letter. A number counts up on its way */
  function row(x, r, t, ink) {
    const [dur, wait] = M.rise, d = t - r.at; if (d <= 0) return; x.save(); x.font = r.f; x.fillStyle = ink; x.beginPath(); x.rect(0, r.y - r.up - r.z * .08, W, r.up + r.down + r.z * .16); x.clip(); const a = r.a, far = r.up + r.down + r.z * .1, num = r.kind === 'number' && /^([\d.,]+)(.*)$/.exec(r.text);
    if (num) { const v = +num[1].replace(/,/g, ''), k = land(go(d, 0, dur * 1.5)), q = land(go(d, 0, dur)), text = (num[1].includes('.') ? (v * k).toFixed(1) : Math.round(v * k).toLocaleString('en-IN')) + num[2]; if (k < .999) { let X = L0; x.globalAlpha = a * clamp(q * 2); for (const c of text) { x.fillText(c, X, r.y + (1 - q) * far); X += x.measureText(c).width - .03 * r.z; } x.restore(); return; } }
    for (const o of r.bits) { const q = land(go(d, o.n * wait, dur)); if (q <= 0) continue; x.globalAlpha = a * clamp(q * 1.6); x.fillText(o.c, L0 + o.X, r.y + (1 - q) * far); } x.restore();
  }
  function shot(x, s, t, late = 0) { // t counts from the beat it lands on, and is below 0 while it still pushes its way in
    const early = s.by === 'cut' ? 0 : M.push[1], len = s.to - s.from, p = place(s, clamp((t + early) / (len + early)), 1 + M.punch * (s.hit || 1) * (1 - land(go(t, -early, M.settle)))); x.imageSmoothingQuality = 'high'; x.drawImage(s.photo.pic, p.X, p.Y, p.w, p.h); const R = box(x, s); if (!R.length) return;
    // a shadow only as tall as the words, soft at its edge, so the rest of the photo keeps its own light. Words on a bright sky are dark instead and need none
    if (!s.say.ink) { const a = both(go(t, R[0].at - .1, .5)) * (s.say.dark ?? .45), y0 = top(R) - 400, g = x.createLinearGradient(0, y0, 0, H), full = (top(R) + 60 - y0) / (H - y0); for (let i = 0; i <= 16; i++) g.addColorStop(i / 16, `rgba(16,10,8,${a * both(clamp(i / 16 / full))})`); x.fillStyle = g; x.fillRect(0, y0, W, H - y0); }
    x.save(); x.translate(0, late); for (const r of R) row(x, r, t, s.say.ink || INK); x.restore();
    if (s.mark) { x.save(); x.font = FIG(32); x.textAlign = 'right'; x.globalAlpha = .72 * both(go(t, 2.5 * beat, .8)); x.fillStyle = INK; x.fillText(s.mark, W - 60, LOW + 60); x.restore(); }
  }
  /* the next picture pushes the last one away. Both move at their own speed, which gives depth */
  function push(x, a, b, t, k) {
    const up = b.by !== 'left' && b.by !== 'right', d = b.by === 'right' ? -1 : 1, L = up ? H : W, e = (1 - k) * L * d; x.save(); up ? x.translate(0, -k * L * .32) : x.translate(-k * L * .32 * d, 0); shot(x, a, t - a.from); x.restore(); x.fillStyle = `rgba(8,5,4,${.45 * k})`; x.fillRect(0, 0, W, H);
    x.save(); x.beginPath(); up ? x.rect(0, e, W, H) : x.rect(e, 0, W, H); x.clip(); up ? x.translate(0, e * .6) : x.translate(e * .6, 0); shot(x, b, t - b.from); x.restore();
  }
  function scene(x, t) {
    let i = S.findIndex(s => t < s.to - 1e-6); if (i < 0) i = S.length - 1; const s = S[i], n = S[i + 1], p = S[i - 1], [dur, pre] = M.push, dt = t - s.from;
    if (s.black) { shot(x, p, t - p.from); x.fillStyle = `rgba(8,5,4,${both(go(dt, 0, s.fade || .7))})`; x.fillRect(0, 0, W, H); return; }
    if (n && !n.black && n.by !== 'cut' && t > s.to - pre) return push(x, s, n, t, sweep(go(t, s.to - pre, dur), M.power)); if (p && !p.black && s.by !== 'cut' && dt < dur - pre) return push(x, p, s, t, sweep(go(dt, -pre, dur), M.power));
    shot(x, s, dt); if (p?.black && dt < 1.3) { x.fillStyle = `rgba(8,5,4,${1 - both(go(dt, 0, 1.3))})`; x.fillRect(0, 0, W, H); }
  }
  const moving = t => S.some((s, i) => i && s.by !== 'cut' && !s.black && !S[i - 1].black && t > s.from - M.push[1] && t < s.from - M.push[1] + M.push[0]);
  return {
    long, beat, shots: S,
    /* a push is so fast that it needs the blur a real camera gives it: a few moments between two frames, laid over each other */
    draw(x, t) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; if (!moving(t)) return scene(x, t); layer ||= surface(); const y = layer.getContext('2d');
      for (let j = 0; j < M.blur; j++) { y.setTransform(1, 0, 0, 1, 0, 0); y.globalAlpha = 1; scene(y, t + j / M.blur * .55 / FPS); x.globalAlpha = 1 / (j + 1); x.drawImage(layer, 0, 0); } x.globalAlpha = 1;
    },
    /* the shots where a face is cut or stands behind a word. There must be none */
    clear(x) {
      const bad = []; for (const [i, s] of S.entries()) { if (s.black || s.detail) continue; for (const k of [0, .25, .5, .75, 1]) for (const more of [1, 1 + M.punch * .3]) { const p = place(s, k, more), [fx, fy, r] = s.photo.face, X = p.X + fx * p.w, Y = p.Y + fy * p.h, q = r * p.h; if (X - q * .75 < 0 || X + q * .75 > W || Y - q < 40 || Y + q > H) bad.push([i, k, 'cut']); for (const w of box(x, s)) { if (Y + q > w.y - w.up && Y - q < w.y && X + q * .75 > L0 && X - q * .75 < L0 + w.w) bad.push([i, k, 'covered: ' + w.text]); if (w.y - w.up < TOP || w.y > LOW || L0 + w.w > W - 40) bad.push([i, k, 'outside: ' + w.text]); } } } return bad;
    }
  };
}
let layer; const surface = () => { const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(W, H) : document.createElement('canvas'); c.width = W; c.height = H; return c; };
