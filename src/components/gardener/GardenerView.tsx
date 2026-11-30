import { biomechIcon, GameIcon } from '../../data/gameIcons';
import rawBiomech from '../../data/biomechSpawns.json';
import { MAP_CATEGORIES } from '../../data/mapCatalog';

type IslandSpots = Record<string, { n: number; id: string }>;
const ISLES = (rawBiomech as unknown as { islesSummary: Record<string, IslandSpots> }).islesSummary;
const ISLANDS = ['Reefshadow Bay', 'Fragrant Cape', 'Misty Marsh', 'Falling Ember', 'Spring Valley'];
const pinColor = (key: string) => MAP_CATEGORIES.find((c) => c.key === key)?.color ?? '#a8a9a4';

interface Unit {
  key: string; // map category key; '' when the map does not track its drop
  name: string;
  role: string;
  does: string;
  from: string;
  drop: string;
  icon: string; // icon file key in public/assets/images/biomech
}

// Effects from the 3.0.6 patch notes (16 Sep 2026) and OH-Hub (3.1.2); drop odds from TH.GL.
const HOME_UNITS: Unit[] = [
  { key: 'bio-digger', icon: 'bio-digger', name: 'Digger', role: 'Mine', does: 'Mines ore where you place it.', from: 'Digger, Forged Digger', drop: '80%' },
  { key: 'bio-scorcher', icon: 'bio-scorcher', name: 'Scorcher', role: 'Smelt', does: 'A living furnace. Smelts 3 at a time.', from: 'The Scorcher (elite)', drop: '80%' },
  { key: 'bio-morphic', icon: 'bio-morphic', name: 'Morphic', role: 'Farm', does: 'Grows seeds and crops by itself.', from: 'Dream Zone Trace Box', drop: '80%' },
];
const FIGHT_UNITS: Unit[] = [
  { key: 'bio-agent', icon: 'bio-agent', name: 'Agent', role: 'Attack', does: 'Shoots the nearest enemy. More Agents hit harder.', from: 'Agent', drop: '100%*' },
  { key: 'bio-balloon', icon: 'bio-balloon', name: 'Balloon', role: 'Taunt', does: 'Pulls enemies in, then explodes.', from: 'Senior Employee', drop: '100%*' },
  { key: 'bio-watcher', icon: 'bio-watcher', name: 'Watcher', role: 'Stop', does: 'Turns one enemy to stone.', from: 'Watcher', drop: '100%*' },
  { key: 'bio-rainfall', icon: 'bio-rainfall', name: 'Rainfall Reaper', role: 'Buff', does: 'Boosts your Status damage.', from: 'Rainfall Reaper (elite)', drop: '50%*' },
  { key: '', icon: 'bio-flare', name: 'Flare Bulbfly', role: 'Buff', does: 'Boosts your Weapon damage.', from: 'Flare Bulbfly', drop: '?' },
  { key: 'bio-portal', icon: 'bio-portal', name: 'Portal', role: 'Move', does: 'Shoot it to teleport to it.', from: 'Portal', drop: '100%' },
];

const STEPS = [
  { title: 'Kill', line: 'A Biomechanical enemy drops a Part.', icon: <img src={biomechIcon('bio-digger')} alt="" width={44} height={44} /> },
  { title: 'Build', line: 'Construction Mode: place the Part’s facility.', icon: <GameIcon id="nav-workbench" size={38} /> },
  { title: 'Plant', line: 'Any seed on it. Water it.', icon: <GameIcon id="herbs-crops" size={38} /> },
  { title: 'Done', line: 'Fully grown, it works. A Digger digs ore.', icon: <GameIcon id="ore-iron-copper" size={38} /> },
];

const TOOLS = [
  { name: 'Environment Detector', what: 'Hold it to see how rich the soil is.' },
  { name: 'Portable Planter Box', what: 'Carries fight units. Wears out, and its plants go with it.' },
  { name: 'Greenhouse Core', what: 'Light and water for planters. Needs 15W.' },
  { name: 'Seed Box', what: 'Leave ripe fruit in it for extra seeds.' },
  { name: 'Soil Solution', what: '+10 soil fertility. 2 Fertilizer, 5 Spoiled Food, 3 Purified Water.' },
];

const CAUTIONS = [
  'The Disassembly Bench can scrap your Parts. Keep them in storage.',
  'When the Planter Box breaks, the plants inside are lost.',
  'Placing your territory on top of wild crops destroys them.',
  'Barren ground drains Sanity. Fertile ground restores it.',
];

