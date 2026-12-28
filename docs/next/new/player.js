// One card at a time, for sharing it as a photo or a video. It also asks the tap questions of friends without Instagram.
import { NAME } from './name.js?v=304';
import { layers, flat, frame, seconds } from './cards.js?v=304';
import { question, reveal } from './scroll.js?v=304';
import { tagged } from './tag.js?v=304';
const MOVES = false; // true brings back the Video button. It has never been tried on a real phone, see TODO.md
const MP4 = MOVES && ['video/mp4;codecs=avc1.42E01E', 'video/mp4'].find(t => window.MediaRecorder?.isTypeSupported?.(t));
export const canShare = (() => { try { return !!navigator.canShare?.({ files: [new File(['x'], 'x.jpg', { type: 'image/jpeg' })] }); } catch { return false; } })();
export const canVideo = !!(MP4 && HTMLCanvasElement.prototype.captureStream);
export const photo = async (card, i) => new File([await new Promise(r => flat(card).toBlob(r, 'image/jpeg', .93))], `${NAME.toLowerCase()}-2026-${String(i + 1).padStart(2, '0')}-${card.id}.jpg`, { type: 'image/jpeg' });
/* hands the pictures over: through the phone's share sheet, or, inside another app's browser that has none, as pictures to hold and save. On a computer they are downloaded. true when it worked, false when she changed her mind, null when the phone wants one more tap */
async function hand(files) {
  if (canShare) try { const L = navigator.canShare({ files }) ? files : files.slice(0, 1); await navigator.share({ files: L }); return true; } catch (e) { if (e.name === 'AbortError') return false; if (e.name === 'NotAllowedError') return null; }
  if (matchMedia('(pointer:coarse)').matches) return hold(files);
  files.forEach((f, i) => setTimeout(() => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9e3); }, i * 350)); return true;
}
/* every share goes this way: the name to tag is copied along, and the first time a small sheet says so (tag.js) */
export const give = files => tagged(files, hand, canShare ? 'Share to story' : files.length > 1 ? 'Save photos' : 'Save photo');
const data = f => new Promise(r => { const a = new FileReader; a.onload = () => r(a.result); a.onerror = () => r(''); a.readAsDataURL(f); });
export async function hold(files) {
  const L = await Promise.all(files.map(data)), el = document.createElement('div'), before = document.activeElement; el.className = 'player hold'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Save the picture');
  el.innerHTML = `<div class="top"><h2 tabindex="-1">Hold to save</h2><button class="ic" aria-label="Close">×</button></div><div class="shots">${L.map(u => `<img alt="Your card" src="${u}">`).join('')}</div><p class="tip">Then add it to your story from your photos. If holding does nothing, open your invite link in Safari or Chrome.</p>`;
  document.body.append(el); el.querySelector('h2').focus({ preventScroll: true }); const off = () => { removeEventListener('keydown', key, true); el.remove(); before?.focus?.({ preventScroll: true }); }, key = e => { if (e.key === 'Escape') { e.stopPropagation(); off(); } }; addEventListener('keydown', key, true); el.querySelector('button').onclick = off; return true;
}
export function play(items, cards, { answer, end, start = 0, single = false, gave }) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, el = document.createElement('div'); el.className = 'player'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Your ' + NAME + ' 2026 story');
  el.innerHTML = `<div class="segs" aria-hidden="true">${items.map(() => '<i><b></b></i>').join('')}</div><div class="fit"><div class="stage"><canvas width="720" height="1280" role="img"></canvas><div class="qa"></div><button class="tap l" aria-label="Previous"></button><button class="tap r" aria-label="Next"></button></div></div><div class="say"><button class="go" data-p="swap" hidden></button><p class="tip" hidden></p><button class="song" data-p="song"></button></div><div class="ctl"><button class="ic" data-p="pause" aria-label="Pause"></button><button class="go" data-p="photo">${canShare ? 'Share to story' : 'Save photo'}</button>${canVideo ? `<button class="go two" data-p="video">${'Video'}</button>` : ''}<button class="ic" data-p="close" aria-label="Close">×</button></div>`;
  document.body.append(el); const $ = s => el.querySelector(s), cvs = $('canvas'), ctx = cvs.getContext('2d'), segs = [...el.querySelectorAll('.segs b')], qa = $('.qa'), before = document.activeElement; let i = -1, t = 0, len = 0, L = null, card = null, paused = calm, held = false, raf = 0, prev = 0, file = null, clip = null, rec = false, busy = 0, alive = true;
  const icon = () => { $('[data-p=pause]').innerHTML = paused ? '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M7 4v16l13-8z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>'; $('[data-p=pause]').setAttribute('aria-label', paused ? 'Play' : 'Pause'); };
  const label = (k, s) => { const b = $(`[data-p=${k}]`); if (b) b.textContent = s; };
  const reset = () => { label('photo', canShare ? 'Share to story' : 'Save photo'); label('video', 'Video'); };
  function loop(n) { if (!alive) return; const dt = Math.min(.05, (n - prev) / 1000); prev = n; if (card && !held && (!paused || rec)) { t += dt; frame(ctx, L, t, card.tapped(t)); if (!rec) segs[i].style.width = Math.min(100, t / len * 100) + '%'; if (t >= len && !rec) { if (single) { paused = true; t = len; icon(); } else return show(i + 1); } } raf = requestAnimationFrame(loop); }
  function ghost() { // the old screen melts away while the next one arrives
    if (calm || i < 0) return; $('.was')?.remove(); let g; if (card) { g = document.createElement('canvas'); g.width = 720; g.height = 1280; g.getContext('2d').drawImage(cvs, 0, 0); } else { g = qa.cloneNode(true); g.setAttribute('aria-hidden', 'true'); g.inert = true; g.style.display = 'grid'; g.querySelectorAll('[tabindex]').forEach(x => x.removeAttribute('tabindex')); }
    g.classList.add('was'); $('.stage').append(g); g.addEventListener('animationend', e => { if (e.target === g) g.remove(); });
  }
  function show(k) {
    cancelAnimationFrame(raf); if (rec) return; if (k >= items.length) return close(true); if (k < 0) k = 0; ghost(); i = k; const it = items[k], run = ++busy; file = clip = null; reset(); L?.forEach(l => { l.c.width = 0; }); L = null; card = null; segs.forEach((b, j) => b.style.width = j < k ? '100%' : '0'); const ask = it.kind !== 'card'; el.classList.toggle('asking', ask);
    if (ask) { qa.innerHTML = question(it); qa.querySelector('h2').focus({ preventScroll: true }); it.done = false; return; }
    qa.innerHTML = ''; card = cards.find(c => c.id === it.id); cvs.setAttribute('aria-label', card.alt); $('.tip').hidden = !card.tip; $('.tip').textContent = card.tip || ''; $('[data-p=swap]').hidden = !card.swap; swapped(); $('.song').textContent = card.tag ? `Copy @${card.tag} for your story` : 'Song for this: ' + card.song; L = layers(card); len = Math.max(card.len + L.land, seconds(L) + 1.4); t = calm ? len - .01 : 0; frame(ctx, L, t, card.tapped(t)); prev = performance.now(); raf = requestAnimationFrame(loop);
    const c = card; setTimeout(async () => { if (alive && run === busy) { const f = await photo(c, cards.indexOf(c)); if (run === busy) file = f; } }, calm ? 60 : 2900); // ready before the tap, or iPhones refuse to share
  }
  const swapped = () => { const b = $('[data-p=swap]'); if (card.swap) { b.textContent = card.swap[+!!card.on]; b.setAttribute('aria-pressed', !!card.on); } };
  /* something only she can say about herself, on or off, and the card changes at once */
  function swap() { card.on = !card.on; card.changed?.(); const c = card, run = ++busy; file = clip = null; reset(); L.forEach(l => { l.c.width = 0; }); L = layers(card); len = Math.max(card.len + L.land, seconds(L) + 1.4); t = len - .01; paused = true; icon(); frame(ctx, L, t, 0); swapped(); setTimeout(async () => { const f = await photo(c, cards.indexOf(c)); if (alive && run === busy) file = f; }, 60); }
  function pick(j) {
    const it = items[i]; if (it.done) return; if (it.kind === 'multi' && j >= 0) { const b = qa.querySelectorAll('.opts button')[j], on = b.classList.toggle('yes'); b.setAttribute('aria-pressed', on); return; } it.done = true; const run = busy; answer(it, it.opts[j][0], reveal(qa, it, j));
    setTimeout(() => { if (run === busy && alive) show(i + 1); }, it.kind === 'guess' ? 2100 : 450);
  }
  async function share(kind) {
    if (!card || rec) return; paused = true; icon();
    if (kind === 'photo') { if (!file) { label('photo', 'Getting it ready'); file = await photo(card, cards.indexOf(card)); } const r = await give([file]); if (r) gave?.(card); if (r === null) return label('photo', 'Ready. Tap again'); return reset(); }
    if (!clip) { rec = true; label('video', 'Filming'); el.classList.add('rec'); const v = cvs.captureStream(30), m = new MediaRecorder(v, { mimeType: MP4, videoBitsPerSecond: 6e6 }), parts = [], c = card; m.ondataavailable = e => e.data.size && parts.push(e.data); const done = new Promise(r => m.onstop = r); L.forEach(l => { l.last = -1; }); t = 0; m.start(); cancelAnimationFrame(raf); prev = performance.now(); raf = requestAnimationFrame(loop); await new Promise(r => setTimeout(r, len * 1000)); m.stop(); await done; v.getTracks().forEach(x => x.stop()); rec = false; el.classList.remove('rec'); if (!alive || c !== card) return; clip = new File(parts, `${NAME.toLowerCase()}-2026-${c.id}.mp4`, { type: 'video/mp4' }); return label('video', 'Share video'); }
    const r = await give([clip]); if (r) reset();
  }
  function close(done) { if (rec) return; alive = false; cancelAnimationFrame(raf); removeEventListener('keydown', key); document.removeEventListener('visibilitychange', vis); el.remove(); before?.focus?.({ preventScroll: true }); end(done); }
  const key = e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowRight') show(i + 1); else if (e.key === 'ArrowLeft') show(i - 1); else if (e.key === 'Escape') close(false); else if (e.key === 'Tab') { const f = [...el.querySelectorAll('button,input')].filter(b => b.offsetParent); const a = f.indexOf(document.activeElement); if (e.shiftKey ? a <= 0 : a === f.length - 1) { e.preventDefault(); f.at(e.shiftKey ? -1 : 0).focus(); } } };
  addEventListener('keydown', key);
  el.addEventListener('click', e => { const o = e.target.closest('[data-o]'), p = e.target.closest('[data-p]')?.dataset.p; if (o) return pick(+o.dataset.o); if (p === 'done') { const it = items[i]; if (it.done) return; it.done = true; answer(it, [...qa.querySelectorAll('.opts .yes')].map(b => b.textContent)); show(i + 1); } else if (p === 'song') { navigator.clipboard?.writeText(card.tag ? '@' + card.tag : card.song).then(() => { $('.song').textContent = card.tag ? 'Copied. Paste it in Instagram’s mention sticker' : 'Copied. Search it in Instagram’s music sticker'; }).catch(() => { }); } else if (p === 'swap') { if (!rec) swap(); } else if (p === 'close') close(false); else if (p === 'pause') { paused = !paused; if (!paused && t >= len) t = 0; icon(); } else if (p) share(p); });
  el.querySelectorAll('.tap').forEach(b => { let at = 0; b.addEventListener('pointerdown', () => { at = performance.now(); held = true; }); const up = () => { held = false; prev = performance.now(); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up); b.addEventListener('click', e => { if (e.detail && performance.now() - at > 350) return; if (single) return; show(i + (b.classList.contains('r') ? 1 : -1)); }); b.addEventListener('contextmenu', e => e.preventDefault()); });
  const vis = () => { prev = performance.now(); }; document.addEventListener('visibilitychange', vis); icon(); show(start);
}
