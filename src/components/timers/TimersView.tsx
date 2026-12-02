import { useEffect, useState } from 'react';
import { TIMER_EVENTS } from '../../data/buildsAndTimers';
import { GameIcon } from '../../data/gameIcons';
import { cn } from '../../utils/cn';
import { playMapAudioTone } from '../../utils/mapAudio';
import { formatCountdown, getTimerStatus } from '../../utils/timers';

export interface PersonalTimer {
  id: string;
  label: string;
  targetEpochMs: number;
  notified?: boolean;
}

interface TimersViewProps {
  alertsEnabled: boolean;
  onChangeAlertsEnabled: (next: boolean) => void;
  personalTimers: PersonalTimer[];
  onChangePersonalTimers: React.Dispatch<React.SetStateAction<PersonalTimer[]>>;
}

const QUICK_PRESETS: ReadonlyArray<{ label: string; minutes: number; tag: string }> = [
  { label: 'Starchrom Purification', minutes: 5, tag: '5m' },
  { label: 'Scorcher Smelt Queue', minutes: 15, tag: '15m' },
  { label: 'Brewing Barrel Batch', minutes: 20, tag: '20m' },
  { label: 'Wild Crops Expiry', minutes: 7 * 24 * 60, tag: '7d' },
];

export function TimersView({
  alertsEnabled,
  onChangeAlertsEnabled,
  personalTimers,
  onChangePersonalTimers,
}: TimersViewProps) {
  const [now, setNow] = useState(() => new Date());
  const [customLabel, setCustomLabel] = useState('');
  const [customMinutes, setCustomMinutes] = useState(30);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const toggleAlerts = async () => {
    const next = !alertsEnabled;
    if (next) {
      playMapAudioTone('ping');
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        try {
          await Notification.requestPermission();
        } catch {
          // Ignore blocked permission prompts
        }
      }
    }
    onChangeAlertsEnabled(next);
  };

  const addTimer = (rawLabel: string, rawMinutes: number) => {
    const mins = Math.max(1, Math.min(10_080, Math.round(rawMinutes) || 1));
    const label = rawLabel.trim() || `Territory Timer (${mins}m)`;
    onChangePersonalTimers((prev) => [
      { id: `pt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label, targetEpochMs: Date.now() + mins * 60_000 },
      ...prev,
    ]);
  };

  const handleAddPersonalTimer = (e: React.FormEvent) => {
    e.preventDefault();
    addTimer(customLabel, customMinutes);
    setCustomLabel('');
  };

  const permissionBlocked =
    alertsEnabled && typeof Notification !== 'undefined' && Notification.permission === 'denied';

  return (
    <div className="mx-auto max-w-[1080px] pb-16">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.015em] md:text-[34px]">
            Event &amp; Reset Timers
          </h1>
          <p className="mt-2 max-w-[58ch] text-[15px] text-sign-mute">
            Live schedules for Cargo Scramble, Public Crisis waves, Prime Wars, and server resets.
          </p>
        </div>

        <button
          type="button"
          onClick={toggleAlerts}
          aria-pressed={alertsEnabled}
          className={cn(
            'inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-full border px-4 text-[13px] font-semibold transition-colors sm:self-auto',
            alertsEnabled
              ? 'border-sleek-primary bg-sleek-primary text-sleek-on-primary'
              : 'border-sign-seam bg-sign-black text-sign-mute hover:border-sleek-primary hover:text-sign-white',
          )}
        >
          <GameIcon id="nav-timers" size={18} />
          {alertsEnabled ? 'Alerts On (Chime + Browser)' : 'Enable Alerts'}
        </button>
      </header>

      {permissionBlocked && (
        <p className="mt-4 rounded-md border-2 border-line-workbench p-3 text-[13px] text-sign-white">
          Browser notifications are blocked for this site — audio chimes will still play while MetaBible is open.
        </p>
      )}

      <h2 className="mb-4 mt-8 border-b-[3px] border-sign-white pb-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-sign-mute">
        Scheduled Events &amp; Resets
      </h2>

      <div className="grid gap-3 md:grid-cols-2">
        {TIMER_EVENTS.map((evt) => {
          const status = getTimerStatus(evt, now);
          return (
            <article
              key={evt.id}
              className={cn(
                'flex flex-col justify-between rounded-md border-2 bg-sign-panel p-4',
                status.isActive ? 'border-line-timers' : 'border-sign-seam',
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-sm border border-sign-seam px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-sign-mute">
                        {evt.category}
                      </span>
                      {status.isActive && (
                        <span className="rounded-sm bg-sign-white px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-sign-black">
                          Live
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-[16px] font-bold text-sign-white">{evt.name}</h3>
                  </div>

                  <div className="shrink-0 text-right">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.1em] text-sign-dim">
                      {status.isActive ? 'Ends in' : 'Starts in'}
                    </div>
                    <div className="mt-0.5 font-mono text-[20px] font-bold tabular-nums text-sign-white">
                      {formatCountdown(
                        status.isActive ? status.secondsRemainingActive : status.secondsUntilNext,
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-2 text-[13px] text-sign-mute">{evt.description}</p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-sign-seam pt-2.5 text-[12px] text-sign-dim">
                <span className="truncate">{evt.rewards.join(' · ')}</span>
                <span className="shrink-0 font-semibold text-sign-mute">
                  {status.isActive ? 'Started ' : 'Next '}
                  {status.nextStartDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      <h2 className="mb-4 mt-10 border-b-[3px] border-sign-white pb-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-sign-mute">
        Personal Timers
      </h2>

      <div className="rounded-md border-2 border-sign-seam bg-sign-panel p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-sign-dim">
            Quick start:
          </span>
          {QUICK_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => addTimer(p.label, p.minutes)}
              className="h-9 rounded-md border-2 border-sign-seam bg-sign-black px-3 text-[13px] font-semibold text-sign-mute transition-colors hover:border-sign-white hover:text-sign-white"
            >
              {p.label} · {p.tag}
            </button>
          ))}
        </div>

        <form onSubmit={handleAddPersonalTimer} className="mt-3 flex flex-wrap gap-2">
          <input
            type="text"
            value={customLabel}
            onChange={(e) => setCustomLabel(e.target.value)}
            placeholder="Label (e.g. Stardust Pump, Acid Batch, Falling Ember Crop)"
            aria-label="Personal timer label"
            className="h-10 min-w-[220px] flex-1 rounded-md border border-sign-seam bg-sign-raised px-3 text-[13px] text-sign-white placeholder:text-sign-dim"
          />
          <input
            type="number"
            min={1}
            max={10080}
            value={customMinutes}
            onChange={(e) => setCustomMinutes(Number(e.target.value))}
            aria-label="Duration in minutes"
            className="h-10 w-24 rounded-md border border-sign-seam bg-sign-raised px-3 text-[13px] tabular-nums text-sign-white"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-md border-2 border-sign-white bg-sign-black px-4 text-[14px] font-semibold text-sign-white transition-colors hover:bg-sign-white hover:text-sign-black"
          >
            + Start (min)
          </button>
        </form>

        {personalTimers.length > 0 && (
          <ul className="mt-4 divide-y divide-sign-seam border-t border-sign-seam">
            {personalTimers.map((pt) => {
              const remSec = Math.max(0, Math.ceil((pt.targetEpochMs - now.getTime()) / 1000));
              const done = remSec === 0;
              return (
                <li key={pt.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {done && (
                      <span className="rounded-sm bg-sign-white px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-[0.08em] text-sign-black">
                        Ready
                      </span>
                    )}
                    <span className="truncate text-[14px] font-semibold text-sign-white">{pt.label}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={cn(
                        'font-mono text-[14px] font-bold tabular-nums',
                        done ? 'text-sign-white' : 'text-sign-mute',
                      )}
                    >
                      {done ? '00:00:00' : formatCountdown(remSec)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onChangePersonalTimers((prev) => prev.filter((x) => x.id !== pt.id))}
                      aria-label={`Remove ${pt.label}`}
                      className="rounded-md border border-sign-seam px-2 py-1 text-[12px] font-semibold text-sign-mute transition-colors hover:border-sign-white hover:text-sign-white"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
