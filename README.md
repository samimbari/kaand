# Kaand

Show me your kaand. A year wrap for a small circle of friends. Connect Instagram, Spotify and food orders, answer silly questions, and get judged one animated card at a time. Every card can be shared to an Instagram story as a photo or a video with music.

The site is the `docs` folder: plain files, no build step.

## Put it on GitHub Pages

1. In this repository, open Settings, then Pages.
2. Choose **Deploy from a branch**, branch `main`, folder `/docs`, and save.
3. After a minute it's at `https://samimbari.github.io/kaand/`

On a free GitHub plan the repository must be public for this. Never put a secret or token in it.

## Connect Instagram

Your account must be public, and creator or business.

1. At developers.facebook.com, create an app and add Instagram, with **API setup with Instagram login**.
2. In the access token section, add your account and generate a token.
3. In the app, tap Connect next to Instagram and paste it.

For friends, a one-tap login button needs the small helper in `worker`, which runs free on Cloudflare:

1. Fill in `IG_APP_ID` and `FRIENDS` in `worker/wrangler.toml`.
2. In that folder run `npx wrangler deploy`, then `npx wrangler secret put IG_APP_SECRET`.
3. In the Meta app, add `https://YOUR-WORKER-ADDRESS/callback` as the redirect address, and add each friend as an Instagram tester.
4. Put the worker's address in `docs/config.js`.

## Connect Spotify

1. At developer.spotify.com/dashboard, create an app for the Web API. The app owner needs Spotify Premium.
2. Add the redirect address exactly: `https://samimbari.github.io/kaand/`
3. Put the Client ID in `docs/config.js`. It isn't a secret.
4. Add each friend under User Management. Spotify allows five people.

## Zomato and Swiggy

They only let approved apps such as Claude read orders. The app gives you a request to send to Claude, and you paste the answer back.

## Music

`docs/music.js` plays original dhol, tumbi, harmonium, bansuri and string grooves. Nothing is a film recording or tune. Each card also names a real song to add with Instagram's music sticker.

## Run it on a computer

`node dev/server.js` shows a QR code for a phone on the same Wi-Fi. Spotify login needs the https address. Run the tests with `npm test`.

## Privacy

Logins stay in the browser tab. Posts, songs, orders and messages are read on the device and not sent anywhere else. A circle code holds only totals and the names of top commenters.
