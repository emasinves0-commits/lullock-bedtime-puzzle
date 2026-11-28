// The closing breathing cue: after the last firefly settles, a soft circle
// swells as the player breathes in and eases back as they breathe out,
// four slow breaths, then a quiet good night. No counting, no timer shown.
import { BREATH_CYCLES, BREATH_DELAY_S, BREATH_IN_S, BREATH_OUT_S } from './config.js';

const CYCLE_S = BREATH_IN_S + BREATH_OUT_S;

export function createBreath() {
  const state = { active: false, t: 0, done: false };

  function start() {
    state.active = true;
    state.t = -BREATH_DELAY_S;
    state.done = false;
  }

  function step(dt) {
    if (!state.active || state.done) return;
    state.t += dt;
    if (state.t >= BREATH_CYCLES * CYCLE_S) state.done = true;
  }

  /** 0..1 through the current breath: 0 at the start of an in-breath, 1 at its end. */
  function phase() {
    if (state.t < 0) return 0;
    const inCycle = state.t % CYCLE_S;
    if (inCycle < BREATH_IN_S) {
      // Ease in: the circle swells gently, never in a straight line.
      const u = inCycle / BREATH_IN_S;
      return 0.5 - 0.5 * Math.cos(u * Math.PI);
    }
    const u = (inCycle - BREATH_IN_S) / BREATH_OUT_S;
    return 1 - (0.5 - 0.5 * Math.cos(u * Math.PI));
  }

  function breathingIn() {
    if (state.t < 0) return true;
    return (state.t % CYCLE_S) < BREATH_IN_S;
  }

  function cycle() {
    if (state.t < 0) return 1;
    return Math.min(BREATH_CYCLES, Math.floor(state.t / CYCLE_S) + 1);
  }

  function reset() {
    state.active = false;
    state.t = 0;
    state.done = false;
  }

  return { state, start, step, phase, breathingIn, cycle, reset };
}
