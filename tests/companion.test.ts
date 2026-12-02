import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { calculatePolylineMeters } from '../src/components/map/mapState';
import {
  aggregateCraftQueue,
  computeArmorCraft,
  computeWeaponCraft,
  GENE_FABRICS,
  HIDES_AND_WOOLS,
} from '../src/utils/craftingEngine';
import {
  aggregateLoadoutStats,
  applyModToLoadout,
  calculateFullLoadoutDps,
  createLoadoutFromMetaBuild,
  detectLoadoutWarnings,
  DRINK_BUFFS,
  FOOD_BUFFS,
  getStarterLoadouts,
} from '../src/data/dps/dpsEngine';
import {
  evaluateSubStatValue,
  formatReadableSubstat,
  MOD_CODEX,
  MOD_CODEX_BY_ID,
  MOD_SUBSTAT_SETS,
  MOD_SUBSTATS_PER_LEVEL,
} from '../src/data/mods/modCatalog';
import materialImages from '../src/data/crafting/materialImages.json';
import {
  BUILT_IN_FILTER_PRESETS,
  MAP_CATEGORIES,
  MAP_DROP_TABLES,
  MAP_REGIONS,
  MAP_RESOURCE_AREAS,
} from '../src/data/mapCatalog';
import { META_BUILDS, TIMER_EVENTS } from '../src/data/buildsAndTimers';
import { DEVIATIONS, RECIPES } from '../src/data/deviationsAndChef';
import { ARMOR_SETS, MODS } from '../src/data/gearAndMods';
import { CLASS_SPECS, ENCOUNTERS, MAP_MARKERS, MAP_SCENARIOS } from '../src/data/mapsAndEncounters';
import { DEVIATION_MAP_SPAWNS } from '../src/data/deviationMapLinks';
import { ALL_MAP_MARKERS, NALCOTT_MAP, NALCOTT_POIS } from '../src/data/nalcottMap';
import { WEAPONS } from '../src/data/weapons';
import {
  ArmorSetSchema,
  ClassSpecSchema,
  DeviationSchema,
  EncounterSchema,
  MapMarkerSchema,
  MapScenarioSchema,
  MetaBuildSchema,
  ModSchema,
  NalcottMapDataSchema,
  RecipeSchema,
  TimerEventSchema,
  WeaponSchema,
} from '../src/schemas/gameData';
import { calculateDps } from '../src/utils/dpsCalculator';
import { findTransfers, searchCompanion } from '../src/utils/searchIndex';
import { formatCountdown, getTimerStatus } from '../src/utils/timers';

