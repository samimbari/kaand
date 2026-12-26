// Puts the Instagram login helper on Cloudflare using the values in .env. The secret goes straight to Cloudflare and is never printed.
import { spawnSync } from 'node:child_process';
const { INSTAGRAM_APP_ID: id, INSTAGRAM_APP_SECRET: secret, INSTAGRAM_FRIENDS: friends = '', SPOTIFY_FRIENDS: music = '' } = process.env;
if (!/^\d{6,}$/.test(id || '') || !secret) { console.error('Fill in INSTAGRAM_APP_ID and INSTAGRAM_APP_SECRET in .env first.'); process.exit(1); }
if (![friends, music].every(x => /^[\w., ]*$/.test(x))) { console.error('INSTAGRAM_FRIENDS and SPOTIFY_FRIENDS should be usernames separated by commas.'); process.exit(1); }
const run = (args, input) => { const r = spawnSync('npx', ['wrangler', ...args], { cwd: new URL('../worker', import.meta.url), stdio: [input ? 'pipe' : 'inherit', 'inherit', 'inherit'], input }); if (r.status) process.exit(r.status || 1); };
run(['deploy', '--var', `IG_APP_ID:${id}`, '--var', `FRIENDS:${friends.replace(/ /g, '')}`, '--var', `SPOTIFY_FRIENDS:${music.replace(/ /g, '')}`]);
run(['secret', 'put', 'IG_APP_SECRET'], secret + '\n');
console.log('\nDone. Put the workers.dev address above in docs/config.js as INSTAGRAM_SERVER.');
