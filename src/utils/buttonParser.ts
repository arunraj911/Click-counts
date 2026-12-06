import {
  ButtonColor,
  ButtonShape,
  ButtonSize,
  CustomButtonConfig,
  TriggerBinding,
} from '../types/counter';

export interface ColorThemeSpec {
  name: string;
  bgClass: string;
  hoverClass: string;
  activeClass: string;
  textClass: string;
  ringClass: string;
  swatchClass: string;
}

export const BUTTON_COLOR_THEMES: Record<ButtonColor, ColorThemeSpec> = {
  orange: {
    name: 'Signal Orange',
    bgClass: 'bg-orange-600 dark:bg-orange-500',
    hoverClass: 'hover:bg-orange-700 dark:hover:bg-orange-400',
    activeClass: 'active:bg-orange-800',
    textClass: 'text-white dark:text-stone-950',
    ringClass: 'focus-visible:ring-orange-500',
    swatchClass: 'bg-orange-600',
  },
  emerald: {
    name: 'Emerald',
    bgClass: 'bg-emerald-600 dark:bg-emerald-500',
    hoverClass: 'hover:bg-emerald-700 dark:hover:bg-emerald-400',
    activeClass: 'active:bg-emerald-800',
    textClass: 'text-white dark:text-stone-950',
    ringClass: 'focus-visible:ring-emerald-500',
    swatchClass: 'bg-emerald-600',
  },
  crimson: {
    name: 'Crimson Red',
    bgClass: 'bg-red-600 dark:bg-red-500',
    hoverClass: 'hover:bg-red-700 dark:hover:bg-red-400',
    activeClass: 'active:bg-red-800',
    textClass: 'text-white',
    ringClass: 'focus-visible:ring-red-500',
    swatchClass: 'bg-red-600',
  },
  cobalt: {
    name: 'Cobalt Blue',
    bgClass: 'bg-blue-600 dark:bg-blue-500',
    hoverClass: 'hover:bg-blue-700 dark:hover:bg-blue-400',
    activeClass: 'active:bg-blue-800',
    textClass: 'text-white',
    ringClass: 'focus-visible:ring-blue-500',
    swatchClass: 'bg-blue-600',
  },
  amber: {
    name: 'Amber Gold',
    bgClass: 'bg-amber-400 dark:bg-amber-400',
    hoverClass: 'hover:bg-amber-500 dark:hover:bg-amber-300',
    activeClass: 'active:bg-amber-600',
    textClass: 'text-stone-950',
    ringClass: 'focus-visible:ring-amber-500',
    swatchClass: 'bg-amber-400',
  },
  violet: {
    name: 'Violet',
    bgClass: 'bg-violet-600 dark:bg-violet-500',
    hoverClass: 'hover:bg-violet-700 dark:hover:bg-violet-400',
    activeClass: 'active:bg-violet-800',
    textClass: 'text-white',
    ringClass: 'focus-visible:ring-violet-500',
    swatchClass: 'bg-violet-600',
  },
  teal: {
    name: 'Teal',
    bgClass: 'bg-teal-600 dark:bg-teal-500',
    hoverClass: 'hover:bg-teal-700 dark:hover:bg-teal-400',
    activeClass: 'active:bg-teal-800',
    textClass: 'text-white dark:text-stone-950',
    ringClass: 'focus-visible:ring-teal-500',
    swatchClass: 'bg-teal-600',
  },
  slate: {
    name: 'Graphite',
    bgClass: 'bg-stone-900 dark:bg-stone-100',
    hoverClass: 'hover:bg-stone-800 dark:hover:bg-white',
    activeClass: 'active:bg-stone-950',
    textClass: 'text-white dark:text-stone-950',
    ringClass: 'focus-visible:ring-stone-500',
    swatchClass: 'bg-stone-900 dark:bg-stone-200',
  },
};

export interface ParsedButtonResult {
  config: Partial<CustomButtonConfig>;
  enableVolumeMode?: boolean;
  summaryNotes: string[];
}

const COLOR_KEYWORDS: Array<{ keywords: string[]; color: ButtonColor }> = [
  { keywords: ['red', 'crimson', 'scarlet', 'ruby', 'coral', 'danger'], color: 'crimson' },
  { keywords: ['green', 'emerald', 'mint', 'lime', 'forest'], color: 'emerald' },
  { keywords: ['blue', 'cobalt', 'navy', 'azure', 'sky'], color: 'cobalt' },
  { keywords: ['orange', 'tangerine', 'braun', 'flame'], color: 'orange' },
  { keywords: ['amber', 'yellow', 'gold', 'mustard'], color: 'amber' },
  { keywords: ['purple', 'violet', 'indigo', 'plum'], color: 'violet' },
  { keywords: ['teal', 'cyan', 'turquoise', 'aqua'], color: 'teal' },
  { keywords: ['black', 'dark', 'graphite', 'slate', 'charcoal', 'gray', 'grey'], color: 'slate' },
];

