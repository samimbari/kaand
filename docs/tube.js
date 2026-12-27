// The song of the year, in YouTube's own player. YouTube's rules: the player is in plain view, at least 200 by 200 pixels, with its own buttons and nothing over it, and it plays only while it is on the screen.
// No script of YouTube's runs in this page. The player sits in a frame of its own, and the two only pass each other small messages.
const HOME = 'https://www.youtube-nocookie.com';
export const player = v => `<iframe title="${v.name} by ${v.by}, on YouTube" src="${HOME}/embed/${encodeURIComponent(v.id)}?enablejsapi=1&playsinline=1&rel=0&origin=${encodeURIComponent(location.origin)}" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; fullscreen" allowfullscreen></iframe>`;
export const songScreen = v => `<div class="qin tube"><p>The song of your year</p><h2 tabindex="-1">Every film needs one. Press play.</h2><div class="vid"></div><p class="by">${v.name}, ${v.by}. Your year will wait.</p></div>`;
/* what stands there instead when YouTube refuses after all, once play is pressed */
const sorry = v => `<p>The song of your year</p><h2 tabindex="-1">YouTube won’t play it here.</h2><p class="by">Hum it yourself, or hear ${v.name} over there. Your year will wait.</p><a class="go" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener">Open it on YouTube</a>`;
/* puts the player into box and calls ready() once it is up with a video that may play here, or never() if not */
export function tube(box, v, ready, never) {
  let frame = null, state = 0, t = 0; const send = m => { try { frame.contentWindow.postMessage(JSON.stringify({ id: 'kaand', channel: 'widget', ...m }), HOME); } catch { } };
  const over = ok => { if (state) return; state = ok ? 1 : -1; clearTimeout(t); ok ? ready() : (off(), never()); };
  const hear = e => { if (e.origin !== HOME || e.source !== frame?.contentWindow) return; let m; try { m = JSON.parse(e.data); } catch { return; } const bad = m.event === 'onError' || m.info?.videoData?.errorCode === 'auth'; if (state === 1) { if (bad) { const at = box.parentNode; off(); at.innerHTML = sorry(v); } } else if (bad || m.info?.videoData?.isPlayable === false) over(false); else if (m.event === 'onReady') setTimeout(() => over(true), 400); }; // an error comes right after, so wait a moment
  const off = () => { removeEventListener('message', hear); document.removeEventListener('visibilitychange', hide); clearTimeout(t); frame?.remove(); frame = null; }, pause = () => { if (frame && state === 1) send({ event: 'command', func: 'pauseVideo', args: [] }); }, hide = () => { if (document.hidden) pause(); };
  addEventListener('message', hear); document.addEventListener('visibilitychange', hide); box.innerHTML = player(v); frame = box.firstElementChild; frame.addEventListener('load', () => send({ event: 'listening' })); t = setTimeout(() => over(false), 12000);
  return { pause, off };
}
