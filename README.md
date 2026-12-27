# Kaand

Show me your kaand. A year wrap for a small circle of friends. Type your Instagram username, or just answer seven taps, and get judged one animated card at a time. Every card can be shared to an Instagram story as a photo or a video with music.

The site is the `docs` folder: plain files, no build step.

## Put it on GitHub Pages

1. In this repository, open Settings, then Pages.
2. Choose **Deploy from a branch**, branch `main`, folder `/docs`, and save.
3. After a minute it's at `https://samimbari.github.io/kaand/`

On a free GitHub plan the repository must be public for this. Never put a secret or token in it.

## How friends connect

One link for everyone who has it. No friend needs a developer account or an Instagram login. The first screen has one box and one button:

1. **Your Instagram username**, for creator and business accounts. It is the only thing anyone types. Afterwards come the Spotify page, only for the usernames in `SPOTIFY_FRIENDS`, then Google, then Snapchat. Each one can be skipped.
2. **Just ask me**, for personal and private accounts, which Instagram doesn't show to any app. Seven taps.

Anything that isn't connected is asked as a tap instead. A login switches itself on when its line in `docs/config.js` is filled in. Until `INSTAGRAM_SERVER` is filled in, there is no box: the first button says **Connect my apps** and starts with Spotify. After that, the box shows only to people who opened the full link.

| Service | What the login gives | What you set up once |
| --- | --- | --- |
| Google | Swiggy order emails, plus counts of ride, shopping, ticket, travel and Zomato emails | A Google client ID, and each friend's Gmail as a test user |
| Instagram | A friend's public 2026 posts, captions, likes and number of comments. The account must be creator or business | A Meta app, one connected account of your own, and the helper |
| Spotify | Top artists and songs | A Spotify app, and each friend under User Management (you and five more) |
| Snapchat | Name and Bitmoji | A Snap Kit app, and each friend as a demo user (up to 30) |

Three things no app shares are always asked: daily Instagram time, how often they order on Zomato, and their longest Snapchat streak.

The story is short on purpose. `RESTING` in `docs/app.js` lists the cards that are switched off; take a name out and that card and its question come back.

### Google

1. At console.cloud.google.com make a project, and enable the **Gmail API**.
2. Under Google Auth Platform, choose **External**, leave it in **Testing**, and add the `gmail.readonly` scope.
3. Add each friend's Gmail address as a test user (up to 100). They will see a notice that the app is being tested.
4. Create a client of type **Web application**. Redirect address: `https://samimbari.github.io/kaand/`
5. Put the client ID in `docs/config.js` as `GOOGLE_CLIENT_ID`. It isn't a secret, and the client secret isn't used.

### Instagram

One account connects, once. Meta's **Business Discovery** then lets it read the public posts of any creator or business account by username. Meta's setup for new apps also asks for access to the connected account's private messages, so **connect a separate creator account with nothing in it**, never your own.

1. In that account's Instagram app, leave **Settings, Messages and story replies, Message controls, Connected tools, Allow access to messages** switched off. Meta then refuses message calls from any app.
2. In the Meta app, under API setup with Unified login, connect only that account, with `instagram_basic` and `instagram_manage_insights` plus whatever Meta forces, and make its access token.
3. Copy `.env.example` to `.env` and fill in the Instagram lines. Git ignores `.env`.
4. Run `npx wrangler login` once, then `npm run deploy-login -- --first`. It asks for the token, hands it to Cloudflare, and prints your friends' link. Later deploys don't need `--first`.
5. Put the worker's address in `docs/config.js` as `INSTAGRAM_SERVER`.

What keeps it safe:

- The token and the link's ending are Cloudflare secrets. They are never in this repository, the page, an address, an answer or a log.
- The helper can only read. It has two routes, a username lookup and the pictures from that lookup, and no code for messages, posting or comments.
- It answers only with the right link ending, only for the Kaand page, 20 new names an hour for each visitor and 200 a day in all. Copies are kept for 12 hours, and thrown away after a week.
- Captions and names are drawn as plain text, and the page runs only its own scripts.

If something looks wrong: run `npm run deploy-login -- --first` for a new link, or remove Kaand in Instagram under **Settings, Website permissions, Apps and websites**, and in the business portfolio. The old token stops working.

### Spotify

1. At developer.spotify.com/dashboard, create an app for the Web API. The owner needs Spotify Premium.
2. Add the redirect address exactly: `https://samimbari.github.io/kaand/`
3. Put the Client ID in `docs/config.js`. It isn't a secret.
4. Under User Management, add each of the five friends by name and Spotify email. Anyone else who tries gets a kind message and a music question instead.

### Snapchat

1. At developers.snap.com, create an app and turn on **Login Kit** for web, with display name, Bitmoji and external ID.
2. Redirect address: `https://samimbari.github.io/kaand/`
3. Add each friend's Snapchat username as a demo user. No review is needed for them.
4. Put the public OAuth client ID in `docs/config.js` as `SNAPCHAT_CLIENT_ID`. It isn't a secret.

## Music

`docs/music.js` plays original dhol, tumbi, harmonium, bansuri and string grooves. Nothing is a film recording or tune. Each card also names a real song to add with Instagram's music sticker.

## Run it on a computer

`node dev/server.js` shows a QR code for a phone on the same Wi-Fi. Spotify login needs the https address. Run the tests with `npm test`.

## Privacy

Logins stay in the browser tab, and the Google and Snapchat logins are dropped as soon as they have been read. The Instagram helper keeps a copy of the public posts it looked up for up to a week. Nothing is sent anywhere else.
