// The Instagram twin: one screen near the end of the wrap. It asks first, and nothing is sent or kept before the friend says yes. All words come from the helper (worker/twin.js), so nobody says yes to something else than what happens.
// twinItem() gives an item for the scroll (kind 'twin'). It draws its own screen, takes its own taps, and has a picture to share only when there is a real match.
import { twinCard } from './cards.js?v=69';
import { within, nap } from './ready.js?v=69';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), profile = u => /^https:\/\/www\.instagram\.com\/[\w.]+\/$/.test(u || '') ? u : '';
export const STATES = ['ask', 'twin', 'vibe', 'wild', 'creator', 'wait', 'held'], real = T => T?.state === 'twin' || T?.state === 'vibe';
const FAIL = 'That didn’t work. Try again in a bit.', letter = u => esc([...String(u || '?')][0].toUpperCase()), WAIT = 2400;
/* a made-up match for the sample */
export const sampleTwin = () => { const ask = { state: 'ask', head: 'Want to find your twin?', line: 'We’ll look for someone who posts just like you. No twin yet? You get a wildcard.', small: 'This is only a sample, so the match is made up.', yes: 'Find my twin', no: 'Not now' }; return async what => what === 'yes' ? { state: 'twin', head: 'Your Instagram twin', twin: { user: 'dev.clicks', pic: 'sample', link: null }, score: 87, reasons: [{ e: '🏔️', text: 'You both can’t stop talking about the mountains.', we: 'We both can’t stop talking about the mountains.' }, { e: '🌙', text: 'You both post around 1 AM.', we: 'We both post around 1 AM.' }], both: true, line: 'You’re their twin too.' } : ask; };
const pair = (T, they) => `<div class="pair${T.state === 'creator' ? ' solo' : ''}" aria-hidden="true">${T.state === 'creator' ? '' : '<i class="me"></i>'}<i class="they${they ? '' : ' q'}">${they ? `<b>${letter(they.user)}</b>` : '<b>?</b>'}</i></div>`, name = u => `<h2 class="at1" tabindex="-1" style="--n:${[...u].length + 1}">@${esc(u).replace(/[._]/g, '$&<wbr>')}</h2>`;
/* the words of each state, as a screen */
export function screen(T, note = '') {
  const out = '<button class="txt out" data-p="tw-out">Take me out of twins</button>', tell = `<p class="tell1" role="status">${esc(note)}</p>`;
  if (T.state === 'ask') return `<div class="qin tw ask1">${pair(T)}<h2 tabindex="-1">${esc(T.head)}</h2><p class="l">${esc(T.line)}</p><p class="s">${esc(T.small)}</p>${tell}<button class="go" data-p="tw-yes">${esc(T.yes)}</button><button class="txt" data-p="tw-no">${esc(T.no)}</button></div>`;
  if (T.state === 'wait' || T.state === 'held') return `<div class="qin tw">${pair(T)}<h2 tabindex="-1">${esc(T.head)}</h2><p class="l">${esc(T.line)}</p>${tell}${out}</div>`;
  const c = T.state === 'creator' ? T.creator : null, they = c || T.twin, also = !c && T.creator && profile(T.creator.link) ? `<p class="s also">${esc(T.creator.head)}: <a href="${profile(T.creator.link)}" target="_blank" rel="noopener">@${esc(T.creator.user)}</a></p>` : '';
  return `<div class="qin tw got">${pair(T, they)}<p class="k">${esc(T.head)}</p>${name(they.user)}${T.line ? `<p class="l">${esc(T.line)}</p>` : ''}${real(T) ? `<p class="pc"><b>${+T.score || 0}%</b><span>match</span></p>${profile(they.link) ? `<p class="s also"><a href="${profile(they.link)}" target="_blank" rel="noopener">Say hi</a></p>` : ''}` : ''}<ul>${((c || T).reasons || []).slice(0, 2).map(r => `<li><i aria-hidden="true">${esc(r.e)}</i><span>${esc(r.text)}</span></li>`).join('')}</ul>${T.better && real(T) ? '<p class="s">A closer match than last time.</p>' : ''}${also}${tell}${out}</div>`;
}
const busy = `<div class="qin tw hunt1">${pair({})}<h2 tabindex="-1" role="status">Looking for your twin</h2><p class="l">Comparing topics, hours and captions.</p></div>`;
/* first: what the helper said when the wrap opened. call('yes' or 'no') asks it again. me: { user, pic } with pic a canvas or nothing. picture fetches the other one's photo */
export function twinItem(first, call, me, picture) {
  const it = { kind: 'twin', done: false, card: null, link: '', word: '', get html() { return '<div class="tw0"></div>'; } }; let T = first, box = null, change = () => { }, next = () => { }, work = false, turn = 0;
  const put = (el, c) => { if (!el || !c) return; const s = document.createElement('canvas'), k = Math.min(c.width, c.height); s.width = s.height = 320; s.getContext('2d').drawImage(c, (c.width - k) / 2, (c.height - k) * .4, k, k, 0, 0, 320, 320); el.querySelector('canvas')?.remove(); el.append(s); el.style.background = '#1a1617'; }, faces = they => { put(box.querySelector('.me'), typeof me.pic === 'function' ? me.pic() : me.pic); put(box.querySelector('.they'), they); if (!box.querySelector('.me canvas') && box.querySelector('.me')) box.querySelector('.me').innerHTML = `<b>${letter(me.user)}</b>`; };
  const photo = async S => { const p = (S.state === 'creator' ? S.creator : S.twin)?.pic; return p ? within(picture(p), 6000).catch(() => null) : null; };
  function show(S, they, note, focus) {
    T = S; box.innerHTML = screen(S, note); faces(they); const who = S.state === 'creator' ? S.creator : S.twin; it.link = profile(who?.link); it.word = S.state === 'creator' ? 'Open profile' : 'Say hi'; it.done = S.state !== 'ask'; it.card = real(S) ? twinCard(S, { user: me.user, pic: typeof me.pic === 'function' ? me.pic() : me.pic }, they) : null; if (focus) box.querySelector('h2')?.focus({ preventScroll: true }); change();
  }
  it.mount = (el, onChange, goOn) => { box = el.querySelector('.tw0'); change = onChange; next = goOn; const mine = ++turn; show(T, null); if (T.state !== 'ask') photo(T).then(p => { if (p && mine === turn && !work) show(T, p); }); };
  it.tap = async p => {
    if (work) return; if (p === 'tw-no') { it.done = true; change(); return next(); } const mine = ++turn; work = true;
    if (p === 'tw-yes') { box.innerHTML = busy; faces(); box.querySelector('h2').focus({ preventScroll: true }); const [S] = await Promise.all([call('yes').catch(() => null), nap(matchMedia('(prefers-reduced-motion:reduce)').matches ? 300 : WAIT)]), they = S && STATES.includes(S.state) ? await photo(S) : null; work = false; if (mine !== turn) return; return S && STATES.includes(S.state) ? show(S, they, '', true) : show(T, null, FAIL, true); }
    const b = box.querySelector('.out'); if (b) { b.disabled = true; b.textContent = 'One moment'; } const S = await call('no').catch(() => null); work = false; if (mine !== turn) return; if (S?.state === 'ask') return show(S, null, 'Done. You’re out.', true); if (b) { b.disabled = false; b.textContent = 'Take me out of twins'; } box.querySelector('.tell1').textContent = FAIL;
  };
  return it;
}
