// Their best reel beside the best reel of a brand from the same world, counted per follower, because a friend and a brand are not the same size. The card shows only when the friend wins or comes close.
// The helper sends the brands' public numbers with the wrap, or not at all, and then there is no card:
//   brands: { zomato: { handle, followers, views, likes, comments }, cult: …, myntra: …, nykaa: …, makemytrip: …, netflix: … }
// handle is the brand's real username, without the @, for the friend to copy when they share the card. followers is the account's count, the other three belong to its best reel of 2026, the one with the most views. A number that Instagram didn't give is null.
export const BRANDS = { zomato: 'Zomato', cult: 'Cult', myntra: 'Myntra', nykaa: 'Nykaa', makemytrip: 'MakeMyTrip', netflix: 'Netflix India' };
const WORLD = { food: 'zomato', cafe: 'zomato', gym: 'cult', sport: 'cult', fashion: 'myntra', makeup: 'nykaa', travel: 'makemytrip' };
export function beside(s, brands, topic) {
  const f = s.me.followers, R = s.posts.filter(p => p.type === 'reel'); if (!brands || !(f > 99) || R.length < 3) return null;
  for (const id of [WORLD[topic], 'netflix']) { const b = brands[id]; if (!id || !(b?.followers > 0)) continue;
    for (const [k, what] of [['views', 'Views'], ['likes', 'Likes']]) { const best = [...R].filter(p => p[k] > 0).sort((x, y) => y[k] - x[k])[0]; if (!best || !(b[k] > 0)) continue; const mine = best[k] / f * 100, theirs = b[k] / b.followers * 100; return mine >= theirs * .85 && mine >= 1 ? { id, name: BRANDS[id], what, mine, theirs, tag: /^[a-z0-9._]{2,30}$/.test(b.handle || '') ? b.handle : '', post: best, win: mine > theirs * 1.02 } : null; } } return null;
}
