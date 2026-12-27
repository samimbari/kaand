// The song screen. A friend's own top song plays in Spotify's own player, anything else in YouTube's, always on their tap.
// Spotify's player: in plain view, unchanged. Friends who aren't signed in to Spotify in this browser may hear only a part of the song.
// YouTube's rules: the player is in plain view, at least 200 by 200 pixels, with its own buttons and nothing over it, and it plays only while it is on the screen.
// No script of YouTube's runs in this page. The player sits in a frame of its own, and the two only pass each other small messages.
const HOME = 'https://www.youtube-nocookie.com';
export const player = v => `<iframe title="${v.name} by ${v.by}, on YouTube" src="${HOME}/embed/${encodeURIComponent(v.id)}?enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; fullscreen" allowfullscreen></iframe>`;
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`), SP = 'https://open.spotify.com';
export const songScreen = v => v.spotify ? `<div class="qin tube"><p>Your most played song</p><h2 tabindex="-1">You know what to do. Press play.</h2><div class="vid sp"></div><p class="by">Neighbours have been warned.</p></div>` : `<div class="qin tube"><p>A song, dedicated to you</p><h2 tabindex="-1">This one’s for you${v.to ? ', ' + esc(v.to) : ''}.</h2><div class="vid"></div><p class="by">${v.name}, by ${v.by}. Press play, your year will wait.</p></div>`;
/* what stands there instead when YouTube refuses after all, once play is pressed */
const sorry = v => `<p>A song, dedicated to you</p><h2 tabindex="-1">YouTube won’t play it here.</h2><p class="by">Hum it yourself, or hear ${v.name} over there. Your year will wait.</p><a class="go" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener">Open it on YouTube</a>`;
/* puts the player into box and calls ready() once it is up with a video that may play here, or never() if not */
export function tube(box, v, ready, never) {
  if (v.spotify) return spotify(box, v, ready, never);
  let frame = null, state = 0, t = 0; const send = m => { try { frame.contentWindow.postMessage(JSON.stringify({ id: 'kaand', channel: 'widget', ...m }), HOME); } catch { } };
  const over = ok => { if (state) return; state = ok ? 1 : -1; clearTimeout(t); ok ? ready() : (off(), never()); };
  const hear = e => { if (e.origin !== HOME || e.source !== frame?.contentWindow) return; let m; try { m = JSON.parse(e.data); } catch { return; } const bad = m.event === 'onError' || m.info?.videoData?.errorCode === 'auth'; if (state === 1) { if (bad) { const at = box.parentNode; off(); at.innerHTML = sorry(v); } } else if (bad || m.info?.videoData?.isPlayable === false) over(false); else if (m.event === 'onReady') setTimeout(() => over(true), 400); }; // an error comes right after, so wait a moment
  const off = () => { removeEventListener('message', hear); document.removeEventListener('visibilitychange', hide); clearTimeout(t); frame?.remove(); frame = null; }, pause = () => { if (frame && state === 1) send({ event: 'command', func: 'pauseVideo', args: [] }); }, hide = () => { if (document.hidden) pause(); };
  addEventListener('message', hear); document.addEventListener('visibilitychange', hide); box.innerHTML = player(v); frame = box.firstElementChild; frame.addEventListener('load', () => send({ event: 'listening' })); t = setTimeout(() => over(false), 12000);
  return { pause, off };
}
/* Spotify's player takes no messages without a script of theirs in this page. So a friend who pressed play and scrolls on gets it fresh, and quiet */
function spotify(box, v, ready, never) {
  let frame = null, t = 0, up = false; const make = () => { box.innerHTML = `<iframe title="${esc(v.name)} by ${esc(v.by)}, on Spotify" src="${SP}/embed/track/${encodeURIComponent(v.spotify)}?theme=0" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; clipboard-write; fullscreen"></iframe>`; frame = box.firstElementChild; };
  const pause = () => { if (frame && document.activeElement === frame) { frame.blur(); make(); } }, hide = () => { if (document.hidden) pause(); }, off = () => { document.removeEventListener('visibilitychange', hide); clearTimeout(t); frame?.remove(); frame = null; };
  document.addEventListener('visibilitychange', hide); make(); frame.addEventListener('load', () => { if (!up) { up = true; clearTimeout(t); ready(); } }); t = setTimeout(() => { if (!up) { up = true; off(); never(); } }, 12000); return { pause, off };
}
