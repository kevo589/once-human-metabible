import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { DiscoverView } from './components/discover/DiscoverView';
import { Sidebar } from './components/layout/Sidebar';
import type { PersonalTimer } from './components/timers/TimersView';
import { META_BUILDS, TIMER_EVENTS } from './data/buildsAndTimers';
import type { CodexModItem } from './data/mods/modCatalog';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { CalculatorPreset, EncyclopediaSubTab, MetaBuild, NavTab, Weapon } from './types/game';
import { playMapAudioTone } from './utils/mapAudio';
import { readMapUrlParams } from './utils/mapUrlState';
import type { SearchEntry } from './utils/searchIndex';
import { getTimerStatus } from './utils/timers';

const DpsCalculatorView = lazy(() =>
  import('./components/calculator/DpsCalculatorView').then((m) => ({ default: m.DpsCalculatorView })),
);

const MetaBuildsView = lazy(() =>
  import('./components/meta/MetaBuildsView').then((m) => ({ default: m.MetaBuildsView })),
);
const GearWorkbenchView = lazy(() =>
  import('./components/workbench/GearWorkbenchView').then((m) => ({ default: m.GearWorkbenchView })),
);
const InteractiveMapView = lazy(() =>
  import('./components/map/InteractiveMapView').then((m) => ({ default: m.InteractiveMapView })),
);
const EncyclopediaView = lazy(() =>
  import('./components/encyclopedia/EncyclopediaView').then((m) => ({ default: m.EncyclopediaView })),
);
const TimersView = lazy(() =>
  import('./components/timers/TimersView').then((m) => ({ default: m.TimersView })),
);
const GardenerView = lazy(() =>
  import('./components/gardener/GardenerView').then((m) => ({ default: m.GardenerView })),
);
const GlobalSearchModal = lazy(() =>
  import('./components/search/GlobalSearchModal').then((m) => ({ default: m.GlobalSearchModal })),
);

function sendBrowserNotification(title: string, body: string) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
  try {
    new Notification(title, { body });
  } catch {
    // Ignore environments where Notification constructor is unsupported
  }
}

