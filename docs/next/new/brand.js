// Their best reel beside the best reel of a brand from the same world, counted per follower, because a friend and a brand are not the same size. The card shows only when the friend wins or comes close.
// The brands' public numbers come from the helper (BRANDS and refresh() in worker/index.js), already read, or not at all, and then there is no card.
const WORLD = { food: 'food', cafe: 'food', gym: 'gym', sport: 'gym', fashion: 'fashion', makeup: 'makeup', travel: 'travel' }; // films when nothing stands out
export function beside(s, brands, topic) {
  const f = s.me.followers, R = s.posts.filter(p => p.type === 'reel'); if (!brands || !(f > 99) || R.length < 3) return null;
  const b = [WORLD[topic], 'films'].map(k => brands[k]).find(b => b?.followers > 0 && b.name); if (!b) return null;
  const best = [...R].filter(p => p.likes > 0).sort((x, y) => y.likes - x.likes)[0], top = b.liked?.likes; if (!best || !(top > 0)) return null; const mine = best.likes / f * 100, theirs = top / b.followers * 100; // likes, not views: ads swell a brand's views
  return mine >= theirs * .85 && mine >= 1 ? { name: String(b.name).slice(0, 24), what: 'Likes', mine, theirs, tag: /^[a-z0-9._]{2,30}$/.test(b.user || '') ? b.user : '', post: best, win: mine > theirs * 1.02 } : null;
}
