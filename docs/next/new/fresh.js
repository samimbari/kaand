// A page that stays open, or that a phone brings back from its memory, would go on showing the Kaand of that day. So it looks which version the address has now, and loads itself again when that one is newer.
// It only ever happens on a page where nothing is lost (idle() in app.js), and what was typed comes along. No answer, a slow one or an odd one changes nothing.
import { within } from './ready.js?v=298';
export const MINE = +(new URL(import.meta.url).searchParams.get('v')) || 0, NOTE = 'kaand-next', TRIED = 'kaand-tried', AGAIN = 6e5;
/* the version a page belongs to, or 0 when it can't be told */
export const version = html => +(/src="app\.js\?v=(\d+)"/.exec(String(html || ''))?.[1] || 0);
const store = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); return true; } catch { return false; } } };
let last = 0, job = null, newer = 0;
/* the number of a newer version, or 0. Asked again only when the last answer is older than age. cache: 'reload' also puts the new page where the phone keeps its copy */
export function look(age = 6e4) {
  if (newer || last && Date.now() - last < age) return Promise.resolve(newer);
  return job ||= fetch(location.href.split('#')[0], { cache: 'reload', signal: AbortSignal.timeout?.(8000) }).then(r => r.ok ? r.text() : '').then(t => { const v = version(t); if (v) last = Date.now(); if (MINE && v > MINE) newer = v; return newer; }).catch(() => 0).finally(() => { job = null; });
}
export const known = () => newer, soon = (ms = 1000) => within(look(1e4), ms, 0);
/* loads the page again and leaves a note about what to go on with. Once for each version, and not again for ten minutes, so an address that keeps giving the old page can't make it go round in circles. Gives false when it didn't happen */
export function jump(note) {
  if (!newer) return false; const [v, t] = (store.get(TRIED) || '').split(':'); if (+v === newer && Date.now() - t < AGAIN) return false;
  if (!store.set(TRIED, newer + ':' + Date.now()) || !store.set(NOTE, JSON.stringify(note || {}))) return false; location.reload(); return true;
}
/* the note of the page before, read once */
export const noted = () => { const t = store.get(NOTE); store.set(NOTE, null); try { return JSON.parse(t) || null; } catch { return null; } };
