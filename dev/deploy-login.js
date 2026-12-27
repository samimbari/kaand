// Puts Kaand's helper on Cloudflare. Wrangler asks for the token itself, so it is never in a file, in this script or on the screen.
import { spawnSync } from 'node:child_process';
const id = process.env.INSTAGRAM_ACCOUNT_ID, run = args => { const r = spawnSync('npx', ['wrangler', ...args], { cwd: new URL('../worker', import.meta.url), stdio: 'inherit' }); if (r.status) process.exit(r.status || 1); };
if (!/^\d{6,}$/.test(id || '')) { console.error('Fill in INSTAGRAM_ACCOUNT_ID in .env first.'); process.exit(1); }
run(['deploy', '--var', `IG_ID:${id}`]); if (process.argv.includes('--token')) { console.log('\nPaste the Instagram token when asked. Nothing shows while you paste.'); run(['secret', 'put', 'IG_TOKEN']); }
console.log('\nDone. The workers.dev address above goes in docs/config.js as INSTAGRAM_SERVER.');
