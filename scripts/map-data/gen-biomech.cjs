// Builds src/data/biomechSpawns.json: spawns of enemies that drop Gardener Biomechanical Parts (TH.GL node + drop data).
const fs = require('fs');
const { load } = require('./thgl.cjs');
const OUT = process.argv[2];
const dict = require('./thgl-data/en.json');
const nalcott = require('../../src/data/nalcottMap.json');
const K = 256 / 8200; // same transform as gen-facilities.js
const WINTER = new Set(['Onyx Tundra', 'Ember Strand', 'Vena Fjord']);
const name = (k) => { const v = dict[k]; return v?.startsWith('@') ? dict[v] : v; };
const nearestRegion = (lat, lng) => nalcott.regions.reduce((b, r) => ((lat - r.lat) ** 2 + (lng - r.lng) ** 2 < b.d ? { d: (lat - r.lat) ** 2 + (lng - r.lng) ** 2, n: r.name } : b), { d: Infinity }).n;
const isle = (lat, lng) => lat <= -268 && lng <= 235;
// shortcut: island = nearest island Mine Workshop, fine for 5 well-separated islands; use TH.GL regions.json polygons if edges matter.
const ISLANDS = nalcott.points.filter((p) => / Mine Workshop$/.test(p[2]) && isle(p[4], p[5])).map((p) => ({ n: p[2].replace(' Mine Workshop', ''), lat: p[4], lng: p[5] }));
console.assert(ISLANDS.length === 5, 'expected 5 islands');
const island = (lat, lng) => ISLANDS.reduce((b, i) => ((lat - i.lat) ** 2 + (lng - i.lng) ** 2 < b.d ? { d: (lat - i.lat) ** 2 + (lng - i.lng) ** 2, n: i.n } : b), { d: Infinity }).n;

// part key -> node types; drop text is read from the TH.GL drop table of each type
const PARTS = {
  'bio-digger': ['monster_digger', 'monster_forged_digger', 'monster_calamity__digger'],
  'bio-scorcher': ['elite_the_scorcher', 'elite_the_scorcher__abyssal_sea_kins'],
  'bio-morphic': ['monster_dream_zone_trace_box', 'monster_morphic__crate'],
  'bio-agent': ['monster_agent', 'monster_agent__calamity'],
  'bio-watcher': ['monster_watcher'],
  'bio-rainfall': ['elite_rainfall_reaper'],
  'bio-balloon': ['elite_senior_employee'],
  'bio-portal': ['monster_portal'],
};
const dropText = (type) => {
  const desc = name(type + '_desc') ?? '';
  const m = desc.match(/Biomechanical Part - ([^:<]+): ([^<]+)/);
  if (!m) throw new Error('no part drop for ' + type);
  return `Drops ${m[1]} part: ${m[2]}`;
};

const markers = [];
const summary = {};
for (const f of ['default', 'winter', 'isles']) {
  for (const d of load(__dirname + `/thgl-data/${f}.raw`).data) {
    const part = Object.keys(PARTS).find((k) => PARTS[k].includes(d.type));
    if (!part) continue;
    const enemy = name(d.type) ?? d.type;
    const note = dropText(d.type);
    for (const s of d.spawns) {
      const lat = +(s.p[0] * K - 256).toFixed(2), lng = +(s.p[1] * K + 256).toFixed(2);
      const inIsles = isle(lat, lng);
      const region = inIsles ? island(lat, lng) : nearestRegion(lat, lng);
      const scenario = !inIsles && (WINTER.has(region) || lat >= -190) ? 'way_of_winter' : 'manibus';
      const id = `${part}-${markers.length}`;
      markers.push([id, part, enemy, null, lat, lng, inIsles ? `Isles of Abyss · ${region}` : region, scenario, null, note]);
      if (inIsles) ((summary[part] ??= {})[region] ??= []).push({ id, lat, lng });
    }
  }
}
// per island: count + the spawn closest to that island's cluster centre (what "Show on map" flies to)
const out = {};
for (const [part, byIsland] of Object.entries(summary)) {
  out[part] = Object.fromEntries(Object.entries(byIsland).map(([n, list]) => {
    const cy = list.reduce((a, s) => a + s.lat, 0) / list.length, cx = list.reduce((a, s) => a + s.lng, 0) / list.length;
    const best = list.reduce((b, s) => ((s.lat - cy) ** 2 + (s.lng - cx) ** 2 < b.d ? { d: (s.lat - cy) ** 2 + (s.lng - cx) ** 2, id: s.id } : b), { d: Infinity });
    return [n, { n: list.length, id: best.id }];
  }));
}
console.assert(markers.every((m) => Number.isFinite(m[4]) && Number.isFinite(m[5])), 'bad coords');
fs.writeFileSync(OUT, JSON.stringify({ source: 'TH.GL (oncehuman.th.gl) spawn and drop data', islesSummary: out, markers }).replace(/\],\[/g, '],\n['));
const by = {};
for (const m of markers) by[m[1]] = (by[m[1]] ?? 0) + 1;
console.log(markers.length, by, JSON.stringify(out['bio-digger']));
