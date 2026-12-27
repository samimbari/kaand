// The only file to edit for songs.
// TRACK is the one song that plays behind the wrap: a recording whose licence allows it, as a file next to this one. To swap it, change this line and the file. null means no sound.
// It looks like { name: 'The song', by: 'Who made it', file: 'song.m4a' }. How it starts, fades and stops is in sound.js.
export const TRACK = null;
// The song screen plays a friend's own most played song, in Spotify's own player, when their Spotify is connected. Everyone else gets one of these dedicated to them, in YouTube's own player: drawn by their username, so it's anyone's guess which, and it stays the same when they play it again.
// All of them happy, because it's a gift, and each one the official video on the label's own channel. To add one: id is what stands after watch?v= in the video's address, and its owner has to allow it on other sites. An empty list leaves the screen out.
export const DEDICATED = [
  { id: '4F7wcgwpp_U', name: 'Dooron Dooron', by: 'Paresh Pahuja' },
  { id: 'YyepU5ztLf4', name: 'Shararat', by: 'Jasmine Sandlas and Madhubanti Bagchi' },
  { id: 'bw7bVpI5VcM', name: 'Love You Zindagi', by: 'Jasleen Royal and Amit Trivedi' },
  { id: 'II2EO3Nw4m0', name: 'Badtameez Dil', by: 'Benny Dayal and Shefali Alvares' }
];
// SONG names one that suits each card, to add with Instagram's own music sticker when sharing it: this year's reels hits, and a few old favourites where they fit better.
// No break-up songs on the proud or the warm ones.
export const SONG = {
  poster: 'Dhurandhar Title Track', open: 'Dooron Dooron', moment: 'Gehra Hua', winter: 'Mann Mera', summer: 'Dooron Dooron', monsoon: 'Rimjhim Gire Sawan', finale: 'Shararat', missing: 'Kho Gaye Hum Kahan', comeback: 'Naal Nachna', late: 'Sitaare', when: 'Gehra Hua',
  numbers: 'Sheesha', slides: 'Lutt Le Gaya', hearts: 'Shararat', views: 'Naal Nachna', talked: 'Kuch Toh Log Kahenge', reposted: 'Bairan', year: 'Sitaare', crowd: 'Shararat', audience: 'Lutt Le Gaya', gem: 'Choti Si Asha',
  night: 'Sitaare', morning: 'Dooron Dooron', weekend: 'Shararat', evening: 'Suraj Hua Maddham', // the body clock card, by part of the day
  emoji: 'Sheesha', topic: 'Jaiye Sajana', word: 'Arz Kiya Hai', mention: 'Tera Yaar Hoon Main', tags: 'Sheesha', long: 'Khat', blank: 'Khamoshiyan', reply: 'Arz Kiya Hai',
  music: 'Dil Chahta Hai', songs: 'Dil Chahta Hai', tune: 'Dil Chahta Hai', zomato: 'Khaike Paan Banaraswala', swiggytap: 'Chicken Kuk-Doo-Koo', swiggy: 'Chicken Kuk-Doo-Koo', usual: 'Chicken Kuk-Doo-Koo', rides: 'Babuji Dheere Chalna', time: 'Ek Main Aur Ek Tu', streak: 'Dhurandhar Title Track', line: 'Bahane', report: 'Papa Kehte Hain',
  badge: 'Shararat', badges: 'Naal Nachna', third: 'Sheesha', second: 'Naal Nachna', best: 'Shararat', again: 'Phir Se Ud Chala', full: 'Gehra Hua', ordinary: 'Iktara', work: 'Kar Har Maidaan Fateh', grew: 'Dhurandhar Title Track', pat: 'Aal Izz Well', strong: 'Lakshya', run: 'Dooron Dooron', thennow: 'Purani Jeans', verdict: 'Shararat', letter: 'Love You Zindagi', proud: 'Dooron Dooron'
};
