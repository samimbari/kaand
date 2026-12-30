// The little page behind the link sticker in a story. Someone types an Instagram username and gets one card from their real 2026: the title, one number and a song, all worked out here with the wrap's own code. Instagram shows only creator and business accounts, so everyone else taps a birth month instead. Nothing is kept on the phone.
import { BASE, light, spot, grain } from '../light.js?v=86';
import { NAME, HANDLE } from '../name.js?v=86';
import { TRY_SERVER } from '../config.js?v=86';
const MONTHS = [
  ['January', 'The Main Character', 'Aari Aari'],
  ['February', 'The Showstopper', 'Shararat'],
  ['March', 'The Night Shift', 'Midnight Sun'],
  ['April', 'The Director', 'Tu Mil Jaaye'],
  ['May', 'The Photo Dumper', 'Sheesha'],
  ['June', 'The Comeback Kid', 'I Just Might'],
  ['July', 'The Beautiful Ghost', 'Dooron Dooron'],
  ['August', 'The Novelist', 'Arz Kiya Hai'],
  ['September', 'The Rising Star', 'Golden'],
  ['October', 'The Comment Magnet', 'Stateside'],
  ['November', 'The Crowd Puller', 'Lutt Le Gaya'],
  ['December', 'The Grand Entry', 'Vaari Jaavan']
];
/* which of the wrap's lights each month gets */
const LOOKS = ['fun', 'awards', 'o-verdict', 'built', 'o-memories', 'o-back', 'quiet', 'open', 'o-wall', 'o-numbers', 'year', 'thanks'];
const W = 1080, H = 1920, X = 90, main = document.querySelector('main'), wait = ms => new Promise(r => setTimeout(r, ms));

/* the title as big as it fits, in at most three lines */
function fit(g, text) {
  for (let size = 156; ; size -= 4) {
    g.font = `800 ${size}px Syne, sans-serif`; const L = [];
    for (const w of text.split(' ')) { const last = L.at(-1); if (last && g.measureText(`${last} ${w}`).width <= W - 2 * X) L[L.length - 1] += ` ${w}`; else L.push(w); }
    if (size <= 80 || L.length <= 3 && L.every(l => g.measureText(l).width <= W - 2 * X)) return [size, L];
  }
}
/* Instagram lays its own bars over the top 250 and the bottom 340, so the words stay between them, and the empty middle is for the music sticker */
async function draw({ title, song, stat, look }) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
  await Promise.race([Promise.all([document.fonts.load('800 100px Syne', title), document.fonts.load('600 40px Figtree', song + (stat || ''))]).catch(() => 0), wait(4000)]);
  g.fillStyle = BASE; g.fillRect(0, 0, W, H); g.imageSmoothingQuality = 'high';
  for (const high of [false, true]) g.drawImage(light(look, high), ...spot(high, W, H));
  g.fillStyle = g.createPattern(grain(), 'repeat'); g.fillRect(0, 0, W, H);
  g.textBaseline = 'alphabetic'; g.fillStyle = '#ffb895'; g.font = '600 44px Figtree, sans-serif'; g.fillText(`${stat ? 'Your' : 'My'} 2026 ${NAME.toLowerCase()}`, X, 420);
  const [size, L] = fit(g, title); g.fillStyle = '#fff8f2'; let y = 450; for (const l of L) g.fillText(l, X - size * .04, y += size * 1.02);
  if (stat) { g.font = '600 50px Figtree, sans-serif'; y += 40; let l = ''; for (const w of stat.split(' ')) { if (l && g.measureText(`${l} ${w}`).width > W - 2 * X) { g.fillText(l, X, y += 66); l = w; } else l = l ? `${l} ${w}` : w; } g.fillText(l, X, y += 66); }
  g.font = '600 56px Figtree, sans-serif'; while (g.measureText(`♫ ${song}`).width > W - 2 * X) g.font = `600 ${parseInt(g.font.match(/(\d+)px/)[1]) - 2}px Figtree, sans-serif`; g.fillText(`♫ ${song}`, X, y + 130);
  g.font = '600 30px Figtree, sans-serif'; g.fillStyle = '#fff8f2d9'; g.textAlign = 'center'; g.fillText(HANDLE, W / 2, 1550);
  const url = c.toDataURL('image/jpeg', .93), raw = atob(url.split(',')[1]);
  return { url, file: new File([Uint8Array.from(raw, x => x.charCodeAt())], `${NAME.toLowerCase()}-2026.jpg`, { type: 'image/jpeg' }) };
}
const able = f => { try { return !!navigator.share && !!navigator.canShare?.({ files: [f] }); } catch { return false; } };

