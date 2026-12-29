# To do

What Kaand doesn't do yet, as of 29 December 2026 (version 85 is live).

## Next

- **Put the song fix live:** on the branch `song-v86`. The player loads earlier, and a tap before it is ready is kept. It waits for Sam's yes.
- **"Press play to hear it." disappears:** the line fades out after a few seconds, also when the song never started. An iPhone can refuse the sound when the tap came long before the player was ready, and then nothing tells the friend to press play. Suggested: keep the line until the song plays, and put it larger above the player.

## Not done yet

- **Try it on a real iPhone:** the newest versions were checked in a computer's browser, and the song also in an iPhone simulator. Sound, sharing and the song at the end still need a real iPhone and a real Android phone.
- **AI lines:** built and switched off. Sam reads them first. README, Free AI, says how to switch them on.
- **Login with Instagram:** on the branch `instagram-login`, switched off. It needs a second Meta app and Meta's review.
- **Connect Spotify:** built and switched off. Set `SPOTIFY_LOGIN` to `true` in `docs/config.js`, then add each of the five friends at Spotify's developer page.
- **Swiggy and ride cards:** built and switched off with the Google login, because they read receipts from Gmail. `GOOGLE_LOGIN` in `docs/config.js` brings them back.
- **Login with a mailed code and a friends' list:** built and switched off. Until it's back, anyone with the invite link can make a wrap of any public creator or business account.
- **The Instagram key stops around 25 February 2027:** make a new one at Meta before then and put it in Cloudflare, or no new wraps can be made.
- **Change the account that reads Instagram:** it is samimbari now. README says how to swap it without changing the friends' link.

- **Posts that don't show on a profile:** Instagram can hand over more posts than the profile shows, maybe trial reels, and doesn’t mark them. A wrap could count one of those.
- **Personal accounts:** Instagram lets no app read them, so those friends get the seven questions. They aren't counted on the private page either.

## Ideas for later

- **Sharper jokes from a paid AI:** OpenRouter, with a monthly spending cap. This breaks the rule of free services only, so it needs Sam's yes first.
- **Friends' age and gender numbers:** Instagram gives these only to the account's owner, so each friend would have to connect their own account to a Meta app.
- **Trending hashtags and songs from Meta:** needs Meta to look at the app and approve it first.
- **Snapchat:** name and Bitmoji only. The login is written, and needs an app at Snapchat.
- **More festivals and places:** the list in `docs/festive.js` has the big Indian ones, with the 2026 dates.
- **The short films of the six story moments** (`docs/player.js`) are on. Not yet tried on many different phones.
- **Cards left out of the wrap:** they are still written. `docs/best.js` says which ones are in.
- **2027:** the year is written into the cards, so a new year needs its own pass over the words and the dates.
- A 3D trophy is drawn too, for the awards box. That card only shows when `SHORT` is off, so it still has the flat gift box.

## Ready-made packages, compared on December 28

Already in: the letters (@fontsource) and Spotify's own icon (simple-icons). The rest stays our own for now:

- Motion (72 KB zipped, our whole code is 170 KB): 14 lines moved with it and with ours looked the same and were equally smooth, so it would only make the first load bigger.
- Lenis (7 KB): it leaves a phone's own touch scrolling alone unless told otherwise, so phones would gain nothing.
- howler (8 KB): it has nothing for an iPhone on silent, which our sound code takes care of.
- Paper Shaders (about 30 KB): a grainy, moving light. It needs WebGL, which the test browser doesn't have, so it was never seen here. To try on a real phone first.
- canvas-confetti (7 KB): runs smoothly. An idea for the moment the secret title opens.
