import Fuse from 'fuse.js';
import { META_BUILDS, TIMER_EVENTS } from '../data/buildsAndTimers';
import { DEVIATIONS, RECIPES } from '../data/deviationsAndChef';
import { biomechIcon } from '../data/gameIcons';
import { FIGHT_UNITS, GARDENER_TOOLS, HOME_UNITS } from '../data/gardenerCatalog';
import { ARMOR_SETS, MODS } from '../data/gearAndMods';
import { CLASS_SPECS, ENCOUNTERS } from '../data/mapsAndEncounters';
import { NALCOTT_POIS, type NalcottPoi } from '../data/nalcottMap';
import { WEAPONS } from '../data/weapons';
import type { EncyclopediaSubTab, NavTab } from '../types/game';

export interface SearchEntry {
  id: string;
  title: string;
  subtitle: string;
  kind:
    | 'Weapon'
    | 'Armor'
    | 'Mod'
    | 'Deviation'
    | 'Recipe'
    | 'Meta Build'
    | 'Map POI'
    | 'Encounter'
    | 'Specialization'
    | 'Biomechanical Part'
    | 'Gardener Tool'
    | 'Event Timer';
  targetTab: NavTab;
  targetSubTab?: EncyclopediaSubTab;
  targetId: string;
  imageUrl?: string;
  keywords: string;
}

export function buildSearchEntries(): SearchEntry[] {
  return [
    ...WEAPONS.map((w) => ({
      id: `w-${w.id}`,
      title: w.name,
      subtitle: `${w.rarity} ${w.category} • ${w.element} • ${w.archetype}`,
      kind: 'Weapon' as const,
      targetTab: 'encyclopedia' as const,
      targetSubTab: 'weapons' as const,
      targetId: w.id,
      imageUrl: w.imageUrl,
      keywords: `${w.trait} ${w.source} ${w.archetype} ${w.element} ${w.ammoType}`,
    })),
    ...ARMOR_SETS.map((a) => ({
      id: `a-${a.id}`,
      title: a.name,
      subtitle: `${a.rarity} ${a.slot} • ${a.setName ?? a.archetypes.join(', ')}`,
      kind: 'Armor' as const,
      targetTab: 'encyclopedia' as const,
      targetSubTab: 'armor' as const,
      targetId: a.id,
      imageUrl: a.imageUrl,
      keywords: `${a.effectSummary} ${a.source}`,
    })),
    ...MODS.map((m) => ({
      id: `m-${m.id}`,
      title: `${m.name} (${m.variant})`,
      subtitle: `${m.slot} Mod • ${m.element} • ${m.modCategory}`,
      kind: 'Mod' as const,
      targetTab: 'encyclopedia' as const,
      targetSubTab: 'mods' as const,
      targetId: m.id,
      imageUrl: m.imageUrl,
      keywords: `${m.primaryEffect} ${m.variant} ${m.element} ${m.archetype} ${m.dropSource}`,
    })),
    ...DEVIATIONS.map((d) => ({
      id: `d-${d.id}`,
      title: d.name,
      subtitle: `${d.type} Deviation • ${d.element}`,
      kind: 'Deviation' as const,
      targetTab: 'encyclopedia' as const,
      targetSubTab: 'deviations' as const,
      targetId: d.id,
      imageUrl: d.imageUrl,
      keywords: `${d.skillName} ${d.skillSummary} ${d.dropSource}`,
    })),
    ...RECIPES.map((r) => ({
      id: `r-${r.id}`,
      title: r.name,
      subtitle: `${r.category} • ${r.station}`,
      kind: 'Recipe' as const,
      targetTab: 'encyclopedia' as const,
      targetSubTab: 'chef' as const,
      targetId: r.id,
      keywords: `${r.effects} ${r.ingredients.join(' ')}`,
    })),
    ...META_BUILDS.map((b) => ({
      id: `b-${b.id}`,
      title: b.name,
      subtitle: `Tier ${b.tier} • ${b.archetype}`,
      kind: 'Meta Build' as const,
      targetTab: 'meta' as const,
      targetId: b.id,
      keywords: `${b.armorSetup} ${b.keyMods.join(' ')} ${b.playstyleNotes}`,
    })),
    ...[...HOME_UNITS, ...FIGHT_UNITS].map((u) => ({
      id: `g-${u.icon}`,
      title: u.name,
      subtitle: `Gardener ${u.role} Helper • From ${u.from} (${u.drop})`,
      kind: 'Biomechanical Part' as const,
      targetTab: 'gardener' as const,
      targetId: u.key || u.icon,
      imageUrl: biomechIcon(u.icon),
      keywords: `${u.does} ${u.from} ${u.role} biomechanical part gardener isles of abyss`,
    })),
    ...GARDENER_TOOLS.map((t) => ({
      id: `gt-${t.name.toLowerCase().replace(/\s+/g, '-')}`,
      title: t.name,
      subtitle: `Gardener Tool • ${t.what}`,
      kind: 'Gardener Tool' as const,
      targetTab: 'gardener' as const,
      targetId: t.name,
      keywords: `${t.what} gardener tool crops soil planter`,
    })),
    ...TIMER_EVENTS.map((evt) => ({
      id: `t-${evt.id}`,
      title: evt.name,
      subtitle: `${evt.category} • ${evt.rewards.join(', ')}`,
      kind: 'Event Timer' as const,
      targetTab: 'timers' as const,
      targetId: evt.id,
      keywords: `${evt.description} ${evt.rewards.join(' ')} ${evt.category} timer reset`,
    })),
    ...(() => {
      const seenPoiKeys = new Set<string>();
      const uniquePois: typeof NALCOTT_POIS = [];
      for (const p of NALCOTT_POIS) {
        const dedupKey = `${p.typeKey}::${p.name}::${p.region}`;
        if (seenPoiKeys.has(dedupKey)) continue;
        seenPoiKeys.add(dedupKey);
        uniquePois.push(p);
      }
      return uniquePois.map((p) => ({
        id: `p-${p.id}`,
        scenario: p.scenario,
        title: p.name,
        subtitle: `${p.typeLabel} • ${p.region}${p.level ? ` • Lv ${p.level}` : ''}`,
        kind: 'Map POI' as const,
        targetTab: 'map' as const,
        targetId: p.id,
        keywords: `${p.typeLabel} ${p.region} ${p.near ?? ''} ${p.scenario}`,
      }));
    })(),
    ...ENCOUNTERS.map((e) => ({
      id: `e-${e.id}`,
      title: e.name,
      subtitle: `${e.type} • Lv ${e.recommendedLevel}`,
      kind: 'Encounter' as const,
      targetTab: 'encyclopedia' as const,
      targetSubTab: 'encounters' as const,
      targetId: e.id,
      keywords: `${e.mechanicsSummary} ${e.keyDrops.join(' ')} ${e.weakElement}`,
    })),
    ...CLASS_SPECS.map((s) => ({
      id: `s-${s.id}`,
      title: s.name,
      subtitle: `Lv ${s.tierLevel} Memetic Specialization • ${s.category}`,
      kind: 'Specialization' as const,
      targetTab: 'encyclopedia' as const,
      targetSubTab: 'classes' as const,
      targetId: s.id,
      keywords: `${s.description} ${s.synergyNotes}`,
    })),
  ];
}

