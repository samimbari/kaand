// Puts the Instagram helper on Cloudflare. The account number and Spotify list come from .env. Wrangler asks for the token itself, so it is never in a file, in this script or on the screen.
import { spawnSync } from 'node:child_process'; import { randomBytes } from 'node:crypto'; import { readFileSync } from 'node:fs';
const { INSTAGRAM_ACCOUNT_ID: id, SPOTIFY_FRIENDS: music = '' } = process.env, first = process.argv.includes('--first');
if (!/^\d{6,}$/.test(id || '')) { console.error('Fill in INSTAGRAM_ACCOUNT_ID in .env first.'); process.exit(1); }
if (!/^[\w.@, ]*$/.test(music)) { console.error('SPOTIFY_FRIENDS should be usernames separated by commas.'); process.exit(1); }
const run = (args, input) => { const r = spawnSync('npx', ['wrangler', ...args], { cwd: new URL('../worker', import.meta.url), stdio: [input ? 'pipe' : 'inherit', 'inherit', 'inherit'], input }); if (r.status) process.exit(r.status || 1); };
run(['deploy', '--var', `IG_ID:${id}`, '--var', `SPOTIFY_FRIENDS:${music.replace(/ /g, '')}`]);
if (first) { // a new link for friends, and the token. Run it again with --first to change both, which shuts the old link
  const word = randomBytes(15).toString('base64url'); run(['secret', 'put', 'LINK_KEY'], word + '\n'); console.log('\nPaste the Instagram access token when asked. Nothing shows while you paste.'); run(['secret', 'put', 'IG_TOKEN']);
  console.log(`\nYour friends' link, share it only with them:\n${readFileSync(new URL('../worker/wrangler.toml', import.meta.url), 'utf8').match(/SITE = "(.*)"/)[1]}#${word}`);
}
console.log('\nDone. The workers.dev address above goes in docs/config.js as INSTAGRAM_SERVER.');
