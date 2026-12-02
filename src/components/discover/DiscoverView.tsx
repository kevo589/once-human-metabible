import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { META_BUILDS } from '../../data/buildsAndTimers';
import { DEVIATIONS } from '../../data/deviationsAndChef';
import { calculateFullLoadoutDps, createLoadoutFromMetaBuild } from '../../data/dps/dpsEngine';
import { biomechIcon, GameIcon } from '../../data/gameIcons';
import { WEAPONS } from '../../data/weapons';
import type { MetaBuild, NavTab, ScenarioId } from '../../types/game';
import { cn } from '../../utils/cn';

interface DiscoverViewProps {
  onSelectTab: (tab: NavTab) => void;
  onLoadMetaBuild: (build: MetaBuild) => void;
  activeEventCount: number;
}

const SCENARIOS: ReadonlyArray<{ id: ScenarioId; label: string; tag: string; mapSub: string }> = [
  {
    id: 'isles_of_abyss',
    label: 'Isles of Abyss',
    tag: 'Isles of Abyss · Gardener & Facilities',
    mapSub: '3,811 real-icon Facility Spots & 2,325 Biomech pins',
  },
  {
    id: 'manibus',
    label: 'Manibus',
    tag: 'Manibus · PvE',
    mapSub: 'Monoliths, Silos, Mystical Crates & Facility Spots',
  },
  {
    id: 'way_of_winter',
    label: 'Way of Winter',
    tag: 'Way of Winter · Survival',
    mapSub: 'Thermal Towers, Chaosweavers & Northern Facilities',
  },
];

const WEAPON_BY_ID = new Map(WEAPONS.map((w) => [w.id, w]));
const DEVIATION_BY_ID = new Map(DEVIATIONS.map((d) => [d.id, d]));