const KEY_ALIASES: Array<{ pattern: RegExp; binding: TriggerBinding }> = [
  { pattern: /\b(space\s*bar|space\s*key|space)\b/i, binding: { type: 'key', code: 'Space', label: 'Spacebar' } },
  { pattern: /\b(enter|return)\b/i, binding: { type: 'key', code: 'Enter', label: 'Enter' } },
  { pattern: /\b(up\s*arrow|arrow\s*up)\b/i, binding: { type: 'key', code: 'ArrowUp', label: 'Arrow Up' } },
  { pattern: /\b(down\s*arrow|arrow\s*down)\b/i, binding: { type: 'key', code: 'ArrowDown', label: 'Arrow Down' } },
  { pattern: /\b(left\s*arrow|arrow\s*left)\b/i, binding: { type: 'key', code: 'ArrowLeft', label: 'Arrow Left' } },
  { pattern: /\b(right\s*arrow|arrow\s*right)\b/i, binding: { type: 'key', code: 'ArrowRight', label: 'Arrow Right' } },
  { pattern: /\b(volume\s*up|vol\s*up|vol\s*\+)\b/i, binding: { type: 'key', code: 'AudioVolumeUp', label: 'Volume Up' } },
  { pattern: /\b(volume\s*down|vol\s*down|vol\s*-)\b/i, binding: { type: 'key', code: 'AudioVolumeDown', label: 'Volume Down' } },
  { pattern: /\b(page\s*up|pg\s*up)\b/i, binding: { type: 'key', code: 'PageUp', label: 'Page Up' } },
  { pattern: /\b(page\s*down|pg\s*down)\b/i, binding: { type: 'key', code: 'PageDown', label: 'Page Down' } },
  { pattern: /\b(tab)\b/i, binding: { type: 'key', code: 'Tab', label: 'Tab' } },
  { pattern: /\b(backspace)\b/i, binding: { type: 'key', code: 'Backspace', label: 'Backspace' } },
  { pattern: /\b(shift)\b/i, binding: { type: 'key', code: 'ShiftLeft', label: 'Shift' } },
  { pattern: /\b(right\s*click|secondary\s*click)\b/i, binding: { type: 'mouse', code: 'MouseRight', label: 'Right Click' } },
  { pattern: /\b(middle\s*click|wheel\s*click)\b/i, binding: { type: 'mouse', code: 'MouseMiddle', label: 'Middle Click' } },
  { pattern: /\b(scroll\s*up|wheel\s*up|mouse\s*wheel)\b/i, binding: { type: 'wheel', code: 'WheelUp', label: 'Scroll Up' } },
  { pattern: /\b(scroll\s*down|wheel\s*down)\b/i, binding: { type: 'wheel', code: 'WheelDown', label: 'Scroll Down' } },
];

export function formatKeyboardEventBinding(e: KeyboardEvent): TriggerBinding {
  const code = e.code || e.key;
  const key = e.key;

  if (key === 'AudioVolumeUp' || key === 'VolumeUp') {
    return { type: 'key', code: 'AudioVolumeUp', label: 'Volume Up' };
  }
  if (key === 'AudioVolumeDown' || key === 'VolumeDown') {
    return { type: 'key', code: 'AudioVolumeDown', label: 'Volume Down' };
  }
  if (code === 'Space' || key === ' ') {
    return { type: 'key', code: 'Space', label: 'Spacebar' };
  }
  if (code.startsWith('Key') && code.length === 4) {
    return { type: 'key', code, label: code.slice(3) };
  }
  if (code.startsWith('Digit') && code.length === 6) {
    return { type: 'key', code, label: code.slice(5) };
  }
  const friendlyMap: Record<string, string> = {
    ArrowUp: 'Arrow Up',
    ArrowDown: 'Arrow Down',
    ArrowLeft: 'Arrow Left',
    ArrowRight: 'Arrow Right',
    Enter: 'Enter',
    Escape: 'Esc',
    Backspace: 'Backspace',
    Tab: 'Tab',
    ShiftLeft: 'Left Shift',
    ShiftRight: 'Right Shift',
    ControlLeft: 'Left Ctrl',
    ControlRight: 'Right Ctrl',
    AltLeft: 'Left Alt',
    AltRight: 'Right Alt',
    PageUp: 'Page Up',
    PageDown: 'Page Down',
  };
  return {
    type: 'key',
    code,
    label: friendlyMap[code] || (key.length === 1 ? key.toUpperCase() : key),
  };
}

