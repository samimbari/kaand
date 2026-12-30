# Kaand

Show me your kaand. A year wrap for a small circle of friends. Open your invite link, type your Instagram username, and scroll through your year, or just answer seven taps. Every card can be shared to an Instagram story as a picture, and the story moments also as a short film.

The site is the `docs` folder: plain files, no build step. Agents and helpers start with [AGENTS.md](AGENTS.md).

## What it looks like

<table>
<tr>
<td align="center"><img src="screenshots/01-start.webp" width="180" alt="Start, with the invite link"><br><sub>Start, with the invite link</sub></td>
<td align="center"><img src="screenshots/04-ready.webp" width="180" alt="Ready to open"><br><sub>Ready to open</sub></td>
<td align="center"><img src="screenshots/12-best.webp" width="180" alt="Most loved"><br><sub>Most loved</sub></td>
<td align="center"><img src="screenshots/39-run.webp" width="180" alt="Film strip"><br><sub>Film strip</sub></td>
</tr>
<tr>
<td align="center"><img src="screenshots/21-hearts.webp" width="180" alt="All your likes"><br><sub>All your likes</sub></td>
<td align="center"><img src="screenshots/46-twin-open.webp" width="180" alt="Twin, found"><br><sub>Twin, found</sub></td>
<td align="center"><img src="screenshots/53-verdict.webp" width="180" alt="The title"><br><sub>The title</sub></td>
<td align="center"><img src="screenshots/56-creator-card.webp" width="180" alt="Creator card"><br><sub>Creator card</sub></td>
</tr>
</table>

All 59 pictures, in order, are in [screenshots](screenshots/README.md). Everything in them is made up.

## Put it on GitHub Pages

1. In this repository, open Settings, then Pages.
2. Choose **Deploy from a branch**, branch `main`, folder `/docs`, and save.
3. After a minute it's at `https://samimbari.github.io/kaand/`

On a free GitHub plan the repository must be public for this. Never put a secret or token in it.

## How friends connect

Friends open the invite link and type their Instagram username. That's all: the wrap starts on that same tap. It works for creator and business accounts, and everyone else gets the seven taps. Whoever opens the page without an invite link sees a sample and the seven taps.

The invite link carries a key after the `#`. The page takes it off the address bar at once, remembers it on that phone (so the bare address opens too, until the link has ended or a newer one is opened), and sends it to the helper with the username. The owner's own test key stays in its tab. In the page's code `testing()` in `docs/connect.js` says whether there is a key. Never put a link with its key in this repository.

**What a friend sees:** the username, then "Buckle up" with their photo and name while everything loads (`meet()` in `docs/app.js`, `docs/ready.js`), then one button. Only their posts are a must. The 2025 numbers, brand numbers, AI lines, single pictures, the song behind it and Spotify's player each have a time limit, and the wrap opens without them. A card that can't be drawn is skipped. The photos are one list in the order of the wrap (`gather()`, `stock()` in `docs/ready.js`): at most 80 photos and 95 requests, up to 8 at a time before the wrap opens, then 2, and none while a reel loads. A failed photo is tried twice more. The button waits up to ten seconds more for all photos and the first three reels, and stops waiting when nothing new comes for five. A photo that is late by then gives its place to a spare, but the most loved, talked about and reposted posts never get another post's photo: their card shows the words large. No card is ever empty. After that the wrap needs no signal, except for photos still coming, the reels and Spotify's player. A reload carries on where they were, as long as the tab stays open.

**Sharing:** every card has a Share button. The story moments (`MOMENTS` in `docs/cards.js`, plus the twin and the song) carry @kaand.wrap, shrink into a story frame and get a wide "Add to my story". Sharing happens in the card itself (`docs/player.js`), with a film of about 7.5 seconds that the phone makes itself (`ASKS` and `FILM` in `docs/cards.js`). The 2027 wish and the brand card have a film too (`ALSO`). There is one button and it shares the film, with a stretch of our own song and a bass drop where the number or the title lands (`clip` in `docs/sound.js`, `docs/bass.js`). When a phone can't add the sound the film is silent, and when it can't film, or takes longer than half a minute, it is the picture. A phone that can't film or share an mp4 gets only the picture. A photo on a blurred frame is cut to the picture inside it when it stands behind a card (`docs/inner.js`). The wrap ends on the creator card (`finale()` in `docs/app.js`), with followers, views on a usual reel, engagement rate and best reel. "Open to collabs" is theirs to switch on. It hands a finished 1080 x 1920 picture to the phone's share sheet. Inside another app's browser, where there is none, the picture opens to be held and saved.

