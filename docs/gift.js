// The song dedicated to a friend at the end, picked for their own year: what they posted about (become.js), or else how their year went, chooses one of four moods. The language comes from their movie answer, or else from their captions. The first half of the reason is always a real fact, the second names the mood.
// To add a song: id is what stands after /track/ in its Spotify link. All of them well known, and never a sad one, nothing about a break-up or about missing somebody.
import { become } from './become.js?v=87';
import { growth } from './stats.js?v=87';
const S = (id, name, by) => ({ id, name, by }), P = (...a) => ({ ...S(...a), punjabi: true }); // P: a song in Punjabi
export const MOODS = {
  fun: { tail: 'So we picked a fun one.',
    desi: [S('5GeBgck1MU2tlIkMpsn8uT', 'Matargashti', 'Mohit Chauhan'), S('3TAhWtQnpoL5Vl9VQPl9fU', 'Senorita', 'Farhan Akhtar and Hrithik Roshan'), S('6k3XXCE1ZzwevQlxf8dNaw', 'Love You Zindagi', 'Amit Trivedi and Jasleen Royal'), S('2r1CHpKRDdzHGJScn5UqjX', 'Dil Chahta Hai', 'Shankar Mahadevan'), S('3MzNYNwL7I4dhG4sa1VkK1', 'Dil Dhadakne Do', 'Priyanka Chopra and Farhan Akhtar'), S('5cgKosPPj5Cs9a2JQufUc1', 'Ilahi', 'Arijit Singh'), P('5Nd4DTIDWYkkZfi1NpgvJk', 'Suit Suit', 'Guru Randhawa and Arjun'), S('5iyNH1Dmxif1k4Nl1gMeuh', 'Masakali', 'Mohit Chauhan'), S('2aHz87L2Z4a0ZEQ7vMlH8z', 'Badal Pe Paon Hain', 'Hema Sardesai')],
    english: [S('60nZcImufyMA1MKQY3dcCH', 'Happy', 'Pharrell Williams'), S('6JV2JOEocMgcZxYSZelKcc', 'Can’t Stop the Feeling!', 'Justin Timberlake'), S('7yq4Qj7cqayVTp3FF9CWbm', 'Riptide', 'Vance Joy'), S('1wjzFQodRWrPcQ0AnYnvQ9', 'I Like Me Better', 'Lauv')] },
  romantic: { tail: 'So we picked a romantic one.',
    desi: [S('4UMIv5jd9gK98a39BQRD9X', 'Kesariya', 'Arijit Singh'), S('1stiSonuKkZqhI1o9nZ9MT', 'Raataan Lambiyan', 'Jubin Nautiyal and Asees Kaur'), P('4J9n7thOdqi8gxRGNyQoVC', 'Gal Mitthi Mitthi', 'Tochi Raina'), S('5EYZZvmNAH5VZCwuzYJqoA', 'Chand Sifarish', 'Shaan and Kailash Kher'), P('0xIuPDzJSnJywALez8dwKR', 'With You', 'AP Dhillon'), S('3H43T5swYywvcdCBFiDgW6', 'Manwa Laage', 'Shreya Ghoshal and Arijit Singh'), S('3ZhV3K4tmdYofyLKPS5KqF', 'Dilruba Dilnasheen', 'Rito Riba and Siddhant Kaushal'), P('0XwRlvv3KlOu4HWlOH34XG', 'Lover', 'Diljit Dosanjh'),
      // Sufi, Punjabi, ghazals
      S('50sbcAcWHgDPRDkYBEUpkA', 'Mere Rashke Qamar', 'Nusrat and Rahat Fateh Ali Khan'), S('2iNqdCchlUZEgjJbQyZf8T', 'Teri Deewani', 'Kailash Kher'), S('395gJWcJQK0C3GJfHAn7f6', 'Sajdaa', 'Rahat Fateh Ali Khan and Richa Sharma'), S('2iZeKe5avjtKVmjfSFkpxd', 'Tum Jo Aaye', 'Rahat Fateh Ali Khan and Tulsi Kumar'), S('6tfzS7d00HuO6n46PcCRoo', 'Afreen Afreen', 'Nusrat Fateh Ali Khan'),
      P('5PUXKVVVQ74C3gl5vKy9Li', 'Heeriye', 'Jasleen Royal and Arijit Singh'), P('0a6zRnrjmaOcqsEIFkXIhw', 'Khaab', 'Akhil'), P('0kNdFM98usjhSeOEXJjPDI', 'Chann Sitare', 'Ammy Virk'), P('1aUfggX5E0nKDikNuiDQ3D', 'Ishq Tera', 'Guru Randhawa'), P('1aHRhPwlNTNdMsDcYicxb6', 'Do You Know', 'Diljit Dosanjh'),
      S('6ewu8mH2EDDJQTsHAGv12t', 'Aaj Jaane Ki Zid Na Karo', 'Farida Khanum'), S('52Af7bUm7zfhQ8qgWWEDMF', 'Jhuki Jhuki Si Nazar', 'Jagjit Singh'), S('2txn2EWHY6ekY3FAZOSTHW', 'Chandi Jaisa Rang Hai', 'Pankaj Udhas'), S('72lVn67bCaZLJmw5XsPOBn', 'Kal Chaudhvin Ki Raat Thi', 'Jagjit Singh')],
    english: [S('0tgVpDi06FyKpA1z0VMD4v', 'Perfect', 'Ed Sheeran'), S('7BqBn9nzAq8spo5e7cZ0dJ', 'Just the Way You Are', 'Bruno Mars'), S('4yNk9iz9WVJikRFle3XEvn', 'golden hour', 'JVKE'), S('0RGUIOZtmOXTWOy5EjvQbP', 'Paris in the Rain', 'Lauv')] },
  groovy: { tail: 'So we picked one with a groove.',
    desi: [S('4uNxdQ1L4Xa52MWX864QhW', 'What Jhumka?', 'Arijit Singh and Jonita Gandhi'), S('6EAMI8iHwC3TCSBGVKoWng', 'Ghungroo', 'Arijit Singh and Shilpa Rao'), S('3KeMulXbLDJBQdY5PZbGEh', 'Param Sundari', 'A.R. Rahman and Shreya Ghoshal'), S('0XGiT2TuYldtm59IweKDbg', 'Shararat', 'Madhubanti Bagchi and Jasmine Sandlas'), P('7wW9scVNLYFLsmBb1yAUmS', 'Blue Eyes', 'Yo Yo Honey Singh'), S('48pyUxg9RYuwie5M9R7qRn', 'Sooraj Dooba Hain', 'Arijit Singh and Aditi Singh Sharma'), P('1aL9518P5G72N92b48tuKw', 'Summer High', 'AP Dhillon')],
    english: [S('39LLxExYz6ewLAcYrzQQyP', 'Levitating', 'Dua Lipa'), S('32OlwWuMpZ6b0aN2RZOeMS', 'Uptown Funk', 'Mark Ronson and Bruno Mars')] },
  party: { tail: 'So we picked one for the party.',
    desi: [S('0biCSADTAblvLTLtJz4pXO', 'Nashe Si Chadh Gayi', 'Arijit Singh'), S('4eu27jAU2bbnyHUC3G75U8', 'Badtameez Dil', 'Benny Dayal and Shefali Alvares'), S('7hNYvX0qAKrxtVr1jGDmvR', 'Gallan Goodiyaan', 'Farhan Akhtar and Shankar Mahadevan'), P('2qJAzSE6uC94oH2NRoPrGl', 'London Thumakda', 'Labh Janjua and Neha Kakkar'), P('16kiQQ4BoLHDyj5W2fkfNK', 'Tauba Tauba', 'Karan Aujla'), S('3BhjbaGeI7E0CiIjctfdD3', 'Kar Gayi Chull', 'Badshah, Fazilpuria and Neha Kakkar'), P('74AqVxZ3oXwJ8olHssBUG3', 'Ainvayi Ainvayi', 'Salim Merchant and Sunidhi Chauhan'), S('6Riz3j8nRENg1e7ejJrjb4', 'Naacho Naacho', 'Vishal Mishra and Rahul Sipligunj'), P('2iXVckhPy7tP0wV9DvlrjZ', 'Mauja Hi Mauja', 'Mika Singh'), S('1uzkWkIaWaxzHJgJ4Fy5rO', 'Bole Chudiyan', 'Alka Yagnik, Sonu Nigam and Udit Narayan'), S('18e3XXYCv4Tx8uUl1mP3CN', 'Balam Pichkari', 'Vishal Dadlani and Shalmali Kholgade')],
    english: [S('4kbj5MwxO1bq9wjT5g9HaA', 'Shut Up and Dance', 'WALK THE MOON'), S('190jyVPHYjAqEaOGmMzdyk', 'Beauty And A Beat', 'Justin Bieber and Nicki Minaj'), S('4Pgm6BgoYQunMg10eNIMBj', 'Bailando', 'Enrique Iglesias and Sean Paul')] }
};
const FOR = { food: 'romantic', cafe: 'romantic', travel: 'fun', gym: 'party', sport: 'party', fashion: 'groovy', makeup: 'groovy', dance: 'party', comedy: 'fun', photo: 'romantic', art: 'romantic', books: 'romantic', music: 'groovy', family: 'party', pets: 'fun' };
/* which mood suits this friend, and the true half of the reason */
export function mood(s, last) {
  if (!s) return ['fun', 'We had a good feeling about you.']; if (s.n < 7) return ['romantic', 'You kept most of 2026 for yourself.'];
  const b = become(s, (k, a) => a[0])[0]; if (b) return [FOR[b.id], b.proof]; if (s.gapTo && s.gap > 30) return ['fun', `You went quiet for ${s.gap} days, and then came back.`];
  if (s.body?.part === 'night') return ['groovy', 'You post when everyone else is asleep.']; if (!s.odd && s.reels > 11 && s.reels / s.n > .6) return ['party', `${s.reels} reels in one year.`];
  const G = growth(s, last); if (G.sides[0] === '2025' && G.up.length > 1) return ['party', 'Your 2026 went higher than your 2025.']; return ['fun', s.months > 9 ? `You posted in ${s.months} different months.` : s.odd ? 'A year of posts, all of them yours.' : `${s.n.toLocaleString('en-IN')} posts, all of them yours.`];
}
/* the language their captions are mostly in: 'english', 'desi' (Hindi, Bengali, Hinglish), 'punjabi', or '' when it isn't clear. Only counted here on the phone, nothing is kept or sent */
const EN = /\b(the|and|my|you|of|with|is|this|for|was|are|it|that|your|from|when|just|not|our)\b/g, DESI = /\b(hai|hain|nahi|nahin|kya|aur|mein|yeh|bhi|toh|yaar|mera|meri|mere|tera|teri|apna|apni|kuch|kaise|wala|wali|raha|rahi|gaya|kar|ki|ka|ke|ko|bas|matlab|ami|amar|tumi|tomar|ache|kore|khub|bhalo|ekta|onek|jabo)\b|[\u0900-\u09ff]{2,}/g;
/* Punjabi: its own script, words that Hindi and Bengali don't have, and words Hindi borrowed (kudi, munda) only next to da, di or nu. Left out because they mean something elsewhere: menu, gal, assi (Assi Ghat), othe (Bengali). NOT_PA: Hindi or Bengali, never Punjabi */
const LOAN = '(?:kudi|kudiyan|kudiyaan|munda|munde|mundeyan|jatt|jatti|puttar|putt|yaaran|mitran|sohna|sohni|pind|punjab|rabb|dil)';
const PA = new RegExp(`[\\u0a00-\\u0a7f]{2,}|\\b(?:tusi|tussi|tusin|tuhada|tuhade|tuhadi|tuhanu|twada|twade|twadi|twanu|mainu|mennu|meinu|tenu|tainu|tennu|saanu|(?<!kumar )sanu|sadda|sadde|saddi|ohnu|ehnu|ohna|ehna|naal|vich|vichon|wich|kiddan|kidan|kiven|kithe|kitthe|ethe|kinna|kinni|kinne|kadon|ajj|kujh|hor|siga|sigi|haiga|haigi|hega|hegi|hunda|hundi|hunde|karda|lagda|lagdi|lagde|janda|jandi|aunda|aundi|rehnda|rehndi|kehnda|kehndi|kehnde|sakda|sakdi|milda|mildi|nachda|nachdi|vekh|vekho|vekhya|vekhi|dasso|vadhiya|vadiya|wadhiya|gallan|gallaan|${LOAN} (?:da|di|nu)|(?:da|di|nu) ${LOAN})\\b`, 'g');
const NOT_PA = /\b(hain|kya|aur|mein|yeh|woh|toh|bhi|nahin|mujhe|tujhe|raha|rahi|rahe|gaya|ka|ko|matlab|ami|amar|tumi|tomar|ache|kore|khub|bhalo|ekta|onek|jabo)\b|[\u0900-\u0963\u0966-\u09ff]{2,}/g;
export function tongue(posts = []) {
  let e = 0, d = 0, pa = 0;
  for (const post of posts) {
    const t = String(post.caption || '').toLowerCase().replace(/[#@]\S+/g, ' '), count = R => (t.match(R) || []).length, a = count(EN), p = count(PA), b = count(DESI) + p;
    if (b && b * 2 >= a) { d++; if (p > count(NOT_PA)) pa++; } else if (a) e++;
  }
  const n = e + d; return n < 5 ? '' : d / n >= .4 ? pa * 2 > d ? 'punjabi' : 'desi' : e / n >= .85 ? 'english' : '';
}
/* When they told us about their Saturday night and their movie (you.js), those two choose: the first one the mood, the second the language. Nobody is told that the movie does that */
export const TOLD = {
  dance: { mood: 'party', why: 'We’d find you on the dance floor. So this one’s to move to.' },
  road: { mood: 'fun', why: 'We’d find you on the road, no plan. So this one’s for the drive.' },
  close: { mood: 'romantic', why: 'We’d find you on a rooftop with someone special. So this one’s for two.' },
  dream: { mood: 'groovy', why: 'We’d find you at home, building your dream. So this one’s to keep you going.' }
};
/* one from each language in turn, for somebody whose language isn't clear */
const both = m => m.desi.flatMap((v, i) => m.english[i] ? [v, m.english[i]] : [v]);
/* the songs of a mood in one language, then the others of that mood. Punjabi ones are part of desi */
const split = (m, l) => l === 'punjabi' ? [m.desi.filter(v => v.punjabi), [...m.desi.filter(v => !v.punjabi), ...m.english]] : m[l] ? [m[l], m[l === 'desi' ? 'english' : 'desi']] : [both(m), []];
/* the song, the true reason for it, and in more the others of its mood and language, in case the player can't play it. After those come the ones in the other language */
export function gift(D) {
  const { where, film, said } = D.you || {}, [k, fact] = mood(D.s, D.last), n = [...D.handle].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7), told = TOLD[where], m = MOODS[told ? told.mood : k], own = tongue(D.s?.posts), [L, rest] = split(m, film === 'desi' && own === 'punjabi' ? own : film || own), i = n % L.length; // an English movie still means an English song
  return { ...L[i], more: [...L.slice(i + 1), ...L.slice(0, i), ...rest], why: told ? said?.where ? told.why.replace(/^.*?\. /, () => said.where + ' ') : told.why : `${fact} ${m.tail}`, to: D.name === 'You' ? '' : D.name.split(' ')[0] };
}
/* the names of a mood, both languages mixed, for the pictures to share (songs.js) */
export const moodSongs = k => MOODS[k] ? both(MOODS[k]).map(v => v.name) : [];
