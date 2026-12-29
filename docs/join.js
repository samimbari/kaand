// The creator list: a soft box under the thank you, for friends who want brands to find them. Its switch is off until they turn it on, and that only opens a small form over the page. Nothing leaves the phone before they tap Join, and what is typed and not sent is gone when the form closes.
// listItem() gives the box and its form. call('join', { person, mail, phone }) or call('undo') asks the helper and gives { state: 'in' }, { state: 'out' } or { error }.
import { NAME } from './name.js?v=77';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
/* the same checks as in the helper (contact() in worker/index.js), so a slip is pointed out before anything is sent. '' when all is fine */
export function slip({ person, mail, phone }) {
  const p = String(person || '').trim(), m = String(mail || '').trim(), t = String(phone || '').replace(/[\s().-]/g, '');
  if (!/\p{L}/u.test(p)) return ['person', 'Your name is missing.']; if (!m && !t) return ['mail', 'Add an email or a phone number, so somebody can reach you.'];
  if (m && !/^[^\s@"',;:<>]{1,64}@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i.test(m)) return ['mail', 'That email doesn’t look right.']; if (t && !/^\+?\d{8,15}$/.test(t)) return ['phone', 'That phone number doesn’t look right.']; return '';
}
const WHY = { details: 'Something in there doesn’t look right.', slow: 'That was a lot of tries. Come back in an hour.', full: 'The list is full for today. Try again tomorrow.' }, FAIL = 'That didn’t work. Try again in a bit.';
const field = (id, label, more, v) => `<label for="jn-${id}">${label}</label><input id="jn-${id}" name="${id}" value="${esc(v)}" ${more}>`;
/* the box under the thank you: ask, in or out */
export const box = (state, note = '') => state === 'in' ? `<p role="status"><b>Thank you. We’ll contact you when a brand fits.</b></p><button class="txt" data-p="jn-undo">Undo, take me off</button><p class="tell1" role="status">${esc(note)}</p>` : state === 'out' ? '<p role="status"><b>Done. You’re off the list.</b> What you gave us is deleted.</p>'
  : `<p>${NAME} is made for creators like you. We’re new, and we’d love to help brands find you. If you’d like, our team will get in touch.</p><button class="turn" data-p="jn-ask" role="switch" aria-checked="false"><span>Yes, please contact me<small>Optional</small></span><i></i></button>`;
/* the form, over the page */
export const form = ({ person = '', user = '', sample = false } = {}) => `<div class="card jn"><h2 tabindex="-1">How may we reach you?</h2><p class="l">Only if you’d like brands to find you.</p><form novalidate>${field('person', 'Name', 'autocomplete="name" autocapitalize="words" maxlength="60" enterkeyhint="next"', person)}${field('mail', 'Email', 'type="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" enterkeyhint="next"', '')}${field('phone', 'Or phone', 'type="tel" autocomplete="tel" maxlength="24" enterkeyhint="done"', '')}<p class="tell1" role="status"></p><p class="s">${sample ? 'This is only a sample, so nothing is saved.' : `By joining as @${esc(user)} you agree that we save this with your Instagram numbers and may share both with brands that fit. Ask us any time to remove it. <a href="privacy.html" target="_blank" rel="noopener">What we save</a>`}</p><button class="go" type="submit">Join, thank you</button></form><button class="txt" data-j="no">Not now</button></div>`;
export function listItem(call, me, joined = false) {
  let el = null, film = null, sheet = null, work = false, shut = null; const show = (state, note) => { el.innerHTML = box(state, note); }, turn = on => el.querySelector('.turn')?.setAttribute('aria-checked', on);
  const close = back => { if (!sheet) return; shut(); sheet.remove(); sheet = null; turn(false); if (back) el.querySelector('button')?.focus({ preventScroll: true }); };
  const send = async e => {
    e.preventDefault(); if (work) return; const own = sheet, f = e.target, tell = t => { f.querySelector('.tell1').textContent = t; }, v = Object.fromEntries(['person', 'mail', 'phone'].map(k => [k, f.elements[k].value.trim()])), bad = slip(v); if (bad) { tell(bad[1]); return f.elements[bad[0]].focus({ preventScroll: true }); }
    work = true; const b = f.querySelector('.go'); b.disabled = true; b.textContent = 'One moment'; tell(''); const o = await Promise.resolve(call('join', v)).catch(() => null); work = false; if (o?.state === 'in') { document.activeElement?.blur?.(); if (sheet === own) close(); return show('in'); } b.disabled = false; b.textContent = 'Join, thank you'; tell(WHY[o?.error] || FAIL); // what they typed stays
  };
  const open = () => {
    if (sheet) return; turn(true); const s = sheet = document.createElement('div'); s.className = 'sheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', 'How may we reach you?'); s.innerHTML = form(me);
    /* the keyboard of a phone covers the bottom of the page, so the form moves up with it */
    const eye = window.visualViewport, lift = () => { s.style.bottom = Math.max(0, Math.round(s.parentNode.getBoundingClientRect().bottom - (eye.offsetTop + eye.height))) + 'px'; }, key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!work) close(true); } else if (e.key === 'Tab') { const L = [...s.querySelectorAll('input,a,button')].filter(b => !b.disabled), a = L.indexOf(document.activeElement); e.stopPropagation(); if (e.shiftKey ? a <= 0 : a === L.length - 1) { e.preventDefault(); L.at(e.shiftKey ? -1 : 0)?.focus(); } } else e.stopPropagation(); };
    addEventListener('keydown', key, true); eye?.addEventListener('resize', lift); eye?.addEventListener('scroll', lift); shut = () => { removeEventListener('keydown', key, true); eye?.removeEventListener('resize', lift); eye?.removeEventListener('scroll', lift); };
    for (const e of ['contextmenu', 'dragstart', 'selectstart']) s.addEventListener(e, v => v.stopPropagation()); s.addEventListener('submit', send); s.addEventListener('click', e => { e.stopPropagation(); if (!work && (e.target === s || e.target.closest('[data-j=no]'))) close(true); }); film.append(s); s.querySelector('h2').focus({ preventScroll: true });
  };
  return { mount: (place, over) => { el = place; film = over; show(joined ? 'in' : 'ask'); }, off: () => close(),
    tap: async p => { if (work) return; if (p === 'jn-ask') return open(); if (p !== 'jn-undo') return; work = true; const b = el.querySelector('[data-p="jn-undo"]'); b.disabled = true; const o = await Promise.resolve(call('undo')).catch(() => null); work = false; show(o?.state === 'out' ? 'out' : 'in', o?.state === 'out' ? '' : FAIL); } };
}
/* for the made-up sample: it answers like the helper and sends nothing */
export const sampleJoin = async what => ({ state: what === 'join' ? 'in' : 'out' });