**The picture under a shared link:** `docs/preview.jpg`, named in `og:image` in `docs/index.html`. WhatsApp wants the whole address there, so change it if the friends' address ever changes. Every other path in `docs` is relative, so the site works from any address the helper allows.

**Counting:** the page tells the helper, in the background, when a wrap is opened, watched to the end, or a card is shared (`count()` in `docs/connect.js`, `/did` on the helper). Each call carries the ticket that came with the wrap, so nobody can count for somebody else. The helper keeps the username, the first and last time, opens, whether they reached the end, and share taps. It also keeps how far they got: `place('best', 7, 25)` in `docs/connect.js` notes the card's short name, its place and how many there are, and the furthest one is sent once, when the page is left or by `left()` when the wrap is closed. The owner's page shows it for each person, with the cards where most people stop. Name a new card there with a line in `NAMES` in `docs/seen/seen.js`; without one its short name is shown. No address, device, posts, pictures or captions. The owner's own username and the test link are marked and don't count. The page never waits for it, and a wrap works the same without it.

**Who has used it:** `docs/seen` is a page for the owner alone. It needs a link of its own, which the friends' link can't open. The numbers sit in a free D1 database on Cloudflare, bound to the helper as `SEEN`, and are deleted on 25 February 2027 (`LAST` in `worker/index.js`).

**The creator list:** a box on the thank you card (`docs/join.js`) asks who wants brands to find them. Its switch is off at first and opens a small form. Only a tap on Join sends something: a name, and an email or a phone number. The helper (`/join`, `creators()` in `worker/index.js`) checks them and adds followers, usual reel views, engagement, best reel views and the title. They sit in the table `creators` in the same D1 database, only the owner's page shows them, and each row can be removed there. Nobody checks that the account is theirs, and the page says so. Undo works on the phone that joined. The list isn't deleted with the visits on 25 February 2027 but on 31 December 2027 (`LISTEND`). `docs/privacy.html` tells friends all this, so change both together. The box appears only when the helper has the list, and `LIST` sets how many can join in a day (200 if left out).

**The friends' address:** friends get `https://kaand2026.pages.dev`, a free Cloudflare Pages site. It shows what GitHub publishes from `main`, so a push updates it within about ten minutes and there is no second place to update. If GitHub is down, it shows the copy that was uploaded with it. The old `github.io` address keeps working. To refresh that spare copy, or after changing `pages/_worker.js`, run `npm run site` (Cloudflare asks you to log in the first time), or make `kaand-site.zip` with `npm run site-zip` and drop it on the project's page at Cloudflare under **Create a new deployment**.

**The private links:** `node dev/invite.js 2027-01-15` makes the friends' link and one row for the store `WRAPS`. `node dev/invite.js owner` makes the owner's. The store holds only a fingerprint, never the key. To give more time, change the number at the end of the row. To switch a link off, delete its row: it is dead within a minute or two. To replace it, put a new value in the same row. The helper makes 80 new wraps a day for friends in all (`GUESTS`), and 30 an hour from one address. Wraps already made are free.

