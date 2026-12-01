// Builds src/data/facilitySpots.json from TH.GL node files (civ_facility_* = Civilization Inheritance spots).
const fs = require('fs');
const { load } = require('./thgl.cjs');
const OUT = process.argv[2];
const dict = require('./thgl-data/en.json');
const nalcott = require('../../src/data/nalcottMap.json');
const K = 256 / 8200; // TH.GL tiles.json transformation; verified against app settlement pins (median 0.28 units)
const WINTER = new Set(['Onyx Tundra', 'Ember Strand', 'Vena Fjord']);
const nearestRegion = (lat, lng) => nalcott.regions.reduce((b, r) => ((lat - r.lat) ** 2 + (lng - r.lng) ** 2 < b.d ? { d: (lat - r.lat) ** 2 + (lng - r.lng) ** 2, n: r.name } : b), { d: Infinity }).n;
const isle = (lat, lng) => lat <= -268 && lng <= 235;

const spots = new Map();
for (const f of ['default', 'winter', 'isles']) {
  for (const d of load(__dirname + `/thgl-data/${f}.raw`).data) {
    if (!d.type.startsWith('civ_')) continue;
    const raw = dict[d.type];
    const name = raw?.startsWith('@') ? dict[raw] : raw; // dict values can alias another key
    if (!name) throw new Error('no name for ' + d.type);
    for (const s of d.spawns) {
      const lat = +(s.p[0] * K - 256).toFixed(2), lng = +(s.p[1] * K + 256).toFixed(2);
      const key = `${lat},${lng}`;
      const spot = spots.get(key) ?? { id: s.id, lat, lng, rolls: new Map() };
      const pct = parseFloat(s.data?.chance?.[0] ?? 'NaN');
      spot.rolls.set(name, Math.max(spot.rolls.get(name) ?? 0, pct || 0));
      spots.set(key, spot);
    }
  }
}
const markers = [...spots.values()].map((s, i) => {
  const rolls = [...s.rolls].sort((a, b) => b[1] - a[1]);
  const [top, topPct] = rolls[0];
  const inIsles = isle(s.lat, s.lng);
  const region = inIsles ? 'Isles of Abyss' : nearestRegion(s.lat, s.lng);
  const scenario = WINTER.has(region) || s.lat >= -190 ? 'way_of_winter' : 'manibus';
  const more = rolls.length > 1 ? ` +${rolls.length - 1}` : '';
  const odds = rolls.map(([n, p]) => (p ? `${n} ${p}%` : n)).join(' · ');
  return [`facility-${s.id}`, 'facility-spot', `${top}${topPct ? ` ${topPct}%` : ''}${more}`, null, s.lat, s.lng, region, scenario, null, odds];
});
console.assert(markers.every((m) => Number.isFinite(m[4]) && Number.isFinite(m[5])), 'bad coords');
fs.writeFileSync(OUT, JSON.stringify({ source: 'TH.GL (oncehuman.th.gl) Civilization Inheritance data', markers }).replace(/\],\[/g, '],\n['));
const by = {};
for (const m of markers) by[m[6] === 'Isles of Abyss' ? 'isles' : m[7]] = (by[m[6] === 'Isles of Abyss' ? 'isles' : m[7]] || 0) + 1;
console.log('spots', markers.length, by, 'facility names', new Set(markers.flatMap((m) => m[9].split(' · ').map((x) => x.replace(/ \d+%$/, '')))).size);
console.log(markers.slice(0, 3).map((m) => JSON.stringify(m)).join('\n'));
