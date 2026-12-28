import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const said = []; let calm = false, clock = 1000; Object.defineProperty(globalThis.navigator ??= {}, 'vibrate', { value: p => { said.push(p); return true; }, configurable: true }); globalThis.matchMedia = () => ({ matches: calm });
const node = tag => { const e = { tag, kids: [], on: {}, set: {}, append(k) { this.kids.push(k); }, setAttribute(k, v) { this.set[k] = v; }, addEventListener(t, f) { this.on[t] = f; }, querySelector(q) { return this.kids.find(k => '.' + k.className === q) || null; } }; if (tag === 'input' && node.apple) e.switch = false; return e; };
const { feel, grain, thumbs, quietWhen } = await import('../docs/feel.js');
test('vibrations: short, few, and none when Kaand is muted or motion is reduced', () => {
  feel('land'); feel('tap'); assert.deepEqual(said, [90, 12]); said.length = 0; let muted = true; quietWhen(() => muted); feel('land'); assert.equal(said.length, 0); muted = false; calm = true; feel('land'); assert.equal(said.length, 0); calm = false;
  const now = performance.now; performance.now = () => clock; for (let i = 0; i < 60; i++) { clock += 16; grain(1); } performance.now = now; assert.ok(said.length > 8 && said.length < 20, `${said.length} ticks in a second of scratching, never one long buzz`); assert.ok(said.every(p => p < 10)); said.length = 0; clock += 500; grain(.05); assert.equal(said.length, 0, 'a finger that rests is silent');
  const src = fs.readFileSync(new URL('../docs/feel.js', import.meta.url), 'utf8'); for (const f of fs.readdirSync(new URL('../docs/', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'feel.js')) assert.doesNotMatch(fs.readFileSync(new URL('../docs/' + f, import.meta.url), 'utf8'), /navigator\.vibrate/, f + ' asks feel.js'); assert.match(src, /navigator\.vibrate/);
});
test('the tick of an iPhone: a switch nobody sees, hears or lands on, one for each place, and the tap counts once', () => {
  globalThis.document = { createElement: node }; const b = node('button'); node.apple = false; thumbs([b]); assert.equal(b.kids.length, 0, 'only where the switch exists'); node.apple = true; thumbs([b, null]); thumbs([b]); assert.equal(b.kids.length, 1); const l = b.kids[0], i = l.kids[0]; assert.equal(l.set['aria-hidden'], 'true'); assert.equal(i.set['aria-hidden'], 'true'); assert.equal(i.tabIndex, -1); assert.equal(i.set.switch, ''); let stopped = 0; const e = { stopPropagation() { stopped++; } }; i.on.click(e); assert.equal(stopped, 0, 'a tap on the switch itself is the tap'); l.on.click({ target: l }); i.on.click(e); assert.equal(stopped, 1, 'the second click of a tap on the label ends there'); calm = true; const c = node('button'); thumbs([c]); assert.equal(c.kids.length, 0); calm = false;
});
