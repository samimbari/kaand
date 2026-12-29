// The thank you card, right before the creator card: from the team to the friend. Its lines come one at a time, quickly, so all of it, the button and the creator list under it stand after about four seconds, before anybody scrolls on. It doesn't wait for the song (scroll.js).
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
/* name is left out when nobody typed one. posts and reels count their year: nothing is said about posts that aren't there */
export const words = ({ name = '', posts = 0, reels = 0 }) => ({ head: name ? `Thank you, ${name}.` : 'Thank you.', lines: ['Our team made this with love, for you.', ...posts ? [`And yes, we watched every ${reels ? 'reel' : 'post'}. Twice.`] : []], end: 'Don’t keep your best cards to yourself.', go: 'See and share my best cards' });
/* o.list is the creator list (listItem in join.js), or nothing when it is closed */
export function thanks(o) {
  const w = words(o), long = Math.max(10, ...w.head.split(' ').map(x => [...x].length));
  const it = { kind: 'thanks', photos: o.photos || [], done: false, html: `<div class="fl" aria-hidden="true"></div><div class="qin"><h2 class="t1" tabindex="-1" style="--n:${long}">${esc(w.head).replace('Thank you', 'Thank&nbsp;you')}</h2>${w.lines.map(l => `<p class="t1">${esc(l)}</p>`).join('')}<p class="t1 end">${esc(w.end)}</p><button class="go t1" data-p="end">${esc(w.go)}</button>${o.list ? '<div class="ask2 t1"></div>' : ''}</div>` };
  if (o.list) { it.mount = (el, film) => o.list.mount(el.querySelector('.ask2'), film); it.tap = o.list.tap; it.off = o.list.off; } return it;
}
/* when each line comes, in milliseconds after the screen stands, and when the last one does. The button follows PRESS later */
export const PRESS = 500;
export const pace = lines => { const at = [60, ...lines.map((_, i) => 800 * (i + 1))]; return { at, end: 800 * (lines.length + 1) }; };
/* a few of their photos, small, drifting in the free space above the words */
export function float(box, pics) { box.replaceChildren(...pics.slice(0, 5).map((p, i) => { const c = document.createElement('canvas'), s = 260, k = Math.max(s / p.width, s * 1.25 / p.height); c.width = s; c.height = s * 1.25; c.getContext('2d').drawImage(p, (s - p.width * k) / 2, (s * 1.25 - p.height * k) / 2, p.width * k, p.height * k); c.className = 'f' + i; return c; })); }
