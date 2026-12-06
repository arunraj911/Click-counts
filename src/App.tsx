import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  History,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Target,
  Undo2,
  Volume2,
  VolumeX,
  Vibrate,
} from 'lucide-react';
import { CounterLogPanel } from './components/CounterLogPanel';
import { CustomButtonStage } from './components/CustomButtonStage';
import { DescribeButtonPanel } from './components/DescribeButtonPanel';
import { VolumeRocker } from './components/VolumeRocker';
import { CountEvent, CounterSession, CustomButtonConfig } from './types/counter';
import { HardwareMediaBridge, playTactileClick, triggerHaptic } from './utils/tactileFeedback';

const STORAGE_KEYS = {
  COUNTERS: 'clickpulse_counters_v1',
  ACTIVE_ID: 'clickpulse_active_id_v1',
  EVENTS: 'clickpulse_events_v1',
  THEME: 'clickpulse_theme_v1',
};

function createDefaultButton(): CustomButtonConfig {
  return {
    id: `btn-${Date.now()}`,
    label: 'Count',
    description: 'Signal orange button labeled Count using Spacebar',
    step: 1,
    color: 'orange',
    size: 'large',
    shape: 'wide',
    trigger: { type: 'key', code: 'Space', label: 'Spacebar' },
    decrementTrigger: null,
  };
}

