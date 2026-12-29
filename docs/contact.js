// The rules for the name, email and phone number on the creator list. The page (join.js) and the helper (worker/index.js) both use this one file, so they can never disagree.
const text = v => typeof v === 'string' ? v.normalize('NFKC').replace(/[\p{C}<>]/gu, ' ').replace(/\s+/g, ' ').trim() : '';
const MAIL = /^[^\s@"',;:<>]{1,64}@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i;
/* a number as it is saved, always with + and the country, or '' when it can't be one. Ten digits that begin with 6 to 9 are an Indian mobile number, also with 0, 91 or +91 in front. Any other country needs its + */
export function dial(v) {
  const t = text(v).replace(/[\s().\/-]/g, '').replace(/^00/, '+'), same = d => /^(\d)\1+$/.test(d), m = /^(?:\+?91|0)?([6-9]\d{9})$/.exec(t); if (m) return same(m[1]) ? '' : '+91' + m[1];
  return /^\+(?!91)[1-9]\d{7,14}$/.test(t) && !same(t.slice(2)) ? t : '';
}
/* what is wrong with each field, in words, or nothing. person, mail, phone */
export const wrong = {
  person: v => { const p = text(v); return !p ? 'Your name is missing.' : /@/.test(p) || (p.match(/[\p{L}\p{M}]/gu) || []).length < 2 ? 'Please write your name here.' : p.length > 60 ? 'That name is too long.' : ''; },
  mail: v => { const m = text(v); return m && (m.length > 120 || !MAIL.test(m) || /\.\.|^\.|\.@/.test(m)) ? 'That email doesn’t look right.' : ''; },
  phone: v => text(v) && !dial(v) ? 'Use your 10 digit number, or start with + and your country code.' : ''
};
/* all of it together: { bad: { field: words }, clean: { person, mail, phone } } */
export function check(x) {
  const bad = {}; for (const k in wrong) { const t = wrong[k](x?.[k]); if (t) bad[k] = t; } if (!bad.mail && !bad.phone && !text(x?.mail) && !text(x?.phone)) bad.mail = 'Add an email or a phone number, so somebody can reach you.';
  return { bad, clean: { person: text(x?.person), mail: text(x?.mail) || null, phone: dial(x?.phone) || null } };
}
/* a plain slip in a well known address, put right: 'a@gmial.com' gives 'a@gmail.com'. '' when there is nothing to suggest. It only ever suggests */
const SLIPS = { 'gmail.com': 'gmial gmai gmil gmal gnail gamil gmaill gmali gmaul gemail ggmail', 'yahoo.com': 'yaho yahooo yhoo yaoo yahho', 'hotmail.com': 'hotmial hotmal hotmil hotmai homail', 'outlook.com': 'outlok outloo outllok outook', 'icloud.com': 'iclod icoud iclould icloude', 'rediffmail.com': 'redifmail rediffmal rediffmai' };
export function meant(mail) {
  const [, who, host] = /^([^@\s]+)@([^@\s]+)$/.exec(text(mail)) || []; if (!host) return ''; const h = host.toLowerCase(), i = h.lastIndexOf('.'), name = i < 0 ? h : h.slice(0, i), end = i < 0 ? '' : h.slice(i + 1), wide = !end || /^(con|cim|vom|cpm|comm|coom|cm|om|co|xom|cmo|ocm|c)$/.test(end);
  for (const [right, L] of Object.entries(SLIPS)) { const own = right.slice(0, -4); if (L.split(' ').includes(name) && (wide || end === 'com') || name === own && wide) return `${who}@${right}`; }
  return /^(con|cmo|ocm|vom|xom)$/.test(end) ? `${who}@${name}.com` : '';
}