export function App() {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('oh-theme-mode', 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const [activeTab, setActiveTab] = useState<NavTab>(() => {
    const p = readMapUrlParams();
    return p.pin || (typeof p.x === 'number' && typeof p.y === 'number') ? 'map' : 'discover';
  });
  const [encSubTab, setEncSubTab] = useState<EncyclopediaSubTab>('weapons');
  const [highlightedEncId, setHighlightedEncId] = useState<string | null>(null);
  const [focusedMapId, setFocusedMapId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const [preset, setPreset] = useState<CalculatorPreset>(META_BUILDS[0].preset);
  const [activeBuildName, setActiveBuildName] = useState<string | null>(META_BUILDS[0].name);
  const [activeMetaBuild, setActiveMetaBuild] = useState<MetaBuild | null>(META_BUILDS[0]);
  const [equippedModRequest, setEquippedModRequest] = useState<{
    mod: CodexModItem;
    weaponSlot?: 'primary' | 'secondary' | 'melee';
    seq: number;
  } | null>(null);

  const [alertsEnabled, setAlertsEnabled] = useLocalStorage<boolean>('oh-alerts-enabled', false);
  const [personalTimers, setPersonalTimers] = useLocalStorage<PersonalTimer[]>(
    'oh-personal-timers',
    [],
  );
  const [now, setNow] = useState(() => new Date());

  const hasPendingPersonal = useMemo(
    () => personalTimers.some((pt) => !pt.notified),
    [personalTimers],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const tickMs = alertsEnabled || hasPendingPersonal ? 3_000 : 15_000;
    const id = window.setInterval(() => setNow(new Date()), tickMs);
    return () => window.clearInterval(id);
  }, [alertsEnabled, hasPendingPersonal]);

  const activeEvents = useMemo(
    () => TIMER_EVENTS.filter((evt) => getTimerStatus(evt, now).isActive),
    [now],
  );
  const activeEventCount = activeEvents.length;

  const prevActiveEventIds = useRef<Set<string> | null>(null);

  // Fire chime + browser notification when a scheduled event transitions into Live
  useEffect(() => {
    const currentIds = new Set(activeEvents.map((e) => e.id));
    if (prevActiveEventIds.current === null) {
      prevActiveEventIds.current = currentIds;
      return;
    }
    const newlyStarted = activeEvents.filter((e) => !prevActiveEventIds.current!.has(e.id));
    prevActiveEventIds.current = currentIds;

    if (alertsEnabled && newlyStarted.length > 0) {
      playMapAudioTone('chime');
      for (const evt of newlyStarted) {
        sendBrowserNotification(evt.name, evt.description);
      }
    }
  }, [activeEvents, alertsEnabled]);

  // Fire chime + browser notification when a personal timer finishes
  useEffect(() => {
    const nowMs = now.getTime();
    const newlyDone = personalTimers.filter((pt) => !pt.notified && pt.targetEpochMs <= nowMs);
    if (newlyDone.length === 0) return;

    setPersonalTimers((prev) =>
      prev.map((pt) => (!pt.notified && pt.targetEpochMs <= nowMs ? { ...pt, notified: true } : pt)),
    );

    const freshCompletions = newlyDone.filter((pt) => nowMs - pt.targetEpochMs < 60_000);
    if (alertsEnabled && freshCompletions.length > 0) {
      playMapAudioTone('chime');
      for (const pt of freshCompletions) {
        sendBrowserNotification(`Timer Ready: ${pt.label}`, 'Your Once Human personal timer has finished.');
      }
    }
  }, [now, personalTimers, alertsEnabled, setPersonalTimers]);

  const [loadSeq, setLoadSeq] = useState(0);

  const handleLoadMetaBuild = (build: MetaBuild) => {
    setPreset(build.preset);
    setActiveBuildName(build.name);
    setActiveMetaBuild(build);
    setLoadSeq((n) => n + 1);
    setActiveTab('calculator');
  };

  const handleSimulateWeapon = (weapon: Weapon) => {
    const matchingMeta = META_BUILDS.find((b) => b.weaponId === weapon.id);
    if (matchingMeta) return handleLoadMetaBuild(matchingMeta);
    setPreset({ ...preset, weaponId: weapon.id });
    setActiveBuildName(weapon.name);
    setActiveMetaBuild(null);
    setLoadSeq((n) => n + 1);
    setActiveTab('calculator');
  };

  const handleSearchNavigate = (entry: SearchEntry) => {
    setActiveTab(entry.targetTab);
    if (entry.targetTab === 'encyclopedia' && entry.targetSubTab) {
      setEncSubTab(entry.targetSubTab);
      setHighlightedEncId(entry.targetId);
    } else if (entry.targetTab === 'map') {
      setFocusedMapId(entry.targetId);
    } else if (entry.targetTab === 'meta') {
      const build = META_BUILDS.find((b) => b.id === entry.targetId);
      if (build) handleLoadMetaBuild(build);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-sign-ground text-sign-white">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenSearch={() => setSearchOpen(true)}
        activeEventCount={activeEventCount}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
      />

      <main
        className={
          activeTab === 'map'
            ? 'relative min-w-0 flex-1 overflow-hidden p-0 pb-[88px] md:pb-0'
            : 'min-w-0 flex-1 p-4 pb-[112px] sm:p-6 sm:pb-[112px] md:pb-10 lg:p-8'
        }
      >
        <div
          className={
            activeTab === 'map'
              ? 'h-full w-full'
              : activeTab === 'calculator' || activeTab === 'meta'
                ? 'mx-auto max-w-[1460px]'
                : activeTab === 'workbench' || activeTab === 'encyclopedia'
                  ? 'mx-auto max-w-7xl'
                  : 'mx-auto max-w-6xl'
          }
        >
          <Suspense
            fallback={
              <div className="py-12 text-center text-[14px] text-sign-dim">Loading…</div>
            }
          >
            {activeTab === 'discover' && (
              <DiscoverView
                onSelectTab={setActiveTab}
                onLoadMetaBuild={handleLoadMetaBuild}
                activeEventCount={activeEventCount}
              />
            )}

            {activeTab === 'calculator' && (
              <DpsCalculatorView
                preset={preset}
                onChangePreset={(next) => {
                  setPreset(next);
                  setActiveBuildName(null);
                  setActiveMetaBuild(null);
                }}
                activeBuildName={activeBuildName}
                activeMetaBuild={activeMetaBuild}
                loadSeq={loadSeq}
                equippedModRequest={equippedModRequest}
              />
            )}

            {activeTab === 'meta' && <MetaBuildsView onLoadInCalculator={handleLoadMetaBuild} />}

            {activeTab === 'workbench' && (
              <GearWorkbenchView initialTab="armor" onSimulateWeapon={handleSimulateWeapon} />
            )}

            {activeTab === 'map' && (
              <InteractiveMapView
                focusedMarkerId={focusedMapId}
                onTransfer={handleSearchNavigate}
              />
            )}

            {activeTab === 'encyclopedia' && (
              <EncyclopediaView
                subTab={encSubTab}
                onChangeSubTab={(t) => {
                  setEncSubTab(t);
                  setHighlightedEncId(null);
                }}
                highlightedId={highlightedEncId}
                onLocateOnMap={(poiId) => {
                  setFocusedMapId(poiId);
                  setActiveTab('map');
                }}
                onEquipModInDps={(mod, weaponSlot) => {
                  setEquippedModRequest({ mod, weaponSlot, seq: Date.now() });
                  setActiveTab('calculator');
                }}
                onSimulateWeapon={handleSimulateWeapon}
              />
            )}

            {activeTab === 'timers' && (
              <TimersView
                alertsEnabled={alertsEnabled}
                onChangeAlertsEnabled={setAlertsEnabled}
                personalTimers={personalTimers}
                onChangePersonalTimers={setPersonalTimers}
              />
            )}

            {activeTab === 'gardener' && (
              <GardenerView
                onShowOnMap={(id) => {
                  setFocusedMapId(id);
                  setActiveTab('map');
                }}
              />
            )}
          </Suspense>
        </div>
      </main>

      {searchOpen && (
        <Suspense fallback={null}>
          <GlobalSearchModal
            isOpen={searchOpen}
            onClose={() => setSearchOpen(false)}
            onNavigate={handleSearchNavigate}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
