// Makes the private invite link for friends: node dev/invite.js [last day, like 2027-01-15]
// The link goes to friends only. The row goes in the helper's store on Cloudflare, and can't be turned back into the link. Nothing is saved here, and the key belongs in no file, message to the team or picture of the screen.
import { randomBytes } from 'node:crypto'; import { seal } from '../worker/index.js';
const day = process.argv[2] || '2027-01-15', end = Date.parse(day + 'T23:59:59+05:30'), key = randomBytes(27).toString('base64url');
if (!(end > Date.now())) { console.error('Give a day that is still to come, like 2027-01-15.'); process.exit(1); }
console.log(`Link   https://samimbari.github.io/kaand/#k=${key}\n\nOn Cloudflare, in the store, set one row:\nKey    invite\nValue  ${await seal('invite', key)} ${end}\n\nIt works until the end of ${day} in India. For more time, change only the last number of the value. To switch the link off, delete the row: it is dead within a minute or two. To replace it, run this again and put the new value in the same row.`);
