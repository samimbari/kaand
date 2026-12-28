// "Tell us about you": five quick questions between the cards, one tap each. The first two choose the song at the end (gift.js), the others the last card (quotes.js). A skipped one is no problem: then their year decides.
// The answers stay on the phone. They are never sent anywhere, and the page about where people stop knows only that a question was on the screen.
/* key is where the answer goes. Each question has a few versions (v), and a friend sees one of them, another one after Play again. What stands after each option is the word the other files know it by, and then, where a version needs its own, how the song or the last card says it back */
const four = (words, L, say) => L.map((t, i) => [t, words[i], ...(say ? [Array.isArray(say) ? say[i] : say(t[0].toLowerCase() + t.slice(1))] : [])]);
const where = (...a) => four(['dance', 'road', 'close', 'dream'], ...a), film = (...a) => four(['desi', 'desi', 'english', 'english'], ...a), taught = (...a) => four(['softer', 'braver', 'louder', 'patient'], ...a), kept = (...a) => four(['nailed', 'half', 'what', 'better'], ...a), want = (...a) => four(['peace', 'love', 'adventure', 'dreams'], ...a);
export const ASKS = [
  { key: 'where', v: [
    { q: 'It’s Saturday night. Where do we find you?', opts: where(['On the dance floor', 'On the road, no plan', 'On a rooftop with someone special', 'At home, building my dream']) },
    { q: 'Best night of 2026?', opts: where(['Danced till my feet gave up', 'Got lost on the road', 'A long talk on a rooftop', 'The night it finally worked'], ['Your best night had a lot of dancing in it.', 'Your best night was spent lost on the road.', 'Your best night was a long talk on a rooftop.', 'Your best night was when it finally worked.']) },
    { q: 'A free evening. How does it end?', opts: where(['Dancing in the kitchen', 'In a car, windows down', 'On a terrace, talking till late', 'Working on my big idea'], ['Your free evenings end with kitchen dancing.', 'Your free evenings end in a car, windows down.', 'Your free evenings end talking on a terrace.', 'Your free evenings go into your big idea.']) }] },
  { key: 'film', v: [
    { q: 'Your year is a movie. How does it end?', opts: film(['Running for a moving train', 'Dancing at a huge wedding', 'A kiss in the New York snow', 'Driving off into the sunset']) },
    { q: 'What was playing in the background of your 2026?', opts: film(['A Hindi love song in the rain', 'Dhol, full volume', 'An indie song on a long drive', 'A slow song and city lights']) },
    { q: 'Your 2026 gets a poster. What’s on it?', opts: film(['A train full of friends', 'Marigolds and fairy lights', 'A yellow cab in the rain', 'Two coffees and a skyline']) }] },
  { key: 'taught', v: [
    { q: '2026 taught me to be…', opts: taught(['Softer', 'Braver', 'Louder', 'Patient']) },
    { q: 'What did 2026 give you?', opts: taught(['A softer heart', 'More courage', 'A louder voice', 'A little patience'], t => `2026 gave you ${t}`) },
    { q: 'The you of December is…', opts: taught(['Softer', 'Braver', 'Louder', 'More patient'], t => `The you of December is ${t}`) },
    { q: 'What surprised you about yourself?', opts: taught(['How soft I can be', 'How brave I can be', 'How loud I can be', 'How long I can wait'], ['You saw how soft you can be', 'You saw how brave you can be', 'You saw how loud you can be', 'You saw how long you can wait']) }] },
  { key: 'kept', v: [
    { q: 'Your 2026 resolution. How did it go?', opts: kept(['Nailed it', 'Halfway, still counts', 'What resolution?', 'I found a better one']) },
    { q: 'January you had a plan. December you says…', opts: kept(['Done', 'Halfway, still counts', 'What plan?', 'I found a better one']) },
    { q: 'Your 2026 to-do list. Where is it now?', opts: kept(['All ticked', 'Half ticks, half chai stains', 'What list?', 'I wrote a better one']) }] },
  { key: 'want', v: [
    { q: '2027 should bring me…', opts: want(['Peace', 'Big love', 'Adventure', 'Bigger dreams']) },
    { q: 'It’s midnight, December 31. You wish for…', opts: want(['A quiet heart', 'A lot of love', 'A one-way ticket', 'A bigger dream'], t => `You wished for ${t}`) },
    { q: 'You can pack one thing for 2027.', opts: want(['A quiet heart', 'A lot of love', 'A one-way ticket', 'A bigger dream'], t => `You packed ${t}`) },
    { q: 'A shooting star. Quick, what do you want?', opts: want(['Calm', 'Love', 'A trip', 'The big one'], t => `You wished for ${t}`) }] }];
/* the version this friend gets. any picks the same one for the same friend, and round goes up with every Play again */
export const asked = (any, round = 0) => ASKS.map(a => ({ key: a.key, ...a.v[(any('ask-' + a.key, a.v.map((_, i) => i)) + round) % a.v.length] }));
/* spread over the wrap: never two questions in a row, never between a guess and its answer, and all of them before the title and the song. In a short wrap there are fewer, the least important one first to go */
const BIG = new Set(['twist', 'slept', 'verdict', 'views', 'rewind', 'flagreport', 'grew1', 'best']);
export function sprinkle(items, asks = asked((_, a) => a[0])) {
  const end = items.findIndex(x => /^(b-)?pat$/.test(x.id)), ok = []; for (let i = 2; i < (end > 0 ? end + 1 : items.length - 2); i++) if (items[i].kind === 'card' && items[i - 1].kind === 'card' && !/^b-/.test(items[i - 1].id) && !['game', 'became1'].includes(items[i].id)) ok.push(i); // never between a dark screen and its moment, right before another game, or in the opening, which runs straight from the first reel to who they became
  const most = Math.min(asks.length, ok.length, Math.floor(items.filter(x => x.kind === 'card').length / 3)), keep = new Set(['taught', 'where', 'want', 'film', 'kept'].slice(0, most)), L = asks.filter(a => keep.has(a.key)), at = [];
  // spread evenly, and rather one place further than right before a big moment, so nothing gets in its way
  L.forEach((_, k) => { const to = most < 2 ? ok[ok.length >> 1] : ok[0] + k * (ok.at(-1) - ok[0]) / (most - 1), left = most - 1 - k, far = i => !at.length || i - at.at(-1) > 1, can = ok.filter((i, n) => far(i) && ok.length - 1 - n >= left); const best = (can.length ? can : ok.filter(i => !at.includes(i) && i > (at.at(-1) ?? 0))).sort((a, b) => Math.abs(a - to) + (BIG.has(items[a].id) ? 1.6 : 0) - Math.abs(b - to) - (BIG.has(items[b].id) ? 1.6 : 0) || a - b)[0]; if (best != null) at.push(best); });
  return items.flatMap((x, i) => { const k = at.indexOf(i); return k < 0 ? [x] : [{ kind: 'you', no: k + 1, key: L[k].key, q: L[k].q, opts: L[k].opts.map(o => [o[0], null]), as: L[k].opts.map(o => ({ word: o[1], said: o[2] || '' })) }, x]; });
}
