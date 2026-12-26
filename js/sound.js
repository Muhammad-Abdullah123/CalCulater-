/**
 * CALCIFY — Lightweight Web Audio API Tactile Sound Feedback
 * Zero external audio assets required; gracefully handles muted or restricted contexts.
 */

let audioCtx = null;

/**
 * Lazily initialize the AudioContext on first user interaction.
 * @returns {AudioContext | null}
 */
function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  return audioCtx;
}

/**
 * Play a short, soft synthesized key click.
 * @param {'digit' | 'operator' | 'control' | 'equals' | 'clear' | 'error'} kind
 * @param {boolean} isMuted
 */
export function playFeedbackTone(kind, isMuted) {
  if (isMuted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  const presets = {
    digit: { freq: 520, endFreq: 380, dur: 0.032, vol: 0.035, type: 'sine' },
    operator: { freq: 620, endFreq: 490, dur: 0.04, vol: 0.042, type: 'triangle' },
    control: { freq: 440, endFreq: 320, dur: 0.036, vol: 0.032, type: 'sine' },
    equals: { freq: 587, endFreq: 880, dur: 0.075, vol: 0.05, type: 'triangle' },
    clear: { freq: 340, endFreq: 210, dur: 0.055, vol: 0.04, type: 'sine' },
    error: { freq: 210, endFreq: 160, dur: 0.11, vol: 0.055, type: 'sawtooth' },
  };

  const cfg = presets[kind] || presets.digit;

  osc.type = /** @type {OscillatorType} */ (cfg.type);
  osc.frequency.setValueAtTime(cfg.freq, now);
  osc.frequency.exponentialRampToValueAtTime(cfg.endFreq, now + cfg.dur);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(cfg.vol, now + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + cfg.dur);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + cfg.dur + 0.008);
}
