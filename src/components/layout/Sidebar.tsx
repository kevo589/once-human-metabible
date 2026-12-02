import { Moon, MoreHorizontal, Search, Sun, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { NavTab } from '../../types/game';
import { GameIcon } from '../../data/gameIcons';
import { cn } from '../../utils/cn';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSearch: () => void;
  activeEventCount: number;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

/** Each feature line: label, short letter, colour and description shared by nav and Transfers. */
export const NAV_LINES: Record<NavTab, { label: string; letter: string; bg: string; desc: string }> = {
  discover: { label: 'Discover', letter: 'H', bg: 'bg-line-discover', desc: 'Top picks, scenarios & quick links' },
  calculator: { label: 'DPS', letter: 'D', bg: 'bg-line-dps', desc: 'Loadout simulator & damage math' },
  meta: { label: 'Builds', letter: 'B', bg: 'bg-line-builds', desc: '20 verified Early, Mid & End Game builds' },
  workbench: { label: 'Workbench', letter: 'W', bg: 'bg-line-workbench', desc: 'Armor & weapon recipes + Craft Queue' },
  map: { label: 'Map', letter: 'M', bg: 'bg-line-map', desc: 'Nalcott & Isles of Abyss interactive pins' },
  encyclopedia: { label: 'Encyclopedia', letter: 'E', bg: 'bg-line-enc', desc: 'Mods, Deviations, Chef & Encounters' },
  timers: { label: 'Timers', letter: 'T', bg: 'bg-line-timers', desc: 'Cargo Scramble, Public Crisis & alerts' },
  gardener: { label: 'Gardener', letter: 'G', bg: 'bg-line-gardener', desc: 'Biomechanical helpers & Isles guide' },
};

const ORDER: NavTab[] = [
  'discover',
  'calculator',
  'meta',
  'workbench',
  'map',
  'gardener',
  'encyclopedia',
  'timers',
];
const MOBILE_PRIMARY: NavTab[] = ['discover', 'meta', 'map', 'gardener'];
const MOBILE_MORE: NavTab[] = ['calculator', 'workbench', 'encyclopedia', 'timers'];

/** Route mark: the feature's real in-game icon inside a crisp dark disc & line-coloured ring. */
export function RouteBullet({ tab, size = 'md' }: { tab: NavTab; size?: 'sm' | 'md' }) {
  const line = NAV_LINES[tab];
  const md = size === 'md';
  return (
    <span
      aria-hidden
      className={cn(
        'route-bullet p-[2px]',
        line.bg,
        md ? 'h-[30px] w-[30px] md:h-[32px] md:w-[32px]' : 'h-7 w-7',
      )}
    >
      <span className="grid h-full w-full place-items-center rounded-full bg-[#121716]">
        <GameIcon id={`nav-${tab}`} size={md ? 20 : 18} />
      </span>
    </span>
  );
}

/** Sleek Minimalist top header (desktop + mobile) + floating pill bottom dock (< md). */
export function Sidebar({
  activeTab,
  onSelectTab,
  onOpenSearch,
  activeEventCount,
  theme,
  onToggleTheme,
}: SidebarProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const activeLine = NAV_LINES[activeTab];
  const inMore = MOBILE_MORE.includes(activeTab);

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  return (
    <>
      <header className="sticky top-0 z-[1300] flex h-[var(--band-h)] shrink-0 items-center justify-between gap-2 border-b border-sign-seam bg-sign-black/95 px-4 backdrop-blur-sm md:justify-start md:gap-5 md:px-6">
        {/* Desktop Brand (click -> Discover) */}
        <button
          type="button"
          onClick={() => onSelectTab('discover')}
          className="hidden shrink-0 text-left leading-none md:block"
        >
          <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sign-dim">
            Once Human
          </div>
          <div className="mt-0.5 font-display text-[20px] font-bold tracking-[-0.02em] text-sign-white">
            MetaBible
          </div>
        </button>

        {/* Mobile Minimalist Header: Kicker + Page Title */}
        <div className="flex min-w-0 flex-col md:hidden">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-sign-dim">
            Once Human
          </span>
          <span className="truncate font-display text-[20px] font-bold leading-tight tracking-tight text-sign-white">
            {activeTab === 'discover' ? 'Meta Guide' : activeLine.label}
          </span>
        </div>

        {/* Desktop Pill Navigation */}
        <nav
          aria-label="Features"
          className="hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto px-1 py-1 [scrollbar-width:none] md:flex lg:gap-1.5"
        >
          {ORDER.map((tab) => {
            const active = activeTab === tab;
            const line = NAV_LINES[tab];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => onSelectTab(tab)}
                aria-current={active ? 'page' : undefined}
                aria-label={line.label}
                title={line.label}
                className={cn(
                  'relative flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-2.5 text-[13.5px] font-semibold transition-colors',
                  active
                    ? 'bg-sleek-primary-tint text-sleek-on-primary-tint'
                    : 'text-sign-mute hover:bg-sign-panel hover:text-sign-white',
                )}
              >
                <RouteBullet tab={tab} size="sm" />
                <span className={cn(active ? 'inline' : 'hidden xl:inline')}>{line.label}</span>
                {tab === 'timers' && activeEventCount > 0 && (
                  <span
                    className="absolute left-6 top-1 h-2.5 w-2.5 rounded-full border-2 border-sign-black bg-sleek-primary"
                    title={`${activeEventCount} live now`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: 1-Tap Light/Dark Toggle + Search */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-sign-panel text-sign-white transition hover:bg-sign-raised active:scale-95"
          >
            {theme === 'light' ? <Moon className="h-[18px] w-[18px]" /> : <Sun className="h-[18px] w-[18px]" />}
          </button>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search everything (Ctrl K)"
            className="flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-full bg-sign-panel text-[13px] font-medium text-sign-mute transition hover:bg-sign-raised hover:text-sign-white active:scale-95 md:w-[220px] md:justify-between md:border md:border-sign-seam md:px-4"
          >
            <span className="flex items-center gap-2">
              <Search className="h-[18px] w-[18px] text-sign-white md:h-4 md:w-4 md:text-sign-mute" />
              <span className="hidden md:inline">Search everything</span>
            </span>
            <kbd className="hidden font-mono text-[11px] font-semibold text-sign-dim md:inline">Ctrl K</kbd>
          </button>
        </div>
      </header>

      {/* Mobile Floating Minimalist Pill Dock (< md) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-4 left-0 right-0 z-[1350] mx-auto max-w-[364px] px-2 md:hidden"
      >
        <div className="grid grid-cols-5 items-center gap-0.5 rounded-full border border-sign-seam bg-sign-black/95 px-2.5 py-1.5 shadow-[0_12px_32px_rgba(0,32,29,0.14)] backdrop-blur-md dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]">
          {MOBILE_PRIMARY.map((tab) => {
            const active = activeTab === tab && !moreOpen;
            const line = NAV_LINES[tab];
            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onSelectTab(tab);
                }}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 rounded-full py-1.5 transition-colors',
                  active ? 'bg-sleek-primary-tint text-sleek-primary' : 'text-sign-dim hover:text-sign-white',
                )}
              >
                <RouteBullet tab={tab} size="sm" />
                <span className={cn('text-[10.5px] leading-none', active ? 'font-bold' : 'font-semibold')}>
                  {line.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            aria-label="More pages"
            className={cn(
              'relative flex flex-col items-center justify-center gap-1 rounded-full py-1.5 transition-colors',
              inMore || moreOpen
                ? 'bg-sleek-primary-tint text-sleek-primary'
                : 'text-sign-dim hover:text-sign-white',
            )}
          >
            <span className="grid h-7 w-7 place-items-center rounded-full bg-sign-panel text-sign-white">
              <MoreHorizontal className="h-4 w-4" />
            </span>
            <span className={cn('text-[10.5px] leading-none', inMore || moreOpen ? 'font-bold' : 'font-semibold')}>
              More
            </span>
            {activeEventCount > 0 && (
              <span
                className="absolute right-2.5 top-1 h-2.5 w-2.5 rounded-full border-2 border-sign-black bg-sleek-primary"
                title={`${activeEventCount} live now`}
              />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile "More" Sleek Slide-Up Sheet */}
      {moreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More MetaBible pages"
          className="fixed inset-0 z-[1400] flex items-end bg-black/50 backdrop-blur-[2px] md:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="sheet-up w-full rounded-t-3xl border-t border-sign-seam bg-sign-black px-5 pb-8 pt-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-sign-dim">
                More Tools
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="grid h-8 w-8 place-items-center rounded-full bg-sign-panel text-sign-mute hover:text-sign-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="divide-y divide-sign-seam">
              {MOBILE_MORE.map((tab) => {
                const line = NAV_LINES[tab];
                const active = activeTab === tab;
                return (
                  <li key={tab}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTab(tab);
                        setMoreOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center gap-3.5 py-3.5 text-left transition',
                        active ? 'text-sleek-primary' : 'text-sign-white',
                      )}
                    >
                      <RouteBullet tab={tab} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-[15px] font-bold">{line.label}</span>
                          {tab === 'timers' && activeEventCount > 0 && (
                            <span className="rounded-full bg-sleek-primary-tint px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sleek-on-primary-tint">
                              {activeEventCount} Live
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 truncate text-[12px] text-sign-mute">{line.desc}</div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
