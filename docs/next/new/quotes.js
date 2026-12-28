// The last card: a quote dedicated to the friend, the way the song before it is, and a wish for 2027. All its words are here. The 24 quotes are Sam's own choice, each checked against the author's text. Nothing else goes on the card.
import { become } from './become.js?v=253';
import { growth } from './stats.js?v=253';
/* three for each answer to the two questions that pick a quote (you.js) */
export const QUOTES = {
  softer: [['If I can stop one heart from breaking, I shall not live in vain.', 'Emily Dickinson'], ['What do we live for, if it is not to make life less difficult to each other?', 'George Eliot'], ['It is when you give of yourself that you truly give.', 'Kahlil Gibran']],
  braver: [['I’m not afraid of storms, for I’m learning how to sail my ship.', 'Louisa May Alcott'], ['Our greatest glory is, not in never falling, but in rising every time we fall.', 'Oliver Goldsmith'], ['Let me not pray to be sheltered from dangers but to be fearless in facing them.', 'Rabindranath Tagore']],
  louder: [['I am large, I contain multitudes.', 'Walt Whitman'], ['I am no bird; and no net ensnares me.', 'Charlotte Brontë'], ['This above all: to thine own self be true.', 'William Shakespeare']],
  patient: [['Hope is the thing with feathers that perches in the soul.', 'Emily Dickinson'], ['Faith is the bird that feels the light and sings when the dawn is still dark.', 'Rabindranath Tagore'], ['If Winter comes, can Spring be far behind?', 'Percy Bysshe Shelley']],
  peace: [['I exist as I am, that is enough.', 'Walt Whitman'], ['Nothing can bring you peace but yourself.', 'Ralph Waldo Emerson'], ['Isn’t it nice to think that tomorrow is a new day with no mistakes in it yet?', 'L. M. Montgomery']],
  love: [['My bounty is as boundless as the sea, my love as deep.', 'William Shakespeare'], ['All, everything that I understand, I understand only because I love.', 'Leo Tolstoy'], ['Tread softly because you tread on my dreams.', 'W. B. Yeats']],
  adventure: [['I took the one less traveled by, and that has made all the difference.', 'Robert Frost'], ['If a man does not keep pace with his companions, perhaps it is because he hears a different drummer.', 'Henry David Thoreau'], ['To live is the rarest thing in the world.', 'Oscar Wilde']],
  dreams: [['We are all in the gutter, but some of us are looking at the stars.', 'Oscar Wilde'], ['To see a World in a Grain of Sand and a Heaven in a Wild Flower.', 'William Blake'], ['We are such stuff as dreams are made on.', 'William Shakespeare']]
};
const FIELD = { travel: ['adventure'], fashion: ['softer', 'love'], makeup: ['softer', 'love'], family: ['softer', 'love'] };
/* by their year, for whoever skipped those questions, the rarest thing first. Each rests on something true, and none says that a year was slow */
export function moods(s, last) {
  const back = s.gapTo && s.gap > 30, f = FIELD[become(s, (k, a) => a[0])[0]?.id]; if (back || s.n < 7) return ['patient', 'peace']; if (f?.[0] === 'adventure') return f;
  const G = growth(s, last); if (G.sides[0] === '2025' && G.up.length > 1) return ['dreams']; return f || (s.months > 9 && s.daysOn > 40 || !s.odd && s.reels > 11 ? ['louder', 'braver'] : ['peace']);
}
const SAID = { softer: 'You said softer', braver: 'You said braver', louder: 'You said louder', patient: 'You said patient', peace: 'You asked 2027 for peace', love: 'You asked 2027 for big love', adventure: 'You asked 2027 for adventure', dreams: 'You asked 2027 for bigger dreams' };
/* how their resolution went, as the last line under the new year */
export const RESOLVED = { nailed: 'You did it once. 2027 should be worried.', half: 'Half of a big dream is still big. Finish it in 2027.', what: 'No plan, and look at the year you had.', better: 'You changed the plan. That took courage.' };
/* everything the last card says. Always the same for the same friend and the same answers */
export function wish(D) {
  const me = String(D.name || '').split(' ')[0], you = D.you || {}, n = [...String(D.handle)].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 11), told = [you.taught, you.want].filter(k => QUOTES[k]), L = told.length ? told : moods(D.s, D.last), a = L[n % L.length], [text, author] = QUOTES[a][(n >>> 3) % 3];
  const o = { kicker: told.length ? `${SAID[a]}. So this one’s yours.` : `A quote, dedicated to you${me && me !== 'You' ? ', ' + me : ''}`, text, author, line: 'Happy 2027', after: RESOLVED[you.kept] || '' }; return { ...o, alt: [o.kicker, `“${text}”`, author + '.', o.line + '.', o.after].filter(Boolean).join(' ') };
}