function createDefaultCounter(index = 1): CounterSession {
  return {
    id: `ctr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: index === 1 ? 'Daily Tally' : `Counter ${index}`,
    count: 0,
    target: null,
    volumeEnabled: true,
    volumeStep: 1,
    buttons: [createDefaultButton()],
    soundEnabled: true,
    hapticEnabled: true,
    mediaBridgeEnabled: false,
    updatedAt: Date.now(),
  };
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.THEME);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [counters, setCounters] = useState<CounterSession[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.COUNTERS);
      if (raw) {
        const parsed = JSON.parse(raw) as CounterSession[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to default
    }
    return [createDefaultCounter(1)];
  });

  const [activeCounterId, setActiveCounterId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
      if (saved) return saved;
    } catch {
      // Ignore
    }
    return '';
  });

  const [events, setEvents] = useState<CountEvent[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.EVENTS);
      if (raw) {
        const parsed = JSON.parse(raw) as CountEvent[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore
    }
    return [];
  });

  const activeCounter = useMemo(
    () => counters.find((c) => c.id === activeCounterId) || counters[0],
    [counters, activeCounterId]
  );

  const [selectedButtonId, setSelectedButtonId] = useState<string>(
    activeCounter.buttons[0]?.id || ''
  );

  const [mobileTab, setMobileTab] = useState<'counter' | 'describe' | 'history'>('counter');
  const [isCapturingKey, setIsCapturingKey] = useState(false);
  const [editingTarget, setEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState('');
  const [lastFeedback, setLastFeedback] = useState<{ delta: number; source: string } | null>(
    null
  );
  const [pulsePop, setPulsePop] = useState(false);
  const [volumeFlash, setVolumeFlash] = useState<'up' | 'down' | null>(null);
  const [flashingButtonId, setFlashingButtonId] = useState<string | null>(null);

  const mediaBridgeRef = useRef<HardwareMediaBridge | null>(null);
  const countersRef = useRef<CounterSession[]>(counters);
  countersRef.current = counters;

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [darkMode]);

  // Keep selectedButtonId valid when switching counters
  useEffect(() => {
    if (!activeCounter.buttons.some((b) => b.id === selectedButtonId)) {
      setSelectedButtonId(activeCounter.buttons[0]?.id || '');
    }
  }, [activeCounter, selectedButtonId]);

  // Persist counters, active ID, and events
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COUNTERS, JSON.stringify(counters));
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, activeCounter.id);
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events.slice(0, 120)));
    } catch {
      // Ignore storage quota errors
    }
  }, [counters, activeCounter.id, events]);

  const updateActiveCounter = useCallback(
    (updater: (prev: CounterSession) => CounterSession) => {
      setCounters((prevList) => {
        const next = prevList.map((c) => (c.id === activeCounter.id ? updater(c) : c));
        countersRef.current = next;
        return next;
      });
    },
    [activeCounter.id]
  );

  const applyDelta = useCallback(
    (delta: number, source: string, buttonIdToFlash?: string) => {
      if (delta === 0) return;

      const current = countersRef.current.find((c) => c.id === activeCounter.id);
      if (!current) return;

      const nextCount = current.count + delta;
      const reachedTarget =
        current.target !== null && current.count < current.target && nextCount >= current.target;

      const updatedList = countersRef.current.map((c) =>
        c.id === activeCounter.id
          ? { ...c, count: nextCount, updatedAt: Date.now() }
          : c
      );
      countersRef.current = updatedList;
      setCounters(updatedList);

      setEvents((prev) => [
        {
          id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          counterId: activeCounter.id,
          delta,
          newValue: nextCount,
          source,
          timestamp: Date.now(),
        },
        ...prev.slice(0, 119),
      ]);

      setLastFeedback({ delta, source });
      setPulsePop(true);
      window.setTimeout(() => setPulsePop(false), 140);

      if (source.includes('Volume Up')) {
        setVolumeFlash('up');
        window.setTimeout(() => setVolumeFlash(null), 160);
      } else if (source.includes('Volume Down')) {
        setVolumeFlash('down');
        window.setTimeout(() => setVolumeFlash(null), 160);
      }

      if (buttonIdToFlash) {
        setFlashingButtonId(buttonIdToFlash);
        window.setTimeout(() => setFlashingButtonId(null), 160);
      }

      if (current.soundEnabled) {
        playTactileClick(reachedTarget ? 'target' : delta > 0 ? 'up' : 'down');
      }
      if (current.hapticEnabled) {
        triggerHaptic(reachedTarget ? [20, 40, 20] : 12);
      }
    },
    [activeCounter.id]
  );

  // Hardware Media Bridge lifecycle
  useEffect(() => {
    if (!activeCounter.mediaBridgeEnabled) {
      mediaBridgeRef.current?.stop();
      mediaBridgeRef.current = null;
      return;
    }

    const bridge = new HardwareMediaBridge();
    mediaBridgeRef.current = bridge;
    bridge.start(
      activeCounter.name,
      (src) => applyDelta(activeCounter.volumeStep, src),
      (src) => applyDelta(-activeCounter.volumeStep, src)
    );

    return () => {
      bridge.stop();
      if (mediaBridgeRef.current === bridge) {
        mediaBridgeRef.current = null;
      }
    };
  }, [
    activeCounter.mediaBridgeEnabled,
    activeCounter.name,
    activeCounter.volumeStep,
    applyDelta,
  ]);

  // Global keyboard, hardware volume, mouse & wheel listener
  useEffect(() => {
    if (isCapturingKey) return;

    const isEditableElement = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName.toLowerCase();
      return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      const code = e.code;

      // 1. Volume keys (always listen when volumeEnabled, even if an input isn't focused)
      const isVolUp = key === 'AudioVolumeUp' || key === 'VolumeUp';
      const isVolDown = key === 'AudioVolumeDown' || key === 'VolumeDown';

      if (activeCounter.volumeEnabled && (isVolUp || isVolDown)) {
        e.preventDefault();
        if (isVolUp) {
          applyDelta(activeCounter.volumeStep, 'Volume Up');
        } else {
          applyDelta(-activeCounter.volumeStep, 'Volume Down');
        }
        return;
      }

      // Avoid hijacking typing in forms
      if (isEditableElement(e.target)) return;

      // Ignore modifier-only presses
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      // 2. Match user-described custom button triggers
      for (const btn of activeCounter.buttons) {
        if (
          btn.trigger?.type === 'key' &&
          (btn.trigger.code === code || btn.trigger.code === key)
        ) {
          // Don't double-trigger if button itself is focused and Enter/Space is pressed
          if (
            document.activeElement instanceof HTMLButtonElement &&
            (code === 'Space' || code === 'Enter')
          ) {
            return;
          }
          e.preventDefault();
          applyDelta(btn.step, `${btn.trigger.label} · ${btn.label}`, btn.id);
          return;
        }

        if (
          btn.decrementTrigger?.type === 'key' &&
          (btn.decrementTrigger.code === code || btn.decrementTrigger.code === key)
        ) {
          e.preventDefault();
          applyDelta(-btn.step, `${btn.decrementTrigger.label} · ${btn.label}`, btn.id);
          return;
        }
      }
    };

    const hasRightClickBinding = activeCounter.buttons.some(
      (b) =>
        (b.trigger?.type === 'mouse' && b.trigger.code === 'MouseRight') ||
        (b.decrementTrigger?.type === 'mouse' && b.decrementTrigger.code === 'MouseRight')
    );

    const handleMouseDown = (e: MouseEvent) => {
      if (isEditableElement(e.target)) return;

      const mouseCodeMap: Record<number, string> = {
        1: 'MouseMiddle',
        2: 'MouseRight',
        3: 'MouseBack',
        4: 'MouseForward',
      };
      const mouseCode = mouseCodeMap[e.button];
      if (!mouseCode) return;

      for (const btn of activeCounter.buttons) {
        if (btn.trigger?.type === 'mouse' && btn.trigger.code === mouseCode) {
          e.preventDefault();
          applyDelta(btn.step, `${btn.trigger.label} · ${btn.label}`, btn.id);
          return;
        }
        if (
          btn.decrementTrigger?.type === 'mouse' &&
          btn.decrementTrigger.code === mouseCode
        ) {
          e.preventDefault();
          applyDelta(-btn.step, `${btn.decrementTrigger.label} · ${btn.label}`, btn.id);
          return;
        }
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (hasRightClickBinding && !isEditableElement(e.target)) {
        e.preventDefault();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (isEditableElement(e.target)) return;
      const wheelCode = e.deltaY < 0 ? 'WheelUp' : 'WheelDown';
      for (const btn of activeCounter.buttons) {
        if (btn.trigger?.type === 'wheel' && btn.trigger.code === wheelCode) {
          e.preventDefault();
          applyDelta(btn.step, `${btn.trigger.label} · ${btn.label}`, btn.id);
          return;
        }
        if (
          btn.decrementTrigger?.type === 'wheel' &&
          btn.decrementTrigger.code === wheelCode
        ) {
          e.preventDefault();
          applyDelta(-btn.step, `${btn.decrementTrigger.label} · ${btn.label}`, btn.id);
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('wheel', handleWheel);
    };
  }, [
    isCapturingKey,
    activeCounter.volumeEnabled,
    activeCounter.volumeStep,
    activeCounter.buttons,
    applyDelta,
  ]);

  const activeButton =
    activeCounter.buttons.find((b) => b.id === selectedButtonId) ||
    activeCounter.buttons[0];

  const activeCounterEvents = events.filter((e) => e.counterId === activeCounter.id);

  const handleUndo = () => {
    const latest = activeCounterEvents[0];
    if (!latest) return;

    setCounters((prev) =>
      prev.map((c) =>
        c.id === activeCounter.id
          ? { ...c, count: c.count - latest.delta, updatedAt: Date.now() }
          : c
      )
    );
    setEvents((prev) => prev.filter((ev) => ev.id !== latest.id));
    setLastFeedback({ delta: -latest.delta, source: 'Undo' });
  };

  const handleReset = () => {
    if (activeCounter.count === 0) return;
    setCounters((prev) =>
      prev.map((c) =>
        c.id === activeCounter.id ? { ...c, count: 0, updatedAt: Date.now() } : c
      )
    );
    setEvents((prev) => [
      {
        id: `ev-${Date.now()}`,
        counterId: activeCounter.id,
        delta: -activeCounter.count,
        newValue: 0,
        source: 'Reset to 0',
        timestamp: Date.now(),
      },
      ...prev.slice(0, 119),
    ]);
    setLastFeedback({ delta: 0, source: 'Reset to 0' });
  };

  const handleCreateCounter = () => {
    const created = createDefaultCounter(counters.length + 1);
    setCounters((prev) => [created, ...prev]);
    setActiveCounterId(created.id);
    setSelectedButtonId(created.buttons[0].id);
    setLastFeedback(null);
  };

  const handleDeleteCounter = (id: string) => {
    if (counters.length <= 1) return;
    const remaining = counters.filter((c) => c.id !== id);
    setCounters(remaining);
    if (activeCounter.id === id) {
      setActiveCounterId(remaining[0].id);
      setSelectedButtonId(remaining[0].buttons[0]?.id || '');
    }
    setEvents((prev) => prev.filter((e) => e.counterId !== id));
  };

  const targetProgress =
    activeCounter.target && activeCounter.target > 0
      ? Math.min(100, Math.max(0, Math.round((activeCounter.count / activeCounter.target) * 100)))
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F4F2] text-stone-900 dark:bg-[#0E1012] dark:text-stone-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 h-14 bg-[#F4F4F2]/90 dark:bg-[#0E1012]/90 backdrop-blur-md border-b border-stone-200 dark:border-stone-800">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          <a
            href="#counter-readout"
            className="font-display text-lg font-bold tracking-tight text-stone-900 dark:text-stone-100 whitespace-nowrap shrink-0"
          >
            ClickPulse
          </a>

          <nav
            aria-label="Primary sections"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-stone-600 dark:text-stone-400"
          >
            <a
              href="#counter-readout"
              className="hover:text-stone-900 dark:hover:text-stone-100 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Counter
            </a>
            <a
              href="#volume-rocker"
              className="hover:text-stone-900 dark:hover:text-stone-100 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Volume Keys
            </a>
            <a
              href="#button-builder"
              className="hover:text-stone-900 dark:hover:text-stone-100 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Button Studio
            </a>
            <a
              href="#activity-log"
              className="hover:text-stone-900 dark:hover:text-stone-100 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              History
            </a>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleCreateCounter}
              className="min-h-[38px] px-4 py-1.5 rounded-lg text-xs font-semibold bg-stone-900 text-white hover:bg-stone-800 dark:bg-stone-100 dark:text-stone-950 dark:hover:bg-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              New Counter
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8 pb-24 lg:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Primary Column: Readout + Custom Button + Volume Rocker */}
          <div
            className={`lg:col-span-7 space-y-5 ${
              mobileTab === 'counter' ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Primary Counter Readout Card */}
            <section
              id="counter-readout"
              aria-label="Active Counter"
              className="bg-white dark:bg-[#171A1E] border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-7"
            >
              {/* Counter Title & Feedback Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="text"
                  aria-label="Counter Name"
                  value={activeCounter.name}
                  maxLength={40}
                  onChange={(e) =>
                    updateActiveCounter((c) => ({ ...c, name: e.target.value }))
                  }
                  className="font-display text-xl sm:text-2xl font-semibold tracking-tight bg-transparent text-stone-900 dark:text-stone-100 focus:outline-none focus:underline underline-offset-4 min-w-[140px] max-w-xs truncate"
                />

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveCounter((c) => ({ ...c, soundEnabled: !c.soundEnabled }))
                    }
                    aria-label={activeCounter.soundEnabled ? 'Mute click sound' : 'Enable click sound'}
                    aria-pressed={activeCounter.soundEnabled}
                    className="min-h-[40px] min-w-[40px] rounded-lg border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-[#22262C] transition-colors cursor-pointer"
                  >
                    {activeCounter.soundEnabled ? (
                      <Volume2 className="w-4 h-4" />
                    ) : (
                      <VolumeX className="w-4 h-4" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateActiveCounter((c) => ({ ...c, hapticEnabled: !c.hapticEnabled }))
                    }
                    aria-label={activeCounter.hapticEnabled ? 'Disable vibration' : 'Enable vibration'}
                    aria-pressed={activeCounter.hapticEnabled}
                    className={`min-h-[40px] min-w-[40px] rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                      activeCounter.hapticEnabled
                        ? 'border-stone-200 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-[#22262C]'
                        : 'border-stone-200 dark:border-stone-800 text-stone-400 dark:text-stone-600'
                    }`}
                  >
                    <Vibrate className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDarkMode((d) => !d)}
                    aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}
                    className="min-h-[40px] min-w-[40px] rounded-lg border border-stone-200 dark:border-stone-700 flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-[#22262C] transition-colors cursor-pointer"
                  >
                    {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Clean unboxed metadata summary */}
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
                <span>
                  {activeCounter.volumeEnabled
                    ? `Volume buttons ±${activeCounter.volumeStep}`
                    : 'Volume buttons paused'}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {activeButton?.trigger
                    ? `Active key: ${activeButton.trigger.label}`
                    : 'Tap mode'}
                </span>
                {activeCounter.target !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">
                      Goal {activeCounter.target}
                    </span>
                  </>
                )}
              </div>

              {/* Giant Tabular Readout */}
              <div className="py-8 sm:py-10 flex flex-col items-center justify-center text-center">
                <div
                  aria-live="polite"
                  className={`font-mono-tabular font-bold tracking-tighter leading-none text-stone-950 dark:text-white transition-transform duration-150 select-none ${
                    pulsePop ? 'scale-[1.04]' : 'scale-100'
                  }`}
                  style={{ fontSize: 'clamp(4.25rem, 11vw, 6.75rem)' }}
                >
                  {activeCounter.count}
                </div>

                <div className="h-6 mt-3 flex items-center justify-center text-xs font-medium text-stone-500 dark:text-stone-400">
                  {lastFeedback ? (
                    <span className="font-mono-tabular">
                      {lastFeedback.delta > 0
                        ? `+${lastFeedback.delta}`
                        : lastFeedback.delta === 0
                        ? '0'
                        : lastFeedback.delta}{' '}
                      · {lastFeedback.source}
                    </span>
                  ) : (
                    <span>Ready — press a volume button or your custom button</span>
                  )}
                </div>

                {/* Optional Goal Progress Bar */}
                {targetProgress !== null && activeCounter.target !== null && (
                  <div className="w-full max-w-sm mt-4">
                    <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 font-mono-tabular mb-1.5">
                      <span>
                        {activeCounter.count} / {activeCounter.target}
                      </span>
                      <span>{targetProgress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-stone-100 dark:bg-[#111316] overflow-hidden">
                      <div
                        className="h-full bg-orange-600 dark:bg-orange-500 transition-transform duration-200 origin-left"
                        style={{ transform: `scaleX(${targetProgress / 100})` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Footer inside Counter Display */}
              <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleUndo}
                    disabled={activeCounterEvents.length === 0}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-[#22262C] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    Undo
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    disabled={activeCounter.count === 0}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-[#22262C] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>

                {/* Inline Target Setter */}
                {editingTarget ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const val = parseInt(targetDraft, 10);
                      updateActiveCounter((c) => ({
                        ...c,
                        target: !Number.isNaN(val) && val > 0 ? val : null,
                      }));
                      setEditingTarget(false);
                    }}
                    className="flex items-center gap-1.5"
                  >
                    <input
                      type="number"
                      min={1}
                      placeholder="Goal"
                      value={targetDraft}
                      onChange={(e) => setTargetDraft(e.target.value)}
                      autoFocus
                      className="w-24 min-h-[38px] px-2.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-[#111316] text-xs font-mono-tabular text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                    <button
                      type="submit"
                      className="min-h-[38px] px-3 rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950 text-xs font-medium cursor-pointer"
                    >
                      Save
                    </button>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setTargetDraft(activeCounter.target ? String(activeCounter.target) : '');
                      setEditingTarget(true);
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-[#22262C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Target className="w-3.5 h-3.5" />
                    {activeCounter.target !== null ? `Goal: ${activeCounter.target}` : 'Set Goal'}
                  </button>
                )}
              </div>
            </section>

            {/* User-Described Custom Button Stage */}
            <CustomButtonStage
              buttons={activeCounter.buttons}
              selectedButtonId={activeButton.id}
              flashingButtonId={flashingButtonId}
              onSelectButton={setSelectedButtonId}
              onTriggerButton={(btn, dir = 1) =>
                applyDelta(
                  dir === 1 ? btn.step : -btn.step,
                  `Button: ${btn.label}`,
                  btn.id
                )
              }
              onRemoveButton={(btnId) => {
                updateActiveCounter((c) => {
                  const next = c.buttons.filter((b) => b.id !== btnId);
                  return {
                    ...c,
                    buttons: next.length > 0 ? next : [createDefaultButton()],
                  };
                });
              }}
            />

            {/* Volume Button Hardware & On-Screen Rocker */}
            <div id="volume-rocker">
              <VolumeRocker
                enabled={activeCounter.volumeEnabled}
                onToggleEnabled={() =>
                  updateActiveCounter((c) => ({ ...c, volumeEnabled: !c.volumeEnabled }))
                }
                step={activeCounter.volumeStep}
                onChangeStep={(step) =>
                  updateActiveCounter((c) => ({ ...c, volumeStep: step }))
                }
                mediaBridgeEnabled={activeCounter.mediaBridgeEnabled}
                onToggleMediaBridge={() =>
                  updateActiveCounter((c) => ({
                    ...c,
                    mediaBridgeEnabled: !c.mediaBridgeEnabled,
                  }))
                }
                activeFlash={volumeFlash}
                onStep={(delta, source) => applyDelta(delta, source)}
              />
            </div>
          </div>

          {/* Right Secondary Column: Describe Button Studio + Counters & History */}
          <div className="lg:col-span-5 space-y-5">
            <div
              id="button-builder"
              className={mobileTab === 'describe' ? 'block' : 'hidden lg:block'}
            >
              <DescribeButtonPanel
                activeButton={activeButton}
                onUpdateButton={(updated) =>
                  updateActiveCounter((c) => ({
                    ...c,
                    buttons: c.buttons.map((b) => (b.id === updated.id ? updated : b)),
                  }))
                }
                onAddButton={(created) => {
                  updateActiveCounter((c) => ({
                    ...c,
                    buttons: [...c.buttons, created],
                  }));
                  setSelectedButtonId(created.id);
                }}
                onEnableVolumeMode={() =>
                  updateActiveCounter((c) => ({ ...c, volumeEnabled: true }))
                }
                onCaptureStateChange={setIsCapturingKey}
              />
            </div>

            <div
              id="activity-log"
              className={mobileTab === 'history' ? 'block' : 'hidden lg:block'}
            >
              <CounterLogPanel
                counters={counters}
                activeCounterId={activeCounter.id}
                events={events}
                onSelectCounter={(id) => {
                  setActiveCounterId(id);
                  setLastFeedback(null);
                  setMobileTab('counter');
                }}
                onCreateCounter={handleCreateCounter}
                onDeleteCounter={handleDeleteCounter}
                onClearEvents={() =>
                  setEvents((prev) => prev.filter((e) => e.counterId !== activeCounter.id))
                }
              />
            </div>
          </div>
        </div>
      </main>

      {/* Mobile Bottom Thumb-Zone Navigation (Total sticky height = 56px + 56px = 112px < 15% cap) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-[#171A1E]/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 grid grid-cols-3"
      >
        <button
          type="button"
          onClick={() => setMobileTab('counter')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            mobileTab === 'counter'
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-stone-500 dark:text-stone-400'
          }`}
        >
          <Activity className="w-5 h-5" />
          <span>Counter</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('describe')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            mobileTab === 'describe'
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-stone-500 dark:text-stone-400'
          }`}
        >
          <SlidersHorizontal className="w-5 h-5" />
          <span>Button Setup</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('history')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            mobileTab === 'history'
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-stone-500 dark:text-stone-400'
          }`}
        >
          <History className="w-5 h-5" />
          <span>History</span>
        </button>
      </nav>
    </div>
  );
}