/* a line while the card is made, then the card. work gives what stands on it */
async function reveal(line, work) {
  main.innerHTML = `<h1 class="beat" tabindex="-1">${line}</h1>`; main.firstChild.focus({ preventScroll: true });
  const [x] = await Promise.all([work, wait(1300)]), { url, file } = await draw(x);
  main.innerHTML = `<section class="tapcard"><img alt="Your card: ${x.title}. ${x.stat || ''} The song: ${x.song}." src="${url}"><button class="go">Add to my story</button><p class="held" role="status" hidden>Press and hold to save</p><p>Then add “${x.song}” with Instagram's music sticker.</p><p class="small">Want your ${x.stat ? 'whole 2026' : 'real one'}? DM us ${NAME.toUpperCase()}.</p></section>`;
  const go = main.querySelector('.go'), held = main.querySelector('.held'), hold = () => { go.hidden = true; held.hidden = false; };
  scrollTo(0, 0); if (!able(file)) return hold();
  /* the file is ready before the tap, because an iPhone only shares straight from one */
  go.onclick = async () => {
    const at = performance.now(), slow = setTimeout(() => { held.hidden = false; }, 2500); // a browser that never answers
    try { await navigator.share({ files: [file] }); held.hidden = true; }
    catch (e) { if (e.name !== 'AbortError' || performance.now() - at < 400) hold(); else held.hidden = true; } // nobody closes a share sheet that fast: it never opened
    finally { clearTimeout(slow); }
  };
}

/* their real year. Everything is worked out on this phone, from the public posts that the helper reads */
const tools = Promise.all([import('../stats.js?v=86'), import('../gift.js?v=86')]); tools.catch(() => 0);
async function real(name) {
  const [{ analyse }, { gift }] = await tools, r = await fetch(TRY_SERVER + '/card', { headers: { 'x-name': name }, signal: AbortSignal.timeout(45e3) }), o = await r.json(); if (!r.ok || !o.me) throw Object.assign(Error('no'), { why: o.error });
  const s = analyse(o); if (!s?.n) throw Object.assign(Error('no'), { why: 'empty' }); const T = s.type, look = LOOKS[[...T.name].reduce((n, c) => n + c.charCodeAt(0), 0) % LOOKS.length];
  return { title: T.name, stat: T.why, song: gift({ s, handle: name, name: 'You', last: null }).name, look };
}
const WHY = { personal: 'Instagram only shows us creator and business accounts.', empty: 'We found no 2026 posts there.', slow: 'That was a lot of names in a row.', full: 'That’s all the accounts we can look at for now.' };
const tidy = x => { const m = x.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?instagram\.com\//, '').replace(/^@/, '').replace(/[/?#].*$/, ''); return /^(?!.*\.\.|\.|.*\.$)[a-z0-9._]{1,30}$/.test(m) ? m : ''; };
const ASK = `What was your 2026 ${NAME.toLowerCase()}?`;

function months(why) {
  main.innerHTML = `<section class="tapq"><h1 tabindex="-1">${ASK}</h1><p>${WHY[why] || 'We couldn’t reach Instagram just now.'} Tap your birth month instead.</p><div class="months">${MONTHS.map(([m], i) => `<button data-i="${i}" aria-label="${m}">${m.slice(0, 3)}</button>`).join('')}</div></section>`;
  main.querySelector('h1').focus({ preventScroll: true }); scrollTo(0, 0);
  main.querySelector('.months').onclick = e => { const i = e.target.closest('button')?.dataset.i; if (i) { const [month, title, song] = MONTHS[i]; reveal(`${month}.<br>Of course.`, { title, song, look: LOOKS[i] }); } };
}
main.innerHTML = `<section class="tapq"><h1 tabindex="-1">${ASK}</h1><p>Type your Instagram username. No login.</p><form><label class="at">@<input name="u" aria-label="Your Instagram username" placeholder="username" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="80" enterkeyhint="go"></label><p class="oops" role="alert" hidden>That doesn’t look like a username. Try again.</p><button class="go">Make my card</button></form></section>`;
main.querySelector('form').onsubmit = e => { e.preventDefault(); const name = tidy(e.target.u.value); if (!name) { main.querySelector('.oops').hidden = false; return e.target.u.focus(); } e.target.u.blur(); reveal('Looking at<br>your 2026.', real(name)).catch(x => months(x.why)); };
