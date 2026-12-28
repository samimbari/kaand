// The song dedicated to a friend at the end, picked for their own year: what they posted about (become.js), or else how their year went. The first half of the reason is always a real fact, the second says why this kind of song.
// To add a song: id is what stands after /track/ in its Spotify link. All of them well known, and none of them sad, because it's a gift.
import { become } from './become.js?v=287';
import { growth } from './stats.js?v=287';
const S = (id, name, by) => ({ id, name, by }), LOVE = S('6k3XXCE1ZzwevQlxf8dNaw', 'Love You Zindagi', 'Amit Trivedi and Jasleen Royal'), DIL = S('2r1CHpKRDdzHGJScn5UqjX', 'Dil Chahta Hai', 'Shankar Mahadevan'), DOORON = S('0q5e5KtUOhYQujmhLP0pKd', 'Dooron Dooron', 'Paresh Pahuja'), IKTARA = S('0RJ7HhnQxJEOpGC5Htmez4', 'Iktara', 'Amit Trivedi and Kavita Seth'), SAFAR = S('6w458kA8WOAIZr1ublxnK9', 'Safarnama', 'Lucky Ali'), ZINDA = S('7vZz8oJ5qAqB9MghufRK5k', 'Zinda', 'Siddharth Mahadevan'), FATEH = S('7gZwhDmzciskHbZemjf931', 'Kar Har Maidaan Fateh', 'Sukhwinder Singh and Shreya Ghoshal'), MATAR = S('5GeBgck1MU2tlIkMpsn8uT', 'Matargashti', 'Mohit Chauhan');
export const GIFTS = {
  sweet: ['So we picked a sweet one.', S('4J9n7thOdqi8gxRGNyQoVC', 'Gal Mitthi Mitthi', 'Tochi Raina'), S('6iFm1CcTrJe7SbZqXMXuDk', 'Meethi Boliyaan', 'Amit Trivedi and Mili Nair'), S('1ZQFkNNTzooW4lThiC8pg2', 'Chashni', 'Abhijeet Srivastava')],
  road: ['So we picked one for the road.', S('5cgKosPPj5Cs9a2JQufUc1', 'Ilahi', 'Arijit Singh'), SAFAR, S('14eotumM24MhIgzidgN3Jx', 'Khaabon Ke Parinday', 'Mohit Chauhan and Alyssa Mendonsa'), S('3GrTI5vAoDD3VE24VTBJAc', 'Yun Hi Chala Chal', 'Udit Narayan, Hariharan and Kailash Kher')],
  push: ['So we picked one for when you’re about to give up.', S('3kSBSSsXtebECjCggW87yq', 'Sultan', 'Sukhwinder Singh and Shadab Faridi'), ZINDA, FATEH, S('6D3vmtskO4RbZP3bBIDY3X', 'Chak De India', 'Sukhwinder Singh')],
  style: ['So we picked one that dresses up too.', S('4uNxdQ1L4Xa52MWX864QhW', 'What Jhumka?', 'Arijit Singh and Jonita Gandhi'), S('5Nd4DTIDWYkkZfi1NpgvJk', 'Suit Suit', 'Guru Randhawa and Arjun'), S('0XGiT2TuYldtm59IweKDbg', 'Shararat', 'Madhubanti Bagchi and Jasmine Sandlas')],
  move: ['So we picked one that can’t sit still either.', S('6Riz3j8nRENg1e7ejJrjb4', 'Naacho Naacho', 'Vishal Mishra and Rahul Sipligunj'), S('2iXVckhPy7tP0wV9DvlrjZ', 'Mauja Hi Mauja', 'Mika Singh'), S('0biCSADTAblvLTLtJz4pXO', 'Nashe Si Chadh Gayi', 'Arijit Singh'), S('4eu27jAU2bbnyHUC3G75U8', 'Badtameez Dil', 'Benny Dayal and Shefali Alvares')],
  light: ['So we picked one with good light.', S('48pyUxg9RYuwie5M9R7qRn', 'Sooraj Dooba Hain', 'Arijit Singh and Aditi Singh Sharma'), S('4UMIv5jd9gK98a39BQRD9X', 'Kesariya', 'Arijit Singh')],
  slow: ['So we picked one that takes its time.', IKTARA, SAFAR],
  sing: ['So we picked one to sing along to.', S('6fABlNfAOylt7ZxfX8K1XL', 'Rock On!!', 'Farhan Akhtar'), MATAR, S('3TAhWtQnpoL5Vl9VQPl9fU', 'Senorita', 'Farhan Akhtar and Hrithik Roshan')],
  home: ['So we picked one the whole family can dance to.', S('1uzkWkIaWaxzHJgJ4Fy5rO', 'Bole Chudiyan', 'Alka Yagnik, Sonu Nigam and Udit Narayan'), S('7hNYvX0qAKrxtVr1jGDmvR', 'Gallan Goodiyaan', 'Farhan Akhtar and Shankar Mahadevan'), S('2qJAzSE6uC94oH2NRoPrGl', 'London Thumakda', 'Labh Janjua and Neha Kakkar')],
  pals: ['So we picked one for best friends.', S('5iyNH1Dmxif1k4Nl1gMeuh', 'Masakali', 'Mohit Chauhan'), S('4ZTx87kAgEwlPMzoojFZWg', 'Tera Yaar Hoon Main', 'Arijit Singh')],
  back: ['So we picked one for a comeback.', S('1kcV2LJxt5v0s2cEGtEJ5i', 'Phir Se Ud Chala', 'Mohit Chauhan'), S('3MzNYNwL7I4dhG4sa1VkK1', 'Dil Dhadakne Do', 'Priyanka Chopra and Farhan Akhtar'), ZINDA],
  night: ['So we picked one for late at night.', S('1stiSonuKkZqhI1o9nZ9MT', 'Raataan Lambiyan', 'Jubin Nautiyal and Asees Kaur'), S('5EYZZvmNAH5VZCwuzYJqoA', 'Chand Sifarish', 'Shaan and Kailash Kher')],
  up: ['So we picked one with its head in the clouds.', S('2aHz87L2Z4a0ZEQ7vMlH8z', 'Badal Pe Paon Hain', 'Hema Sardesai'), S('752S7DPJZZr3pTgdsuf2Ia', 'Aashayein', 'KK and Salim Merchant'), FATEH],
  calm: ['So we picked a gentle one.', LOVE, IKTARA, DOORON],
  good: ['So we picked one that always feels good.', DIL, LOVE, DOORON, MATAR, S('18e3XXYCv4Tx8uUl1mP3CN', 'Balam Pichkari', 'Vishal Dadlani and Shalmali Kholgade')]
};
const FOR = { food: 'sweet', cafe: 'sweet', travel: 'road', gym: 'push', sport: 'push', fashion: 'style', makeup: 'style', dance: 'move', comedy: 'move', photo: 'light', art: 'slow', books: 'slow', music: 'sing', family: 'home', pets: 'pals' };
/* which songs suit this friend, and the true half of the reason */
export function mood(s, last) {
  if (!s) return ['good', 'We had a good feeling about you.']; if (s.n < 7) return ['calm', 'You kept most of 2026 for yourself.'];
  const b = become(s, (k, a) => a[0])[0]; if (b) return [FOR[b.id], b.proof]; if (s.gapTo && s.gap > 30) return ['back', `You went quiet for ${s.gap} days, and then came back.`];
  if (s.body?.part === 'night') return ['night', 'You post when everyone else is asleep.']; if (!s.odd && s.reels > 11 && s.reels / s.n > .6) return ['move', `${s.reels} reels in one year.`];
  const G = growth(s, last); if (G.sides[0] === '2025' && G.up.length > 1) return ['up', 'Your 2026 went higher than your 2025.']; return ['good', s.months > 9 ? `You posted in ${s.months} different months.` : s.odd ? 'A year of posts, all of them yours.' : `${s.n.toLocaleString('en-IN')} posts, all of them yours.`];
}
/* When they told us about their Saturday night and their movie (you.js), those two choose: the first one the kind of song, the second the language. Nobody is told that the movie does that */
export const TOLD = {
  dance: { why: 'We’d find you on the dance floor. So this one’s to move to.', desi: [S('16kiQQ4BoLHDyj5W2fkfNK', 'Tauba Tauba', 'Karan Aujla'), S('7wW9scVNLYFLsmBb1yAUmS', 'Blue Eyes', 'Yo Yo Honey Singh'), S('0XGiT2TuYldtm59IweKDbg', 'Shararat', 'Madhubanti Bagchi and Jasmine Sandlas'), S('3KeMulXbLDJBQdY5PZbGEh', 'Param Sundari', 'A.R. Rahman and Shreya Ghoshal')], english: [S('39LLxExYz6ewLAcYrzQQyP', 'Levitating', 'Dua Lipa'), S('190jyVPHYjAqEaOGmMzdyk', 'Beauty And A Beat', 'Justin Bieber and Nicki Minaj'), S('4Pgm6BgoYQunMg10eNIMBj', 'Bailando', 'Enrique Iglesias and Sean Paul')] },
  road: { why: 'We’d find you on the road, no plan. So this one’s for the drive.', desi: [S('1aL9518P5G72N92b48tuKw', 'Summer High', 'AP Dhillon'), S('0XwRlvv3KlOu4HWlOH34XG', 'Lover', 'Diljit Dosanjh'), S('5cgKosPPj5Cs9a2JQufUc1', 'Ilahi', 'Arijit Singh'), S('3ZhV3K4tmdYofyLKPS5KqF', 'Dilruba Dilnasheen', 'Rito Riba and Siddhant Kaushal')], english: [S('0b2G65iYItlMfM9HbNT4Kj', 'ILYSB', 'LANY'), S('7yq4Qj7cqayVTp3FF9CWbm', 'Riptide', 'Vance Joy')] },
  close: { why: 'We’d find you on a rooftop with someone special. So this one’s for two.', desi: [S('4UMIv5jd9gK98a39BQRD9X', 'Kesariya', 'Arijit Singh'), S('0xIuPDzJSnJywALez8dwKR', 'With You', 'AP Dhillon'), S('0Y6YW1552df031DjV8qBHv', 'Gehra Hua', 'Arijit Singh'), S('3H43T5swYywvcdCBFiDgW6', 'Manwa Laage', 'Shreya Ghoshal and Arijit Singh')], english: [S('0RGUIOZtmOXTWOy5EjvQbP', 'Paris in the Rain', 'Lauv'), S('5XeFesFbtLpXzIVDNQP22n', 'I Wanna Be Yours', 'Arctic Monkeys'), S('3be9ACTxtcL6Zm4vJRUiPG', 'blue', 'yung kai')] },
  dream: { why: 'We’d find you at home, building your dream. So this one’s to keep you going.', desi: [S('4XxfOvudrnBRdlgzEaq1sd', 'Born to Shine', 'Diljit Dosanjh'), LOVE, DIL], english: [S('1wjzFQodRWrPcQ0AnYnvQ9', 'I Like Me Better', 'Lauv'), S('7MJQ9Nfxzh8LPZ9e9u68Fq', 'Lose Yourself', 'Eminem')] }
};
/* which of the four a year belongs to, for someone who only answered the one about the movie */
const NEAR = { road: 'road', light: 'road', pals: 'road', good: 'road', style: 'dance', move: 'dance', sing: 'dance', home: 'dance', sweet: 'close', slow: 'close', night: 'close', calm: 'close', push: 'dream', back: 'dream', up: 'dream' };
/* the song, the true reason for it, and in more the others of its kind, in case the player can't play it */
export function gift(D) {
  const { where, film, said } = D.you || {}, [k, fact] = mood(D.s, D.last), n = [...D.handle].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7), told = TOLD[where], [tail, ...own] = GIFTS[k], L = told ? told[film || 'desi'] : film === 'english' ? TOLD[NEAR[k]].english : own, i = n % L.length;
  return { ...L[i], more: [...L.slice(i + 1), ...L.slice(0, i)], why: told ? said?.where ? told.why.replace(/^.*?\. /, () => said.where + ' ') : told.why : `${fact} ${L === own ? tail : 'So we picked one that sounds like you.'}`, to: D.name === 'You' ? '' : D.name.split(' ')[0] };
}
