# Kaand

Show me your kaand. A year wrap for a small circle of friends. Connect Instagram, Spotify, Snapchat, Zomato and Swiggy, answer silly questions, and get judged one animated card at a time. Every card can be shared to an Instagram story as a photo or a video with music.

The site is the `docs` folder: plain files, no build step.

## Put it on GitHub Pages

1. In this repository, open Settings, then Pages.
2. Choose **Deploy from a branch**, branch `main`, folder `/docs`, and save.
3. After a minute it's at `https://samimbari.github.io/kaand/`

On a free GitHub plan the repository must be public for this. Never put a secret or token in it.

## How friends connect

No friend needs a developer account, an MCP address or Claude. They open the site in Safari or Chrome and tap one button. It walks through every login that is switched on, one after the other.

| Service | How | What you set up once |
| --- | --- | --- |
| Google | OAuth login. Reads Swiggy order emails and counts ride, shopping, ticket and travel receipts | A Google client ID, and each friend's Gmail as a test user |
| Instagram | OAuth login. The account must be public, and creator or business | A Meta app, the login helper, and each friend as an Instagram tester |
| Spotify | OAuth login | A Spotify app, and each friend under User Management (five at most) |
| Zomato | A screen recording of their order history, read on the phone. Zomato doesn't allow outside apps to log in | Nothing |
| Snapchat | One screenshot of the Chat screen, for streaks. Snapchat's login shares only a name and Bitmoji | Nothing |
| Screen time | One screenshot of Screen Time or Digital Wellbeing, for the Instagram job title. Instagram doesn't share this | Nothing |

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
4. In the Meta app, add `https://YOUR-WORKER-ADDRESS/callback` as the redirect address, and add each friend as an Instagram tester. They accept once, in Instagram's website permissions.
5. Put the worker's address in `docs/config.js` as `INSTAGRAM_SERVER`.

### Spotify

1. At developer.spotify.com/dashboard, create an app for the Web API. The owner needs Spotify Premium.
2. Add the redirect address exactly: `https://samimbari.github.io/kaand/`
3. Put the Client ID in `docs/config.js`. It isn't a secret.

## Music

`docs/music.js` plays original dhol, tumbi, harmonium, bansuri and string grooves. Nothing is a film recording or tune. Each card also names a real song to add with Instagram's music sticker.

## Run it on a computer

`node dev/server.js` shows a QR code for a phone on the same Wi-Fi. Spotify login needs the https address. Run the tests with `npm test`.

## Privacy

Logins stay in the browser tab, and the Google login is dropped as soon as the receipts are read. Screenshots and recordings are read on the device by Tesseract (in `docs/ocr`, Apache 2.0). Nothing is sent anywhere else. A circle code holds only totals and the names of top commenters.
