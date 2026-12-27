// The song screen, in Spotify's own small player: in plain view, unchanged, and silent until the friend presses play. Friends who aren't signed in to Spotify in this browser may hear only a part of the song.
// No script of Spotify's runs in this page. The player sits in a frame of its own.
const HOME = 'https://open.spotify.com', esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
export const songScreen = v => v.own ? `<div class="qin song"><p>Your most played song</p><h2 tabindex="-1">You know what to do.</h2><div class="vid"></div><p class="by">Press play. The neighbours have been warned.</p></div>`
  : `<div class="qin song"><p>A song, dedicated to you</p><h2 tabindex="-1">This one’s for you${v.to ? ', ' + esc(v.to) : ''}.</h2><div class="vid"></div><p class="by">Press play. Your year will wait.</p></div>`;
/* puts the player into box and calls ready() once it is up, or never() if it doesn't come. The player takes no orders from this page, so a friend who pressed play and scrolls on gets a fresh, quiet one */
export function player(box, v, ready, never) {
  let frame = null, t = 0, up = false; const make = () => { box.innerHTML = `<iframe title="${esc(v.name)} by ${esc(v.by)}, on Spotify" src="${HOME}/embed/track/${encodeURIComponent(v.id)}?theme=0" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; clipboard-write; fullscreen"></iframe>`; frame = box.firstElementChild; };
  const pause = () => { if (frame && document.activeElement === frame) { frame.blur(); make(); } }, hide = () => { if (document.hidden) pause(); }, off = () => { document.removeEventListener('visibilitychange', hide); clearTimeout(t); frame?.remove(); frame = null; };
  document.addEventListener('visibilitychange', hide); make(); frame.addEventListener('load', () => { if (!up) { up = true; clearTimeout(t); ready(); } }); t = setTimeout(() => { if (!up) { up = true; off(); never(); } }, 12000); return { pause, off };
}
