import React, { useEffect, useState } from 'react';
import { Check, Keyboard, Plus, RotateCcw, X } from 'lucide-react';
import {
  ButtonColor,
  ButtonShape,
  ButtonSize,
  CustomButtonConfig,
  TriggerBinding,
} from '../types/counter';
import {
  BUTTON_COLOR_THEMES,
  formatKeyboardEventBinding,
  formatMouseBinding,
  parseButtonDescription,
} from '../utils/buttonParser';

interface DescribeButtonPanelProps {
  activeButton: CustomButtonConfig;
  onUpdateButton: (updated: CustomButtonConfig) => void;
  onAddButton: (created: CustomButtonConfig) => void;
  onEnableVolumeMode: () => void;
  onCaptureStateChange: (isCapturing: boolean) => void;
}

const EXAMPLE_DESCRIPTIONS = [
  'Big emerald button labeled Laps using Spacebar',
  'Huge red button called Mistakes that subtracts 1',
  'Round amber button for Coffee Cups',
  'Use W to add and S to subtract',
  'Wide cobalt button for Visitors by +5 using Enter',
];

export const DescribeButtonPanel: React.FC<DescribeButtonPanelProps> = ({
  activeButton,
  onUpdateButton,
  onAddButton,
  onEnableVolumeMode,
  onCaptureStateChange,
}) => {
  const [descriptionInput, setDescriptionInput] = useState(activeButton.description || '');
  const [captureTarget, setCaptureTarget] = useState<'increment' | 'decrement' | null>(null);
  const [appliedNotice, setAppliedNotice] = useState<string | null>(null);

  useEffect(() => {
    setDescriptionInput(activeButton.description || '');
  }, [activeButton.id, activeButton.description]);

  useEffect(() => {
    onCaptureStateChange(captureTarget !== null);
  }, [captureTarget, onCaptureStateChange]);

  useEffect(() => {
    if (!captureTarget) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setCaptureTarget(null);
        return;
      }

      const binding = formatKeyboardEventBinding(e);
      if (captureTarget === 'increment') {
        onUpdateButton({ ...activeButton, trigger: binding });
      } else {
        onUpdateButton({ ...activeButton, decrementTrigger: binding });
      }
      setCaptureTarget(null);
    };

    const handleMouseDown = (e: MouseEvent) => {
      // Allow clicking cancel button without capturing left click
      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-cancel-capture="true"]')) return;

      if (e.button === 0) return; // Ignore ordinary left click so UI remains usable; non-left mouse buttons bind directly
      e.preventDefault();
      e.stopPropagation();

      const binding = formatMouseBinding(e.button);
      if (captureTarget === 'increment') {
        onUpdateButton({ ...activeButton, trigger: binding });
      } else {
        onUpdateButton({ ...activeButton, decrementTrigger: binding });
      }
      setCaptureTarget(null);
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('mousedown', handleMouseDown, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
      window.removeEventListener('mousedown', handleMouseDown, { capture: true });
    };
  }, [captureTarget, activeButton, onUpdateButton]);

  const parsedPreview = descriptionInput.trim()
    ? parseButtonDescription(descriptionInput)
    : null;

  const showNotice = (msg: string) => {
    setAppliedNotice(msg);
    window.setTimeout(() => setAppliedNotice(null), 2200);
  };

  const applyDescription = (mode: 'update' | 'add', textOverride?: string) => {
    const raw = (textOverride ?? descriptionInput).trim();
    if (!raw) return;

    const parsed = parseButtonDescription(raw);
    if (parsed.enableVolumeMode) {
      onEnableVolumeMode();
    }

    if (mode === 'add') {
      const created: CustomButtonConfig = {
        id: `btn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        label: parsed.config.label || 'Count',
        description: raw,
        step: parsed.config.step ?? 1,
        color: parsed.config.color || 'cobalt',
        size: parsed.config.size || 'standard',
        shape: parsed.config.shape || 'rounded',
        trigger: parsed.config.trigger ?? null,
        decrementTrigger: parsed.config.decrementTrigger ?? null,
      };
      onAddButton(created);
      showNotice(`Added "${created.label}"`);
    } else {
      const updated: CustomButtonConfig = {
        ...activeButton,
        description: raw,
        label: parsed.config.label || activeButton.label,
        step: parsed.config.step ?? activeButton.step,
        color: parsed.config.color || activeButton.color,
        size: parsed.config.size || activeButton.size,
        shape: parsed.config.shape || activeButton.shape,
        trigger:
          parsed.config.trigger !== undefined ? parsed.config.trigger : activeButton.trigger,
        decrementTrigger:
          parsed.config.decrementTrigger !== undefined
            ? parsed.config.decrementTrigger
            : activeButton.decrementTrigger,
      };
      onUpdateButton(updated);
      showNotice(`Updated "${updated.label}"`);
    }
  };

  const setBinding = (target: 'increment' | 'decrement', binding: TriggerBinding | null) => {
    if (target === 'increment') {
      onUpdateButton({ ...activeButton, trigger: binding });
    } else {
      onUpdateButton({ ...activeButton, decrementTrigger: binding });
    }
  };

  return (
    <section
      aria-label="Describe Your Button"
      className="bg-white dark:bg-[#171A1E] border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3 mb-2">
        <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100">
          Describe Your Button
        </h2>
        {appliedNotice && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <Check className="w-3.5 h-3.5" />
            {appliedNotice}
          </span>
        )}
      </div>

      <p className="text-xs text-stone-500 dark:text-stone-400 mb-4 leading-relaxed">
        Type any button style, label, step, or key (e.g., color, size, shape, label, or key like Spacebar, Enter, W/S, Volume Up, Right Click).
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyDescription('update');
        }}
        className="space-y-3"
      >
        <label htmlFor="button-description-input" className="sr-only">
          Describe your button or key trigger
        </label>
        <textarea
          id="button-description-input"
          rows={2}
          value={descriptionInput}
          onChange={(e) => setDescriptionInput(e.target.value)}
          placeholder='e.g. "A big green button labeled Laps triggered by Spacebar"'
          className="w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#111316] px-3.5 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
        />

        {parsedPreview && parsedPreview.summaryNotes.length > 0 && (
          <p className="text-xs text-stone-600 dark:text-stone-400">
            Detected: {parsedPreview.summaryNotes.join(' · ')}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="submit"
            disabled={!descriptionInput.trim()}
            className="min-h-[42px] px-4 py-2 rounded-lg text-xs font-semibold bg-stone-900 text-white hover:bg-stone-800 disabled:opacity-40 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Apply to Button
          </button>

          <button
            type="button"
            disabled={!descriptionInput.trim()}
            onClick={() => applyDescription('add')}
            className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 py-2 rounded-lg text-xs font-medium border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add as New Button
          </button>
        </div>
      </form>

      {/* Clickable Description Examples */}
      <div className="mt-4">
        <span className="block text-xs text-stone-500 dark:text-stone-400 mb-2">
          Try a description
        </span>
        <div className="flex flex-wrap gap-1.5">
          {EXAMPLE_DESCRIPTIONS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                setDescriptionInput(example);
                applyDescription('update', example);
              }}
              className="text-left text-xs px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 dark:bg-[#1E2228] dark:hover:bg-[#272C34] text-stone-700 dark:text-stone-300 transition-colors cursor-pointer"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Direct Fine-Tuning & Key Capture */}
      <div className="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="custom-btn-label"
              className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1.5"
            >
              Button Label
            </label>
            <input
              id="custom-btn-label"
              type="text"
              maxLength={32}
              value={activeButton.label}
              onChange={(e) =>
                onUpdateButton({ ...activeButton, label: e.target.value || 'Count' })
              }
              className="w-full min-h-[40px] rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#111316] px-3 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>

          <div>
            <label
              htmlFor="custom-btn-step"
              className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1.5"
            >
              Count Step
            </label>
            <input
              id="custom-btn-step"
              type="number"
              value={activeButton.step}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed) && parsed !== 0) {
                  onUpdateButton({ ...activeButton, step: parsed });
                }
              }}
              className="w-full min-h-[40px] rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#111316] px-3 text-sm font-mono-tabular text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
            />
          </div>
        </div>

        {/* Color Picker */}
        <div>
          <span className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-2">
            Button Color
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {(Object.keys(BUTTON_COLOR_THEMES) as ButtonColor[]).map((colorKey) => {
              const theme = BUTTON_COLOR_THEMES[colorKey];
              const isSelected = activeButton.color === colorKey;
              return (
                <button
                  key={colorKey}
                  type="button"
                  aria-label={theme.name}
                  title={theme.name}
                  onClick={() => onUpdateButton({ ...activeButton, color: colorKey })}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center transition-transform cursor-pointer ${theme.swatchClass} ${
                    isSelected
                      ? 'ring-2 ring-stone-900 dark:ring-white ring-offset-2 dark:ring-offset-[#171A1E] scale-105'
                      : 'opacity-85 hover:opacity-100'
                  }`}
                >
                  {isSelected && <Check className="w-4 h-4 text-white mix-blend-difference" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Size & Shape */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1.5">
              Size
            </span>
            <div className="grid grid-cols-4 gap-1 bg-stone-100 dark:bg-[#111316] p-1 rounded-lg">
              {(['compact', 'standard', 'large', 'jumbo'] as ButtonSize[]).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onUpdateButton({ ...activeButton, size: sz })}
                  className={`min-h-[34px] px-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer truncate ${
                    activeButton.size === sz
                      ? 'bg-white dark:bg-[#252A31] text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {sz === 'standard' ? 'Med' : sz}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-stone-600 dark:text-stone-400 mb-1.5">
              Shape
            </span>
            <div className="grid grid-cols-4 gap-1 bg-stone-100 dark:bg-[#111316] p-1 rounded-lg">
              {(['rounded', 'wide', 'square', 'circle'] as ButtonShape[]).map((sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => onUpdateButton({ ...activeButton, shape: sh })}
                  className={`min-h-[34px] px-1.5 text-xs font-medium rounded-md capitalize transition-colors cursor-pointer truncate ${
                    activeButton.shape === sh
                      ? 'bg-white dark:bg-[#252A31] text-stone-900 dark:text-stone-100 shadow-xs'
                      : 'text-stone-600 dark:text-stone-400'
                  }`}
                >
                  {sh}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Key / Mouse Trigger Capture */}
        <div className="space-y-2.5 pt-1">
          <span className="block text-xs font-medium text-stone-600 dark:text-stone-400">
            Keyboard or Mouse Trigger
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* Primary / Increment Trigger */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCaptureTarget(captureTarget === 'increment' ? null : 'increment')
                }
                data-cancel-capture={captureTarget === 'increment' ? 'true' : undefined}
                className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  captureTarget === 'increment'
                    ? 'border-orange-600 bg-orange-50 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500'
                    : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#111316] text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-[#1D2127]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <Keyboard className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {captureTarget === 'increment'
                      ? 'Press any key or right-click...'
                      : activeButton.trigger
                      ? `Key: ${activeButton.trigger.label}`
                      : 'Bind Key / Mouse'}
                  </span>
                </span>
              </button>
              {activeButton.trigger && (
                <button
                  type="button"
                  onClick={() => setBinding('increment', null)}
                  aria-label="Clear primary key trigger"
                  className="min-h-[42px] min-w-[42px] rounded-lg border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Optional Decrement Trigger */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCaptureTarget(captureTarget === 'decrement' ? null : 'decrement')
                }
                data-cancel-capture={captureTarget === 'decrement' ? 'true' : undefined}
                className={`flex-1 min-h-[42px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  captureTarget === 'decrement'
                    ? 'border-orange-600 bg-orange-50 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500'
                    : 'border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-[#111316] text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-[#1D2127]'
                }`}
              >
                <span className="inline-flex items-center gap-1.5 truncate">
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {captureTarget === 'decrement'
                      ? 'Press opposite key...'
                      : activeButton.decrementTrigger
                      ? `Undo Key: ${activeButton.decrementTrigger.label}`
                      : 'Bind Subtract Key'}
                  </span>
                </span>
              </button>
              {activeButton.decrementTrigger && (
                <button
                  type="button"
                  onClick={() => setBinding('decrement', null)}
                  aria-label="Clear subtract key trigger"
                  className="min-h-[42px] min-w-[42px] rounded-lg border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-xs text-stone-500 dark:text-stone-400 mr-1">Quick bind:</span>
            {[
              { type: 'key' as const, code: 'Space', label: 'Spacebar' },
              { type: 'key' as const, code: 'Enter', label: 'Enter' },
              { type: 'key' as const, code: 'ArrowUp', label: 'Arrow Up' },
              { type: 'mouse' as const, code: 'MouseRight', label: 'Right Click' },
              { type: 'wheel' as const, code: 'WheelUp', label: 'Scroll Up' },
            ].map((quick) => {
              const active = activeButton.trigger?.code === quick.code;
              return (
                <button
                  key={quick.code}
                  type="button"
                  onClick={() => setBinding('increment', quick)}
                  className={`min-h-[32px] px-2.5 py-1 rounded-md text-xs font-mono-tabular transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-[#1E2228] dark:text-stone-300 dark:hover:bg-[#272C34]'
                  }`}
                >
                  {quick.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
