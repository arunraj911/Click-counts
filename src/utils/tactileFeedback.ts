let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playTactileClick(kind: 'up' | 'down' | 'target' = 'up') {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  if (kind === 'target') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(990, now + 0.08);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
    return;
  }

  osc.type = 'sine';
  const startFreq = kind === 'up' ? 520 : 340;
  const endFreq = kind === 'up' ? 220 : 160;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.035);

  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.045);
}

export function triggerHaptic(pattern: number | number[] = 12) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore platforms that disallow vibration
    }
  }
}

/**
 * Generates a tiny 0.5-second silent PCM WAV blob URL so the browser MediaSession API
 * can bind hardware media/headphone buttons without fetching external audio.
 */
function createSilentWavBlobUrl(): string {
  const sampleRate = 8000;
  const numSamples = sampleRate * 1;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  const blob = new Blob([buffer], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

export class HardwareMediaBridge {
  private audio: HTMLAudioElement | null = null;
  private blobUrl: string | null = null;
  private lastVolume = 0.5;
  private ignoreNextVolume = false;

  start(
    counterTitle: string,
    onUp: (source: string) => void,
    onDown: (source: string) => void
  ): Promise<boolean> {
    if (typeof window === 'undefined') return Promise.resolve(false);

    if (!this.audio) {
      this.blobUrl = createSilentWavBlobUrl();
      this.audio = new Audio(this.blobUrl);
      this.audio.loop = true;
      this.audio.volume = 0.5;
      this.lastVolume = 0.5;

      this.audio.addEventListener('volumechange', () => {
        if (!this.audio) return;
        if (this.ignoreNextVolume) {
          this.ignoreNextVolume = false;
          return;
        }
        const nextVol = this.audio.volume;
        if (nextVol > this.lastVolume + 0.005) {
          onUp('Hardware Volume Up');
        } else if (nextVol < this.lastVolume - 0.005) {
          onDown('Hardware Volume Down');
        }
        // Keep volume centered around 0.5 when OS permits software adjustment
        if (nextVol > 0.85 || nextVol < 0.15) {
          this.ignoreNextVolume = true;
          this.audio.volume = 0.5;
          this.lastVolume = 0.5;
        } else {
          this.lastVolume = nextVol;
        }
      });
    }

    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `${counterTitle} — Active Counter`,
          artist: 'ClickPulse Hardware Bridge',
          album: 'Volume & Media Controls',
        });
        navigator.mediaSession.setActionHandler('nexttrack', () => onUp('Media Next'));
        navigator.mediaSession.setActionHandler('previoustrack', () => onDown('Media Previous'));
        navigator.mediaSession.setActionHandler('seekforward', () => onUp('Media Forward'));
        navigator.mediaSession.setActionHandler('seekbackward', () => onDown('Media Back'));
        navigator.mediaSession.setActionHandler('play', () => onUp('Media Play'));
        navigator.mediaSession.setActionHandler('pause', () => onUp('Media Pause'));
      } catch {
        // Ignore unsupported mediaSession handlers
      }
    }

    return this.audio
      .play()
      .then(() => true)
      .catch(() => false);
  }

  stop() {
    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
      this.audio = null;
    }
    if (this.blobUrl) {
      URL.revokeObjectURL(this.blobUrl);
      this.blobUrl = null;
    }
    if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
      const actions: MediaSessionAction[] = [
        'nexttrack',
        'previoustrack',
        'seekforward',
        'seekbackward',
        'play',
        'pause',
      ];
      actions.forEach((action) => {
        try {
          navigator.mediaSession.setActionHandler(action, null);
        } catch {
          // Ignore
        }
      });
    }
  }
}