export function DiscoverView({
  onSelectTab,
  onLoadMetaBuild,
  activeEventCount,
}: DiscoverViewProps) {
  const [scenario, setScenario] = useState<ScenarioId>('isles_of_abyss');
  const [weaponIdx, setWeaponIdx] = useState(0);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState({ left: 0, width: 96 });

  const scenarioMeta = SCENARIOS.find((s) => s.id === scenario) ?? SCENARIOS[0];

  const spotlightBuilds = useMemo(() => {
    const matches = META_BUILDS.filter((b) => b.scenarioFit.includes(scenario));
    return matches.length > 0 ? matches : META_BUILDS;
  }, [scenario]);

  useEffect(() => {
    setWeaponIdx(0);
  }, [scenario]);

  useEffect(() => {
    const el = tabRefs.current[scenario];
    if (el) {
      setIndicator({ left: el.offsetLeft, width: el.offsetWidth });
    }
  }, [scenario]);

  const activeBuild = spotlightBuilds[weaponIdx % spotlightBuilds.length] ?? META_BUILDS[0];
  const weapon = WEAPON_BY_ID.get(activeBuild.weaponId);
  const deviation = DEVIATION_BY_ID.get(activeBuild.deviationId);

  const liveDps = useMemo(() => {
    const loadout = createLoadoutFromMetaBuild(activeBuild);
    return calculateFullLoadoutDps(loadout);
  }, [activeBuild]);

  const exploreRows: Array<{
    tab: NavTab;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    badge?: string;
  }> = [
    {
      tab: 'map',
      title: 'Interactive Map',
      subtitle: scenarioMeta.mapSub,
      icon: <GameIcon id="nav-map" size={24} />,
    },
    {
      tab: 'gardener',
      title: 'Gardener Guide',
      subtitle: 'Digger islands, Home & Fight helpers, 100 wild crops',
      icon: <img src={biomechIcon('bio-digger')} alt="" width={28} height={28} />,
    },
    {
      tab: 'calculator',
      title: 'DPS Calculator',
      subtitle: 'Compare Weapons, Mods, Armor & Chef DPS math',
      icon: <GameIcon id="nav-calculator" size={24} />,
    },
    {
      tab: 'meta',
      title: 'Meta Builds',
      subtitle: `${META_BUILDS.length} verified Early, Mid & End Game loadouts`,
      icon: <GameIcon id="nav-meta" size={24} />,
    },
    {
      tab: 'workbench',
      title: 'Gear Workbench',
      subtitle: 'Tier I–V armor & weapon recipes + Craft Queue',
      icon: <GameIcon id="nav-workbench" size={24} />,
    },
    {
      tab: 'encyclopedia',
      title: 'Deviations, Mods & Chef Wiki',
      subtitle: 'Full searchable database of gear, recipes & specs',
      icon: <GameIcon id="nav-encyclopedia" size={24} />,
    },
    {
      tab: 'timers',
      title: 'Event & Reset Timers',
      subtitle: 'Cargo Scramble, Public Crisis & personal timers',
      icon: <GameIcon id="nav-timers" size={24} />,
      badge: activeEventCount > 0 ? `${activeEventCount} Live` : undefined,
    },
  ];

  return (
    <div className="mx-auto max-w-[1120px] space-y-8 pb-6 sleek-enter">
      {/* Sleek Underline Scenario Tabs */}
      <nav aria-label="Scenario Selector" className="border-b border-sign-seam">
        <div className="relative flex items-center gap-7 overflow-x-auto [scrollbar-width:none]">
          {SCENARIOS.map((s) => {
            const active = s.id === scenario;
            return (
              <button
                key={s.id}
                ref={(el) => {
                  tabRefs.current[s.id] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setScenario(s.id)}
                className={cn(
                  'shrink-0 pb-3 text-[14px] font-semibold transition-colors',
                  active ? 'text-sleek-primary' : 'text-sign-dim hover:text-sign-white',
                )}
              >
                {s.label}
              </button>
            );
          })}
          <span
            aria-hidden
            className="absolute bottom-0 left-0 h-[3px] rounded-full bg-sleek-primary transition-[transform,width] duration-300"
            style={{ width: indicator.width, transform: `translateX(${indicator.left}px)` }}
          />
        </div>
      </nav>

      {/* Main Editorial Grid: Top Pick Spotlight (Left) + Hairline Explore Directory (Right) */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.08fr_1fr] lg:items-start">
        {/* Gallery Hero Weapon Spotlight */}
        <section aria-label="Top Meta Weapon" className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-sign-dim">
              Top Pick · {weaponIdx + 1} of {spotlightBuilds.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setWeaponIdx((i) => (i - 1 + spotlightBuilds.length) % spotlightBuilds.length)
                }
                aria-label="Previous build"
                className="grid h-9 w-9 place-items-center rounded-full bg-sign-panel text-sign-white transition hover:bg-sign-raised active:scale-95"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setWeaponIdx((i) => (i + 1) % spotlightBuilds.length)}
                aria-label="Next build"
                className="grid h-9 w-9 place-items-center rounded-full bg-sign-panel text-sign-white transition hover:bg-sign-raised active:scale-95"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <article className="space-y-5">
            {/* Clean Studio Visual Frame */}
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-sign-seam bg-gradient-to-br from-[#161e1d] via-[#101616] to-[#0a0f0f]">
              {weapon?.imageUrl && (
                <img
                  src={weapon.imageUrl}
                  alt={weapon.name}
                  className="h-full w-full object-contain p-6 transition-transform duration-300 hover:scale-[1.03]"
                />
              )}
              <span className="absolute left-4 top-4 inline-flex items-center rounded-full bg-sign-black/95 px-3 py-1 text-[11px] font-bold text-sleek-secondary shadow-sm">
                {activeBuild.tier} Tier · {activeBuild.gameStage}
              </span>
              {deviation?.imageUrl && (
                <div
                  title={deviation.name}
                  className="absolute bottom-3.5 right-3.5 h-12 w-12 overflow-hidden rounded-full border-2 border-white/80 bg-black/80 shadow-md"
                >
                  <img
                    src={deviation.imageUrl}
                    alt={deviation.name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>

            {/* Clean Typographic Metadata */}
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-[24px] font-bold leading-tight tracking-tight text-sign-white sm:text-[26px]">
                  {activeBuild.name}
                </h2>
                <p className="mt-1 text-[14px] text-sign-mute">
                  {activeBuild.archetype} · {weapon?.category ?? 'Primary Weapon'}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <div className="font-mono text-[16px] font-bold text-sleek-primary">
                  {(liveDps.sustainedDps / 1000).toFixed(1)}k DPS
                </div>
                <div className="text-[11px] font-medium text-sign-dim">Sustained</div>
              </div>
            </div>

            {/* Minimalist Loadout Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-sign-panel px-3 py-1 text-[12px] font-semibold text-sign-white">
                {activeBuild.armorSetup.split('+')[0].trim()}
              </span>
              {activeBuild.keyMods[0] && (
                <span className="inline-flex items-center rounded-full bg-sleek-primary-tint px-3 py-1 text-[12px] font-semibold text-sleek-on-primary-tint">
                  {activeBuild.keyMods[0]}
                </span>
              )}
              {deviation && (
                <span className="inline-flex items-center rounded-full bg-sign-panel px-3 py-1 text-[12px] font-semibold text-sign-mute">
                  {deviation.name}
                </span>
              )}
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onLoadMetaBuild(activeBuild)}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-sleek-primary px-5 text-[14px] font-semibold text-sleek-on-primary transition hover:opacity-90 active:scale-[0.98]"
              >
                Open in DPS Calculator
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('meta')}
                className="inline-flex h-11 items-center justify-center rounded-full border border-sign-seam bg-sign-black px-4 text-[13px] font-semibold text-sign-white transition hover:bg-sign-panel"
              >
                View all {META_BUILDS.length} builds
              </button>
            </div>
          </article>
        </section>

        {/* Minimalist Hairline Directory */}
        <section aria-label="Field Tools" className="flex flex-col">
          <div className="flex items-center justify-between border-b border-sign-seam pb-2.5">
            <span className="text-[12px] font-semibold uppercase tracking-[0.1em] text-sign-dim">
              Explore
            </span>
            <span className="font-mono text-[11px] font-semibold text-sleek-primary">
              {scenarioMeta.tag}
            </span>
          </div>

          <div className="divide-y divide-sign-seam">
            {exploreRows.map((row) => (
              <button
                key={row.tab}
                type="button"
                onClick={() => onSelectTab(row.tab)}
                className="group flex w-full items-center justify-between gap-3 py-4 text-left transition hover:opacity-85 active:scale-[0.99]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#141a19] ring-1 ring-sign-seam">
                    {row.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-[16px] font-semibold text-sign-white">
                        {row.title}
                      </span>
                      {row.badge && (
                        <span className="rounded-full bg-sleek-primary-tint px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sleek-on-primary-tint">
                          {row.badge}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-[12.5px] text-sign-mute">{row.subtitle}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-sign-dim transition-transform group-hover:translate-x-0.5 group-hover:text-sleek-primary" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
