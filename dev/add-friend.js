// Makes one friend's code: node dev/add-friend.js name@gmail.com their.username [spotify]
// The code goes only in that friend's mail. The row goes in the helper's store on Cloudflare, and can't be turned back into the username or the code. Nothing is saved here.
import { randomInt } from 'node:crypto'; import { gmail, print, username } from '../worker/index.js';
const [mail = '', who, extra] = process.argv.slice(2), name = username(who), ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
if (!/^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(mail) || !name) { console.error('Use it like this: node dev/add-friend.js name@gmail.com their.username [spotify]'); process.exit(1); }
const code = Array.from({ length: 12 }, () => ABC[randomInt(ABC.length)]).join('').replace(/(.{4})(?=.)/g, '$1-');
console.log(`Code for @${name}: ${code}\n\nOn Cloudflare, in the store, add one row:\nKey    friend:${gmail(mail.toLowerCase())}\nValue  ${await print(mail, name, code)}${extra === 'spotify' ? ' spotify' : ''}\n\nTo remove a friend, delete the row. A new code replaces the old one.`);
