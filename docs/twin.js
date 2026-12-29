// The Instagram twin: one screen near the end of the wrap. It asks first, and nothing is sent or kept before the friend says yes. All words come from the helper (worker/twin.js), so nobody says yes to something else than what happens.
// twinItem() gives an item for the scroll (kind 'twin'). It draws its own screen, takes its own taps, and has a picture to share only when there is a real match.
import { twinCard } from './cards.js?v=74';
import { within, nap } from './ready.js?v=74';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';'), profile = u => /^https:\/\/www\.instagram\.com\/[\w.]+\/$/.test(u || '') ? u : '';
export const STATES = ['ask', 'twin', 'vibe', 'wild', 'creator', 'wait', 'held'], real = T => T?.state === 'twin' || T?.state === 'vibe';
/* the page's own words, for when the helper is late, didn't answer, or has no twins. They ask for nothing: the question itself always comes from the helper */
const LATE = { state: 'late', head: 'One moment.', line: 'Your twin card is on its way.' }, LOST = { state: 'lost', head: 'This card got stuck.', line: 'Your twin card didn’t load. Try once more?', again: 'Try again' }, SHUT = { state: 'shut', head: 'No twins right now.', line: 'The rest of your year is still here.' };
/* the first look, sent when the wrap starts loading. The wrap never waits for it. now() is what is known so far: an answer, null when it failed twice, or the promise while it is still out. on() is false only when there are no twins for this friend */
export const looking = (call, rest = 2500) => { let S; const ask = () => Promise.resolve().then(() => call('look')).catch(() => null), job = ask().then(s => s || nap(rest).then(ask)).then(s => S = s || null); return { now: () => S === undefined ? job : S, on: () => S?.state !== 'off' }; };
/* where the twin's screen goes: near the end, before who they became, or else before the letter */
export const placed = (L, duo, short) => { if (!duo) return L; let i = short ? L.findIndex(x => ['became1', 'brand', 'poster', 'b-pat', 'pat'].includes(x.id)) : -1; if (i > 0 && /^b-/.test(L[i - 1].id)) i++; /* never between a dark screen and what it opens */ if (i < 0) i = L.findIndex(x => x.id === 'from'); return i < 0 ? short ? [...L, duo] : L : [...L.slice(0, i), duo, ...L.slice(i)]; };
export const FUN = 'Just for fun. We match you by your Instagram stats, and pick at random when nobody is close.';
const FAIL = 'That didn’t work. Try again in a bit.', letter = u => esc([...String(u || '?')][0].toUpperCase()), WAIT = 2400;
/* a made-up match for the sample */
export const sampleTwin = () => { const ask = { state: 'ask', head: 'Want to find your twin?', line: 'We’ll look for someone who posts just like you. No twin yet? You get a wildcard.', small: 'This is only a sample, so the match is made up.', yes: 'Find my twin', no: 'Not now' }; return async what => what === 'yes' ? { state: 'twin', head: 'Your Instagram twin', twin: { user: 'dev.clicks', pic: 'sample', link: null }, score: 87, reasons: [{ e: '🏔️', text: 'You both can’t stop talking about the mountains.', we: 'We both can’t stop talking about the mountains.' }, { e: '🌙', text: 'You both post around 1 AM.', we: 'We both post around 1 AM.' }], both: true, line: 'You’re their twin too.' } : ask; };
const pair = (T, they) => `<div class="pair${T.state === 'creator' ? ' solo' : ''}" aria-hidden="true">${T.state === 'creator' ? '' : '<i class="me"></i>'}<i class="they${they ? '' : ' q'}">${they ? `<b>${letter(they.user)}</b>` : '<b>?</b>'}</i></div>`, name = u => `<h2 class="at1" tabindex="-1" style="--n:${[...u].length + 1}">@${esc(u).replace(/[._]/g, '$&<wbr>')}</h2>`;
/* the words of each state, as a screen */
export function screen(T, note = '') {
  const out = '<button class="txt out" data-p="tw-out">Take me out of twins</button>', tell = `<p class="tell1" role="status">${esc(note)}</p>`, fun = `<p class="fun">${FUN}</p>`;
  if (['late', 'lost', 'shut'].includes(T.state)) return `<div class="qin tw${T.state === 'late' ? ' hunt1' : ''}">${pair(T)}<h2 tabindex="-1" role="status">${T.head}</h2><p class="l">${T.line}</p>${T.again ? `<button class="go" data-p="tw-look">${T.again}</button>` : ''}</div>`;
  if (T.state === 'ask') return `<div class="qin tw ask1">${pair(T)}<h2 tabindex="-1">${esc(T.head)}</h2><p class="l">${esc(T.line)}</p><p class="s">${esc(T.small)}</p>${fun}${tell}<button class="go" data-p="tw-yes">${esc(T.yes)}</button><button class="txt" data-p="tw-no">${esc(T.no)}</button></div>`;
  if (T.state === 'wait' || T.state === 'held') return `<div class="qin tw">${pair(T)}<h2 tabindex="-1">${esc(T.head)}</h2><p class="l">${esc(T.line)}</p>${tell}${out}</div>`;
  const c = T.state === 'creator' ? T.creator : null, they = c || T.twin, also = !c && T.creator && profile(T.creator.link) ? `<p class="s also">${esc(T.creator.head)}: <a href="${profile(T.creator.link)}" target="_blank" rel="noopener">@${esc(T.creator.user)}</a></p>` : '';
  return `<div class="qin tw got">${pair(T, they)}<p class="k">${esc(T.head)}</p>${name(they.user)}${T.line ? `<p class="l">${esc(T.line)}</p>` : ''}${real(T) ? `<p class="pc"><b>${+T.score || 0}%</b><span>match</span></p>${profile(they.link) ? `<p class="s also"><a href="${profile(they.link)}" target="_blank" rel="noopener">Say hi</a></p>` : ''}` : ''}<ul>${((c || T).reasons || []).slice(0, 2).map(r => `<li><i aria-hidden="true">${esc(r.e)}</i><span>${esc(r.text)}</span></li>`).join('')}</ul>${T.better && real(T) ? '<p class="s">A closer match than last time.</p>' : ''}${also}${c ? '' : fun /* a creator is never called a match */}${tell}${out}</div>`;
}
const busy = `<div class="qin tw hunt1">${pair({})}<h2 tabindex="-1" role="status">Looking for your twin</h2><p class="l">Comparing topics, hours and captions.</p></div>`;
/* first: what the helper said when the wrap opened, null when it didn't work, or a promise while it is still out. call('yes' or 'no') asks it again. me: { user, pic } with pic a canvas or nothing. picture fetches the other one's photo */
export function twinItem(first, call, me, picture) {
  const it = { kind: 'twin', done: false, card: null, link: '', word: '', get html() { return '<div class="tw0"></div>'; } }; let T = first?.then ? LATE : first || LOST, box = null, change = () => { }, next = () => { }, work = false, turn = 0;
  const put = (el, c) => { if (!el || !c) return; const s = document.createElement('canvas'), k = Math.min(c.width, c.height); s.width = s.height = 320; s.getContext('2d').drawImage(c, (c.width - k) / 2, (c.height - k) * .4, k, k, 0, 0, 320, 320); el.querySelector('canvas')?.remove(); el.append(s); el.style.background = '#1a1617'; }, faces = they => { put(box.querySelector('.me'), typeof me.pic === 'function' ? me.pic() : me.pic); put(box.querySelector('.they'), they); if (!box.querySelector('.me canvas') && box.querySelector('.me')) box.querySelector('.me').innerHTML = `<b>${letter(me.user)}</b>`; };
  const one = S => S?.state === 'creator' ? S.creator : S?.twin, photo = async S => { const p = one(S)?.pic; return p ? picture(p).catch(() => null) : null; };
  /* the photo may come late, after the letter has been shown. When it can't be had, the helper is asked once for a fresh address. Only the circle changes, so the card doesn't start again */
  const late = async (S, first) => { const mine = turn, on = () => mine === turn && !work && T === S; let p = await first; if (!p && one(S) && on()) { const N = await call('look').catch(() => null); if (one(N)?.user === one(S).user) p = await photo(N); } if (!p || !on()) return; faces(p); it.card = made(S, p); change(); };
  const made = (S, they) => real(S) ? twinCard(S, { user: me.user, pic: typeof me.pic === 'function' ? me.pic() : me.pic }, they) : null;
  function show(S, they, note, focus) {
    T = S; box.innerHTML = screen(S, note); faces(they); const who = S.state === 'creator' ? S.creator : S.twin; it.link = profile(who?.link); it.word = S.state === 'creator' ? 'Open profile' : 'Say hi'; it.done = S.state !== 'ask'; it.card = made(S, they); if (focus) box.querySelector('h2')?.focus({ preventScroll: true }); change();
  }
  const fresh = focus => { ++turn; show(T, null, '', focus); if (T.state !== 'ask' && one(T)) late(T, photo(T)); };
  const came = (S, focus) => { T = S && STATES.includes(S.state) ? S : S?.state === 'off' ? SHUT : LOST; if (box) fresh(focus); }; if (first?.then) first.then(S => came(S), () => came(null));
  it.mount = (el, onChange, goOn) => { box = el.querySelector('.tw0'); change = onChange; next = goOn; fresh(); };
  it.tap = async p => {
    if (work) return; if (p === 'tw-no') { it.done = true; change(); return next(); } const mine = ++turn; work = true;
    if (p === 'tw-yes') { box.innerHTML = busy; faces(); box.querySelector('h2').focus({ preventScroll: true }); const [S] = await Promise.all([call('yes').catch(() => null), nap(matchMedia('(prefers-reduced-motion:reduce)').matches ? 300 : WAIT)]), ok = S && STATES.includes(S.state), P = ok ? photo(S) : null, they = ok ? await within(P, 6000) : null; work = false; if (mine !== turn) return; if (!ok) return show(T, null, FAIL, true); show(S, they, '', true); if (!they && one(S)) late(S, P); return; }
    if (p === 'tw-look') { show(LATE, null, '', true); const S = await call('look').catch(() => null); work = false; return mine === turn ? came(S, true) : undefined; }
    const b = box.querySelector('.out'); if (b) { b.disabled = true; b.textContent = 'One moment'; } const S = await call('no').catch(() => null); work = false; if (mine !== turn) return; if (S?.state === 'ask') return show(S, null, 'Done. You’re out.', true); if (b) { b.disabled = false; b.textContent = 'Take me out of twins'; } box.querySelector('.tell1').textContent = FAIL;
  };
  return it;
}
