import { biomechIcon, GameIcon } from '../../data/gameIcons';
import {
  FIGHT_UNITS,
  GARDENER_TOOLS as TOOLS,
  HOME_UNITS,
  type GardenerUnit as Unit,
} from '../../data/gardenerCatalog';
import rawBiomech from '../../data/biomechSpawns.json';
import { MAP_CATEGORIES } from '../../data/mapCatalog';

type IslandSpots = Record<string, { n: number; id: string }>;
const ISLES = (rawBiomech as unknown as { islesSummary: Record<string, IslandSpots> }).islesSummary;
const ISLANDS = ['Reefshadow Bay', 'Fragrant Cape', 'Misty Marsh', 'Falling Ember', 'Spring Valley'];
const pinColor = (key: string) => MAP_CATEGORIES.find((c) => c.key === key)?.color ?? '#a8a9a4';

const STEPS = [
  { title: 'Kill', line: 'A Biomechanical enemy drops a Part.', icon: <img src={biomechIcon('bio-digger')} alt="" width={44} height={44} /> },
  { title: 'Build', line: 'Construction Mode: place the Part’s facility.', icon: <GameIcon id="nav-workbench" size={38} /> },
  { title: 'Plant', line: 'Any seed on it. Water it.', icon: <GameIcon id="herbs-crops" size={38} /> },
  { title: 'Done', line: 'Fully grown, it works. A Digger digs ore.', icon: <GameIcon id="ore-iron-copper" size={38} /> },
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
    <div className="mx-auto max-w-[1160px] pb-16">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.015em] md:text-[34px]">
            Gardener
          </h1>
          <p className="mt-2 max-w-[54ch] text-[15px] text-sign-mute">
            Grow plants that mine, smelt and fight for you. Machine parts from enemies turn them into helpers.
          </p>
        </div>
        <span className="rounded-md border-2 border-line-gardener bg-sign-panel px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-line-gardener">
          100 Wild Crops · 7 Days · Only You
        </span>
      </header>

      <Heading>How it works</Heading>
      <ol className="relative grid gap-5 rounded-md border-2 border-line-gardener bg-sign-panel p-4 md:grid-cols-4 md:gap-4 md:p-5">
        <span
          aria-hidden
          className="absolute bottom-9 left-[34px] top-9 w-1 bg-line-gardener/40 md:bottom-auto md:left-9 md:right-[calc(25%-20px)] md:top-[38px] md:h-1 md:w-auto"
        />
        {STEPS.map((s, i) => (
          <li key={s.title} className="relative flex gap-4 md:block">
            <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-line-gardener text-[15px] font-extrabold text-sign-black">
              {i + 1}
            </span>
            <div className="md:mt-3">
              <div className="flex items-center gap-2 text-[17px] font-bold">
                {s.icon}
                {s.title}
              </div>
              <div className="mt-0.5 text-[13px] text-sign-mute">{s.line}</div>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-2 grid gap-x-10 lg:grid-cols-2">
        {/* Left Column: Digger Spawns, Wild Crops & Cautions */}
        <div>
          <Heading>Need ore? Get a Digger</Heading>
          <p className="mb-4 text-[14px] text-sign-mute">
            Diggers drop the part <span className="font-semibold text-sign-white">80%</span> of the time. Where they spawn on the Isles:
          </p>
          <ul className="space-y-2">
            {ISLANDS.map((isle) => {
              const s = digger[isle];
              const n = s?.n ?? 0;
              return (
                <li key={isle} className="flex items-center gap-3">
                  <span className="w-[118px] shrink-0 text-[14px] font-semibold md:w-[136px]">{isle}</span>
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

          <Heading>Plant anywhere</Heading>
          <dl className="grid grid-cols-3 gap-3">
            {[
              ['100', 'wild crops'],
              ['7', 'days each'],
              ['Only', 'you can pick'],
            ].map(([big, small]) => (
              <div key={small} className="rounded-md border-2 border-sign-seam bg-sign-panel px-3 py-4 text-center">
                <dt className="text-[26px] font-extrabold leading-none tracking-[-0.02em] md:text-[32px]">{big}</dt>
                <dd className="mt-2 text-[12px] font-semibold text-sign-mute">{small}</dd>
              </div>
            ))}
          </dl>

          <Heading>Don’t lose your stuff</Heading>
          <ul className="grid gap-2 sm:grid-cols-2">
            {CAUTIONS.map((c) => (
              <li key={c} className="rounded-md border-2 border-line-workbench bg-sign-panel p-3 text-[13px]">
                {c}
              </li>
            ))}
          </ul>
        </div>

        {/* Right Column: Helpers at Home & Fight */}
        <div>
          <Heading>Helpers at home</Heading>
          <ul>
            {HOME_UNITS.map((u) => (
              <UnitRow key={u.name} u={u} onShow={onShowOnMap} />
            ))}
          </ul>

          <Heading>Helpers in a fight</Heading>
          <ul>
            {FIGHT_UNITS.map((u) => (
              <UnitRow key={u.name} u={u} onShow={onShowOnMap} />
            ))}
          </ul>
          <p className="mt-2 text-[13px] text-sign-dim">
            * Only some versions of that enemy drop it. Carry these in the Portable Planter Box.
          </p>
        </div>
      </div>

      <div className="mt-2 grid gap-x-10 lg:grid-cols-2">
        <section>
          <Heading>Your tools</Heading>
          <dl>
            {TOOLS.map((t) => (
              <div key={t.name} className="flex flex-col gap-0.5 border-b border-sign-seam py-2.5 sm:flex-row sm:gap-4">
                <dt className="text-[14px] font-semibold sm:w-[190px] sm:shrink-0">{t.name}</dt>
                <dd className="text-[14px] text-sign-mute">{t.what}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <Heading>Isles of Abyss tips</Heading>
          <dl>
            {ISLE_TIPS.map((t) => (
              <div key={t.place} className="flex flex-col gap-0.5 border-b border-sign-seam py-2.5 sm:flex-row sm:gap-4">
                <dt className="text-[14px] font-semibold sm:w-[140px] sm:shrink-0">{t.place}</dt>
                <dd className="text-[14px] text-sign-mute">{t.tip}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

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
