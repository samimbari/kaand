# Kaand

Show me your kaand. A year wrap for a small circle of friends. Log in with Instagram, or just answer seven taps, and get judged one animated card at a time. Every card can be shared to an Instagram story as a photo or a video with music.

The site is the `docs` folder: plain files, no build step.

## Put it on GitHub Pages

1. In this repository, open Settings, then Pages.
2. Choose **Deploy from a branch**, branch `main`, folder `/docs`, and save.
3. After a minute it's at `https://samimbari.github.io/kaand/`

On a free GitHub plan the repository must be public for this. Never put a secret or token in it.

## How friends connect

One link for everyone. No friend needs a developer account, uploads a file or types anything. The first screen has two buttons:

1. **Log in with Instagram**, for creator and business accounts. Afterwards come the Spotify page, only for the usernames in `SPOTIFY_FRIENDS`, then Google, then Snapchat. Each one can be skipped.
2. **Just ask me**, for personal and private accounts. Seven taps, no login.

Anything that isn't connected is asked as a tap instead. A login switches itself on when its line in `docs/config.js` is filled in. Until `INSTAGRAM_SERVER` is filled in, the first button says **Connect my apps** and starts with Spotify, so those logins can be tried already.

| Service | What the login gives | What you set up once |
| --- | --- | --- |
| Google | Swiggy order emails, plus counts of ride, shopping, ticket, travel and Zomato emails | A Google client ID, and each friend's Gmail as a test user |
| Instagram | Posts and comments. The account must be public, and creator or business | A Meta app, the login helper, and each friend as an Instagram tester |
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

1. At developers.facebook.com, create an app and add Instagram, with **API setup with Instagram login**.
2. Copy `.env.example` to `.env` and fill in the Instagram lines. Git ignores `.env`, so it never reaches GitHub.
3. Run `npx wrangler login` once, then `npm run deploy-login`. It puts the small helper in `worker` on Cloudflare's free plan, because a public site can't keep Instagram's secret.
4. In the Meta app, add `https://YOUR-WORKER-ADDRESS/callback` as the redirect address, and add each friend as an Instagram tester. They accept once, in Instagram's website permissions. Put the same usernames in `INSTAGRAM_FRIENDS`, and yours plus the five for Spotify in `SPOTIFY_FRIENDS`. Both lists stay on the helper, never in the page.
5. Put the worker's address in `docs/config.js` as `INSTAGRAM_SERVER`.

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

Logins stay in the browser tab, and the Google and Snapchat logins are dropped as soon as they have been read. Nothing is sent anywhere else.
