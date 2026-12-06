import React from 'react';
import { Keyboard, Trash2 } from 'lucide-react';
import { CustomButtonConfig } from '../types/counter';
import { BUTTON_COLOR_THEMES } from '../utils/buttonParser';

interface CustomButtonStageProps {
  buttons: CustomButtonConfig[];
  selectedButtonId: string;
  flashingButtonId: string | null;
  onSelectButton: (id: string) => void;
  onTriggerButton: (button: CustomButtonConfig, direction?: 1 | -1) => void;
  onRemoveButton: (id: string) => void;
}

export const CustomButtonStage: React.FC<CustomButtonStageProps> = ({
  buttons,
  selectedButtonId,
  flashingButtonId,
  onSelectButton,
  onTriggerButton,
  onRemoveButton,
}) => {
  const getSizeClasses = (button: CustomButtonConfig) => {
    if (button.shape === 'circle') {
      switch (button.size) {
        case 'compact':
          return 'w-28 h-28 text-sm';
        case 'large':
          return 'w-44 h-44 text-lg';
        case 'jumbo':
          return 'w-56 h-56 text-xl';
        default:
          return 'w-36 h-36 text-base';
      }
    }

    const widthClass = button.shape === 'wide' ? 'w-full' : 'w-full sm:w-auto sm:min-w-[220px]';
    switch (button.size) {
      case 'compact':
        return `${widthClass} min-h-[52px] px-5 py-3 text-sm`;
      case 'large':
        return `${widthClass} min-h-[88px] px-8 py-5 text-lg`;
      case 'jumbo':
        return `${widthClass} min-h-[120px] px-10 py-7 text-xl`;
      default:
        return `${widthClass} min-h-[68px] px-7 py-4 text-base`;
    }
  };

  const getShapeClass = (shape: CustomButtonConfig['shape']) => {
    switch (shape) {
      case 'circle':
        return 'rounded-full';
      case 'square':
        return 'rounded-lg';
      case 'wide':
        return 'rounded-2xl';
      default:
        return 'rounded-2xl';
    }
  };

  return (
    <section
      aria-label="Custom Described Buttons"
      className="bg-white dark:bg-[#171A1E] border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-stone-900 dark:text-stone-100">
            Your Custom Button{buttons.length > 1 ? 's' : ''}
          </h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
            Tap directly or press the bound key/mouse trigger described below.
          </p>
        </div>
        {buttons.length > 1 && (
          <span className="text-xs text-stone-500 dark:text-stone-400 font-mono-tabular">
            {buttons.length} active
          </span>
        )}
      </div>

      <div
        className={`flex flex-wrap items-center ${
          buttons.length === 1 ? 'justify-center py-2' : 'justify-start gap-4'
        }`}
      >
        {buttons.map((btn) => {
          const theme = BUTTON_COLOR_THEMES[btn.color] || BUTTON_COLOR_THEMES.orange;
          const isFlashing = flashingButtonId === btn.id;
          const isSelected = selectedButtonId === btn.id;
          const stepLabel = btn.step > 0 ? `+${btn.step}` : `${btn.step}`;

          return (
            <div
              key={btn.id}
              className={`flex flex-col items-center gap-2.5 ${
                btn.shape === 'wide' || buttons.length === 1 ? 'w-full' : ''
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectButton(btn.id);
                  onTriggerButton(btn, 1);
                }}
                className={`relative flex flex-col items-center justify-center font-display font-semibold tracking-tight transition-all duration-150 select-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#171A1E] active:scale-[0.97] ${theme.bgClass} ${theme.hoverClass} ${theme.activeClass} ${theme.textClass} ${theme.ringClass} ${getSizeClasses(
                  btn
                )} ${getShapeClass(btn.shape)} ${
                  isFlashing ? 'scale-[0.96] brightness-110' : ''
                } ${
                  isSelected && buttons.length > 1
                    ? 'ring-2 ring-stone-900/30 dark:ring-white/40 ring-offset-2 dark:ring-offset-[#171A1E]'
                    : ''
                }`}
              >
                <span className="leading-tight text-center px-2">{btn.label}</span>
                <span className="mt-1 text-xs font-mono-tabular opacity-90">
                  {stepLabel}
                </span>
              </button>

              {/* Quiet unboxed metadata & edit/remove actions */}
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
                {btn.trigger ? (
                  <span className="inline-flex items-center gap-1 font-mono-tabular text-stone-700 dark:text-stone-300">
                    <Keyboard className="w-3 h-3" />
                    {btn.trigger.label}
                  </span>
                ) : (
                  <span>Tap button</span>
                )}

                {btn.decrementTrigger && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onTriggerButton(btn, -1)}
                      className="font-mono-tabular hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer"
                      title={`Subtract ${Math.abs(btn.step)}`}
                    >
                      {btn.decrementTrigger.label} (-{Math.abs(btn.step)})
                    </button>
                  </>
                )}

                {buttons.length > 1 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onSelectButton(btn.id)}
                      className={`hover:text-stone-900 dark:hover:text-stone-100 cursor-pointer ${
                        isSelected ? 'font-semibold text-stone-900 dark:text-stone-100 underline' : ''
                      }`}
                    >
                      {isSelected ? 'Editing' : 'Edit'}
                    </button>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onRemoveButton(btn.id)}
                      aria-label={`Remove ${btn.label}`}
                      className="inline-flex items-center gap-1 text-stone-500 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
