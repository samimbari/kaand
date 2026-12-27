// Makes the private invite link for friends: node dev/invite.js [last day, like 2027-01-15]
// And the private page that shows the owner who has used it: node dev/invite.js owner [last day]
// The invite link goes to friends only, and the owner's link to nobody. The row goes in the helper's store on Cloudflare, and can't be turned back into the link. Nothing is saved here, and the key belongs in no file, message to the team or picture of the screen.
import { randomBytes } from 'node:crypto'; import { seal } from '../worker/index.js';
const mine = process.argv[2] === 'owner', row = mine ? 'owner' : 'invite', day = process.argv[mine ? 3 : 2] || (mine ? '2027-02-24' : '2027-01-15'), end = Date.parse(day + 'T23:59:59+05:30'), key = randomBytes(27).toString('base64url');
if (!(end > Date.now())) { console.error('Give a day that is still to come, like 2027-01-15.'); process.exit(1); }
console.log(`Link   https://samimbari.github.io/kaand/${mine ? 'seen/#w' : '#k'}=${key}\n\nOn Cloudflare, in the store, set one row:\nKey    ${row}\nValue  ${await seal(row, key)} ${end}\n\nIt works until the end of ${day} in India. For more time, change only the last number of the value. To switch the link off, delete the row: it is dead within a minute or two. To replace it, run this again and put the new value in the same row.`);