export function formatMouseBinding(button: number): TriggerBinding {
  if (button === 2) return { type: 'mouse', code: 'MouseRight', label: 'Right Click' };
  if (button === 1) return { type: 'mouse', code: 'MouseMiddle', label: 'Middle Click' };
  if (button === 3) return { type: 'mouse', code: 'MouseBack', label: 'Mouse Back' };
  if (button === 4) return { type: 'mouse', code: 'MouseForward', label: 'Mouse Forward' };
  return { type: 'mouse', code: 'MouseLeft', label: 'Left Click' };
}

function toTitleCase(text: string): string {
  return text
    .trim()
    .split(/\s+/)
    .map((word) => (word.length > 0 ? word[0].toUpperCase() + word.slice(1) : ''))
    .join(' ');
}

export function parseButtonDescription(rawInput: string): ParsedButtonResult {
  const input = rawInput.trim();
  const lower = input.toLowerCase();
  const config: Partial<CustomButtonConfig> = {
    description: input,
  };
  const notes: string[] = [];
  let enableVolumeMode: boolean | undefined;

  // 1. Color detection
  for (const entry of COLOR_KEYWORDS) {
    if (entry.keywords.some((kw) => new RegExp(`\\b${kw}\\b`, 'i').test(lower))) {
      config.color = entry.color;
      notes.push(`Color: ${BUTTON_COLOR_THEMES[entry.color].name}`);
      break;
    }
  }

  // 2. Size detection
  if (/\b(jumbo|giant|massive|enormous|extra\s*large|xl)\b/i.test(lower)) {
    config.size = 'jumbo';
    notes.push('Size: Jumbo');
  } else if (/\b(big|large|huge|tall)\b/i.test(lower)) {
    config.size = 'large';
    notes.push('Size: Large');
  } else if (/\b(small|compact|mini|tiny)\b/i.test(lower)) {
    config.size = 'compact';
    notes.push('Size: Compact');
  } else if (/\b(medium|normal|standard)\b/i.test(lower)) {
    config.size = 'standard';
  }

  // 3. Shape detection
  if (/\b(circle|circular|round)\b/i.test(lower)) {
    config.shape = 'circle';
    notes.push('Shape: Circular');
  } else if (/\b(square|boxy)\b/i.test(lower)) {
    config.shape = 'square';
    notes.push('Shape: Square');
  } else if (/\b(wide|full\s*width|bar|pedal)\b/i.test(lower)) {
    config.shape = 'wide';
    notes.push('Shape: Wide Bar');
  } else if (/\b(rounded|pill)\b/i.test(lower)) {
    config.shape = 'rounded';
  }

  // 4. Step / Delta detection
  const isSubtract = /\b(minus|subtract|decrease|decrement|count\s*down|deduct|negative)\b/i.test(lower);
  const stepMatch =
    input.match(/(?:by|add|plus|\+|minus|subtract|-)\s*(\d+)/i) ||
    input.match(/([+-]\d+)/);

  if (stepMatch) {
    const rawNum = parseInt(stepMatch[1], 10);
    if (!Number.isNaN(rawNum) && rawNum !== 0) {
      const signed = stepMatch[0].includes('-') || isSubtract ? -Math.abs(rawNum) : Math.abs(rawNum);
      config.step = signed;
      notes.push(`Step: ${signed > 0 ? `+${signed}` : signed}`);
    }
  } else if (isSubtract) {
    config.step = -1;
    notes.push('Step: -1');
  }

  // 5. Trigger / Key detection
  if (/\bvolume\s*(buttons?|keys?|rocker)\b/i.test(lower)) {
    enableVolumeMode = true;
    notes.push('Volume Buttons: Enabled');
  }

  // Check for dual-key patterns like "W to add and S to subtract" or "Up and Down arrows"
  const pairMatch = input.match(
    /\b([a-z0-9])\s+(?:to\s+)?(?:add|up|increment|\+|count)\s*(?:,|and|\/)\s*([a-z0-9])\s+(?:to\s+)?(?:subtract|down|decrement|-|minus)/i
  );
  if (pairMatch) {
    const upChar = pairMatch[1].toUpperCase();
    const downChar = pairMatch[2].toUpperCase();
    const upCode = /\d/.test(upChar) ? `Digit${upChar}` : `Key${upChar}`;
    const downCode = /\d/.test(downChar) ? `Digit${downChar}` : `Key${downChar}`;
    config.trigger = { type: 'key', code: upCode, label: upChar };
    config.decrementTrigger = { type: 'key', code: downCode, label: downChar };
    notes.push(`Keys: ${upChar} (+) / ${downChar} (-)`);
  } else if (/\b(up\s+and\s+down\s+arrows?|arrow\s+keys)\b/i.test(lower)) {
    config.trigger = { type: 'key', code: 'ArrowUp', label: 'Arrow Up' };
    config.decrementTrigger = { type: 'key', code: 'ArrowDown', label: 'Arrow Down' };
    notes.push('Keys: Arrow Up (+) / Arrow Down (-)');
  } else {
    const matchedBindings: TriggerBinding[] = [];
    for (const alias of KEY_ALIASES) {
      if (alias.pattern.test(input)) {
        matchedBindings.push(alias.binding);
      }
    }

    // Check function keys F1-F12
    const fKeyMatch = input.match(/\b(F(?:1[0-2]|[1-9]))\b/i);
    if (fKeyMatch) {
      const fKey = fKeyMatch[1].toUpperCase();
      matchedBindings.push({ type: 'key', code: fKey, label: fKey });
    }

    // Check single key phrases: "press K", "key J", "using X", "triggered by B"
    if (matchedBindings.length === 0) {
      const singleKeyMatch = input.match(
        /\b(?:press|key|using|trigger(?:ed)?\s*by|bound\s*to|shortcut)\s+["']?([a-z0-9])["']?\b/i
      );
      if (singleKeyMatch) {
        const ch = singleKeyMatch[1].toUpperCase();
        const code = /\d/.test(ch) ? `Digit${ch}` : `Key${ch}`;
        matchedBindings.push({ type: 'key', code, label: ch });
      }
    }

    if (matchedBindings.length >= 1) {
      config.trigger = matchedBindings[0];
      notes.push(`Trigger: ${matchedBindings[0].label}`);
      if (matchedBindings[0].code === 'AudioVolumeUp') {
        enableVolumeMode = true;
      }
    }
    if (matchedBindings.length >= 2) {
      config.decrementTrigger = matchedBindings[1];
      notes.push(`Decrement: ${matchedBindings[1].label}`);
    }
  }

  // 6. Button Label extraction
  let extractedLabel: string | null = null;
  const quotedMatch = input.match(/["“']([^"”']{1,32})["”']/);
  if (quotedMatch) {
    extractedLabel = quotedMatch[1].trim();
  } else {
    const labelPhraseMatch = input.match(
      /\b(?:labeled|labelled|called|named|for|text|count(?:ing)?)\s+([a-zA-Z0-9][a-zA-Z0-9\s-]{0,28}?)(?=\s+(?:using|with|triggered|bound|that|by|on|press|key|\+|-)|$)/i
    );
    if (labelPhraseMatch) {
      const candidate = labelPhraseMatch[1]
        .replace(/\b(button|key|trigger|clicker|tap)\b/gi, '')
        .trim();
      if (candidate.length >= 2) {
        extractedLabel = toTitleCase(candidate);
      }
    }
  }

  if (!extractedLabel) {
    // Strip structural/modifier words to see if user typed something concise like "Coffee Cups" or "Pushups"
    const stripped = input
      .replace(/\b(a|an|the|big|large|huge|jumbo|giant|small|compact|medium|round|circle|circular|square|wide|pill|button|clicker|trigger|key|press|use|using|triggered|by|with|count|counting|add|plus|minus|subtract|and|to|for|red|crimson|green|emerald|blue|cobalt|orange|amber|yellow|purple|violet|teal|cyan|black|slate|gray|grey|spacebar|space|enter|return|arrow|up|down|left|right|volume|mouse|wheel|click)\b/gi, ' ')
      .replace(/[+-]?\d+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (stripped.length >= 2 && stripped.length <= 28) {
      extractedLabel = toTitleCase(stripped);
    }
  }

  if (extractedLabel) {
    config.label = extractedLabel;
    notes.unshift(`Label: "${extractedLabel}"`);
  }

  return { config, enableVolumeMode, summaryNotes: notes };
}
