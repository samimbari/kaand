// The last card: a quote dedicated to the friend, the way the song before it is, and a wish for 2027. All its words are here. The quotes are copied exactly from the authors' own texts, so nothing in them is changed, not even a spelling.
import { become } from './become.js?v=207';
import { growth } from './stats.js?v=207';
const WOOLF = ['No need to hurry. No need to sparkle. No need to be anybody but oneself.', 'Virginia Woolf'], ALCOTT = ['I’m not afraid of storms, for I’m learning how to sail my ship.', 'Louisa May Alcott'], LARGER = ['I am larger, better than I thought, I did not know I held so much goodness.', 'Walt Whitman'], STARTLING = ['To live is so startling, it leaves but little room for other occupations.', 'Emily Dickinson'], TALKED = ['You smiled and talked to me of nothing and I felt that for this I had been waiting long.', 'Rabindranath Tagore'], DEW = ['For in the dew of little things the heart finds its morning and is refreshed.', 'Kahlil Gibran'], GREAT = ['That is happiness; to be dissolved into something complete and great.', 'Willa Cather'], BEAUTY = ['Beauty is eternity gazing at itself in a mirror.', 'Kahlil Gibran'];
/* by what they told us (you.js): three for each answer */
export const BY_ANSWER = {
  softer: [WOOLF, ['What do we live for, if it is not to make life less difficult to each other?', 'George Eliot'], ['It is when you give of yourself that you truly give.', 'Kahlil Gibran']],
  braver: [ALCOTT, LARGER, ['And alone and without his nest shall the eagle fly across the sun.', 'Kahlil Gibran']],
  louder: [['There is no gate, no lock, no bolt that you can set upon the freedom of my mind.', 'Virginia Woolf'], ['Henceforth I ask not good-fortune, I myself am good-fortune.', 'Walt Whitman'], ['I find my song, when I find my freedom.', 'Rabindranath Tagore']],
  patient: [DEW, ['Rest belongs to the work as the eyelids to the eyes.', 'Rabindranath Tagore'], ['Patient, over patient, is the captain of my ship.', 'Kahlil Gibran']],
  peace: [['We live in this world when we love it.', 'Rabindranath Tagore'], ['Sit still my heart, do not raise your dust.', 'Rabindranath Tagore'], ['I exist as I am, that is enough.', 'Walt Whitman']],
  love: [TALKED, ['To wake at dawn with a winged heart and give thanks for another day of loving.', 'Kahlil Gibran'], ['Love gives naught but itself and takes naught but from itself.', 'Kahlil Gibran']],
  adventure: [['Afoot and light-hearted I take to the open road, healthy, free, the world before me.', 'Walt Whitman'], STARTLING, ['Do not linger to gather flowers to keep them, but walk on, for flowers will keep themselves blooming all your way.', 'Rabindranath Tagore']],
  dreams: [['Trust the dreams, for in them is hidden the gate to eternity.', 'Kahlil Gibran'], ['Wayside grass, love the star, then your dreams will come out in flowers.', 'Rabindranath Tagore'], GREAT]
};
/* by their year, for whoever skipped those questions. Each rests on something true: none says that a number fell or guesses how the year felt */
export const BY_YEAR = { looks: BEAUTY, back: ALCOTT, whole: GREAT, small: DEW, talked: TALKED, up: LARGER, often: STARTLING, calm: WOOLF };
const FIELD = { fashion: 'looks', makeup: 'looks', travel: 'whole', art: 'whole', music: 'whole', sport: 'whole', dance: 'whole', photo: 'whole', books: 'whole', gym: 'whole', food: 'small', cafe: 'small', pets: 'small', family: 'small' };
/* the rarest thing first, so friends don't all get the same quote */
export function kind(s, last) {
  if (s.gapTo && s.gap > 30) return 'back'; if (s.n < 7) return 'calm'; const f = FIELD[become(s, (k, a) => a[0])[0]?.id]; if (f && f !== 'small') return f; if (s.comments / s.n >= 12) return 'talked'; if (f) return f;
  const G = growth(s, last); if (G.sides[0] === '2025' && G.up.length > 1) return 'up'; return s.months > 9 && s.daysOn > 40 || !s.odd && s.reels > 11 ? 'often' : 'calm';
}
const SAID = { softer: 'You said softer', braver: 'You said braver', louder: 'You said louder', patient: 'You said patient', peace: 'You asked 2027 for peace', love: 'You asked 2027 for big love', adventure: 'You asked 2027 for adventure', dreams: 'You asked 2027 for bigger dreams' };
/* how their resolution went, as the last line under the new year */
export const RESOLVED = { nailed: 'You did it once. 2027 should be worried.', half: 'Half of a big dream is still big. Finish it in 2027.', what: 'No plan, and look at the year you had.', better: 'You changed the plan. That took courage.' };
/* everything the last card says. Always the same for the same friend and the same answers */
export function wish(D) {
  const me = String(D.name || '').split(' ')[0], you = D.you || {}, n = [...String(D.handle)].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 11), told = [you.taught, you.want].filter(Boolean), a = told[n % (told.length || 1)], [text, author] = a ? BY_ANSWER[a][(n >>> 3) % 3] : BY_YEAR[kind(D.s, D.last)];
  const o = { kicker: a ? `${SAID[a]}. So this one’s yours.` : `A quote, dedicated to you${me && me !== 'You' ? ', ' + me : ''}`, text, author, line: 'Happy 2027', after: RESOLVED[you.kept] || '' }; return { ...o, alt: [o.kicker, `“${text}”`, author + '.', o.line + '.', o.after].filter(Boolean).join(' ') };
}
