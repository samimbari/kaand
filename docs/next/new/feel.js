// What a phone does in the hand: a few short pulses, at a few moments only. Android browsers have navigator.vibrate. An iPhone gives a page no such thing, only the tick of its own switch, and only when a real finger taps it. So on an iPhone an unseen switch lies over the few places worth a tick (thumbs), and the tap goes on to the button underneath as if it weren't there.
// Silent when Kaand is muted, and with "reduce motion" on.
const PULSE = { land: 90, bump: 16, foil: 7, tap: 12, swipe: 8, hold: 10, held: 30, pat: [30, 330, 45] };
let off = () => false; export const quietWhen = f => { off = f; };
const calm = () => globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
export const feel = k => { try { if (!off() && !calm()) navigator.vibrate?.(PULSE[k]); } catch { } };
/* the foil ticks as the finger moves on, never as one long buzz */
let last = 0; export const grain = v => { const t = performance.now(); if (v > .12 && t - last > 90 - v * 35) { last = t; feel('foil'); } };
const APPLE = () => 'switch' in document.createElement('input');
/* puts the unseen switch over every one of these. It takes no focus and is never read out. A tap on a label makes a second click, on its switch: that one ends right there, so the button hears every tap once. A tap that lands on the switch itself goes on as it is */
export const thumbs = (L, on = APPLE()) => { if (!on || calm()) return; for (const e of L) { if (!e || e.querySelector('.tk')) continue; const l = document.createElement('label'), i = document.createElement('input'); l.className = 'tk'; let told = false; for (const x of [l, i]) x.setAttribute('aria-hidden', 'true'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1; l.addEventListener('click', e => { if (e.target === l) { told = true; setTimeout(() => { told = false; }, 0); } }); i.addEventListener('click', e => { if (told) e.stopPropagation(); told = false; }); l.append(i); e.append(l); } };
