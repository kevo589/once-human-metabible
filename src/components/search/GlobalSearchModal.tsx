import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { cn } from '../../utils/cn';
import { searchCompanion, type SearchEntry } from '../../utils/searchIndex';
import { NAV_LINES, RouteBullet } from '../layout/Sidebar';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (entry: SearchEntry) => void;
}

export function GlobalSearchModal({ isOpen, onClose, onNavigate }: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    if (isOpen) {
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  const results = useMemo(() => searchCompanion(query, 14), [query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [results]);

  useEffect(() => {
    itemRefs.current[selectedIndex]?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  if (!isOpen) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      const target = results[selectedIndex];
      if (target) {
        e.preventDefault();
        onNavigate(target);
        onClose();
      }
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search MetaBible"
      className="fixed inset-0 z-[1500] flex items-start justify-center bg-black/50 p-3 pt-14 backdrop-blur-[2px] sm:p-4 sm:pt-20"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-sign-seam bg-sign-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 border-b border-sign-seam px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-sign-white" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search weapons, builds, mods, deviations, POIs, Gardener parts, timers..."
            className="w-full bg-transparent text-[14px] text-sign-white placeholder:text-sign-dim outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-sign-seam p-1.5 text-sign-mute transition-colors hover:border-sign-white hover:text-sign-white"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-2 sm:max-h-96">
          {!query.trim() ? (
            <div className="px-3 py-8 text-center text-[13px] text-sign-dim">
              Try <span className="font-semibold text-sign-white">Last Valor</span>,{' '}
              <span className="font-semibold text-sign-white">Digger</span>,{' '}
              <span className="font-semibold text-sign-white">Polar Jelly</span>,{' '}
              <span className="font-semibold text-sign-white">Blackfell</span>, or{' '}
              <span className="font-semibold text-sign-white">Cargo Scramble</span>.
            </div>
          ) : results.length === 0 ? (
            <div className="px-3 py-8 text-center text-[13px] text-sign-dim">
              No matching entries found for “{query}”.
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((entry, idx) => {
                const selected = idx === selectedIndex;
                return (
                  <button
                    key={entry.id}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    type="button"
                    onMouseEnter={() => setSelectedIndex(idx)}
                    onClick={() => {
                      onNavigate(entry);
                      onClose();
                    }}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-md border-2 px-3 py-2 text-left transition-colors',
                      selected
                        ? 'border-sign-white bg-sign-raised'
                        : 'border-transparent hover:bg-sign-panel',
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <RouteBullet tab={entry.targetTab} size="sm" />
                      {entry.imageUrl && (
                        <img
                          src={entry.imageUrl}
                          alt=""
                          className="h-9 w-9 shrink-0 rounded-sm border border-sign-seam bg-sign-black object-contain p-0.5"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-sm border border-sign-seam bg-sign-black px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-sign-mute">
                            {entry.kind}
                          </span>
                          <span className="truncate text-[14px] font-semibold text-sign-white">
                            {entry.title}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-[12px] text-sign-mute">
                          {NAV_LINES[entry.targetTab].label} · {entry.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowRight
                      className={cn(
                        'h-4 w-4 shrink-0',
                        selected ? 'text-sign-white' : 'text-sign-dim',
                      )}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="hidden items-center justify-between border-t border-sign-seam px-4 py-2 text-[11px] text-sign-dim sm:flex">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span>7 transit lines indexed</span>
        </div>
      </div>
    </div>
  );
}
