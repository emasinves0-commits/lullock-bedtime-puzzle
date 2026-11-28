// Tuning for Lullock: one slow rotating puzzle that dims and quiets, then breathes.
// Everything here is a calm number on purpose — nothing rushes, flashes or startles.
export const STEP = 1 / 60;
export const FIREFLIES = 8;
// The ring turns at most this fast, even when the player drags hard: a gentle pace, always.
export const MAX_TURN_DEG = 42;
// Keyboard turning is slower still, for tired hands.
export const KEY_TURN_DEG = 30;
// A firefly settles when it drifts this close to its slot (degrees).
export const SETTLE_DEG = 4;
// A soft glow hints when a firefly is near its slot (degrees); no flashing, just a pulse.
export const NEAR_DEG = 14;
// Light starts here and falls to LIGHT_END as fireflies settle: the scene visibly dims.
export const LIGHT_START = 1.0;
export const LIGHT_END = 0.42;
// The pad starts this quiet and gets quieter still as the light falls.
export const SOUND_START = 0.11;
// Breathing cue: four slow breaths, in for 4 s, out for 6 s.
export const BREATH_IN_S = 4;
export const BREATH_OUT_S = 6;
export const BREATH_CYCLES = 4;
// A short hush between the last firefly and the first breath.
export const BREATH_DELAY_S = 1.4;
// Pentatonic chimes, one per settled firefly, low to high: each settle sounds a little lighter.
export const CHIME_HZ = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
// The night palette: deep indigo that stays readable as it darkens.
export const PALETTE = {
  skyTop: '#1b2140',
  skyBottom: '#0c1024',
  star: '#dfe6ff',
  moon: '#f4ead2',
  moonGlow: '#e8d9a8',
  ring: '#8f9bbf',
  slot: '#5d6a94',
  firefly: '#ffd98a',
  fireflyCore: '#fff3cf',
  hill: '#0a0d1d',
  text: '#e9ecf7',
  textDim: '#aab3d0',
  breathRing: '#c9d4f2',
};
export const BEST_KEY = 'lullock-best';
