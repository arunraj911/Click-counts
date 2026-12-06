import React from 'react';
import { Minus, Plus, Smartphone, Volume2 } from 'lucide-react';

interface VolumeRockerProps {
  enabled: boolean;
  onToggleEnabled: () => void;
  step: number;
  onChangeStep: (step: number) => void;
  mediaBridgeEnabled: boolean;
  onToggleMediaBridge: () => void;
  activeFlash: 'up' | 'down' | null;
  onStep: (delta: number, source: string) => void;
}

export const VolumeRocker: React.FC<VolumeRockerProps> = ({
  enabled,
  onToggleEnabled,
  step,
  onChangeStep,
  mediaBridgeEnabled,
  onToggleMediaBridge,
  activeFlash,
  onStep,
}) => {
  return (
    <section
      aria-label="Volume Button Controls"
      className="bg-white dark:bg-[#171A1E] border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Volume2 className="w-4 h-4 text-stone-500 dark:text-stone-400 shrink-0" />
          <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            Volume Button Rocker
          </h2>
        </div>

        <button
          type="button"
          onClick={onToggleEnabled}
          aria-pressed={enabled}
          className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 ${
            enabled
              ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
              : 'bg-stone-100 text-stone-600 hover:text-stone-900 dark:bg-stone-800 dark:text-stone-400 dark:hover:text-stone-100'
          }`}
        >
          {enabled ? 'Hardware Keys Active' : 'Hardware Keys Paused'}
        </button>
      </div>

      {/* Physical Hardware-Inspired Rocker */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onStep(step, 'Volume Up')}
          className={`group relative flex items-center justify-between min-h-[64px] px-4 py-3 rounded-xl border transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 active:scale-[0.98] ${
            activeFlash === 'up'
              ? 'bg-orange-600 text-white border-orange-600 dark:bg-orange-500 dark:text-stone-950 dark:border-orange-500 scale-[0.98]'
              : 'bg-stone-50 hover:bg-stone-100 dark:bg-[#1E2228] dark:hover:bg-[#252A31] text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-700'
          }`}
        >
          <div className="flex flex-col items-start text-left">
            <span className="text-sm font-semibold">Volume Up</span>
            <span
              className={`text-xs font-mono-tabular ${
                activeFlash === 'up'
                  ? 'text-white/90 dark:text-stone-900'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              +{step}
            </span>
          </div>
          <span
            className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
              activeFlash === 'up'
                ? 'border-white/30 bg-white/15 dark:border-stone-900/20'
                : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#171A1E]'
            }`}
          >
            <Plus className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onStep(-step, 'Volume Down')}
          className={`group relative flex items-center justify-between min-h-[64px] px-4 py-3 rounded-xl border transition-all duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 active:scale-[0.98] ${
            activeFlash === 'down'
              ? 'bg-stone-900 text-white border-stone-900 dark:bg-stone-100 dark:text-stone-950 dark:border-stone-100 scale-[0.98]'
              : 'bg-stone-50 hover:bg-stone-100 dark:bg-[#1E2228] dark:hover:bg-[#252A31] text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-700'
          }`}
        >
          <div className="flex flex-col items-start text-left">
            <span className="text-sm font-semibold">Volume Down</span>
            <span
              className={`text-xs font-mono-tabular ${
                activeFlash === 'down'
                  ? 'text-white/80 dark:text-stone-700'
                  : 'text-stone-500 dark:text-stone-400'
              }`}
            >
              -{step}
            </span>
          </div>
          <span
            className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
              activeFlash === 'down'
                ? 'border-white/25 bg-white/10 dark:border-stone-900/20'
                : 'border-stone-200 dark:border-stone-700 bg-white dark:bg-[#171A1E]'
            }`}
          >
            <Minus className="w-4 h-4" />
          </span>
        </button>
      </div>

      {/* Volume Step & Hardware Bridge Controls */}
      <div className="mt-4 pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs text-stone-500 dark:text-stone-400">Volume step</span>
          <div className="flex items-center gap-1 bg-stone-100 dark:bg-[#111316] p-1 rounded-lg">
            {[1, 5, 10].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => onChangeStep(val)}
                className={`min-h-[32px] px-2.5 text-xs font-mono-tabular font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  step === val
                    ? 'bg-white dark:bg-[#252A31] text-stone-900 dark:text-stone-100 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
                }`}
              >
                ±{val}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleMediaBridge}
          aria-pressed={mediaBridgeEnabled}
          title="Keeps a silent media session active so Bluetooth & headset media/volume controls can increment the counter"
          className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            mediaBridgeEnabled
              ? 'border-orange-600/40 bg-orange-50 text-orange-800 dark:bg-orange-500/10 dark:text-orange-300 dark:border-orange-500/30'
              : 'border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>{mediaBridgeEnabled ? 'Media Bridge On' : 'Enable Media Bridge'}</span>
        </button>
      </div>

      <p className="mt-2.5 text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
        Listens for hardware <span className="font-mono-tabular">AudioVolumeUp</span> /{' '}
        <span className="font-mono-tabular">AudioVolumeDown</span> keys and Bluetooth clickers. If your phone OS locks physical volume keys to system volume, tap the rocker above or turn on Media Bridge for headset controls.
      </p>
    </section>
  );
};
