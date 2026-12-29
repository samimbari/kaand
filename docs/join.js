// The creator list: one screen between the thank you and the last page, for friends who want brand collabs. Nothing leaves the phone before they tap Join, and what is typed and not sent is gone when the wrap closes.
// joinItem() gives an item for the scroll (kind 'join'). call('join', { person, mail, phone }) or call('undo') asks the helper and gives { state: 'in' }, { state: 'out' } or { error }.
import { NAME } from './name.js?v=75';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
/* the same checks as in the helper (contact() in worker/index.js), so a slip is pointed out before anything is sent. '' when all is fine */
export function slip({ person, mail, phone }) {
  const p = String(person || '').trim(), m = String(mail || '').trim(), t = String(phone || '').replace(/[\s().-]/g, '');
  if (!/\p{L}/u.test(p)) return ['person', 'Your name is missing.']; if (!m && !t) return ['mail', 'Add an email or a phone number, so somebody can reach you.'];
  if (m && !/^[^\s@"',;:<>]{1,64}@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i.test(m)) return ['mail', 'That email doesn’t look right.']; if (t && !/^\+?\d{8,15}$/.test(t)) return ['phone', 'That phone number doesn’t look right.']; return '';
}
const WHY = { details: 'Something in there doesn’t look right.', slow: 'That was a lot of tries. Come back in an hour.', full: 'The list is full for today. Try again tomorrow.' }, FAIL = 'That didn’t work. Try again in a bit.';
const field = (id, label, more, v) => `<label for="jn-${id}">${label}</label><input id="jn-${id}" name="${id}" value="${esc(v)}" ${more}>`;
export function screen(state, { person = '', user = '', sample = false } = {}, note = '') {
  const tell = `<p class="tell1" role="status">${esc(note)}</p>`;
  if (state === 'in') return `<div class="qin tw jn"><h2 tabindex="-1">You’re on the list.</h2><p class="l">When a brand fits, you’ll hear from us.</p>${tell}<button class="txt" data-p="jn-undo">Undo, take me off</button></div>`;
  if (state === 'out') return `<div class="qin tw jn"><h2 tabindex="-1">Done. You’re off the list.</h2><p class="l">What you gave us is deleted.</p></div>`;
  return `<div class="qin tw jn"><h2 tabindex="-1">Want brand collabs?</h2><p class="l">Join ${NAME}’s creator list as @${esc(user)}.</p><form novalidate>${field('person', 'Name', 'autocomplete="name" autocapitalize="words" maxlength="60" enterkeyhint="next"', person)}${field('mail', 'Email', 'type="email" autocomplete="email" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="120" enterkeyhint="next"', '')}${field('phone', 'Phone, if you like', 'type="tel" autocomplete="tel" maxlength="24" enterkeyhint="done"', '')}${tell}<button class="go" type="submit">Join</button></form><p class="s">${sample ? 'This is only a sample, so nothing is saved.' : 'By joining you agree that we save this with your Instagram numbers and may share both with brands that fit. Ask us any time to remove it. <a href="privacy.html" target="_blank" rel="noopener">What we save</a>'}</p><button class="txt" data-p="jn-no">Not now</button></div>`;
}
export function joinItem(call, me, joined = false) {
  const it = { kind: 'join', done: false, get html() { return '<div class="tw0"></div>'; } }; let box = null, change = () => { }, next = () => { }, work = false;
  const show = (state, focus, note) => { box.innerHTML = screen(state, me, note); it.done = state !== 'ask'; box.querySelector('form')?.addEventListener('submit', send); if (focus) box.querySelector('h2').focus({ preventScroll: true }); change(); }, tell = t => { box.querySelector('.tell1').textContent = t; };
  const send = async e => {
    e.preventDefault(); if (work) return; const f = e.target, v = Object.fromEntries(['person', 'mail', 'phone'].map(k => [k, f.elements[k].value.trim()])), bad = slip(v); if (bad) { tell(bad[1]); return f.elements[bad[0]].focus({ preventScroll: true }); }
    work = true; const b = f.querySelector('.go'); b.disabled = true; b.textContent = 'One moment'; tell(''); const o = await Promise.resolve(call('join', v)).catch(() => null); work = false; if (o?.state === 'in') { document.activeElement?.blur?.(); return show('in', true); } b.disabled = false; b.textContent = 'Join'; tell(WHY[o?.error] || FAIL); // what they typed stays
  };
  it.mount = (el, onChange, goOn) => { box = el.querySelector('.tw0'); change = onChange; next = goOn; show(joined ? 'in' : 'ask'); };
  it.tap = async p => { if (work) return; if (p === 'jn-no') { it.done = true; change(); return next(); } if (p !== 'jn-undo') return; work = true; const b = box.querySelector('[data-p="jn-undo"]'); b.disabled = true; const o = await Promise.resolve(call('undo')).catch(() => null); work = false; if (o?.state === 'out') return show('out', true); b.disabled = false; tell(FAIL); };
  return it;
}
/* for the made-up sample: it answers like the helper and sends nothing */
export const sampleJoin = async what => ({ state: what === 'join' ? 'in' : 'out' });
