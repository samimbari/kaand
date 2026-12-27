// The only file to edit for songs.
// TRACK is the one song that plays behind the wrap: a recording whose licence allows it, as a file next to this one. To swap it, change this line and the file. null means no sound.
// It looks like { name: 'The song', by: 'Who made it', file: 'song.m4a' }. How it starts, fades and stops is in sound.js.
export const TRACK = null;
// The song screen plays a friend's own most played song when their Spotify is connected. Everyone else gets one of these dedicated to them: drawn by their username, so it's anyone's guess which, and it stays the same when they play it again.
// All of them happy and well known, because it's a gift. To add one: id is what stands after /track/ in the song's Spotify link. An empty list leaves the screen out.
export const DEDICATED = [
  { id: '0q5e5KtUOhYQujmhLP0pKd', name: 'Dooron Dooron', by: 'Paresh Pahuja' },
  { id: '0XGiT2TuYldtm59IweKDbg', name: 'Shararat', by: 'Madhubanti Bagchi and Jasmine Sandlas' },
  { id: '2dQMisG0lyz6Z8J4zYdAsG', name: 'Lutt Le Gaya', by: 'Shashwat Sachdev and Simran Choudhary' },
  { id: '2nnDPEbNxnBKq5RG6sObTg', name: 'Naal Nachna', by: 'Shashwat Sachdev and Afsana Khan' },
  { id: '6k3XXCE1ZzwevQlxf8dNaw', name: 'Love You Zindagi', by: 'Amit Trivedi and Jasleen Royal' },
  { id: '4eu27jAU2bbnyHUC3G75U8', name: 'Badtameez Dil', by: 'Benny Dayal and Shefali Alvares' },
  { id: '5cgKosPPj5Cs9a2JQufUc1', name: 'Ilahi', by: 'Arijit Singh' },
  { id: '18e3XXYCv4Tx8uUl1mP3CN', name: 'Balam Pichkari', by: 'Vishal Dadlani and Shalmali Kholgade' },
  { id: '7hNYvX0qAKrxtVr1jGDmvR', name: 'Gallan Goodiyaan', by: 'Farhan Akhtar and Shankar Mahadevan' },
  { id: '3MzNYNwL7I4dhG4sa1VkK1', name: 'Dil Dhadakne Do', by: 'Priyanka Chopra and Farhan Akhtar' },
  { id: '5GeBgck1MU2tlIkMpsn8uT', name: 'Matargashti', by: 'Mohit Chauhan' },
  { id: '6w458kA8WOAIZr1ublxnK9', name: 'Safarnama', by: 'Lucky Ali' },
  { id: '1kcV2LJxt5v0s2cEGtEJ5i', name: 'Phir Se Ud Chala', by: 'Mohit Chauhan' },
  { id: '14eotumM24MhIgzidgN3Jx', name: 'Khaabon Ke Parinday', by: 'Mohit Chauhan and Alyssa Mendonsa' },
  { id: '3TAhWtQnpoL5Vl9VQPl9fU', name: 'Senorita', by: 'Farhan Akhtar and Hrithik Roshan' },
  { id: '48pyUxg9RYuwie5M9R7qRn', name: 'Sooraj Dooba Hain', by: 'Arijit Singh and Aditi Singh Sharma' },
  { id: '2qJAzSE6uC94oH2NRoPrGl', name: 'London Thumakda', by: 'Labh Janjua and Neha Kakkar' },
  { id: '74AqVxZ3oXwJ8olHssBUG3', name: 'Ainvayi Ainvayi', by: 'Salim Merchant and Sunidhi Chauhan' },
  { id: '4uNxdQ1L4Xa52MWX864QhW', name: 'What Jhumka?', by: 'Arijit Singh and Jonita Gandhi' },
  { id: '2iXVckhPy7tP0wV9DvlrjZ', name: 'Mauja Hi Mauja', by: 'Mika Singh' },
  { id: '0ldzwWfM7vVxZ9bmxK3Q8m', name: 'Galti Se Mistake', by: 'Arijit Singh and Amit Mishra' },
  { id: '0biCSADTAblvLTLtJz4pXO', name: 'Nashe Si Chadh Gayi', by: 'Arijit Singh' },
  { id: '4J9n7thOdqi8gxRGNyQoVC', name: 'Gal Mitthi Mitthi', by: 'Tochi Raina' },
  { id: '44O26Gv1wQrlUj14PpTolM', name: 'Halka Halka', by: 'Sunidhi Chauhan and Divya Kumar' },
  { id: '25MPTnqXQB1H6OkwSYUXWx', name: 'Malang', by: 'Ved Sharma' }
];
// SONG names one that suits each card, to add with Instagram's own music sticker when sharing it: this year's reels hits, and a few old favourites where they fit better.
// No break-up songs on the proud or the warm ones.
export const SONG = {
  poster: 'Dhurandhar Title Track', open: 'Dooron Dooron', moment: 'Gehra Hua', winter: 'Mann Mera', summer: 'Dooron Dooron', monsoon: 'Rimjhim Gire Sawan', finale: 'Shararat', missing: 'Kho Gaye Hum Kahan', comeback: 'Naal Nachna', late: 'Sitaare', when: 'Gehra Hua',
  numbers: 'Sheesha', slides: 'Lutt Le Gaya', hearts: 'Shararat', views: 'Naal Nachna', talked: 'Kuch Toh Log Kahenge', reposted: 'Bairan', year: 'Sitaare', crowd: 'Shararat', audience: 'Lutt Le Gaya', gem: 'Choti Si Asha',
  night: 'Sitaare', morning: 'Dooron Dooron', weekend: 'Shararat', evening: 'Suraj Hua Maddham', // the body clock card, by part of the day
  emoji: 'Sheesha', topic: 'Jaiye Sajana', word: 'Arz Kiya Hai', mention: 'Tera Yaar Hoon Main', tags: 'Sheesha', long: 'Khat', blank: 'Khamoshiyan', reply: 'Arz Kiya Hai',
  music: 'Dil Chahta Hai', songs: 'Dil Chahta Hai', tune: 'Dil Chahta Hai', zomato: 'Khaike Paan Banaraswala', swiggytap: 'Chicken Kuk-Doo-Koo', swiggy: 'Chicken Kuk-Doo-Koo', usual: 'Chicken Kuk-Doo-Koo', rides: 'Babuji Dheere Chalna', time: 'Ek Main Aur Ek Tu', streak: 'Dhurandhar Title Track', line: 'Bahane', report: 'Papa Kehte Hain',
  became: 'Sheesha', status: 'Lutt Le Gaya', flagreport: 'Badtameez Dil', twist: 'Shararat', warm: 'Love You Zindagi', brand: 'Sheesha', badge: 'Shararat', badges: 'Naal Nachna', third: 'Sheesha', second: 'Naal Nachna', best: 'Shararat', again: 'Phir Se Ud Chala', full: 'Gehra Hua', ordinary: 'Iktara', work: 'Kar Har Maidaan Fateh', grew: 'Dhurandhar Title Track', pat: 'Aal Izz Well', run: 'Dooron Dooron', thennow: 'Purani Jeans', verdict: 'Shararat', letter: 'Love You Zindagi', proud: 'Dooron Dooron'
};