**When something fails:** the helper gives each question to Instagram 12 seconds and up to two more tries. If Instagram stops halfway, the friend gets a wrap with what came (`part` is true), and it is read again after ten minutes. A saved wrap opens even when Instagram is down. Otherwise `findIg()` says why: `key`, `personal` (also a name that doesn't exist), `busy` with a time, `full`, `slow`, `locked`, `instagram`, `store`, `off` or `net`.

What isn't done yet is in [TODO.md](TODO.md).

### The other way in, switched off for now

`GOOGLE_LOGIN` in `docs/config.js` is `false`. Made `true`, the first screen has two buttons again:

1. **Continue with Google**, for friends on the list. Google says whose Gmail it is, then the friend types their Instagram username and the code they were mailed. All three have to belong together, so nobody can open someone else's wrap. The same login finds Swiggy orders and Uber rides in their mail, unless the friend leaves that box empty. Then Spotify, only for the friends marked for it, and Snapchat.
2. **Just ask me**, for everyone else. Seven taps, no login.

A login switches itself on when its line in `docs/config.js` is filled in. Until `INSTAGRAM_SERVER` is filled in, the first button says **Connect my apps** and starts with Spotify. To try the new flow before that, open the page with `#try` at the end.

| Service | What the login gives | What you set up once |
| --- | --- | --- |
| Google | Swiggy orders and Uber rides found in the inbox, never a full-year total | A Google client ID, and each friend's Gmail as a test user. The same login proves who they are |
| Instagram | A friend's public 2026 posts, captions, likes and number of comments. The account must be creator or business | A Meta app, one connected account of your own, and the helper |
| Spotify | Top artists and songs | A Spotify app, and each friend under User Management (you and five more) |
| Snapchat | Name and Bitmoji | A Snap Kit app, and each friend as a demo user (up to 30) |

A card appears only when there is something real for it: at least three orders or rides, some posts, a connected Spotify. With Instagram connected, apps a friend doesn't use are left out and never asked about. Without it, the taps fill the story, and a "never" leaves that card out.

The story follows the year: an opening, four seasons with the friend's own posts, the quiet stretch and the comeback, the numbers, their words, a box of awards, a countdown to their top post, the verdict and a last letter. More posts make a longer story, and one post still makes a whole one. With Instagram, every question has a real answer in that friend's own posts.

Where to change things:

- `docs/story.js`: every line on every card, the awards, and the order. Lines come in several versions, picked by the friend's numbers and username.
- `docs/engage.js`: the engagement rate, what a usual reel gets, and the best time to post, in Indian time. Each one hides when it is weak, rests on too few posts, or could be luck. Hidden likes are left out, never counted as zero.
- A post's picture and the card's words never share the same place: `above()` in `docs/cards.js` puts the photo on top and the words below it, because covers often have words of their own. `under()` starts pictures below the heading.
- The phone's browser bars: `measure()` in `docs/scroll.js`. Screens are as tall as the phone without the bars, words fit the room with them.
- iPhone on silent: `voice()` in `docs/sound.js`.
- `docs/buckle.js`: the screen while everything loads. The photo beats with the song, their own pictures fly past, and it snaps into "Buckle up". It only watches the loading.
- `docs/jokes.js`: the dry line on every card, question, answer and opening screen. Several for each, never the same one twice in a wrap. No emoji, and never about looks or a weak number.
- `docs/best.js`: the order of the wrap. `SHORT` in `docs/config.js` is on, so a friend sees the cards in `PARTS`, in that order: hello, memories, numbers, who they became, the end. A card on the list is left out only when there is no real data for it, and then a spare (marked `*`) steps in. `arrange` puts the questions and games between them, in other places for each friend and always the same for one. `story.js` still writes every card: put an id in `PARTS` to bring one back, or make `SHORT` `false` for all of them. The strongest memories open the wrap (`FRONT`). The others are held back, and `weave` puts one in after at most two numbers, questions or games. The wrap has a limit (`most`): 44 screens for a friend with 40 posts or more, 42 from 15, 38 from 6 and 32 below that, with the song, the thank you card, the twin and the last page on top. When there is more, the cards worth least (`WORTH`) stay out; the best cards and the hashtags always come. Of the three cards about hours only the strongest comes.
- `docs/fresh.js`: a page that is still open from before brings itself up to date. When it comes into view, or a username is sent, it asks for the page again, and if that one has a higher `?v=`, it loads itself once and goes on with the same username. Never in the wrap, in the queue or on the last page, where it waits for a tap. So a fix only reaches open pages when the number goes up, also when an older version is put back.
- `docs/wall.js`: what stands behind the opening cards, a tilted wall of the friend's own photos that drifts past. With fewer than six photos it is one large photo. It only uses photos that are on the phone already.
- `docs/3d/` and `docs/objects.js`: the 3D objects in place of emojis. `MADE` lists the ones that exist, and each file name is in lower case: `ID-s` on a badge, `ID` large, `ID-turn` and `ID-turn-l` the slow turn. A friend loads only the ones on their own cards, and a missing one shows the emoji. The film grain is added in the browser, so the files stay small.
- `docs/twin.js`: the Instagram twin's screen, just before the last words. It only looks up where things stand, and sends nothing to be kept before a yes. When there is no answer from the helper, the screen is left out. In a long wrap it takes the place of the average reel, so the wrap doesn't grow. "See a sample" shows a made-up match.
- **The pace** of all animations is set in one place, above `MOVES` in `docs/cards.js`: `PACE` 1.2 makes everything a fifth slower. The big numbers use `C` near the top of that file, today the headline's letter. All other words go through one size scale, `sized`, in the same file. `CLIMB` and `HUES` set how a big number climbs and its colours, and `CHEERS` holds the words at its stops.
- **Opening:** `docs/app.js` builds the wrap behind the Buckle up page (`wait: true` in `docs/scroll.js`), so the button only has to fade it in.
- `docs/play.js`: the cards where a friend does something first: hold or scratch. `PLAY` in `docs/best.js` says which cards, never two close together. Scrolling past always works, a tap works too, and after nine seconds the answer comes by itself.
- `docs/thanks.js`: the thank you card, right before the creator card, with its words and their pace. The closing song (`closing` in `docs/songs.js`) starts on it with eight soft bars, lifts with the last line, and runs on through the creator card. It never plays over the friend's Spotify song.
- `docs/reel.js`: a card whose post is a reel plays it, with its own sound. The best ones have the whole screen for two seconds (`REEL`), then slide up and make room for the words. “Share this reel” stands in the row at the bottom, where “See the post” is on other cards. About twelve play in a wrap (`REELS` in `docs/best.js`), a few more for somebody who mostly posts reels. The song fades only when the video really plays, and comes back with the next card. Without a video the cover moves slowly, and without its cover the video starts anyway.
- Pictures: all of them are on the phone before the wrap opens. What is still hidden is shown through `frost()` in `docs/cards.js`, a smooth blur made once, never a tiny picture stretched. A picture that a slow phone is still unpacking leaves its title and a soft moving light (`.late` in `docs/style.css`). `DEEP` sets how dark the backgrounds are, and every emoji goes through `art3()`, so other artwork can take its place.
- `docs/cards.js`: how the cards look. A card says large what it shows, their own photos change on the beat behind it, and after about a second the answer lands. `HUSH` sets how long.
- `docs/scroll.js`: how the wrap scrolls. `docs/player.js` shows one card for sharing.
- `docs/stats.js`: the numbers and the questions. Posts about loss, illness or a breakup are never quoted, joked about or asked about (`TENDER`).
- `docs/you.js`: "Tell us about you", five questions between the cards. Each has three or four versions (`v`), a friend sees one, and another one after Play again. The first picks the kind of song at the end, the movie one its language (nobody is told), and the others the note and the line under "Happy 2027". Skipped ones leave it to their year. The answers stay on the phone and are never sent or shown to anyone. `ABOUT` in `docs/config.js` switches them off. A song the player can't show makes room for the next one of its kind.
- `docs/songs.js`: the song behind the scroll, and one to suggest with each card. `docs/gift.js`: the song dedicated to each friend at the end. It has four moods (fun, romantic, groovy, party), each in Hindi or Punjabi and in English, and never a sad song. What they post chooses the mood, their movie answer or else their captions the language. Punjabi captions, in Gurmukhi or in English letters, get a Punjabi song, unless they chose an English movie.
- The story ending: the story moments get a wide "Add to my story" button with their last words, and shrink into a story frame half a second later (`frame1()` in `docs/scroll.js`). The film poster, the relationship card and the title each show a different photo of theirs large.
- `docs/flags.js`: the flag game, the flag report, the plot twist. The game has a screen of its own before the first question (`GAME` in `docs/best.js`), up to three questions, one from each theme in `THEMES` and at most one from their own posts, and other ones after Play again. `docs/become.js`: who they became this year. `docs/brand.js`: their best reel beside a brand's.
- `docs/festive.js`: the festival rewind, only when at least two posts name a festival in the words of the caption and did as well as usual, and their best looks of the year. The two are cards of their own.
- `FESTS` in `docs/festive.js` is off: no celebrations card for anybody. Our own favourite comes only below 15 posts. The story cards are `MOMENTS`, `ALSO`, the twin and the song in `docs/cards.js`.
- Sound on an iPhone after a visit to another app: it is never trusted, the page asks for a tap and builds a new engine (`iphone` in `docs/sound.js`).
- `docs/mp4.js`: rewrites a recorded clip, untouched, from the streaming layout iPhones make into an ordinary MP4, which is what Instagram expects.
- `docs/bass.js`: the bass drop, made in the page. `REVEALS` in `docs/scroll.js` says which cards have one, `drop` in `docs/sound.js` keeps them at least 12 seconds apart.
- `docs/contact.js`: the rules for name, email and phone, used by the form and by the helper.
- `docs/share.js`: the cards made for sharing, on the last page.
- `docs/light.js`: the light at the edges of every card and shared picture. `LIGHTS` gives each chapter its two lights, and their strength. A test checks that the words stay readable.
- `docs/sky.js`: how that light moves.
- `docs/feel.js`: the few small vibrations. `PULSE` sets how long each one is. An iPhone gives only a tick, on a real tap.
- `docs/name.js`: the app's name, in one place.

**What stands behind a card.** One rule (`BEHIND` in `docs/story.js`), and a test for it: a photo only behind one big number and, darker, behind three more (`SOFT`: days posted on, top hashtags, latest post at night, with that very post), everything else on the moving light.

`node dev/loading.js` opens a made-up wrap in a real browser and measures it: how long it takes, how many photos it asks for, empty cards and reels that play, also on a slow line, without covers, without reels and with the line cut halfway. The first lines of the file say how.

After changing a file in `docs`, raise the number in every `?v=`, in the `.js`, `.html` and `.css` files, so phones don't mix old and new files. A test checks that they match. A new module also needs its line in `index.html` (`modulepreload`), so it is asked for at once with the others. The letters (Syne and Figtree) are in `docs/fonts`, from the free packages `@fontsource/syne` and `@fontsource/figtree` 6.0.0.

### Google

1. At console.cloud.google.com make a project, and enable the **Gmail API**.
2. Under Google Auth Platform, choose **External**, leave it in **Testing**, and add the `gmail.readonly` scope.
3. Add each friend's Gmail address as a test user (up to 100). They will see a notice that the app is being tested.
4. Create a client of type **Web application**. Redirect address: `https://samimbari.github.io/kaand/`
5. Put the client ID in `docs/config.js` as `GOOGLE_CLIENT_ID`. It isn't a secret, and the client secret isn't used.

### Instagram

One account connects, once. Meta's **Business Discovery** then lets it read the public posts of any creator or business account. Friends connect nothing.

1. At business.facebook.com, in the portfolio that owns the Meta app, open Settings and add the Instagram account. It has to be creator or business.
2. In the Meta app, under Permissions and features, keep only `instagram_basic`, `instagram_manage_insights` and `pages_read_engagement`. Leave messages, comments and publishing out, so no token of this app can touch them.
3. In the same Settings, add a **system user** as an employee, give it only the app and that Instagram account, and make its token with those three permissions.
4. Copy `.env.example` to `.env` and fill in the Instagram line. Git ignores `.env`.
5. Run `npx wrangler login` once, then `npm run deploy-login -- --token`. It asks for the token and hands it straight to Cloudflare. Later deploys don't need `--token`.
6. Put the worker's address in `docs/config.js` as `INSTAGRAM_SERVER`.

**What the helper sends the page.** About the person: `username`, `name`, `pic`, `followers`, `following`, `posts` (all time), `bio`, `site`. For each 2026 post: `t`, `type`, `caption`, `img`, `likes`, `comments`, and the extras `views`, `reposts`, `slides`, `clips` (an album's slides, and how many are videos) and `link`. A reel (`type: 'reel'`) also has `clip` when Instagram gives one: the address of its own video, with its sound (mp4, usually 1 to 12 MB). Up to 60 reels every one that has a clip carries it. With more, 60 do, in this order: the top five by likes, comments and views, the first and last of the year, the first after each of the four longest breaks, the best two of every month, posts that name a festival or a birthday, and then by likes. So to know whether a post can play, look at `post.clip`: there is no list, and it is left out, never `null`. Many reels have none, because Instagram leaves it out when the music is licensed or downloads are off, and photos and albums never have one, so a card has to look right without it. The address lives about a day and a half. A saved read is at most twelve hours old, and an address with less than an hour left isn't sent. A page that has been open for a day should treat a clip that fails as no clip. With them comes a `ticket` for `/past`, which gives `last` (both are described at the end). An extra is `null` when Instagram doesn't say, which is not the same as zero. Meta can refuse an extra, and then only that one goes missing. `more` is true when some posts weren't read (over 1,500, or Instagram gave no list). The helper asks for the newest fifty and a bare list of the year at the same time, then reads the rest in slices, six at once. Meta allows about 200 questions an hour: a quiet year takes two, and 1,000 posts take twelve. A finished read is kept for twelve hours, and handed out only after the same login checks. Instagram refuses shares, saves, audio type and alt text for other people's accounts.

**Add a friend:** run `node dev/add-friend.js name@gmail.com their.username`, with `spotify` after it for the few who get the Spotify page. It prints their code, for their mail only, and one row for the store `WRAPS` on Cloudflare. Add their Gmail as a test user at Google too. To remove a friend, delete the row.

**Try it as the owner, without codes:** on Cloudflare give the helper a secret `OWNER` (your Gmail) and a variable `CODE_CHECK` set to `off`. Then only that Gmail gets in, it can type any creator or business username, and every friend is turned away. Open the page with `#try` at the end. Change `CODE_CHECK` to `on` before you share the link: friends then need their own Gmail, username and code. Anything but the exact word `off` counts as on.

**Change the connected account later:** the page, the friends' link and the codes stay the same.

1. Add the new account to the portfolio, give the system user that account in place of the old one, and make a new token.
2. Change `INSTAGRAM_ACCOUNT_ID` in `.env` and run `npm run deploy-login -- --token`.
3. Revoke the old token on the system user's page, and remove the old account from the portfolio.

**Cut off access at once:** on the system user's page press **Revoke tokens**, or remove the Instagram account from the portfolio.

What keeps it safe:

- The token is a Cloudflare secret. It is never in this repository, the page, an address, an answer or a log.
- The helper can only read. It answers with a friend's own wrap, their 2025 in six numbers, a few lines about them, and the pictures in their wrap. The last three need the ticket that came with the wrap, good for 12 hours, or a signed address. The page asks `/links` once, with its ticket, for signed addresses of up to 100 photos. These stay the same from one opening to the next, so a phone loads nothing twice, and stop working when the copy of the wrap is thrown away after two days. Its one way to save something about a friend, besides counting and twins, is `/join`. It also hands out known brands' public numbers (followers, their most viewed reel of 2026 and their most liked one), for the card that sets a friend's best reel beside a brand's. That list is fixed in `BRANDS` in `worker/index.js`, a clock on Cloudflare (`crons` in `worker/wrangler.toml`) reads each brand once a day when nobody is loading a wrap, and a page can only get what is already saved. A brand's views include the ones it paid for, so likes are the fairer comparison. The page asks `/brands` with the wrap's ticket in `x-past` and gets `{ brands: { food, gym, fashion, makeup, travel, films } }`, each with `name`, `user`, `followers`, `reels`, `from` (the first day read, when the year was too long, else `null`), and `best` and `liked`, each `{ t, views, likes, comments, link }`. `liked` can be missing, and so can a whole brand. It has no code for messages, posting or comments.
- It checks each Google login with Google's own keys: real, not expired, made for Kaand, and a checked Gmail. The login it gets can't open mail.
- Cloudflare's own request log stays off (`invocation_logs = false`), because requests carry a friend's Google login and code.
- The list holds fingerprints, not usernames or codes. Ten wrong tries lock a Gmail for an hour, and twenty lock a visitor.
- 200 new lookups a day in all. Copies of public posts are kept for 12 hours, and thrown away after two days. Likes hidden on a post hide its views here too.
- Captions and names are drawn as plain text, and the page runs only its own scripts.

### Spotify

This login is switched off for now: `SPOTIFY_LOGIN` in `docs/config.js` is `false`, so its page, its button and its cards are left out for everyone. Make it `true` to bring them back. The song at the end needs no login and stays.

1. At developer.spotify.com/dashboard, create an app for the Web API. The owner needs Spotify Premium.
2. Add the redirect address exactly: `https://samimbari.github.io/kaand/`
3. Put the Client ID in `docs/config.js`. It isn't a secret.
4. Under User Management, add each of the five friends by name and Spotify email. Anyone else who tries gets a kind message and a music question instead.

### Snapchat

1. At developers.snap.com, create an app and turn on **Login Kit** for web, with display name, Bitmoji and external ID.
2. Redirect address: `https://samimbari.github.io/kaand/`
3. Add each friend's Snapchat username as a demo user. No review is needed for them.
4. Put the public OAuth client ID in `docs/config.js` as `SNAPCHAT_CLIENT_ID`. It isn't a secret.

## Instagram twins

Two people who post alike find each other. `worker/twin.js` holds the lists, the score and the words, and `twins()` in `worker/index.js` does the rest.

- **Who:** only people who said yes in Kaand, and friends the owner added who told them it's fine. The page asks first, with the words in `SAY.ask`. A no deletes the row at once.
- **The score, out of 100:** topics 50, posting hours 14 and days 5, reels, carousels or photos 10 and how often 4, caption length 5, shared emoji 5, shared hashtags 3, places 4. `TWIN` (72) and a shared topic make a twin, `VIBE` (48) a closest vibe. Under that nobody is called a match: the person gets a wildcard, somebody else who said yes, picked by chance among those shown least, and it says so.
- **What is kept:** the username, shares (hours, days, formats, topics), and names from the lists in `twin.js`. No caption, post or date. A copy of their profile photo is kept too, so it always shows for their twin. It is deleted when they say no or are taken out, and at the latest on 25 February 2027. Anything that isn't on those lists is thrown away, so faith, festivals, health, love, family and politics can't be matched on or named. A place counts only as an old, short trip, never a home city, the bio, or the last two weeks.
- **Creators:** public accounts the owner picked, with 30,000 followers at most, shown as "A creator who posts like you" when there is no twin. They haven't joined, so they are never called a twin or a match. Their names stay in the database, never in this repository.
- **No login, so:** a yes gives that phone a random key, and only that key sees the match. Whoever else types the name gets the question again. Anybody can take a name out, nobody can take it over within a week. One name at a time, three new ones a day at most, twelve yeses an hour from one address, `TWINS` (60) a day in all. So a yes means that somebody typed that name and tapped yes, not that it was proven to be them. A wildcard the owner typed in says "Picked at random from friends of Kaand." instead of "You both said yes."
- **What that can't stop:** somebody with the invite link can still say yes for another person first. The owner's page shows every name, with a button to take it out for good.

`POST /twin`, as text: the wrap's ticket, then `look`, `yes` or `no`, then the phone's key, each on its own line. The answer has a `state` and the words to show:

| `state` | When | Comes with |
| --- | --- | --- |
| `ask` | not said yes, or on another phone | `head`, `line`, `small`, `yes`, `no` |
| `twin`, `vibe` | a real match | `head`, `twin: { user, pic, link }`, `score`, two `reasons` (a vibe can have one), `both`, `better`, and `line` when it is mutual |
| `wild` | nobody close | `head`, `line`, `twin`, one reason, `both`, `better`. No score |
| `creator` | nobody has said yes yet | `head`, `line`, and `creator: { user, pic, link, head, line, reasons }` |
| `wait` | nobody at all yet | `head`, `line` |
| `held` | this name is taken on another phone, or taken out | `head`, `line` |
| `off` | no database, or past the last day | leave the card out |

A `vibe` or `wild` can also carry `creator`, or `null`. A reason is `{ k, v, e, text }`: `e` is an emoji, `text` the line, and for a real match `we` is the same line for a shared picture. `pic` can be `null`, then show the first letter. A first yes also brings `key`, for `localStorage`. Any error, or an older helper, means no card. A friend's name goes on a shared picture only when `state` is `twin` or `vibe`.

`POST /pool`, for the owner's page: the owner's key, then `friend:name name`, `creator:name`, `big:name`, `out:name` or `back:name`. `creator:` also moves a name that was only typed under `friend:`, and `friend:` moves it back. Someone who said yes in Kaand is never moved. `GET /seen` has the list as `twins: { list, empty }`. `yes` is 1 in, 0 taken back, -1 taken out, -2 can't be read, -3 too many followers, -4 too few posts. Names are read by the clock, one or two each ten minutes, when friends leave room.

## Music

One song can play behind the scroll. It is named as `TRACK` in `docs/songs.js`, next to its file, and it has to be a recording whose licence allows it here. It is fetched as soon as the page opens and starts, softly, with the first touch on the first page, because phones allow no sound before one. It runs on into the film without a break, gets louder there, goes quiet on the song screen, and has a button to mute it. `docs/sound.js` also brings it back after the keyboard, a call or another app. It tries a few times over two seconds, first with the engine it has and then with a new one. A phone that still says no gets the words "Tap for sound", and the next tap anywhere does only that.

More of them, `BEATS` in `docs/songs.js`, take over for a stretch: the memories have their own, a festival has its drums, and the questions and games have one too. `tuned` and `tuneOf` in `docs/best.js` say which cards. They are fetched only once the wrap is open and only when a friend has such cards, a fast scroll never changes the song, and the first one plays on when a file doesn't come. To add another, cut it to a whole number of bars, name it in `BEATS`, and give its cards that name as `tune`.

At the very end, after the last words, each friend gets one famous song dedicated to them, in Spotify's own player (`docs/spotify.js`, the small one). It waits as a present: Spotify's icon in a ring of light. One tap, the ring opens (`unfold()`), a photo of their own year comes up through it (`portraits()` in `docs/story.js` picks it), and the song starts. Without a good photo the words are larger and a warm light comes from above. The icon is Spotify's own, unchanged, from the free package [simple-icons](https://www.npmjs.com/package/simple-icons) 16.42.0. A phone that doesn't allow that shows "Press play" instead. No Spotify script runs in the page: `player()` sends the player the same short play and pause messages that Spotify's own script sends. `docs/gift.js` picks it to fit their year and says why, and the same friend always gets the same one. It stops as soon as the friend leaves its screen, up or down, and only pressing play again brings it back. Once Spotify's player says that the song is over or stopped, the one behind the scroll comes back softly, and it leaves again before the song plays on. A player that says nothing keeps it away. If the player can't load, the screen is left out. Someone who isn't signed in to Spotify in that browser may hear only a short part.

## Run it on a computer

`node dev/server.js` shows a QR code for a phone on the same Wi-Fi. Spotify login needs the https address. Run the tests with `npm test`.

## Privacy

Logins stay in the browser tab, and the Google and Snapchat logins are dropped as soon as they have been read. The Instagram helper keeps a copy of the public posts it looked up for up to two days. When the AI is switched on, it sends one small sheet with up to nine of their photos, up to 40 short captions (without links, names after @ and numbers) and their title to a small model on Cloudflare's own Workers AI, which neither keeps them nor trains on them. It keeps the finished lines for up to two days. No username goes with them. A friend who joins the creator list leaves a name and contact details there, see `docs/privacy.html`. Nothing is sent anywhere else. A friend can ask for their copy to be deleted at any time.

## Two extra things the cards can show

Both are optional, and the wrap is whole without them.

- `brands`, from `/brands`: the public numbers of the known brands in `BRANDS`, for the card that sets a friend's best reel beside a brand's (`docs/brand.js`). The card shows only when the friend wins or comes close, per follower. It looks in their own world first, then the one next to it, and picks one of the three closest brands by the username, so friends don't all get the same one. A brand's username must stand on its own website, and a small one's profile must link back to it (`real()`).
- `last`, the same friend's 2025 up to today's date: `{ posts, reels, days, likes, comments, views }`. The first three are counts. The others are medians for one post, `views` over reels only, and `null` when there are fewer than 5 to go by. It can come in the same answer, or later from `lastYear()` in `docs/connect.js`, a promise for that object or `null`. The screens about growth then show 2025 against 2026, and only what went up. Without it they show the start of 2026 against the end.

## Free AI, switched off

It is off for friends until the owner has read its lines. This is how it works when it is on.

Cloudflare's own free model does five small things: jokes about up to three posts, the photo in which they look best (for Photo credit), the line under who they became, places in captions, and the last line of the note. The code picks the cards, finds the easy places and does all the counting. Every line has a written one too, which stays when there is no AI line, when it fails a check, or when it is late.

One wrap asks twice at most, both in `worker/ai.js`:

- **Photos.** The page (`sheet` in `docs/app.js`) puts up to nine photos on one JPEG under 150 KB. The answer is only tags from the list in `docs/words.js` and the numbers of the best looks. Skipped under three posts.
- **Text.** Those tags and up to 40 short captions go in, and all lines come out together. A line with a number, a link, a name or a word on the forbidden lists is dropped, and each has its own letter limit (`PLACES`). A place counts only when its name stands in that caption.

The page calls `askAI()` in `docs/connect.js`, which posts to `/ai` with the friend's ticket. It sends ids of posts, never a prompt: the helper reads the captions in its own copy. The answer is kept with the wrap, on the page and in the helper for two days, so opening it again uses nothing.

Limits: 200 neurons for one friend, 8,000 a day of the free 10,000. From 6,000 the photos stay out, at 8,000 the text too. `AI_DAILY` can lower the day's limit, never raise it. To switch the AI on, put `[ai]` and `binding = "AI"` in `worker/wrangler.toml` and deploy the helper.

