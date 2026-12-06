import React, { useState } from 'react';
import { Check, Copy, Plus, Trash2 } from 'lucide-react';
import { CountEvent, CounterSession } from '../types/counter';

interface CounterLogPanelProps {
  counters: CounterSession[];
  activeCounterId: string;
  events: CountEvent[];
  onSelectCounter: (id: string) => void;
  onCreateCounter: () => void;
  onDeleteCounter: (id: string) => void;
  onClearEvents: () => void;
}

export const CounterLogPanel: React.FC<CounterLogPanelProps> = ({
  counters,
  activeCounterId,
  events,
  onSelectCounter,
  onCreateCounter,
  onDeleteCounter,
  onClearEvents,
}) => {
  const [copied, setCopied] = useState(false);

  const counterEvents = events.filter((e) => e.counterId === activeCounterId);

  const handleCopySummary = () => {
    const active = counters.find((c) => c.id === activeCounterId);
    if (!active) return;

    const lines = [
      `${active.name}: ${active.count}${active.target ? ` / ${active.target}` : ''}`,
      ...counterEvents.slice(0, 20).map((ev) => {
        const time = new Date(ev.timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        });
        const sign = ev.delta > 0 ? `+${ev.delta}` : `${ev.delta}`;
        return `${time} | ${sign} -> ${ev.newValue} (${ev.source})`;
      }),
    ];

    navigator.clipboard?.writeText(lines.join('\n')).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <section
      aria-label="Counters and Activity Log"
      className="bg-white dark:bg-[#171A1E] border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6 space-y-6"
    >
      {/* Saved Counters List */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            Saved Counters
          </h2>
          <button
            type="button"
            onClick={onCreateCounter}
            className="inline-flex items-center gap-1 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-stone-100 hover:bg-stone-200 dark:bg-[#1E2228] dark:hover:bg-[#272C34] text-stone-900 dark:text-stone-100 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            New
          </button>
        </div>

        <div className="divide-y divide-stone-100 dark:divide-stone-800 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden">
          {counters.map((item) => {
            const isActive = item.id === activeCounterId;
            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors ${
                  isActive
                    ? 'bg-stone-50 dark:bg-[#1D2127]'
                    : 'bg-white dark:bg-[#171A1E] hover:bg-stone-50/70 dark:hover:bg-[#1B1E24]'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectCounter(item.id)}
                  className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 min-h-[40px] cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-stone-900 dark:text-stone-100 truncate">
                      {item.name}
                    </div>
                    <div className="text-xs text-stone-500 dark:text-stone-400 truncate">
                      {item.buttons[0]?.label || 'Count'}
                      {item.volumeEnabled ? ' · Volume Keys' : ''}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-base font-semibold text-stone-900 dark:text-stone-100 shrink-0">
                    {item.count}
                  </span>
                </button>

                {counters.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteCounter(item.id)}
                    aria-label={`Delete ${item.name}`}
                    className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-stone-400 hover:text-red-600 dark:hover:text-red-400 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Count Activity */}
      <div className="pt-5 border-t border-stone-200 dark:border-stone-800">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            Recent Presses
          </h3>
          <div className="flex items-center gap-2">
            {counterEvents.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="inline-flex items-center gap-1 min-h-[32px] px-2.5 py-1 rounded-md text-xs text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 cursor-pointer whitespace-nowrap"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClearEvents}
                  className="min-h-[32px] px-2 py-1 rounded-md text-xs text-stone-500 hover:text-red-600 dark:text-stone-400 dark:hover:text-red-400 cursor-pointer whitespace-nowrap"
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </div>

        {counterEvents.length === 0 ? (
          <p className="text-xs text-stone-500 dark:text-stone-400 py-4">
            No presses recorded yet for this counter. Press a volume button, your custom button, or a bound key to begin.
          </p>
        ) : (
          <div className="max-h-[240px] overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800/80 pr-1">
            {counterEvents.slice(0, 30).map((ev) => {
              const timeStr = new Date(ev.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              });
              return (
                <div
                  key={ev.id}
                  className="flex items-center justify-between gap-3 py-2 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`font-mono-tabular font-semibold w-9 shrink-0 ${
                        ev.delta > 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {ev.delta > 0 ? `+${ev.delta}` : ev.delta}
                    </span>
                    <span className="text-stone-700 dark:text-stone-300 truncate">
                      {ev.source}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 font-mono-tabular text-stone-500 dark:text-stone-400">
                    <span>{ev.newValue}</span>
                    <span>{timeStr}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
