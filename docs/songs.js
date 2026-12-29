// The only file to edit for songs.
// TRACK is the one song that plays behind the wrap: a recording whose licence allows it, as a file next to this one. To swap it, change this line and the file. null means no sound.
// bpm is its tempo. from is the second its first beat falls on, and long is how many seconds later it jumps back there, a whole number of bars, so it loops without a stumble and the big moments land on the beat. How it starts, fades and stops is in sound.js.
// Fashion Electro by Sub_Clair, from Pixabay, under Pixabay's licence: free to use, no credit asked. The file is made smaller, and only its opening and its strong parts are in it: the long quiet part in the middle is cut out.
export const TRACK = { name: 'Fashion Electro', by: 'Sub_Clair', file: 'fashion-electro.mp3', bpm: 126, from: .25, long: 48 * 4 * 60 / 126, intro: 8 * 4 * 60 / 126, drops: [8, 16, 24, 32, 40].map(b => b * 4 * 60 / 126) };
// intro is its quiet opening, heard only once, on the pages before the wrap: from its end on it goes round and round, always at full strength. drops are the seconds, after from, where it can begin on a strong first beat.
// BEATS are more for a stretch of the wrap: the memories, the festivals among them, and the end. They are fetched only once the wrap is open, and only when a friend has such cards. When one is not there yet, the first song plays on. To add another: cut the file to a whole number of bars, name it here, and give its cards that name as tune (tuned in best.js).
// EONA by Rockot and Midnight Dhol Swagger by tictac, both from Pixabay under the same licence. The drums had four short stops, which sounded like the music had gone, so those beats are filled with beats of their own.
export const BEATS = {
  // Upbeat by Krasnoshchok, from Pixabay under the same licence: for the questions and the games. 24 bars out of its middle, between two of its short stops.
  play: { name: 'Upbeat', by: 'Krasnoshchok', file: 'upbeat.mp3', bpm: 122, from: .25, long: 24 * 4 * 60 / 122 },
  memories: { name: 'EONA', by: 'Rockot', file: 'eona.mp3', bpm: 123, from: .25, long: 24 * 4 * 60 / 123 },
  festival: { name: 'Midnight Dhol Swagger', by: 'tictac', file: 'dhol-swagger.mp3', bpm: 105, from: .25, long: 16 * 4 * 60 / 105 },
  // Upbeat and Inspiring by danyvin, the closing song, from the thank you card on. Only its soft part and the loud part after it are in the file: eight soft bars, heard once (intro), then it lifts and those 24 bars go round. whole: it always begins at its beginning, and waits until it can be heard.
  closing: { name: 'Upbeat and Inspiring', by: 'danyvin', file: 'upbeat-inspiring.mp3', bpm: 135, from: .25, long: 32 * 4 * 60 / 135, intro: 8 * 4 * 60 / 135, whole: true }
};
// The song dedicated to a friend at the end is picked in gift.js.
// What to add with Instagram's own music sticker when a card is shared. A card has a feeling (SONG), and the song comes from the list of that feeling: a big number gets a loud and proud one, a warm card a soft one, a funny card a playful one. What the friend posts about comes first, as in gift.js. No song comes twice in one wrap.
// Checked against the year-end lists of reels songs on 29 December 2026. No break-up songs and no sad ones, English and Hindi mixed.
export const FEEL = {
  loud: ['Dhurandhar Title Track', 'Uptown Funk', 'Lutt Le Gaya', 'Can’t Stop the Feeling!', 'Naal Nachna', 'Levitating', 'Tauba Tauba', 'Dynamite', 'Param Sundari', 'On Top of the World', 'Sultan', 'Best Day of My Life', 'Born to Shine', 'Firework', 'Chak De India', 'Shut Up and Dance', 'Malhari', 'I Gotta Feeling', 'Apna Time Aayega', 'Brown Munde', 'Blue Eyes', 'Ghungroo', 'Kala Chashma'],
  play: ['Shararat', 'Happy', 'Sheesha', 'Espresso', 'Badtameez Dil', 'Sugar', 'What Jhumka?', 'Riptide', 'Gallan Goodiyaan', 'Call Me Maybe', 'Matargashti', 'Walking on Sunshine', 'London Thumakda', 'Beauty And A Beat', 'Balam Pichkari', 'Bailando', 'Nashe Si Chadh Gayi', 'Mauja Hi Mauja', 'Suit Suit', 'Senorita', 'Aal Izz Well', 'Cutiepie', 'Naacho Naacho', 'Dil Dhadakne Do', 'Kar Gayi Chull', 'Ainvayi Ainvayi'],
  soft: ['Kesariya', 'Perfect', 'Dilruba Dilnasheen', 'Just the Way You Are', 'Love You Zindagi', 'golden hour', 'Sitaare', 'Here Comes the Sun', 'Choti Si Asha', 'Paris in the Rain', 'Raataan Lambiyan', 'I Like Me Better', 'Ilahi', 'What a Wonderful World', 'Khaabon Ke Parinday', 'Masakali', 'Dil Chahta Hai', 'Chand Sifarish', 'Gal Mitthi Mitthi']
};
/* the feeling of each card. What isn't here is playful */
export const SONG = Object.fromEntries(Object.entries({
  loud: 'views reel hearts beat creator numbers year grew audience besttime best third brand became badges work proud streak',
  play: 'birthday fest status flagreport poll dare tags slides clock late blank word emoji reply twist crowd second talked rewind pat poster verdict',
  soft: 'open moment run credit gem places slept reposted thennow comeback again warm letter ordinary from twin'
}).flatMap(([feel, ids]) => ids.split(' ').map(id => [id, feel])));
/* which feeling the songs of a mood have (MOODS in gift.js) */
const KIND = { party: 'loud', fun: 'play', groovy: 'play', romantic: 'soft' }, FIRST = ['beat', 'status', 'verdict', 'credit', 'creator', 'proud', 'became1', 'views', 'reel', 'best', 'run'];
/* a song for every card, the ones that are shared most first. kind is the friend's mood, names the songs that go with it */
export function tracks(cards, any, kind = '', names = []) {
  const used = new Set, at = c => (i => i < 0 ? 99 : i)(FIRST.indexOf(c.id)), base = id => /^post./.test(id) && id !== 'poster' ? 'moment' : id.replace(/\d+$/, '');
  for (const c of [...cards].sort((a, b) => at(a) - at(b))) { const feel = SONG[base(c.id)] || 'play', L = FEEL[feel], k = any('song-' + feel, L.map((_, i) => i)), own = KIND[kind] === feel ? names : [], pool = [...own, ...L.slice(k), ...L.slice(0, k), ...FEEL[feel === 'soft' ? 'play' : feel === 'loud' ? 'play' : 'loud'], ...FEEL.soft]; c.song = pool.find(t => !used.has(t)) || L[0]; used.add(c.song); }
}
