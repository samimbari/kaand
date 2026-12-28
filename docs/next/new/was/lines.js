// Dates and order lines, shared by the Swiggy email reader and the saved list.
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], MN = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?', TM = "[\\s,]*(?:'?(20\\d\\d))?[\\s,|]*(?:at\\s*)?(\\d{1,2})[:.](\\d\\d)\\s*([ap])\\.?m";
const DM = RegExp('(\\d{1,2})(?:st|nd|rd|th)?\\s*' + MN + TM, 'i'), MD = RegExp(MN + '\\s*(\\d{1,2})(?:st|nd|rd|th)?' + TM, 'i');
export function when(s) {
  let m = s.match(DM), d, mo; if (m) [d, mo] = [m[1], m[2]]; else if ((m = s.match(MD))) [mo, d] = [m[1], m[2]]; else return null;
  const h = +m[4] % 12 + (/p/i.test(m[6]) ? 12 : 0), o = { mo: MONTHS.indexOf(mo.slice(0, 3).toLowerCase()), d: +d, h, mi: +m[5], y: m[3] ? +m[3] : null }; return o.d > 0 && o.d < 32 && o.mi < 60 && +m[4] < 13 ? o : null;
}
const id = o => o.d.length > 10 ? o.d.slice(0, 16) : o.d + '|' + o.r + '|' + o.a; // without a time, the place and price tell orders apart
export const blend = (old, add) => { const M = new Map(old.map(o => [id(o), o])); add.forEach(o => { const was = M.get(id(o)); M.set(id(o), was?.a ? { ...o, a: was.a } : o); }); return [...M.values()].sort((a, b) => a.d < b.d ? 1 : -1); };
export const toText = l => l.map(o => `${o.d} | ${o.r} | ${o.items} | ${o.a || ''}`).join('\n');
export const fromText = t => String(t || '').split('\n').map(l => l.replace(/^[\s*•`-]+/, '').split('|').map(x => x.trim())).filter(p => /^2026-\d\d-\d\d/.test(p[0]) && p[1]).map(p => ({ d: p[0], r: p[1], items: p[2] || '', a: Number(String(p[3] || '').replace(/[^\d.]/g, '')) || 0 }));
