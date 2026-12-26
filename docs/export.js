// Reads only snap history, saved chats and friend names out of a Snapchat export, straight from disk, on this device.
const WANT = /(?:^|\/)(snap_history|chat_history|friends)\.json$/;
export async function snapFiles(files) {
  const out = {}; for (const f of files) { const m = f.name.match(/(snap_history|chat_history|friends)[^/]*\.json$/); if (m) out[m[1]] = JSON.parse(await f.text()); else Object.assign(out, await unzip(f)); }
  if (!out.snap_history && !out.chat_history) throw Error('none'); return out;
}
async function unzip(file) {
  const at = async (a, n) => new DataView(await file.slice(a, a + n).arrayBuffer()), n = Math.min(file.size, 66000), v = await at(file.size - n, n);
  let e = n - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('zip');
  const size = v.getUint32(e + 12, true), off = v.getUint32(e + 16, true); if (off === 0xffffffff) throw Error('big');
  const d = await at(off, size), list = [];
  for (let p = 0; p + 46 <= size && d.getUint32(p, true) === 0x02014b50;) {
    const a = d.getUint16(p + 28, true), name = new TextDecoder().decode(new Uint8Array(d.buffer, p + 46, a));
    const hit = name.match(WANT); if (hit) list.push({ k: hit[1], m: d.getUint16(p + 10, true), z: d.getUint32(p + 20, true), o: d.getUint32(p + 42, true) });
    p += 46 + a + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
  }
  const out = {}; for (const x of list) { const h = await at(x.o, 30), q = x.o + 30 + h.getUint16(26, true) + h.getUint16(28, true), b = file.slice(q, q + x.z); out[x.k] = JSON.parse(await (x.m ? new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))) : b).text()); }
  return out;
}
