// Sound for Lullock, all of it made in code: a soft pad that breathes slowly,
// and one gentle chime per settled firefly. Nothing is loaded, nothing is loud,
// and the pad gets quieter as the scene gets darker.
import { SOUND_START } from './config.js';

/** A low, warm pad: two detuned sines through a lowpass, swaying almost imperceptibly. */
export function createSound() {
  let ctx = null;
  let master = null;
  let padGain = null;
  let started = false;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : SOUND_START;
      master.connect(ctx.destination);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 620;
      filter.connect(master);
      padGain = ctx.createGain();
      padGain.gain.value = 0.5;
      padGain.connect(filter);
      // Two voices a fifth apart, barely detuned, so the pad shimmers instead of standing still.
      for (const [freq, detune] of [[174.61, -4], [261.63, 3]]) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        osc.detune.value = detune;
        osc.connect(padGain);
        osc.start();
      }
      // A slow swell, one breath every twelve seconds, so the pad never sits flat.
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 1 / 12;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.12;
      lfo.connect(lfoGain);
      lfoGain.connect(padGain.gain);
      lfo.start();
      started = true;
      return true;
    } catch {
      return false;
    }
  }

  /** Begin the pad on the player's first gesture (browsers ask for one first). */
  function begin() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  /** One soft chime: a sine that blooms and fades, with a faint fifth above it. */
  function chime(hz) {
    if (!ensure() || muted) return;
    const now = ctx.currentTime;
    for (const [mult, vol] of [[1, 0.5], [1.5, 0.12]]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = hz * mult;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 2.3);
    }
  }

  /** The pad follows the light: darker scene, quieter sound. No sudden drops. */
  function setQuiet(light) {
    if (!ctx || !master) return;
    const target = muted ? 0 : SOUND_START * (0.35 + 0.65 * light);
    master.gain.setTargetAtTime(target, ctx.currentTime, 0.8);
  }

  function toggleMute() {
    muted = !muted;
    if (ctx && master) master.gain.setTargetAtTime(muted ? 0 : SOUND_START, ctx.currentTime, 0.2);
    return muted;
  }

  return { begin, chime, setQuiet, toggleMute, get started() { return started; }, get muted() { return muted; } };
}
