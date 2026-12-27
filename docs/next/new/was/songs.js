// The only file to edit for songs.
// TRACK is the one song that plays behind the wrap: a recording whose licence allows it, as a file next to this one. To swap it, change this line and the file. null means no sound.
// bpm is its tempo. from is the second its first beat falls on, and long is how many seconds later it jumps back there, a whole number of bars, so it loops without a stumble and the big moments land on the beat. How it starts, fades and stops is in sound.js.
// Fashion Electro by Sub_Clair, from Pixabay, under Pixabay's licence: free to use, no credit asked. The file is made smaller, and its last bar runs into its first.
export const TRACK = { name: 'Fashion Electro', by: 'Sub_Clair', file: 'fashion-electro.mp3', bpm: 126, from: .25, long: 64 * 4 * 60 / 126, intro: 8 * 4 * 60 / 126 };
// The song dedicated to a friend at the end is picked in gift.js.
// SONG names one that suits each card, to add with Instagram's own music sticker when sharing it: this year's reels hits, and a few old favourites where they fit better.
// No break-up songs on the proud or the warm ones.
export const SONG = {
  poster: 'Dhurandhar Title Track', open: 'Dooron Dooron', moment: 'Gehra Hua', winter: 'Mann Mera', summer: 'Dooron Dooron', monsoon: 'Rimjhim Gire Sawan', finale: 'Shararat', missing: 'Kho Gaye Hum Kahan', comeback: 'Naal Nachna', late: 'Sitaare', when: 'Gehra Hua',
  numbers: 'Sheesha', slides: 'Lutt Le Gaya', hearts: 'Shararat', views: 'Naal Nachna', talked: 'Kuch Toh Log Kahenge', reposted: 'Bairan', year: 'Sitaare', crowd: 'Shararat', audience: 'Lutt Le Gaya', reel: 'Naal Nachna', besttime: 'Sitaare', gem: 'Choti Si Asha',
  night: 'Sitaare', morning: 'Dooron Dooron', weekend: 'Shararat', evening: 'Suraj Hua Maddham', // the body clock card, by part of the day
  emoji: 'Sheesha', topic: 'Jaiye Sajana', word: 'Arz Kiya Hai', mention: 'Tera Yaar Hoon Main', tags: 'Sheesha', long: 'Khat', blank: 'Khamoshiyan', reply: 'Arz Kiya Hai',
  music: 'Dil Chahta Hai', songs: 'Dil Chahta Hai', tune: 'Dil Chahta Hai', zomato: 'Khaike Paan Banaraswala', swiggytap: 'Chicken Kuk-Doo-Koo', swiggy: 'Chicken Kuk-Doo-Koo', usual: 'Chicken Kuk-Doo-Koo', rides: 'Babuji Dheere Chalna', time: 'Ek Main Aur Ek Tu', streak: 'Dhurandhar Title Track', line: 'Bahane', report: 'Papa Kehte Hain',
  became: 'Sheesha', status: 'Lutt Le Gaya', flagreport: 'Badtameez Dil', twist: 'Shararat', warm: 'Love You Zindagi', brand: 'Sheesha', rewind: 'Shararat', badge: 'Shararat', badges: 'Naal Nachna', third: 'Sheesha', second: 'Naal Nachna', best: 'Shararat', again: 'Phir Se Ud Chala', full: 'Gehra Hua', ordinary: 'Iktara', work: 'Kar Har Maidaan Fateh', grew: 'Dhurandhar Title Track', pat: 'Aal Izz Well', run: 'Dooron Dooron', thennow: 'Purani Jeans', verdict: 'Shararat', letter: 'Love You Zindagi', proud: 'Dooron Dooron', poll: 'Badtameez Dil', creator: 'Sheesha', beat: 'Naal Nachna', credit: 'Tera Yaar Hoon Main', dare: 'Aal Izz Well'
};