describe('Once Human game data schemas', () => {
  it('validates all weapons, armor, mods, deviations, recipes, maps, builds, and timers', () => {
    for (const w of WEAPONS) WeaponSchema.parse(w);
    for (const a of ARMOR_SETS) ArmorSetSchema.parse(a);
    for (const m of MODS) ModSchema.parse(m);
    for (const d of DEVIATIONS) DeviationSchema.parse(d);
    for (const r of RECIPES) RecipeSchema.parse(r);
    for (const s of MAP_SCENARIOS) MapScenarioSchema.parse(s);
    for (const p of MAP_MARKERS) MapMarkerSchema.parse(p);
    NalcottMapDataSchema.parse(NALCOTT_MAP);
    for (const e of ENCOUNTERS) EncounterSchema.parse(e);
    for (const c of CLASS_SPECS) ClassSpecSchema.parse(c);
    for (const b of META_BUILDS) MetaBuildSchema.parse(b);
    for (const t of TIMER_EVENTS) TimerEventSchema.parse(t);

    expect(WEAPONS.length).toBeGreaterThanOrEqual(140);
    expect(ARMOR_SETS.length).toBeGreaterThanOrEqual(160);
    expect(MODS.length).toBeGreaterThanOrEqual(1400);
    expect(DEVIATIONS.length).toBeGreaterThanOrEqual(90);
    expect(MAP_SCENARIOS).toHaveLength(3);
    expect(NALCOTT_POIS.length).toBeGreaterThanOrEqual(5000);
    expect(ALL_MAP_MARKERS.length).toBeGreaterThanOrEqual(5000);
    expect(MAP_CATEGORIES.length).toBeGreaterThanOrEqual(30);
    expect(MAP_DROP_TABLES['car-trunk']?.some((d) => d.item === 'Portable Mixed Fuel')).toBe(true);
    expect(MAP_RESOURCE_AREAS.length).toBeGreaterThanOrEqual(5);
    expect(MAP_REGIONS.length).toBeGreaterThanOrEqual(9);
    expect(BUILT_IN_FILTER_PRESETS.length).toBeGreaterThanOrEqual(5);
    expect(Object.keys(DEVIATION_MAP_SPAWNS).length).toBeGreaterThanOrEqual(50);
    expect(
      DEVIATIONS.every((d) => d.dropSource && !d.dropSource.includes('(oncehumandb.com)')),
    ).toBe(true);
    const deviationPins = ALL_MAP_MARKERS.filter((m) => m.typeKey === 'deviation-spawn');
    expect(deviationPins.length).toBeGreaterThanOrEqual(100);
    expect(deviationPins.every((m) => Boolean(m.imageUrl))).toBe(true);

    const gatheringKeys = [
      'ore-startrace',
      'ore-tungsten',
      'ore-gold-silver',
      'ore-iron-copper',
      'hunting-grounds',
      'herbs-crops',
      'acid-salt-sulfur',
    ];
    for (const gk of gatheringKeys) {
      const pins = ALL_MAP_MARKERS.filter((m) => m.typeKey === gk);
      expect(pins.length, `Expected gathering spots for ${gk}`).toBeGreaterThanOrEqual(10);
      expect(MAP_DROP_TABLES[gk]?.length, `Expected drop table for ${gk}`).toBeGreaterThanOrEqual(3);
    }
    expect(
      fs.existsSync(path.resolve(process.cwd(), 'public', 'maps', 'nalcott', 'overview-1024.webp')),
    ).toBe(true);

    const meters = calculatePolylineMeters([
      [-300, 300],
      [-300, 310],
    ]);
    expect(meters).toBe(250);

    for (const item of [...WEAPONS, ...ARMOR_SETS, ...MODS, ...DEVIATIONS]) {
      const rel = item.imageUrl.replace(/^\.\//, '');
      const absPath = path.resolve(process.cwd(), 'public', rel);
      expect(fs.existsSync(absPath), `Missing image for ${item.id}: ${absPath}`).toBe(true);
    }

    const materialMap = materialImages as Record<string, string>;
    for (const h of HIDES_AND_WOOLS) {
      expect(materialMap[h.name], `Missing hide image entry: ${h.name}`).toBeTruthy();
    }
    for (const gf of GENE_FABRICS.filter((g) => g.id !== 'none')) {
      expect(materialMap[gf.name], `Missing gene fabric image entry: ${gf.name}`).toBeTruthy();
    }
    for (const [matName, relUrl] of Object.entries(materialMap)) {
      const absPath = path.resolve(process.cwd(), 'public', relUrl.replace(/^\.\//, ''));
      expect(fs.existsSync(absPath), `Missing material PNG for ${matName}: ${absPath}`).toBe(true);
    }

    const validModSlots = new Set(['Weapon', 'Helmet', 'Mask', 'Top', 'Bottom', 'Gloves', 'Shoes']);
    for (const mod of MODS) {
      expect(validModSlots.has(mod.slot)).toBe(true);
    }
  });
});

describe('DPS Calculator', () => {
  it('calculates sustained DPS lower than burst DPS due to reload time', () => {
    const weapon = WEAPONS[0];
    const preset = META_BUILDS[0].preset;
    const res = calculateDps(weapon, preset);

    expect(res.burstDps).toBeGreaterThan(res.sustainedDps);
    expect(res.effectiveMagSize).toBeGreaterThanOrEqual(weapon.magSize);
    expect(res.effectiveCritRatePct).toBeLessThanOrEqual(100);
  });

  it('attributes elemental share on Frost Vortex builds', () => {
    const frostBuild = META_BUILDS.find((b) => b.archetype === 'Frost Vortex')!;
    const weapon = WEAPONS.find((w) => w.id === frostBuild.weaponId)!;
    const res = calculateDps(weapon, frostBuild.preset);

    expect(res.elementalSharePct).toBeGreaterThan(20);
  });
});

describe('Fuzzy Search & Timers', () => {
  it('finds weapons, POIs, and deviations with fuzzy queries', () => {
    const hits = searchCompanion('Last Valor');
    expect(hits.some((h) => h.title.includes('Last Valor'))).toBe(true);

    const blackfellHits = searchCompanion('Blackfell');
    expect(blackfellHits.some((h) => h.kind === 'Map POI')).toBe(true);
  });

  it('indexes Gardener parts, tools, and event timers and links Biomech map pins to Gardener', async () => {
    const diggerHits = searchCompanion('Digger');
    expect(diggerHits.some((h) => h.kind === 'Biomechanical Part' && h.targetTab === 'gardener')).toBe(true);

    const toolHits = searchCompanion('Soil Solution');
    expect(toolHits.some((h) => h.kind === 'Gardener Tool' && h.targetTab === 'gardener')).toBe(true);

    const timerHits = searchCompanion('Cargo Scramble');
    expect(timerHits.some((h) => h.kind === 'Event Timer' && h.targetTab === 'timers')).toBe(true);

    const morphicPin = NALCOTT_POIS.find((p) => p.typeKey === 'bio-morphic')!;
    const transfers = findTransfers(morphicPin);
    expect(transfers.some((t) => t.kind === 'Biomechanical Part' && t.targetTab === 'gardener')).toBe(true);
  });

  it('computes active and next intervals accurately', () => {
    const cargo = TIMER_EVENTS.find((e) => e.id === 'evt-cargo-scramble')!;
    const activeTime = new Date('2026-11-25T14:05:00Z');
    const activeStatus = getTimerStatus(cargo, activeTime);
    expect(activeStatus.isActive).toBe(true);
    expect(activeStatus.secondsRemainingActive).toBe(600);

    const waitingTime = new Date('2026-11-25T14:25:00Z');
    const waitingStatus = getTimerStatus(cargo, waitingTime);
    expect(waitingStatus.isActive).toBe(false);
    expect(formatCountdown(waitingStatus.secondsUntilNext)).toBe('00:35:00');
  });
});

describe('Gear Workbench tier recipes & star scaling', () => {
  it('computes exact Tier V Savior Top 6-star stats and materials', () => {
    const saviorTop = ARMOR_SETS.find((a) => a.id === 'savior-top')!;
    const craft = computeArmorCraft(saviorTop, 5, 6, 'golden_wool', 'extreme_gene_fabric');

    expect(craft.baseHp).toBe(1924);
    expect(craft.bonusHp).toBe(481);
    expect(craft.basePsiIntensity).toBe(64);
    expect(craft.bonusPsiIntensity).toBe(16);
    expect(craft.elCost).toBe(2100);
    expect(craft.workbench).toBe('Advanced Armor Workbench');
    expect(craft.materials).toEqual(
      expect.arrayContaining([
        { name: 'Stardust Source', qty: 35, kind: 'base' },
        { name: 'Tungsten Ingot', qty: 23, kind: 'base' },
        { name: 'Fiber', qty: 60, kind: 'base' },
        { name: 'Protective Lining V', qty: 1, kind: 'base' },
        { name: 'Golden Wool', qty: 4, kind: 'hide' },
        { name: 'Extreme Gene Fabric', qty: 1, kind: 'gene_fabric' },
      ]),
    );
  });

  it('aggregates Craft Queue totals cleanly across weapons and armor', () => {
    const saviorTop = ARMOR_SETS.find((a) => a.id === 'savior-top')!;
    const weapon = WEAPONS.find((w) => w.category === 'Assault Rifle')!;
    const ac = computeArmorCraft(saviorTop, 5, 6, 'golden_wool', 'none');
    const wc = computeWeaponCraft(weapon, 5, 5);

    const totals = aggregateCraftQueue([
      {
        queueId: 'q1',
        kind: 'armor',
        itemId: saviorTop.id,
        name: saviorTop.name,
        rarity: saviorTop.rarity,
        slotOrCategory: saviorTop.slot,
        imageUrl: saviorTop.imageUrl,
        tier: 5,
        stars: 6,
        elCost: ac.elCost,
        materials: ac.materials,
        workbench: ac.workbench,
      },
      {
        queueId: 'q2',
        kind: 'weapon',
        itemId: weapon.id,
        name: weapon.name,
        rarity: weapon.rarity,
        slotOrCategory: weapon.category,
        imageUrl: weapon.imageUrl,
        tier: 5,
        stars: 5,
        elCost: wc.elCost,
        materials: wc.materials,
        workbench: wc.workbench,
      },
    ]);

    expect(totals.totalEl).toBe(ac.elCost + wc.elCost);
    expect(totals.grouped.stardust[0].qty).toBeGreaterThan(100);
  });
});

describe('Loadout Builder & Multiplicative DPS Engine', () => {
  it('aggregates full 9-slot gear, sets, wools, mods, deviation, cradle, and food cleanly', () => {
    const [lastValor, abyssFrost, brahminyBounce] = getStarterLoadouts();

    const lvStats = aggregateLoadoutStats(lastValor);
    expect(lvStats.maxHp).toBeGreaterThan(12000);
    expect(lvStats.psiIntensity).toBeGreaterThan(200);
    expect(lvStats.activeSets.some((s) => s.setName === 'Lonewolf Set' && s.count === 4)).toBe(true);
    expect(lvStats.activeKeyArmors.some((k) => k.name === 'Beret')).toBe(true);
    expect(lvStats.statDetails.critRatePct.sources.length).toBeGreaterThanOrEqual(4);

    const lvDps = calculateFullLoadoutDps(lastValor, lvStats);
    expect(lvDps.burstDps).toBeGreaterThan(lvDps.sustainedDps);
    expect(lvDps.weakspotCritHit).toBeGreaterThan(lvDps.critHit);
    expect(lvDps.critHit).toBeGreaterThan(lvDps.normalHit);
    expect(lvDps.formula.keywordKind).toBe('physical');

    const frostStats = aggregateLoadoutStats(abyssFrost);
    const frostDps = calculateFullLoadoutDps(abyssFrost, frostStats);
    expect(frostDps.formula.keywordKind).toBe('elemental');
    expect(frostDps.elementalSharePct).toBeGreaterThan(10);

    // Conditional Treacherous Tides scales Weapon/Status DMG higher at low HP than 100% HP
    const lowHpBounce = { ...brahminyBounce, hpPct: 50 };
    const fullHpBounce = { ...brahminyBounce, hpPct: 100 };
    const lowStats = aggregateLoadoutStats(lowHpBounce);
    const fullStats = aggregateLoadoutStats(fullHpBounce);
    expect(lowStats.totals.weaponDmgPct).toBeGreaterThan(fullStats.totals.weaponDmgPct);
  });
});

describe('Mod Codex, 34 Sub-Stat Sets & DPS Mod Engine Integration', () => {
  it('validates all 102 Codex mods, all 34 Sub-Stat Sets, Rejuvenating 16 sets, local icons, and map POI links', () => {
    expect(MOD_SUBSTAT_SETS).toHaveLength(34);
    for (const setDef of MOD_SUBSTAT_SETS) {
      expect(setDef.stats).toHaveLength(4);
      for (const sid of setDef.stats) {
        expect(MOD_SUBSTATS_PER_LEVEL[sid], `Missing sub-stat ${sid}`).toBeTruthy();
      }
    }

    expect(MOD_CODEX).toHaveLength(102);
    const markerIds = new Set(ALL_MAP_MARKERS.map((m) => m.id));
    for (const mod of MOD_CODEX) {
      expect(Object.keys(mod.coreEffectByLevel)).toEqual(['1', '2', '3', '4', '5']);
      expect(mod.subStatSetIds.length).toBeGreaterThanOrEqual(4);
      const absIcon = path.resolve(process.cwd(), 'public', mod.iconUrl.replace(/^\.\//, ''));
      expect(fs.existsSync(absIcon), `Missing mod icon: ${absIcon}`).toBe(true);
      if (mod.mapLocationId) {
        expect(markerIds.has(mod.mapLocationId), `Invalid map POI id on ${mod.id}`).toBe(true);
      }
    }

    const bulletSiphon = MOD_CODEX_BY_ID.get('mod_9313')!;
    expect(bulletSiphon.name).toBe('Bullet Siphon');
    expect(bulletSiphon.slot).toBe('Bottoms');
    expect(bulletSiphon.subStatSetIds).toHaveLength(11);
    expect(bulletSiphon.dpsModifiersByLevel['5'].weaponDmgPct).toBe(5);
    expect(bulletSiphon.dpsModifiersByLevel['5'].conditionalWeaponDmgPct).toBe(20);
    expect(bulletSiphon.mapLocationId).toBeTruthy();

    const rejuvenating = MOD_CODEX_BY_ID.get('mod_9214')!;
    expect(rejuvenating.name).toBe('Rejuvenating');
    expect(rejuvenating.subStatSetIds).toHaveLength(16);
    expect(rejuvenating.subStatSetIds).toEqual(
      expect.arrayContaining([
        'lunar',
        'lunar_deviant_energy',
        'rhythm',
        'rhythm_deviant_energy',
        'battle',
        'mirror',
        'wild',
        'phantasmal',
      ]),
    );
  });

  it('computes exact Level 1-5 scaling for Violent, Downstar, Aero, Resonance, Lunar, and Rhythm sub-stats and applies to DPS Loadout', () => {
    expect(evaluateSubStatValue('crit_dmg', 5)?.value).toBe(15);
    expect(evaluateSubStatValue('downstar_weapon_dmg', 5, { downstarMeters: 0 })?.value).toBe(6);
    expect(evaluateSubStatValue('downstar_weapon_dmg', 5, { downstarMeters: 5 })?.value).toBe(9);
    expect(evaluateSubStatValue('aero_crit_dmg', 5, { aeroAerialHit: false })?.value).toBe(15);
    expect(evaluateSubStatValue('aero_crit_dmg', 5, { aeroAerialHit: true })?.value).toBe(22.5);
    expect(evaluateSubStatValue('resonance_elem_to_crit', 5, { resonanceMaxStacks: false })?.value).toBe(4);
    expect(evaluateSubStatValue('resonance_elem_to_crit', 5, { resonanceMaxStacks: true })?.value).toBe(20);
    expect(evaluateSubStatValue('lunar_crit_dmg', 5, { hpPct: 100 })?.value).toBe(0);
    expect(evaluateSubStatValue('lunar_crit_dmg', 5, { hpPct: 30 })?.value).toBe(30);
    expect(evaluateSubStatValue('rhythm_weapon_dmg', 5, { hpPct: 100 })?.value).toBe(12);
    expect(evaluateSubStatValue('rhythm_weapon_dmg', 5, { hpPct: 50 })?.value).toBe(6);
    expect(formatReadableSubstat('crit_dmg', 5)).toBe('Crit DMG +15%');

    const [starter] = getStarterLoadouts();
    const bulletSiphon = MOD_CODEX_BY_ID.get('mod_9313')!;
    const upgraded = applyModToLoadout(starter, bulletSiphon);
    expect(upgraded.armor.bottoms.modId).toBe('mod_9313');
    expect(upgraded.armor.bottoms.modCoreLevel).toBe(5);

    const upgradedStats = aggregateLoadoutStats(upgraded);
    expect(upgradedStats.totals.weaponDmgPct).toBeGreaterThan(20);
  });
});

describe('20 Meta Builds, Chef Glutton Buffs & Anti-Synergy Warnings', () => {
  it('validates all 20 Meta Builds across Early, Mid, and End Game with Chef Food/Drink pairings', () => {
    expect(META_BUILDS).toHaveLength(20);
    const stages = new Set(META_BUILDS.map((b) => b.gameStage));
    expect(stages.has('Early Game')).toBe(true);
    expect(stages.has('Mid Game')).toBe(true);
    expect(stages.has('End Game')).toBe(true);

    expect(FOOD_BUFFS).toHaveLength(7);
    expect(DRINK_BUFFS).toHaveLength(5);

    const weaponIds = new Set(WEAPONS.map((w) => w.id));
    for (const build of META_BUILDS) {
      expect(weaponIds.has(build.weaponId), `Missing primary weapon ${build.weaponId}`).toBe(true);
      const loadout = createLoadoutFromMetaBuild(build);
      const stats = aggregateLoadoutStats(loadout);
      const dps = calculateFullLoadoutDps(loadout, stats);
      expect(dps.sustainedDps).toBeGreaterThan(0);
    }
  });

  it('stacks 2+2 Chef buffs with Stove Bonus, deduplicates identical buffs, and detects anti-synergies', () => {
    const [starter] = getStarterLoadouts();

    // Standard 1+1 vs Chef 2+2 with +30% Stove Buff Multiplier
    const stdLoadout = {
      ...starter,
      chefClassEnabled: false,
      foodId: 'crumbly_bread',
      foodId2: 'bone_in_deviated_sausage',
      drinkId: 'whimsical_drink_weapon',
      drinkId2: 'malt_ale',
      chefStoveBonusPct: 30,
    };
    const chefLoadout = { ...stdLoadout, chefClassEnabled: true };
    const dupChefLoadout = { ...chefLoadout, foodId2: 'crumbly_bread' };

    const stdStats = aggregateLoadoutStats(stdLoadout);
    const chefStats = aggregateLoadoutStats(chefLoadout);
    const dupStats = aggregateLoadoutStats(dupChefLoadout);

    // Chef scales Crumbly Bread (+25 * 1.3 = +32.5) + Whimsical Weapon (+10 * 1.3 = +13)
    expect(chefStats.totals.weaponDmgPct).toBeGreaterThan(stdStats.totals.weaponDmgPct);
    expect(chefStats.totals.dmgVsGreatOnesPct).toBeGreaterThan(stdStats.totals.dmgVsGreatOnesPct);
    // Duplicate foodId2 is ignored so it equals single Food 1
    expect(dupStats.totals.dmgVsGreatOnesPct).toBe(stdStats.totals.dmgVsGreatOnesPct);

    // Anti-synergy 1: Malt Ale + Treacherous Tides (Brahminy build)
    const brahminyBuild = META_BUILDS.find((b) => b.id === 'build-brahminy-treacherous-bounce')!;
    const badBrahminy = {
      ...createLoadoutFromMetaBuild(brahminyBuild),
      drinkId: 'malt_ale',
    };
    const brahminyWarnings = detectLoadoutWarnings(badBrahminy, aggregateLoadoutStats(badBrahminy));
    expect(brahminyWarnings.some((w) => w.id === 'sanity-immunity-conflict')).toBe(true);

    // Anti-synergy 2: Bastille at <70% HP
    const lastValorLowHp = { ...starter, hpPct: 50 };
    const bastilleWarnings = detectLoadoutWarnings(
      lastValorLowHp,
      aggregateLoadoutStats(lastValorLowHp),
    );
    expect(bastilleWarnings.some((w) => w.id === 'bastille-low-hp-conflict')).toBe(true);

    // Breakpoint Tip 3: Critical Pulse < +50% Mag Capacity
    const pulseBuild = META_BUILDS.find((b) => b.id === 'build-critical-pulse-surge')!;
    const pulseLowMag = createLoadoutFromMetaBuild(pulseBuild);
    pulseLowMag.primary.magId = 'none';
    pulseLowMag.primary.calibrationStyleId = 'none';
    const pulseStats = aggregateLoadoutStats(pulseLowMag);
    expect(pulseStats.totals.magCapPct).toBeLessThan(50);
    const pulseWarnings = detectLoadoutWarnings(pulseLowMag, pulseStats);
    expect(pulseWarnings.some((w) => w.id === 'critical-pulse-mag-tip')).toBe(true);
  });
});

describe('Isles of Abyss area', () => {
  it('contains the island settlements and no mainland region centres', async () => {
    const { isInIsles } = await import('../src/data/mapCatalog');
    // Cape Dock (-4304,-3415) and Ebbdeep Shed (-7622,-7825) in game X/Z -> map lat/lng
    expect(isInIsles(-3415 / 32 - 256, -4304 / 32 + 256)).toBe(true);
    expect(isInIsles(-7825 / 32 - 256, -7622 / 32 + 256)).toBe(true);
    expect(isInIsles(-409.2, 323.9)).toBe(false); // Chalk Peak
    expect(isInIsles(-88.2, 88.2)).toBe(false); // Ember Strand
  });
});

describe('weapon tier scaling', () => {
  it('matches the published DE.50 - Jaws Tier V numbers (751 at 1★, 901 at 5★)', async () => {
    const { computeWeaponCraft } = await import('../src/utils/craftingEngine');
    const { WEAPONS } = await import('../src/data/weapons');
    const jaws = WEAPONS.find((w) => w.id === 'de50-jaws')!;
    const one = computeWeaponCraft(jaws, 5, 1);
    const five = computeWeaponCraft(jaws, 5, 5);
    expect(one.baseDamage + one.bonusDamage).toBe(751);
    expect(five.baseDamage + five.bonusDamage).toBeCloseTo(901, -1);
  });
});

describe('Gardener part spawns', () => {
  it('every "Show on map" target is a real Isles marker in a Gardener map layer', async () => {
    const { ALL_MAP_MARKERS } = await import('../src/data/nalcottMap');
    const { isInIsles, MAP_CATEGORIES } = await import('../src/data/mapCatalog');
    const data = (await import('../src/data/biomechSpawns.json')).default as unknown as {
      islesSummary: Record<string, Record<string, { n: number; id: string }>>;
    };
    const byId = new Map(ALL_MAP_MARKERS.map((m) => [m.id, m]));
    const keys = new Set(MAP_CATEGORIES.filter((c) => c.group === 'gardener').map((c) => c.key));
    for (const [part, islands] of Object.entries(data.islesSummary)) {
      expect(keys.has(part)).toBe(true);
      for (const { id } of Object.values(islands)) {
        const m = byId.get(id);
        expect(m?.typeKey).toBe(part);
        expect(isInIsles(m!.lat, m!.lng)).toBe(true);
      }
    }
    expect(Object.values(data.islesSummary['bio-digger']).reduce((a, s) => a + s.n, 0)).toBeGreaterThan(300);
  });

  it('every Facility Spot map pin resolves to its real in-game facility icon', async () => {
    const { ALL_MAP_MARKERS } = await import('../src/data/nalcottMap');
    const { GAME_ICONS } = await import('../src/data/gameIcons');
    const facilities = ALL_MAP_MARKERS.filter((m) => m.typeKey === 'facility-spot');
    expect(facilities.length).toBeGreaterThan(3000);
    for (const f of facilities) {
      expect(f.iconKey, `Missing iconKey for ${f.name}`).toBeTruthy();
      expect(GAME_ICONS[f.iconKey!], `Missing GAME_ICONS rect for ${f.iconKey}`).toBeTruthy();
    }
  });
});
