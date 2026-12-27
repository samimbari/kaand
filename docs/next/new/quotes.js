// The last card: a quote dedicated to the friend, the way the song after it is. All its words are here. Each quote rests on something true about the year (pick below says what), and none of them mentions a number that fell or guesses how the year felt.
// Two or more under one name: friends with the same kind of year don't all get the same one, and each friend always gets the same.
import { become } from './become.js?v=188';
import { growth } from './stats.js?v=188';
export const QUOTES = {
  often: ['You kept showing up, even on ordinary days. That was the magic.'],
  few: ['Some years are for posting. Some are for living. Both were yours.'],
  back: ['You went quiet, and you came back. That takes heart.'],
  reels: ['Behind every reel was a take nobody saw. May 2027 clap for those too.'],
  night: ['You made things while the city slept. May 2027 bring mornings worth waking up for.'],
  up: ['You climbed all year. In 2027, stop once and look how far you came.'],
  family: ['One day these posts will be the ones you open first. Keep taking the photos.'],
  all: ['Numbers forget. People remember how you made them feel.']
};
/* what kind of year it was, the most personal thing first */
export function kind(s, last) {
  if (s.n < 7) return 'few'; if (become(s, (k, a) => a[0])[0]?.id === 'family') return 'family'; if (s.gapTo && s.gap > 30) return 'back';
  const G = growth(s, last); if (G.sides[0] === '2025' && G.up.length > 1) return 'up'; if (s.body?.part === 'night') return 'night';
  if (!s.odd && s.reels > 11 && s.reels / s.n > .6) return 'reels'; return s.months > 9 && s.daysOn > 40 ? 'often' : 'all';
}
export const quote = (D, any) => any('quote', QUOTES[kind(D.s, D.last)]);
