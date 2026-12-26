// Reads only the message files out of an Instagram export zip, straight from disk, on this device.
export async function threads(file) {
  const at = async (a, n) => new DataView(await file.slice(a, a + n).arrayBuffer()), n = Math.min(file.size, 66000), v = await at(file.size - n, n);
  let e = n - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('zip');
  const size = v.getUint32(e + 12, true), off = v.getUint32(e + 16, true); if (off === 0xffffffff) throw Error('big');
  const d = await at(off, size), list = [];
  for (let p = 0; p + 46 <= size && d.getUint32(p, true) === 0x02014b50;) {
    const a = d.getUint16(p + 28, true), name = new TextDecoder().decode(new Uint8Array(d.buffer, p + 46, a));
    if (/messages\/inbox\/.+\/message_\d+\.json$/.test(name)) list.push({ m: d.getUint16(p + 10, true), z: d.getUint32(p + 20, true), o: d.getUint32(p + 42, true) });
    p += 46 + a + d.getUint16(p + 30, true) + d.getUint16(p + 32, true);
  }
  if (!list.length) throw Error('none');
  const out = []; for (const x of list) { const h = await at(x.o, 30), q = x.o + 30 + h.getUint16(26, true) + h.getUint16(28, true), b = file.slice(q, q + x.z); try { out.push(JSON.parse(await (x.m ? new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))) : b).text())); } catch { /* skip a damaged file */ } }
  return out;
}
