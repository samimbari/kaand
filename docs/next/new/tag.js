// Kaand's own name on Instagram, for whoever shares a card. No website can put a tag into a story, so the name waits on the clipboard, and the first time a small sheet says what to do with it.
// Both happen in one and the same tap: the name is copied at once, without waiting for anything, and then the phone's share sheet opens. A phone only opens it right after a tap.
import { TAG } from './name.js?v=301';
const KEY = 'kaandtagged'; let told = false, open = null;
const knows = () => { try { return told || !!localStorage.getItem(KEY); } catch { return told; } }, learn = () => { told = true; try { localStorage.setItem(KEY, 1); } catch { /* then it is asked again another day */ } };
/* true when the name really is on the clipboard. It is the old way of copying on purpose: it is done before the next line runs, so it can't get in the way of the share sheet */
export function grab(text = TAG) {
  const d = document, was = d.activeElement, a = d.createElement('textarea'); let ok = false; const put = e => { e.clipboardData?.setData('text/plain', text); e.preventDefault(); e.stopImmediatePropagation(); ok = !!e.clipboardData; };
  a.value = text; a.readOnly = true; a.setAttribute('aria-hidden', 'true'); a.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px;pointer-events:none'; d.body.append(a); d.addEventListener('copy', put, true);
  try { a.focus({ preventScroll: true }); a.setSelectionRange(0, text.length); ok = d.execCommand('copy') && ok; } catch { ok = false; } d.removeEventListener('copy', put, true); a.remove(); was?.focus?.({ preventScroll: true }); return ok;
}
const line = ok => ok ? `${TAG} is copied. Paste it in your story.` : `Type ${TAG} in your story.`;
/* give(files) opens the share sheet: true, false or null, see player.js. label is what the button says */
export function tagged(files, give, label) {
  if (knows()) { grab(); return give(files); } if (open) return open;
  return open = new Promise(end => {
    const el = document.createElement('div'), before = document.activeElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches; el.className = 'tagus'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'tagh');
    el.innerHTML = `<button class="veil" aria-label="Close"></button><div class="low"><h2 id="tagh" tabindex="-1">Tag us, get a repost</h2><p role="status"></p><button class="pill"><span>${label}</span></button></div>`;
    let ok = grab(), busy = false, done = false; const $ = s => el.querySelector(s), say = () => { $('p').textContent = line(ok); }, low = $('.low'); say();
    if (!ok) navigator.clipboard?.writeText?.(TAG).then(() => { ok = true; if (!done) say(); }).catch(() => { }); // the new way, for a browser that has stopped knowing the old one
    const off = r => { if (done) return; done = true; open = null; removeEventListener('keydown', key, true); el.classList.add('off'); setTimeout(() => el.remove(), calm ? 0 : 240); before?.focus?.({ preventScroll: true }); end(r); };
    const key = e => { if (e.key === 'Escape') off(false); else if (e.key === 'Tab') { e.preventDefault(); const F = [$('.pill'), $('.veil')]; F[document.activeElement === F[0] ? 1 : 0].focus(); } else if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); return; } else e.preventDefault(); e.stopPropagation(); };
    $('.veil').onclick = () => { if (!busy) off(false); };
    $('.pill').onclick = async () => { if (busy) return; busy = true; if (grab()) ok = true; const r = await give(files); busy = false; if (r === null) { $('span').textContent = 'Ready. Tap again'; return; } if (!done) say(); if (r) learn(); off(r); };
    let y0 = null; low.onpointerdown = e => { y0 = e.clientY; }; low.onpointerup = e => { if (y0 != null && e.clientY - y0 > 46 && !busy) off(false); y0 = null; }; low.onpointercancel = () => { y0 = null; }; // a swipe down puts it away
    document.body.append(el); addEventListener('keydown', key, true); $('h2').focus({ preventScroll: true });
  });
}
