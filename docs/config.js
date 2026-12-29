// The only file you need to edit. Nothing secret belongs here, because everyone can read it.
// Each login switches itself on when its line is filled in.
export const GOOGLE_LOGIN = false; // true brings back Continue with Google, the mailed code, and the Swiggy and ride cards. While it is false, friends open their invite link and type only a username
export const GOOGLE_CLIENT_ID = '1097975767539-b5us4rf5r7d9m4e1u82g6bhc96c0mqpf.apps.googleusercontent.com'; // console.cloud.google.com
export const TRY_SERVER = 'https://kaand-login.kaand-app.workers.dev'; // the same helper, used only by a page opened with #try at the end
export const INSTAGRAM_SERVER = '';    // address of the Instagram helper in /worker
export const INSTAGRAM_LOGIN = false; // true shows Log in with Instagram beside the username. It needs a Meta app of its own (README, Login with Instagram)
export const SPOTIFY_LOGIN = false; // true brings back the Connect Spotify page and its cards. The song at the end plays either way
export const SPOTIFY_CLIENT_ID = '0a3a3b398a9e40cea5985cad4aaeaaf1'; // developer.spotify.com/dashboard
export const SNAPCHAT_CLIENT_ID = '';  // developers.snap.com, the public OAuth client ID

/* the wrap in the owner’s order, with few words (best.js). false brings every card and every line back */
export const SHORT = true;
/* five questions between the cards, about the friend (you.js). Their answers pick the song and the note at the end. false brings back the longer quiz about their numbers */
export const ABOUT = true;
