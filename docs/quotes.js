// The last card: a little note dedicated to the friend, the way the song before it is, and a wish for 2027. All its words are here. The 48 notes are Kaand's own, and Sam said yes to them: soft, uplifting, spoken to the friend, never advice, and never "he" or "she".
import { become } from './become.js?v=78';
import { growth } from './stats.js?v=78';
/* six for each answer to the two questions that pick a note (you.js) */
export const NOTES = {
  softer: ['You stayed soft this year. Look how beautiful that is.', 'Someone smiled this year because of you.', 'Rooms feel warmer when you’re in them.', 'Your kindness was the prettiest thing about 2026.', 'Even on hard days, you were gentle. We noticed.', 'You make people feel safe. That’s rare.'],
  braver: ['You were scared, and you still showed up. We’re proud of you.', 'Look how far your shaky steps brought you.', 'The you from January would be in awe.', 'You did it tired, you did it unsure, you did it anyway.', 'The hard part met you, and you won.', 'You’re braver than your loudest doubt.'],
  louder: ['You were never too much. You were always the magic.', 'The whole room changes when you walk in.', 'Someone found their way by your light.', 'The world needed exactly your kind of loud.', 'You glow, even on the days you don’t feel it.', 'There’s only one you, and what luck that is.'],
  patient: ['You’re not late. You’re blooming.', 'Everything you watered quietly is about to flower.', 'Your time is coming, and it’s coming softly.', 'Nothing you gave this year was wasted.', 'Even the moon takes its time, and everyone looks up.', 'Your slow days were growing days.'],
  peace: ['You did enough this year. You are enough.', 'May 2027 feel like one long, deep breath.', 'You deserve mornings that don’t hurry you.', 'You can put it down now. You carried it beautifully.', 'Rest looks lovely on you.', 'May your heart be as calm as the sea at sunrise.'],
  love: ['The love you give so easily is on its way back to you.', 'You are so easy to love.', 'May someone look at you the way you look at sunsets.', 'You are someone’s favorite notification.', 'You are the good news in somebody’s day.', 'The right people will never make you feel hard to love.'],
  adventure: ['Your best stories haven’t happened yet.', 'Somewhere, a sunset is already waiting for you.', 'The world is prettier with you running through it.', 'There’s a whole sky with your name on it.', 'You look most like yourself when you’re chasing the light.', 'Go. The sea has been asking about you.'],
  dreams: ['Little you would be so proud right now.', 'That dream you’re scared to say out loud? It suits you.', 'You’re closer than you think.', 'You’re becoming everything you once wished for.', 'Some of your dreams already came true. You’re living in one.', '2027 has been saving you a seat.']
};
const ASKED = /slow days|not late/; // only for whoever says "patient" themselves, because nobody else is told that a year was slow
const FIELD = { travel: ['adventure'], fashion: ['softer', 'love'], makeup: ['softer', 'love'], family: ['softer', 'love'] };
/* by their year, for whoever skipped those questions, the rarest thing first. Each rests on something true, and none says that a year was slow */
export function moods(s, last) {
  const back = s.gapTo && s.gap > 30, f = FIELD[become(s, (k, a) => a[0])[0]?.id]; if (back || s.n < 7) return ['patient', 'peace']; if (f?.[0] === 'adventure') return f;
  const G = growth(s, last); if (G.sides[0] === '2025' && G.up.length > 1) return ['dreams']; return f || (s.months > 9 && s.daysOn > 40 || !s.odd && s.reels > 11 ? ['louder', 'braver'] : ['peace']);
}
const SAID = { softer: 'You said softer', braver: 'You said braver', louder: 'You said louder', patient: 'You said patient', peace: 'You asked 2027 for peace', love: 'You asked 2027 for big love', adventure: 'You asked 2027 for adventure', dreams: 'You asked 2027 for bigger dreams' };
/* how their resolution went, as the last line under the new year */
export const RESOLVED = { nailed: 'You did it once. 2027 should be worried.', half: 'Half of a big dream is still a big dream.', what: 'No plan, and what a year you had.', better: 'You changed the plan. That took courage.' };
/* everything the last card says. Always the same for the same friend and the same answers */
export function wish(D) {
  const me = String(D.name || '').split(' ')[0], you = D.you || {}, n = [...String(D.handle)].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 11), told = [you.taught, you.want].filter(k => NOTES[k]), L = told.length ? told : moods(D.s, D.last), a = L[n % L.length], T = told.length ? NOTES[a] : NOTES[a].filter(t => !ASKED.test(t)), text = T[(n >>> 3) % T.length];
  const o = { kicker: told.length ? `${you.said?.[a === you.taught ? 'taught' : 'want'] || SAID[a]}. So this one’s yours.` : `A little note for you${me && me !== 'You' ? ', ' + me : ''}`, text, line: 'Happy 2027', after: D.ai?.note || RESOLVED[you.kept] || '' }; return { ...o, alt: [o.kicker, text, o.line + '.', o.after].filter(Boolean).join(' ') };
}
