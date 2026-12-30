# Notes for agents working on Kaand

Kaand is a 2026 year wrap for a small circle of friends. They open an invite link, type their Instagram username and scroll through their year. It is live, and friends are using it. Details are in [README.md](README.md), open work in [TODO.md](TODO.md).

## Before you change anything

- **A push to `main` goes live for friends.** GitHub Pages updates in about a minute, the friends' address (`https://kaand2026.pages.dev`) within about ten.
- **Work on a new branch.** Test first. Merge into `main` only when the owner (Sam) says yes to that version. A yes for one version is not a yes for the next.
- **The helper in `worker/` is deployed on its own** (`npm run deploy-login`). A push doesn't update it. It is live for friends too, so it needs its own yes.
- **Never force-push, and never overwrite local changes.** To undo something live, make a normal revert commit with a higher version number.
- **This repository is public.** Never commit keys, tokens, the invite link, the link to the owner's private page, friends' or test accounts' usernames, emails or phone numbers. Tests use made-up people. The usernames of the public brands in `worker/index.js` are fine.
- **Free services only.** Cloudflare's free plan, GitHub Pages, no paid APIs.
- **Real data only on the cards.** A card without real data is left out.
- Keep the look: the fonts Syne and Figtree, and the dark sunset colours. Do what was asked, without extras.

## Where things are

There is no build step: `docs/` is the site as it is served.

| Path | What it is |
| --- | --- |
| `docs/app.js` | Start page, loading, opening the wrap, last page |
| `docs/connect.js`, `docs/config.js` | Talking to the helper; the switches |
| `docs/scroll.js` | How the wrap scrolls, the questions, the song screen |
| `docs/story.js`, `docs/jokes.js` | The words on the cards |
| `docs/best.js` | Which cards come, in what order, and how many |
| `docs/cards.js`, `docs/style.css` | How the cards look and move |
| `docs/ready.js`, `docs/reel.js` | Loading photos; playing reels |
| `docs/player.js`, `docs/share.js` | Making and sharing the picture or film |
| `docs/spotify.js`, `docs/gift.js` | Spotify's player; which song is picked |
| `docs/sound.js`, `docs/songs.js` | The music behind the wrap |
| `docs/name.js` | The app's name. Take it from here, never type it in other code |
| `worker/` | The helper on Cloudflare: reads Instagram, twins, counting, creator list |
| `pages/_worker.js` | Serves the friends' address |
| `test/`, `dev/` | Tests; tools for this computer |
| `screenshots/` | How each screen looked in version 86, with made-up data. Not part of the site |

## Run and test

- `node dev/server.js` serves the site at `http://localhost:3000`. Without an invite link it shows a sample.
- `npm test` runs every test. Running one file needs `node --test --test-force-exit test/story.test.js`, or it never ends.
- `node dev/loading.js` opens a made-up wrap in a real browser and measures it on bad networks.
- Look at the changed screen at phone size. Some tests only read the source, so a green run doesn't prove that a screen works.
- iPhone Safari has rules of its own for sound, video and sharing. Say plainly what was not tried on a real phone.

## Version numbers

- Every `?v=` in `docs`, the tests and `worker/index.js` carries the same number. After any change in `docs`, raise all of them by one, so phones don't mix old and new files. A test checks this.
- Open pages only refresh when the number goes up, also when something is undone.
- A new module in `docs` also needs a `modulepreload` line in `docs/index.html`.

## Switched off on purpose

| What | Why | Where |
| --- | --- | --- |
| AI lines | Sam wants to read them before friends do | no `[ai]` lines in `worker/wrangler.toml` |
| Google login, with Swiggy and ride cards | Friends only type a username for now, and these cards read Gmail | `GOOGLE_LOGIN` in `docs/config.js` |
| Spotify login | Works for five added people only. The song at the end needs no login | `SPOTIFY_LOGIN` in `docs/config.js` |
| Snapchat login | No app is set up at Snapchat | `SNAPCHAT_CLIENT_ID` in `docs/config.js` |

Don't switch any of these on without Sam's yes.

## Branches

| Branch | What it holds | State |
| --- | --- | --- |
| `main` | What friends see | Live |
| `song-v86` | The song's player loads earlier, and an early tap is kept | Live, already in `main`. Nothing left to do |
| `score-card` | The score card page, live at its own address, `https://kaand-card.kaand-app.workers.dev` | Stays off `main`. The helper's part, `/card`, is in `main`, so don't remove it there |
| `instagram-login` | Login with Instagram, switched off | Built on an older version. Needs a second Meta app. Stays off `main` |
| `share-tag` | "Tag us" | Built on an older version. Stays off `main` |
| `google-signup` | Signing up with Google | Built on an older version. Stays off `main` |
| `story-video` | A story video that makes itself | Built on an older version. Stays off `main` |
| `helper-ai-off` | The AI switched off in the helper | Already the same on `main`. Nothing left to do |

The older ones need the newest `main` brought in and a full test before anyone uses them.
