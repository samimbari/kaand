// "Tell us about you": five quick questions between the cards, one tap each. The first two choose the song at the end (gift.js), the others the last card (quotes.js). A skipped one is no problem: then their year decides.
// The answers stay on the phone. They are never sent anywhere, and the page about where people stop knows only that a question was on the screen.
/* key is where the answer goes, and what stands after each option is the word the other files know it by */
export const ASKS = [
  { key: 'where', q: 'It’s Saturday night. Where do we find you?', opts: [['On the dance floor', 'dance'], ['On the road, no plan', 'road'], ['On a rooftop with someone special', 'close'], ['At home, building my dream', 'dream']] },
  { key: 'film', q: 'Your year is a movie. How does it end?', opts: [['Running for a moving train', 'desi'], ['Dancing at a huge wedding', 'desi'], ['A kiss in the New York snow', 'english'], ['Driving off into the sunset', 'english']] },
  { key: 'taught', q: '2026 taught me to be…', opts: [['Softer', 'softer'], ['Braver', 'braver'], ['Louder', 'louder'], ['Patient', 'patient']] },
  { key: 'kept', q: 'Your 2026 resolution. How did it go?', opts: [['Nailed it', 'nailed'], ['Halfway, still counts', 'half'], ['What resolution?', 'what'], ['I found a better one', 'better']] },
  { key: 'want', q: '2027 should bring me…', opts: [['Peace', 'peace'], ['Big love', 'love'], ['Adventure', 'adventure'], ['Bigger dreams', 'dreams']] }];
/* spread over the wrap: never two questions in a row, never between a guess and its answer, and all of them before the title and the song. In a short wrap there are fewer, the least important one first to go */
export function sprinkle(items, asks = ASKS) {
  const end = items.findIndex(x => x.id === 'pat'), ok = []; for (let i = 2; i < (end > 0 ? end + 1 : items.length - 2); i++) if (items[i].kind === 'card' && items[i - 1].kind === 'card') ok.push(i); const most = Math.min(asks.length, ok.length, Math.floor(items.filter(x => x.kind === 'card').length / 3)), keep = new Set(['taught', 'where', 'want', 'film', 'kept'].slice(0, most)), L = asks.filter(a => keep.has(a.key)), at = L.map((_, k) => ok[most < 2 ? ok.length >> 1 : Math.round(k * (ok.length - 1) / (most - 1))]);
  return items.flatMap((x, i) => { const k = at.indexOf(i); return k < 0 ? [x] : [{ kind: 'you', no: k + 1, key: L[k].key, q: L[k].q, opts: L[k].opts.map(o => [o[0], null]) }, x]; });
}
export const heardAs = (key, label) => ASKS.find(a => a.key === key)?.opts.find(o => o[0] === label)?.[1];