const ISLE_TIPS = [
  { place: 'Spring Valley', tip: 'Time Rain makes crops grow faster. You also get hungry and thirsty faster.' },
  { place: 'In the rain', tip: 'Bottled Raindrops feed your water and farm facilities.' },
  { place: 'Phase II', tip: 'Beat the Drifting Greenhouse boss and Deviated plants come back.' },
  { place: 'Sunken Lord', tip: 'Drops the Duet Deviation, which changes your territory’s weather.' },
];

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mb-4 mt-12 border-b-[3px] border-sign-white pb-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-sign-mute">
      {children}
    </h2>
  );
}

function MapButton({ id, label, onShow, missing = 'Not on map' }: { id?: string; label: string; onShow: (id: string) => void; missing?: string }) {
  if (!id) return <span className="shrink-0 text-right text-[13px] text-sign-dim">{missing}</span>;
  return (
    <button
      type="button"
      onClick={() => onShow(id)}
      aria-label={label}
      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border-2 border-sign-seam px-3 text-[13px] font-semibold text-sign-mute transition-colors hover:border-sign-white hover:text-sign-white"
    >
      <GameIcon id="nav-map" size={16} /> Map
    </button>
  );
}

function UnitRow({ u, onShow }: { u: Unit; onShow: (id: string) => void }) {
  const spots = u.key ? ISLES[u.key] : undefined;
  const total = spots ? Object.values(spots).reduce((a, s) => a + s.n, 0) : 0;
  const best = spots ? Object.values(spots).sort((a, b) => b.n - a.n)[0] : undefined;
  return (
    <li className="flex items-center gap-3 border-b border-sign-seam py-3">
      <span
        aria-hidden
        className="grid h-14 w-14 shrink-0 place-items-center rounded-full border-[3px] bg-sign-black"
        style={{ borderColor: u.key ? pinColor(u.key) : '#8a8b87' }}
      >
        <img src={biomechIcon(u.icon)} alt="" width={46} height={46} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-[15px] font-semibold">{u.name}</span>
          <span className="rounded-sm border border-sign-seam px-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-sign-mute">
            {u.role}
          </span>
        </div>
        <div className="mt-0.5 text-[14px] text-sign-mute">{u.does}</div>
        <div className="mt-1 text-[13px] text-sign-dim">
          From {u.from} · <span className="font-semibold text-sign-white">{u.drop}</span>
          {total > 0 && <> · {total} on the Isles</>}
        </div>
      </div>
      <MapButton id={best?.id} label={`Show ${u.name} part spawns on the map`} onShow={onShow} missing={u.key ? 'Not on the Isles' : 'Not on map'} />
    </li>
  );
}

