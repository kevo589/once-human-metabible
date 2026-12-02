import { MoreHorizontal, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { NavTab } from '../../types/game';
import { GameIcon } from '../../data/gameIcons';
import { cn } from '../../utils/cn';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSearch: () => void;
  activeEventCount: number;
}

/** Each feature is a transit line: a route letter and colour shared by nav and Transfers. */
export const NAV_LINES: Record<NavTab, { label: string; letter: string; bg: string; desc: string }> = {
  calculator: { label: 'DPS', letter: 'D', bg: 'bg-line-dps', desc: 'Loadout simulator & damage math' },
  meta: { label: 'Builds', letter: 'B', bg: 'bg-line-builds', desc: '20 verified Early, Mid & End Game builds' },
  workbench: { label: 'Workbench', letter: 'W', bg: 'bg-line-workbench', desc: 'Armor & weapon recipes + Craft Queue' },
  map: { label: 'Map', letter: 'M', bg: 'bg-line-map', desc: 'Nalcott & Isles of Abyss interactive pins' },
  encyclopedia: { label: 'Encyclopedia', letter: 'E', bg: 'bg-line-enc', desc: 'Mods, Deviations, Chef & Encounters' },
  timers: { label: 'Timers', letter: 'T', bg: 'bg-line-timers', desc: 'Cargo Scramble, Public Crisis & alerts' },
  gardener: { label: 'Gardener', letter: 'G', bg: 'bg-line-gardener', desc: 'Biomechanical helpers & Isles guide' },
};

const ORDER: NavTab[] = ['calculator', 'meta', 'workbench', 'map', 'gardener', 'encyclopedia', 'timers'];
const MOBILE_PRIMARY: NavTab[] = ['calculator', 'meta', 'map', 'gardener'];
const MOBILE_MORE: NavTab[] = ['workbench', 'encyclopedia', 'timers'];

/** Route mark: the feature's in-game icon inside its line-coloured ring. */
export function RouteBullet({ tab, size = 'md' }: { tab: NavTab; size?: 'sm' | 'md' }) {
  const line = NAV_LINES[tab];
  const md = size === 'md';
  return (
    <span
      aria-hidden
      className={cn(
        'route-bullet bg-black p-[2px]',
        line.bg,
        md ? 'h-[30px] w-[30px] sm:h-[32px] sm:w-[32px] md:h-[36px] md:w-[36px]' : 'h-7 w-7',
      )}
    >
      <span className="grid h-full w-full place-items-center rounded-full bg-black">
        <GameIcon id={`nav-${tab}`} size={md ? 22 : 20} className={md ? 'sm:hidden' : undefined} />
        {md && <GameIcon id={`nav-${tab}`} size={26} className="hidden sm:inline-block" />}
      </span>
    </span>
  );
}

