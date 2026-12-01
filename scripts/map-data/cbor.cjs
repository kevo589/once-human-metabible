// Minimal CBOR decoder (RFC 8949) for inspecting TH.GL .raw node files.
function decode(buf) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let o = 0;
  const tags = [];
  function len(ai) {
    if (ai < 24) return ai;
    if (ai === 24) return dv.getUint8(o++);
    if (ai === 25) { const v = dv.getUint16(o); o += 2; return v; }
    if (ai === 26) { const v = dv.getUint32(o); o += 4; return v; }
    if (ai === 27) { const v = Number(dv.getBigUint64(o)); o += 8; return v; }
    if (ai === 31) return -1;
    throw new Error('bad ai ' + ai + ' at ' + o);
  }
  function half(h) {
    const s = h & 0x8000 ? -1 : 1, e = (h >> 10) & 0x1f, f = h & 0x3ff;
    if (e === 0) return s * 2 ** -14 * (f / 1024);
    if (e === 31) return f ? NaN : s * Infinity;
    return s * 2 ** (e - 15) * (1 + f / 1024);
  }
  function item() {
    const ib = dv.getUint8(o++), mt = ib >> 5, ai = ib & 31;
    if (mt === 7) {
      if (ai === 20) return false; if (ai === 21) return true; if (ai === 22) return null; if (ai === 23) return undefined;
      if (ai === 25) { const v = half(dv.getUint16(o)); o += 2; return v; }
      if (ai === 26) { const v = dv.getFloat32(o); o += 4; return v; }
      if (ai === 27) { const v = dv.getFloat64(o); o += 8; return v; }
      if (ai === 31) return BREAK;
      return ai;
    }
    const n = len(ai);
    if (mt === 0) return n;
    if (mt === 1) return -1 - n;
    if (mt === 2 || mt === 3) {
      if (n < 0) { let parts = []; for (;;) { const p = item(); if (p === BREAK) break; parts.push(p); } return mt === 3 ? parts.join('') : parts; }
      const b = buf.subarray(o, o + n); o += n;
      return mt === 3 ? new TextDecoder().decode(b) : b;
    }
    if (mt === 4) { const a = []; if (n < 0) { for (;;) { const v = item(); if (v === BREAK) break; a.push(v); } } else for (let i = 0; i < n; i++) a.push(item()); return a; }
    if (mt === 5) { const m = {}; const cnt = n; for (let i = 0; cnt < 0 || i < cnt; i++) { const k = item(); if (k === BREAK) break; m[k] = item(); } return m; }
    if (mt === 6) { tags.push(n); const v = item(); return { $tag: n, v }; }
  }
  const BREAK = Symbol('break');
  const v = item();
  return { v, end: o, tags: [...new Set(tags)] };
}
module.exports = { decode };
if (require.main === module) {
  const r = decode(require('fs').readFileSync(process.argv[2]));
  console.log('end', r.end, 'tags', r.tags);
  const show = (x, d = 0) => JSON.stringify(x, (k, val) => (val && val.length > 6 && Array.isArray(val) ? [...val.slice(0, 6), `…(${val.length})`] : val)).slice(0, 3000);
  console.log(show(r.v));
}