const ALL_ENTRIES = buildSearchEntries();

const fuse = new Fuse(ALL_ENTRIES, {
  keys: [
    { name: 'title', weight: 0.55 },
    { name: 'subtitle', weight: 0.25 },
    { name: 'keywords', weight: 0.2 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
  includeScore: true,
});

const norm = (s: string) => s.split(' · ')[0].trim().toLowerCase();
const NON_MAP_ENTRIES = ALL_ENTRIES.filter((e) => e.targetTab !== 'map');

/** Other MetaBible destinations for the same entity as this pin, matched by name or Biomechanical layer. */
export function findTransfers(poi: NalcottPoi): SearchEntry[] {
  // Named regions share words with entities ("Lighthouse"), so they never transfer.
  if (poi.id.startsWith('place-')) return [];
  const name = norm(poi.name);
  const direct = name.length >= 3 ? NON_MAP_ENTRIES.filter((e) => norm(e.title) === name) : [];
  const bioMatches = poi.typeKey.startsWith('bio-')
    ? NON_MAP_ENTRIES.filter((e) => e.kind === 'Biomechanical Part' && e.targetId === poi.typeKey)
    : [];
  const deviationIds = new Set(direct.filter((e) => e.kind === 'Deviation').map((e) => e.targetId));
  const buildIds = new Set(META_BUILDS.filter((b) => deviationIds.has(b.deviationId)).map((b) => b.id));
  const builds = NON_MAP_ENTRIES.filter((e) => e.kind === 'Meta Build' && buildIds.has(e.targetId));

  const seen = new Set<string>();
  const merged: SearchEntry[] = [];
  for (const entry of [...direct, ...bioMatches, ...builds]) {
    if (!seen.has(entry.id)) {
      seen.add(entry.id);
      merged.push(entry);
    }
  }
  return merged;
}

export function searchCompanion(query: string, limit = 12): SearchEntry[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const raw = fuse.search(trimmed, { limit: limit * 3 });
  // Keep non-POI exact/top matches ahead of repeated regional POI rows
  const sorted = [...raw].sort((a, b) => {
    const scoreDiff = (a.score ?? 0) - (b.score ?? 0);
    if (Math.abs(scoreDiff) > 0.02) return scoreDiff;
    const aIsPoi = a.item.kind === 'Map POI' ? 1 : 0;
    const bIsPoi = b.item.kind === 'Map POI' ? 1 : 0;
    return aIsPoi - bIsPoi;
  });
  return sorted.slice(0, limit).map((r) => r.item);
}