export function GardenerView({ onShowOnMap }: { onShowOnMap: (markerId: string) => void }) {
  const digger = ISLES['bio-digger'] ?? {};
  const maxDig = Math.max(...Object.values(digger).map((s) => s.n), 1);

  return (
    <div className="mx-auto max-w-[960px] pb-16">
      <header>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.015em] md:text-[34px]">Gardener</h1>
        <p className="mt-2 max-w-[52ch] text-[16px] text-sign-mute">
          Grow plants that mine, smelt and fight for you. Machine parts from enemies turn them into helpers.
        </p>
      </header>

      <Heading>How it works</Heading>
      <ol className="relative grid gap-6 md:grid-cols-4 md:gap-4">
        <span aria-hidden className="absolute bottom-5 left-[18px] top-5 w-1 bg-line-gardener md:bottom-auto md:left-5 md:right-[calc(25%-24px)] md:top-[18px] md:h-1 md:w-auto" />
        {STEPS.map((s, i) => (
          <li key={s.title} className="relative flex gap-4 md:block">
            <span className="relative grid h-10 w-10 shrink-0 place-items-center rounded-full border-[3px] border-line-gardener bg-sign-black text-[16px] font-extrabold">
              {i + 1}
            </span>
            <div className="md:mt-3">
              <div className="flex items-center gap-2.5 text-[18px] font-bold">
                {s.icon}
                {s.title}
              </div>
              <div className="mt-0.5 text-[14px] text-sign-mute">{s.line}</div>
            </div>
          </li>
        ))}
      </ol>

      <Heading>Need ore? Get a Digger</Heading>
      <p className="mb-4 text-[15px] text-sign-mute">
        Diggers drop the part <span className="font-semibold text-sign-white">80%</span> of the time. Where they spawn on the Isles:
      </p>
      <ul className="space-y-2">
        {ISLANDS.map((isle) => {
          const s = digger[isle];
          const n = s?.n ?? 0;
          return (
            <li key={isle} className="flex items-center gap-3">
              <span className="w-[118px] shrink-0 text-[14px] font-semibold md:w-[140px]">{isle}</span>
              <span className="relative h-7 flex-1 overflow-hidden rounded-sm bg-sign-panel">
                <span
                  className="absolute inset-y-0 left-0 rounded-sm"
                  style={{ width: `${(n / maxDig) * 100}%`, backgroundColor: pinColor('bio-digger') }}
                />
              </span>
              <span className="w-9 shrink-0 text-right text-[15px] font-bold tabular-nums">{n}</span>
              <MapButton id={s?.id} label={`Show Diggers on ${isle} on the map`} onShow={onShowOnMap} />
            </li>
          );
        })}
      </ul>

      <div className="mt-2 grid gap-x-10 md:grid-cols-2">
        <section>
          <Heading>Helpers at home</Heading>
          <ul>
            {HOME_UNITS.map((u) => (
              <UnitRow key={u.name} u={u} onShow={onShowOnMap} />
            ))}
          </ul>
        </section>
        <section>
          <Heading>Helpers in a fight</Heading>
          <ul>
            {FIGHT_UNITS.map((u) => (
              <UnitRow key={u.name} u={u} onShow={onShowOnMap} />
            ))}
          </ul>
          <p className="mt-2 text-[13px] text-sign-dim">
            * Only some versions of that enemy drop it. Carry these in the Portable Planter Box.
          </p>
        </section>
      </div>

      <Heading>Plant anywhere</Heading>
      <dl className="grid grid-cols-3 gap-3">
        {[
          ['100', 'wild crops'],
          ['7', 'days each'],
          ['Only', 'you can pick'],
        ].map(([big, small]) => (
          <div key={small} className="rounded-md border-2 border-sign-seam bg-sign-panel px-3 py-4 text-center">
            <dt className="text-[28px] font-extrabold leading-none tracking-[-0.02em] md:text-[34px]">{big}</dt>
            <dd className="mt-2 text-[13px] font-semibold text-sign-mute">{small}</dd>
          </div>
        ))}
      </dl>

      <Heading>Your tools</Heading>
      <dl>
        {TOOLS.map((t) => (
          <div key={t.name} className="flex flex-col gap-0.5 border-b border-sign-seam py-2.5 sm:flex-row sm:gap-4">
            <dt className="text-[14px] font-semibold sm:w-[200px] sm:shrink-0">{t.name}</dt>
            <dd className="text-[14px] text-sign-mute">{t.what}</dd>
          </div>
        ))}
      </dl>

      <Heading>Don’t lose your stuff</Heading>
      <ul className="grid gap-2 sm:grid-cols-2">
        {CAUTIONS.map((c) => (
          <li key={c} className="rounded-md border-2 border-line-workbench p-3 text-[14px]">
            {c}
          </li>
        ))}
      </ul>

      <Heading>Isles of Abyss tips</Heading>
      <dl>
        {ISLE_TIPS.map((t) => (
          <div key={t.place} className="flex flex-col gap-0.5 border-b border-sign-seam py-2.5 sm:flex-row sm:gap-4">
            <dt className="text-[14px] font-semibold sm:w-[200px] sm:shrink-0">{t.place}</dt>
            <dd className="text-[14px] text-sign-mute">{t.tip}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-10 flex flex-wrap items-center gap-x-1 text-[12px] text-sign-dim">
        Sources:
        <a className="underline underline-offset-2 hover:text-sign-white" href="https://www.oncehuman.game/news/update/20261009/40780_1314019.html" target="_blank" rel="noopener">3.0.6 patch notes</a>·
        <a className="underline underline-offset-2 hover:text-sign-white" href="https://www.oncehuman.game/news/devBlog/20261016/40781_1316818.html" target="_blank" rel="noopener">Isles of Abyss dev blog</a>·
        <a className="underline underline-offset-2 hover:text-sign-white" href="https://oh-hub.com/wiki/once-human-gardener-class-guide" target="_blank" rel="noopener">OH-Hub</a>·
        <a className="underline underline-offset-2 hover:text-sign-white" href="https://oncehuman.th.gl" target="_blank" rel="noopener">TH.GL spawns &amp; drops</a>
      </p>
    </div>
  );
}