/** Top sign band (desktop) + clean mobile header & labeled bottom transit bar (< md). */
export function Sidebar({ activeTab, onSelectTab, onOpenSearch, activeEventCount }: SidebarProps) {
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
      <header className="sticky top-0 z-40 flex h-[var(--band-h)] shrink-0 items-center justify-between gap-2 border-b-[3px] border-sign-white bg-sign-black px-3 md:justify-start md:gap-6 md:px-6">
        {/* Desktop Wordmark */}
        <div className="hidden shrink-0 leading-none md:block">
          <div className="text-[22px] font-extrabold tracking-[-0.01em] text-sign-white">MetaBible</div>
          <div className="mt-1 hidden text-[11px] font-medium text-sign-dim lg:block">Once Human Companion</div>
        </div>

        {/* Mobile Clean Header: Brand + Current Line Bullet & Name */}
        <div className="flex min-w-0 items-center gap-2.5 md:hidden">
          <RouteBullet tab={activeTab} size="sm" />
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[16px] font-extrabold tracking-[-0.01em] text-sign-white">
              MetaBible <span className="font-semibold text-sign-mute">· {activeLine.label}</span>
            </div>
          </div>
        </div>

        {/* Desktop 7-Line Navigation */}
        <nav
          aria-label="Features"
          className="hidden min-w-0 flex-1 items-center gap-2 overflow-x-auto px-1 py-1 [scrollbar-width:none] md:flex lg:gap-5"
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
                  'relative flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 text-[15px] font-semibold transition-colors',
                  active ? 'pr-3 text-sign-white' : 'pr-1 text-sign-mute hover:text-sign-white lg:pr-2',
                )}
              >
                <span className={cn('rounded-full', active && 'ring-2 ring-sign-white ring-offset-2 ring-offset-black')}>
                  <RouteBullet tab={tab} />
                </span>
                <span className={cn(active ? 'inline' : 'hidden lg:inline')}>{line.label}</span>
                {tab === 'timers' && activeEventCount > 0 && (
                  <span
                    className="absolute left-7 top-0.5 h-2.5 w-2.5 rounded-full border-2 border-black bg-sign-white"
                    title={`${activeEventCount} live now`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Global Search Button */}
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search everything (Ctrl K)"
          className="flex h-9 shrink-0 items-center gap-2 rounded-md border-2 border-sign-seam px-3 text-[13px] font-semibold text-sign-mute transition-colors hover:border-sign-white hover:text-sign-white md:h-10 md:w-[260px] md:justify-between md:text-[14px]"
        >
          <span className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            <span className="md:hidden">Search</span>
            <span className="hidden md:inline">Search everything</span>
          </span>
          <kbd className="hidden text-[12px] font-semibold text-sign-dim md:inline">Ctrl K</kbd>
        </button>
      </header>

      {/* Mobile Sticky Bottom Transit Bar (< md): 4 Primary Labeled Lines + More */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 flex h-[68px] items-center justify-around border-t-[3px] border-sign-white bg-sign-black px-1 md:hidden"
      >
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
                'flex min-w-[64px] flex-col items-center justify-center gap-1 rounded-md py-1 transition-colors',
                active ? 'text-sign-white' : 'text-sign-mute',
              )}
            >
              <span className={cn('rounded-full', active && 'ring-2 ring-sign-white ring-offset-2 ring-offset-black')}>
                <RouteBullet tab={tab} size="sm" />
              </span>
              <span className={cn('text-[11px] leading-none', active ? 'font-bold' : 'font-semibold')}>
                {line.label}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          aria-expanded={moreOpen}
          aria-label="More transit lines"
          className={cn(
            'relative flex min-w-[64px] flex-col items-center justify-center gap-1 rounded-md py-1 transition-colors',
            inMore || moreOpen ? 'text-sign-white' : 'text-sign-mute',
          )}
        >
          <span
            className={cn(
              'grid h-7 w-7 place-items-center rounded-full border-2 bg-sign-black',
              inMore || moreOpen ? 'border-sign-white text-sign-white' : 'border-sign-seam text-sign-mute',
            )}
          >
            <MoreHorizontal className="h-4 w-4" />
          </span>
          <span className={cn('text-[11px] leading-none', inMore || moreOpen ? 'font-bold' : 'font-semibold')}>
            More
          </span>
          {activeEventCount > 0 && (
            <span
              className="absolute right-3.5 top-1 h-2.5 w-2.5 rounded-full border-2 border-black bg-sign-white"
              title={`${activeEventCount} live now`}
            />
          )}
        </button>
      </nav>

      {/* Mobile "More Transit Lines" Slide-Up Sheet */}
      {moreOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="More transit lines"
          className="fixed inset-0 z-50 flex items-end bg-sign-black/80 md:hidden"
          onClick={() => setMoreOpen(false)}
        >
          <div
            className="sheet-up w-full border-t-[3px] border-sign-white bg-sign-black px-4 pb-6 pt-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[12px] font-semibold uppercase tracking-[0.12em] text-sign-mute">
                More Transit Lines
              </span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="rounded-md border border-sign-seam p-1.5 text-sign-mute hover:border-sign-white hover:text-sign-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <ul className="space-y-2">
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
                        'flex w-full items-center gap-3 rounded-md border-2 bg-sign-panel px-3.5 py-3 text-left transition-colors',
                        active ? 'border-sign-white' : 'border-sign-seam hover:border-sign-white',
                      )}
                    >
                      <RouteBullet tab={tab} size="sm" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[15px] font-bold text-sign-white">{line.label}</span>
                          {tab === 'timers' && activeEventCount > 0 && (
                            <span className="rounded-sm bg-sign-white px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-sign-black">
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
