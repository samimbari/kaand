// The story video: a friend's year as one short film, drawn frame by frame. It only draws. Nothing here knows a page, so it runs in a worker while the wrap is being watched.
// Everything lands on the beat of the song. SCENES says what comes and for how many beats, and draw(x, t) paints the picture at t seconds, in any order.
// Instagram lays its own bars over the top 250 and the bottom 340 pixels of a story, so words stay between them.
import { BASE, light, spot, grain } from './light.js?v=61';
export const W = 1080, H = 1920, FPS = 30, BPM = 126, BEAT = 60 / BPM;
const X0 = 90, WIDE = W - 2 * X0, S = z => `800 ${z}px Syne,system-ui,sans-serif`, F = z => `600 ${z}px Figtree,system-ui,sans-serif`;
const CREAM = '#fff8f2', TILT = -.14;
/* ---- time ---- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), bez = (x1, y1, x2, y2) => t => { if (t <= 0) return 0; if (t >= 1) return 1; const at = (a, b, s) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3; let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (at(x1, x2, m) < t) lo = m; else hi = m; } return at(y1, y2, (lo + hi) / 2); };
const land = bez(.16, 1, .3, 1), travel = bez(.65, 0, .2, 1), settle = bez(.3, 0, .25, 1), go = (t, from, long) => clamp((t - from) / long), mix = (a, b, k) => a + (b - a) * k;
const pop = t => { if (t <= 0) return 0; if (t >= 1) return 1; const c = 1.4; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
/* how hard the beat is hitting just now: 1 on it, gone before the next */
const thump = t => Math.exp(-(((t / BEAT) % 1 + 1) % 1) * 5);
/* ---- drawing ---- */
const cover = (x, c, X, Y, w, h, zoom = 1, up = .36) => { const k = Math.max(w / c.width, h / c.height) * zoom, sw = w / k, sh = h / k; x.drawImage(c, (c.width - sw) / 2, (c.height - sh) * up, sw, sh, X, Y, w, h); };
const card = (x, c, X, Y, w, h, r, o = {}) => { x.save(); x.beginPath(); x.roundRect(X, Y, w, h, r); x.clip(); cover(x, c, X, Y, w, h, o.zoom, o.up); x.restore(); };
const shade = (x, L, X = 0, Y = 0, w = W, h = H) => { const g = x.createLinearGradient(0, Y, 0, Y + h); L.forEach(([t, a]) => g.addColorStop(t, `rgba(18,12,15,${a})`)); x.fillStyle = g; x.fillRect(X, Y, w, h); };
const glow = (x, X, Y, r, rgb, a) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); [[0, 1], [.3, .62], [.6, .2], [1, 0]].forEach(([t, k]) => g.addColorStop(t, `rgba(${rgb},${a * k})`)); x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); };
const size = (x, font, t, w, most) => { x.font = font(100); return Math.min(most, 100 * w / x.measureText(t).width); };
/* a line that rises from behind an edge. at is the second it starts */
function rise(x, text, X, Y, font, col, t, at, { long = .7, al = 'left', deep } = {}) {
  const k = land(go(t, at, long)); if (k <= 0) return; x.font = font; const z = +/([\d.]+)px/.exec(font)[1]; x.save(); x.beginPath(); x.rect(0, Y - z * .98, W, z * (deep || 1.26)); x.clip(); x.globalAlpha *= clamp(k * 2.5); x.fillStyle = col; x.textAlign = al; x.fillText(text, X, Y + (1 - k) * z * 1.1); x.restore();
}
const soft = (x, text, X, Y, font, col, t, at, { long = .6, al = 'left', a = 1 } = {}) => { const k = land(go(t, at, long)); if (k <= 0) return; x.save(); x.font = font; x.globalAlpha *= k * a; x.fillStyle = col; x.textAlign = al; x.fillText(text, X, Y + (1 - k) * 26); x.restore(); };
/* the title breaks into lines that are each as wide as the screen, so short words are huge */
export function poster(x, text, w = WIDE, most = 230, rows = 3) {
  const words = text.split(' '), n = words.length; let best = null; for (let cut = 0; cut < 1 << (n - 1); cut++) { const L = [[words[0]]]; for (let i = 1; i < n; i++) if (cut >> (i - 1) & 1) L.push([words[i]]); else L.at(-1).push(words[i]); if (L.length > rows) continue; const T = L.map(l => l.join(' ')), Z = T.map(t => size(x, S, t, w, most)), score = Math.min(...Z) * 3 + Z.reduce((a, b) => a + b, 0) / Z.length; if (!best || score > best.score) best = { score, T, Z }; } return best.T.map((t, i) => [t, best.Z[i]]);
}
/* ---- the film. kit: { handle, photos (six or more is best), posts, big, two, award, title, face } ---- */
export function film(kit) {
  const P = kit.photos, n = P.length, at = (i) => P[((i % n) + n) % n];
  const SCENES = [['open', 8], ['big', 4], ['two', 4], kit.award && ['award', 4], ['title', 6], ['end', 4]].filter(Boolean); let b = 0; for (const s of SCENES) { s.push(b * BEAT); b += s[1]; s.push(b * BEAT); }
  const long = b * BEAT;
  /* the light of Kaand, painted once for each scene. It swells a little with the beat */
  const cv = (w, h) => { const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(w, h) : document.createElement('canvas'); c.width = w; c.height = h; return c; }, skies = {};
  const sky = (x, name, t) => { x.fillStyle = BASE; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; const k = 1 + .05 * thump(t); for (const high of [false, true]) { const [X, Y, w, h] = spot(high, W, H), g = 1.12 * k; x.drawImage(light(name, high), X - (g - 1) * w / 2, high ? Y : Y - (g - 1) * h, w * g, h * g); } };
  const sand = x => { x.save(); x.globalAlpha = .75; x.scale(1.7, 1.7); x.fillStyle = skies.sand ||= x.createPattern(grain(), 'repeat'); x.fillRect(0, 0, W / 1.7 + 1, H / 1.7 + 1); x.restore(); };
  /* the wall: three columns of their photos, tilted. zoom 1 is the wall, and larger goes into the photo in the middle until it fills the screen */
  const T = 430, B = 560, G = 28; function wall(x, zoom, turn, drift) { x.save(); x.translate(W / 2, H / 2); x.rotate(turn); x.scale(zoom, zoom); for (let c = -2; c <= 2; c++) for (let r = -3; r <= 3; r++) { const X = c * (T + G) - T / 2, Y = r * (B + G) - B / 2 + (c ? (c % 2 ? 1 : -1) * drift + (c % 2 ? B * .42 : 0) : -drift * .0); const far = Math.hypot(X + T / 2, Y + B / 2) - Math.hypot(T, B) / 2; if (far * zoom > Math.hypot(W, H) / 2) continue; const i = c || r ? Math.abs(c * 5 + r * 3 + 40) % n : kit.last ?? 3 % n; card(x, at(c || r ? (i === (kit.last ?? 3 % n) ? i + 1 : i) : i), X, Y, T, B, 30); } x.restore(); }
  const FULL = Math.max(W / T, H / B) * 1.02;
  const draw = {
    /* a photo on each beat, then the last one turns out to be part of a whole wall */
    open(x, t) {
      const beat = t / BEAT, i = Math.min(3, Math.floor(beat)); if (beat < 4) { const f = beat - i, k = land(clamp(f * 1.5)); cover(x, at(i), 0, 0, W, H, mix(1.16, 1.04, k) + f * .02); } else { const k = travel(go(beat, 4, 3.1)), z = Math.exp(mix(Math.log(FULL), 0, k)); x.fillStyle = BASE; x.fillRect(0, 0, W, H); wall(x, z, TILT * k, 90 * go(beat, 4, 4.4)); }
      const dim = go(beat, 4, 2.6); shade(x, [[0, .42], [.18, 0], [.44, 0], [.6, .34 + .3 * dim], [.72, .62 + .2 * dim], [1, .9]]);
      const y = 1330, z = 250, W4 = ['2', '0', '2', '6'], out = land(go(beat, 4.3, 1.2)); x.font = S(z); const w = W4.map(d => x.measureText(d).width), all = w.reduce((a, c) => a + c), q = Math.min(1, WIDE / all), zz = z * q; let X = X0; x.save(); x.globalAlpha = 1 - out; x.translate(0, -60 * out);
      soft(x, 'My', X0 + 4, y - zz * .92, S(92), CREAM, t, .02); W4.forEach((d, j) => { rise(x, d, X, y, S(zz), CREAM, t, j * BEAT * .92 + .02, { long: .55, deep: 1.06 }); X += w[j] * q; }); x.restore();
      const s = 4.9 * BEAT; const big = String(kit.posts), pz = size(x, S, big, 640, 260); rise(x, big, X0, y, S(pz), CREAM, t, s, { deep: 1.1 }); soft(x, kit.posts === 1 ? 'post. It was enough.' : 'posts, one year.', X0 + 4, y + 96, F(60), CREAM, t, s + .28, { a: .92 });
    },
    /* the biggest number, on the drop, with the reel that earned it */
    big(x, t) {
      sky(x, 'fun', t); const { say, n: top, label, pic } = kit.big, k = land(go(t, 0, .8)), w = 730, h = 950, Y = 262; glow(x, W / 2, Y + h * .6, 760, '255,120,90', .34 + .16 * thump(t));
      x.save(); x.translate(W / 2, Y + h / 2 + (1 - k) * 240); x.rotate(mix(.09, -.035, k)); const s = mix(.86, 1, k) + .012 * thump(t); x.scale(s, s); card(x, pic, -w / 2, -h / 2, w, h, 46, { zoom: 1.14 - .1 * go(t, 0, 2.2) }); x.restore();
      shade(x, [[0, 0], [.35, .62], [1, 0]], 0, 960, W, 760); const v = settle(go(t, 0, 1.15)), now = say(v >= 1 ? top : Math.round(top * v)), z = size(x, S, say(top), WIDE, 330);
      const y = 1400; x.save(); const e = 1 + .06 * (1 - land(go(t, 1.12, .5))) * (t > 1.12 ? 1 : 0); x.translate(W / 2, y - z * .35); x.scale(e, e); x.font = S(z); x.textAlign = 'center'; x.globalAlpha = clamp(t / .12); const ww = x.measureText(now).width; if (ww > WIDE) x.scale(WIDE / ww, 1); { const gg = x.createLinearGradient(-WIDE / 2, 0, WIDE / 2, 0); [[0, '#ffd08a'], [.5, '#ff9aa2'], [1, '#dcb4ff']].forEach(a => gg.addColorStop(...a)); x.fillStyle = gg; } x.fillText(now, 0, z * .35); x.restore();
      soft(x, label, W / 2, y + 92, F(60), CREAM, t, .3, { al: 'center' });
    },
    /* the posts people loved most, laid down one after the other */
    two(x, t) {
      sky(x, 'open', t); glow(x, 300, 800, 700, '170,90,255', .22 + .1 * thump(t)); const L = kit.two.pics.slice(0, 3), spots = [[.33, .39, -.13, 540, 690], [.68, .345, .1, 540, 690], [.5, .455, -.025, 640, 820]];
      L.forEach((p, i) => { const [u, v, a, w, h] = spots[i + 3 - L.length], q = land(go(t, i * BEAT * .75, .7)); if (q <= 0) return; x.save(); x.globalAlpha = clamp((t - i * BEAT * .75) / .1); x.translate(W * u, H * v - 60); x.rotate(a + (1 - q) * .22 * (i % 2 ? 1 : -1)); const s = mix(1.45, 1, q); x.scale(s, s); x.fillStyle = 'rgba(10,6,9,.35)'; x.beginPath(); x.roundRect(-w / 2 - 6, -h / 2 + 10, w + 12, h + 12, 44); x.fill(); card(x, p, -w / 2, -h / 2, w, h, 40); x.restore(); });
      shade(x, [[0, 0], [.4, .7], [1, .0]], 0, 960, W, 760); const y = 1400, z = size(x, S, kit.two.hero, 800, 260); rise(x, kit.two.hero, W / 2, y, S(z), CREAM, t, BEAT * .9, { deep: 1.1, al: 'center' }); soft(x, kit.two.label, W / 2, y + 92, F(60), CREAM, t, BEAT * 1.5, { al: 'center' });
    },
    /* what 2026 made of them: the 3D object swings in and floats */
    award(x, t) {
      sky(x, 'awards', t); const a = kit.award, k = pop(go(t, .02, .75)), Y = 720 + Math.sin(t * 2.2) * 12; glow(x, W / 2, Y, 640, '255,96,120', .42 * clamp(k) + .14 * thump(t)); x.save(); x.translate(W / 2, Y); x.rotate(mix(-.75, -.02, land(go(t, .02, 1.1))) + Math.sin(t * 1.7) * .025); const s = Math.max(.001, k); x.scale(s, s); x.drawImage(a.pic, -350, -350, 700, 700); x.restore();
      soft(x, '2026 made me', W / 2, 330, F(60), '#ffc6a8', t, .05, { al: 'center' }); const L = poster(x, a.name, WIDE, 150, 2), z = Math.min(...L.map(l => l[1])); L.forEach(([l], i) => rise(x, l, W / 2, 1250 + i * z * 1.12, S(z), CREAM, t, BEAT * (.8 + i * .8), { al: 'center' }));
    },
    /* the title, as large as it goes, on their own photo */
    title(x, t) {
      cover(x, kit.face, 0, 0, W, H, 1.18 - .1 * land(go(t, 0, 2.4))); shade(x, [[0, .45], [.2, .04], [.4, .06], [.62, .62], [.8, .88], [1, .95]]); glow(x, W, H, 900, '255,120,60', .26 + .12 * thump(t)); glow(x, 0, H, 800, '190,50,150', .24); const L = poster(x, kit.title), Z = L.map(l => l[1]), all = Z.reduce((a, c) => a + c * 1.0, 0); let y = 1510 - all; soft(x, 'But mostly, I was', X0 + 4, y - 36, F(60), CREAM, t, .05); L.forEach(([l, z], i) => { y += z; rise(x, l, X0, y - z * .16, S(z), CREAM, t, BEAT * (.7 + i), { deep: 1.22 }); });
    },
    end(x, t) {
      x.fillStyle = BASE; x.fillRect(0, 0, W, H); wall(x, 1.06 - .05 * go(t, 0, 2.6), TILT, 40 + 70 * t / 2); shade(x, [[0, .5], [.22, .2], [.38, .3], [.56, .8], [.8, .9], [1, .95]]); glow(x, W * .85, H, 980, '255,110,70', .42); glow(x, 0, H * 1.02, 900, '140,50,200', .36);
      const bye = ['See you', 'in 2027.'], z = Math.min(...bye.map(l => size(x, S, l, WIDE, 200))); bye.forEach((l, i) => rise(x, l, X0, 1190 + i * z * 1.12, S(z), CREAM, t, .06 + i * BEAT * .8)); soft(x, '@kaand.wrap', X0 + 4, 1450, F(54), '#ffc6a8', t, BEAT * 1.8);
    }
  };
  /* one scene slides up over the one before, and has arrived on the beat. On the drop it is a clean cut with a short warm flash */
  const SLIDE = .4, EARLY = .24;
  return {
    long, scenes: SCENES, fade: .5,
    draw(x, t) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; let i = SCENES.findIndex(s => t < s[3]); if (i < 0) i = SCENES.length - 1; const [name, , from, to] = SCENES[i], next = SCENES[i + 1]; draw[name](x, t - from);
      if (next && i > 0 && t > to - EARLY) { slide(x, next, t, t - (to - EARLY)); } else if (i > 1 && t < from + SLIDE - EARLY) { x.setTransform(1, 0, 0, 1, 0, 0); draw[SCENES[i - 1][0]](x, t - SCENES[i - 1][2]); slide(x, SCENES[i], t, t - (from - EARLY)); }
      if (i === 1 && t - from < .5) { x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = `rgba(255,150,90,${.5 * (1 - go(t - from, 0, .5)) ** 2})`; x.fillRect(0, 0, W, H); x.restore(); } sand(x);
    }
  };
  function slide(x, s, t, sec) { const k = travel(go(sec, 0, SLIDE)), Y = Math.round((1 - k) * H); x.fillStyle = `rgba(10,6,9,${.6 * k})`; x.fillRect(0, 0, W, H); x.save(); x.beginPath(); x.roundRect(0, Y, W, H + 80, 60 * (1 - k)); x.clip(); x.translate(0, Y); draw[s[0]](x, Math.max(0, t - s[2] + EARLY * .5)); x.restore(); }
}
