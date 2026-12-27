// The song screen, in Spotify's own player, the big one with the cover where the screen has room for it, or else the small one: in plain view, unchanged, and silent until the friend presses play. Friends who aren't signed in to Spotify in this browser may hear only a part of the song.
// No script of Spotify's runs in this page. The player sits in a frame of its own.
const HOME = 'https://open.spotify.com', esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
export const songScreen = v => `<div class="qin song"><p>A song, dedicated to you</p><h2 tabindex="-1">This one’s for you${v.to ? ', ' + esc(v.to) : ''}.</h2><div class="vid"></div><p class="why">${esc(v.why).replace('. So ', '.<br>So ')}</p><p class="by">Press play, and keep scrolling.</p></div>`;
/* the player didn't come: the song's own page, one tap away */
export const songLink = v => `<a class="go" target="_blank" rel="noopener" href="${HOME}/track/${encodeURIComponent(v.id)}">Play ${esc(v.name)}</a>`;
/* puts the player into box and calls ready() once it is up, or never() if it doesn't come. The player takes no orders from this page, so a friend who pressed play and scrolls back up gets a fresh, quiet one. A tap inside a frame shows here only as the page losing its focus to that frame */
export function player(box, v, ready, never) {
  let frame = null, t = 0, up = false, used = false; const make = () => { box.innerHTML = `<iframe title="${esc(v.name)} by ${esc(v.by)}, on Spotify" src="${HOME}/embed/track/${encodeURIComponent(v.id)}?theme=0" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; clipboard-write; fullscreen"></iframe>`; frame = box.firstElementChild; };
  const tapped = () => { if (frame && document.activeElement === frame) used = true; return used; }, pause = () => { if (frame && tapped()) { used = false; frame.blur(); make(); } }, hide = () => { if (document.hidden) pause(); }, off = () => { document.removeEventListener('visibilitychange', hide); removeEventListener('blur', tapped); clearTimeout(t); frame?.remove(); frame = null; };
  const fail = () => { if (!up) { up = true; off(); never(); } }; document.addEventListener('visibilitychange', hide); addEventListener('blur', tapped); t = setTimeout(fail, 12000);
  // a frame says that it has loaded even when it shows the browser's own error page, so first a quick knock on the door
  fetch(HOME + '/robots.txt', { mode: 'no-cors', cache: 'no-store' }).then(() => { if (up) return; make(); frame.addEventListener('load', () => { if (!up) { up = true; clearTimeout(t); ready(); } }); }, fail); return { pause, off, tapped };
}
