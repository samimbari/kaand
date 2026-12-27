// Makes one friend's code: node dev/add-friend.js name@gmail.com their.username [spotify] ["your line for their last screen"]
// The code goes only in that friend's mail. The row goes in the helper's store on Cloudflare, and can't be turned back into the username or the code. Your line is kept there as you wrote it, 140 characters at most. Nothing is saved here.
import { randomInt } from 'node:crypto'; import { gmail, line, print, username } from '../worker/index.js';
const [mail = '', who, ...rest] = process.argv.slice(2), sp = rest[0] === 'spotify', said = rest.slice(sp ? 1 : 0).join(' '), note = line(said), name = username(who), ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
if (!/^[^@\s]+@[^@\s]+\.[a-z]+$/i.test(mail) || !name) { console.error('Use it like this: node dev/add-friend.js name@gmail.com their.username [spotify] ["your line for them"]'); process.exit(1); }
if (note !== said.trim()) { console.error(`That line is too long, or has line breaks. It can have 140 characters:\n${note}`); process.exit(1); }
const code = Array.from({ length: 12 }, () => ABC[randomInt(ABC.length)]).join('').replace(/(.{4})(?=.)/g, '$1-');
console.log(`Code for @${name}: ${code}\n\nOn Cloudflare, in the store, add one row:\nKey    friend:${gmail(mail.toLowerCase())}\nValue  ${await print(mail, name, code)}${sp ? ' spotify' : ''}${note ? ' | ' + note : ''}\n\nTo remove a friend, delete the row. A new code replaces the old one.`);
