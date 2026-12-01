// Resolve cbor-x packed (tag 51/6) + record (tag 57343, 57344+) structures into plain JSON.
const { decode } = require('./cbor.cjs');
function load(file) {
  const root = decode(require('fs').readFileSync(file)).v;
  const packed = root.v[0];
  const recs = {};
  const res = (x) => {
    if (Array.isArray(x)) return x.map(res);
    if (x && typeof x === 'object' && '$tag' in x) {
      const { $tag: t, v } = x;
      if (t === 6) return packed[v];
      if (t === 57343) { const [id, keys, ...vals] = v; recs[id] = keys; return Object.fromEntries(keys.map((k, i) => [k, res(vals[i])])); }
      if (recs[t]) return Object.fromEntries(recs[t].map((k, i) => [k, res(v[i])]));
      return { $tag: t, v: res(v) };
    }
    return x;
  };
  return { packed, data: res(root.v[3]) };
}
module.exports = { load };
if (require.main === module) {
  const { data } = load(process.argv[2]);
  console.log(data.length, 'types');
  for (const d of data) console.log(d.type, d.mapName, d.spawns?.length, d.static);
}
