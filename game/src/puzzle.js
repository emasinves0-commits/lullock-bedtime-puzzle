// The puzzle itself: a night ring the player turns, eight fireflies scattered on it,
// eight moon slots fixed in the sky. Turn the ring; when a firefly drifts onto its slot
// it settles there with a soft chime, the light falls a little, the sound quiets a little.
// When all eight are home, the session hands over to the breathing cue.
import {
  BREATH_DELAY_S,
  CHIME_HZ,
  FIREFLIES,
  KEY_TURN_DEG,
  LIGHT_END,
  LIGHT_START,
  MAX_TURN_DEG,
  NEAR_DEG,
  SETTLE_DEG,
  STEP,
} from './config.js';

export const EVENT_SETTLE = 1;
export const EVENT_COMPLETE = 2;

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

function normAngle(a) {
  let v = a % TAU;
  if (v < 0) v += TAU;
  return v;
}

/** Shortest signed distance between two angles, in radians. */
function angleDiff(a, b) {
  let d = normAngle(a - b);
  if (d > Math.PI) d -= TAU;
  return d;
}

/** Scatter the fireflies so no two sit on a slot at the start, and none starts settled. */
function scatterFireflies(random) {
  const slots = [];
  for (let i = 0; i < FIREFLIES; i += 1) slots.push((i / FIREFLIES) * TAU - Math.PI / 2);
  const flies = [];
  for (let i = 0; i < FIREFLIES; i += 1) {
    // Each firefly starts at a random angle at least 18 degrees from every slot.
    let angle = 0;
    for (let tries = 0; tries < 40; tries += 1) {
      angle = random.next() * TAU;
      const clear = slots.every((s) => Math.abs(angleDiff(angle, s)) > 18 * DEG);
      if (clear) break;
    }
    // The i-th firefly belongs to the i-th slot: turning the ring brings them home one by one.
    flies.push({ angle, slot: slots[i], settled: false, pulse: random.next() * TAU });
  }
  return flies;
}

export function createPuzzle(random) {
  const state = {
    ringAngle: 0,
    ringVelocity: 0,
    fireflies: [],
    settled: 0,
    light: LIGHT_START,
    complete: false,
    completeTimer: 0,
    time: 0,
    // Stars are dealt once per seed so the night is the same every visit.
    stars: [],
  };

  function reset() {
    state.ringAngle = 0;
    state.ringVelocity = 0;
    state.settled = 0;
    state.light = LIGHT_START;
    state.complete = false;
    state.completeTimer = 0;
    state.time = 0;
    state.fireflies = scatterFireflies(random);
    state.stars = [];
    for (let i = 0; i < 90; i += 1) {
      state.stars.push({
        x: random.next(),
        y: random.next() * 0.62,
        r: 0.6 + random.next() * 1.5,
        twinkle: random.next() * TAU,
        speed: 0.4 + random.next() * 0.9,
      });
    }
  }

  /**
   * Advance one fixed step. `turn` is the player's turning in degrees this step
   * (drag delta, or keyboard); the ring eases toward it, never faster than the cap.
   * Returns EVENT_SETTLE when a firefly settles (with its chime index) and
   * EVENT_COMPLETE when the last one is home.
   */
  function step(dt, turnDeg, chiming) {
    state.time += dt;
    const cap = MAX_TURN_DEG * DEG * dt;
    let want = turnDeg * DEG;
    if (want > cap) want = cap;
    if (want < -cap) want = -cap;
    // Ease: the ring follows the hand, it never snaps.
    state.ringVelocity += (want / dt - state.ringVelocity) * Math.min(1, dt * 10);
    state.ringAngle = normAngle(state.ringAngle + state.ringVelocity * dt);
    // A still hand lets the ring coast to rest, slowly.
    if (turnDeg === 0) state.ringVelocity *= Math.max(0, 1 - dt * 3);

    let events = 0;
    let settledNow = -1;
    for (let i = 0; i < state.fireflies.length; i += 1) {
      const fly = state.fireflies[i];
      if (fly.settled) continue;
      const where = normAngle(fly.angle + state.ringAngle);
      if (Math.abs(angleDiff(where, fly.slot)) <= SETTLE_DEG * DEG) {
        fly.settled = true;
        fly.angle = normAngle(fly.slot - state.ringAngle);
        state.settled += 1;
        settledNow = state.settled - 1;
        events |= EVENT_SETTLE;
      }
    }
    // The light falls evenly with each settled firefly, never in a jump.
    const target = LIGHT_START + ((LIGHT_END - LIGHT_START) * state.settled) / FIREFLIES;
    state.light += (target - state.light) * Math.min(1, dt * 2.5);
    if (chiming && settledNow >= 0) chiming(settledNow);
    if (state.settled === FIREFLIES && !state.complete) {
      state.complete = true;
      state.completeTimer = 0;
      events |= EVENT_COMPLETE;
    }
    if (state.complete) state.completeTimer += dt;
    return events;
  }

  /** How close the nearest unsettled firefly is to its slot, in degrees, or null. */
  function nearestGap() {
    let best = null;
    for (const fly of state.fireflies) {
      if (fly.settled) continue;
      const gap = Math.abs(angleDiff(normAngle(fly.angle + state.ringAngle), fly.slot)) / DEG;
      if (best === null || gap < best) best = gap;
    }
    return best;
  }

  /** True while some unsettled firefly is close enough to glow a little brighter. */
  function anyNear() {
    const gap = nearestGap();
    return gap !== null && gap <= NEAR_DEG;
  }

  function chimeHz(index) {
    return CHIME_HZ[Math.min(index, CHIME_HZ.length - 1)];
  }

  reset();
  // One object: the state fields the renderer reads, and the methods that move it.
  return Object.assign(state, { reset, step, nearestGap, anyNear, chimeHz });
}

export { KEY_TURN_DEG, STEP };
