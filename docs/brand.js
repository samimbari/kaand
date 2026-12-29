// Their best reel beside the best reel of a brand from the same world, counted per follower, because a friend and a brand are not the same size. The card shows only when the friend wins or comes close.
// The brands' public numbers come from the helper (BRANDS and refresh() in worker/index.js), already read, or not at all, and then there is no card.
const WORLD = { food: ['food', 'coffee'], cafe: ['coffee', 'food'], gym: ['gym', 'fashion'], sport: ['gym', 'fashion'], fashion: ['fashion', 'makeup'], makeup: ['makeup', 'fashion'], travel: ['travel'] }; // their own world, then the one next to it, and films when neither has a match
const luck = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
export function beside(s, brands, topic) {
  const f = s.me.followers, R = s.posts.filter(p => p.type === 'reel'); if (!brands || !(f > 99) || R.length < 3) return null;
  const best = [...R].filter(p => p.likes > 0).sort((x, y) => y.likes - x.likes)[0]; if (!best) return null; const mine = best.likes / f * 100; if (mine < 1) return null; // likes, not views: ads swell a brand's views
  /* the brands they beat or nearly tie. Of the three closest one is picked by the username, so friends don't all meet the same brand, and one friend always meets the same */
  for (const w of [...(WORLD[topic] || []), 'films']) {
    const L = Object.entries(brands).filter(([k, b]) => b && (b.topic || k) === w && b.followers > 0 && b.name && b.liked?.likes > 0).map(([, b]) => ({ b, theirs: b.liked.likes / b.followers * 100 })).filter(x => mine >= x.theirs * .85).sort((x, y) => y.theirs - x.theirs).slice(0, 3); if (!L.length) continue;
    const { b, theirs } = L[luck(String(s.me.username || '')) % L.length]; return { name: String(b.name).slice(0, 24), what: 'Likes', mine, theirs, tag: /^[a-z0-9._]{2,30}$/.test(b.user || '') ? b.user : '', pic: b.pic || null, post: best, win: mine > theirs * 1.02 };
  }
  return null;
}
