// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed time, steered by a simple autopilot that
// turns the ring toward the nearest unsettled firefly's slot — the way a calm
// player would — so each frame is what a real session looks like at that moment,
// and the same seed always gives the same frame.
import { FIREFLIES, KEY_TURN_DEG, STEP } from './config.js';
import { EVENT_COMPLETE } from './puzzle.js';
import { SCREEN_BREATH, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 40;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/**
 * The autopilot's turn this step, in degrees: toward the slot of the nearest
 * unsettled firefly, at the keyboard's gentle pace — never faster than a player.
 */
function autopilotTurn(puzzle) {
  let best = null;
  let bestGap = Infinity;
  for (const fly of puzzle.fireflies) {
    if (fly.settled) continue;
    const where = fly.angle + puzzle.ringAngle;
    let gap = fly.slot - where;
    while (gap > Math.PI) gap -= Math.PI * 2;
    while (gap < -Math.PI) gap += Math.PI * 2;
    if (Math.abs(gap) < bestGap) {
      bestGap = Math.abs(gap);
      best = gap;
    }
  }
  if (best === null) return 0;
  const want = (best * 180) / Math.PI;
  const cap = KEY_TURN_DEG * SAMPLE;
  return Math.max(-cap, Math.min(cap, want));
}

/**
 * Set the puzzle and breath to the named scene (start, play or end; any other
 * name is start) and return the screen to draw over it.
 */
export function stageShot(name, puzzle, breath) {
  puzzle.reset();
  breath.reset();
  if (name !== 'play' && name !== 'end') {
    for (let i = 0; i < START_SECONDS / STEP; i += 1) puzzle.step(STEP, 0, null);
    return { screen: SCREEN_TITLE };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  let done = false;
  for (let i = 0; i < limit / STEP; i += 1) {
    const events = puzzle.step(STEP, autopilotTurn(puzzle), null);
    // The play scene is mid-session: stop once five fireflies are home, so the
    // frame shows the puzzle half done and the night half dimmed — not finished.
    if (name === 'play' && puzzle.settled >= 5) break;
    if (events & EVENT_COMPLETE) {
      done = true;
      break;
    }
  }
  if (name === 'play' || !done) return { screen: SCREEN_PLAY };
  // End: the last firefly is home — run the breathing cue to mid in-breath,
  // so the shot shows the circle swelling and the words "Breathe in…".
  breath.start();
  const target = 1.4 + 2.0;
  for (let i = 0; i < target / STEP; i += 1) {
    puzzle.step(STEP, 0, null);
    breath.step(STEP);
  }
  return { screen: SCREEN_BREATH };
}
