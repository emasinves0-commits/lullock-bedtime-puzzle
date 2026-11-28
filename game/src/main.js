// Boot and the one loop: input is read every frame, the puzzle advances in fixed
// 1/60 s steps, and the renderer paints what is there. The session moves through
// four screens: title, play, breathing cue, good night.
//
// ?seed=N fixes the night (stars and scattered fireflies). ?shot=start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { KEY_TURN_DEG, STEP } from './config.js';
import { createRandom } from './random.js';
import { createPuzzle, EVENT_COMPLETE, EVENT_SETTLE } from './puzzle.js';
import { createSound } from './sound.js';
import { createBreath } from './breath.js';
import { ACTION_CONFIRM, ACTION_MUTE, createInput } from './input.js';
import { createRenderer, SCREEN_BREATH, SCREEN_NIGHT, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const random = createRandom(seed);
const puzzle = createPuzzle(random);
const breath = createBreath();
const sound = createSound();
const renderer = createRenderer(canvas);

function fitCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const layout = renderer.layout();
const input = createInput(canvas, { x: layout.cx, y: layout.cy });

function runShot(name) {
  const scene = stageShot(name, puzzle, breath);
  let painted = 0;
  function paint() {
    renderer.draw({ puzzle, breath, screen: scene.screen, muted: sound.muted, time: puzzle.time });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    puzzle.reset();
    breath.reset();
    screen = SCREEN_PLAY;
    sound.begin();
    sound.setQuiet(puzzle.light);
    announce('Playing. Turn the ring and bring the fireflies home.');
  }

  function startBreath() {
    screen = SCREEN_BREATH;
    breath.start();
    announce('All fireflies home. Breathe in… and out.');
  }

  function endNight() {
    screen = SCREEN_NIGHT;
    announce('Good night. Sleep well.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) {
      const muted = sound.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM) {
      if (screen === SCREEN_TITLE || screen === SCREEN_NIGHT) startGame();
    }
  }

  function step() {
    const turn = input.takeTurn(STEP, KEY_TURN_DEG);
    if (turn !== 0) sound.begin();
    const events = puzzle.step(STEP, turn, (index) => sound.chime(puzzle.chimeHz(index)));
    sound.setQuiet(puzzle.light);
    if (events & EVENT_SETTLE) {
      announce(
        puzzle.settled === 8
          ? 'All fireflies home.'
          : `${puzzle.settled} of 8 fireflies home.`,
      );
    }
    if (events & EVENT_COMPLETE) startBreath();
    if (screen === SCREEN_BREATH) {
      breath.step(STEP);
      if (breath.state.done) endNight();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY || screen === SCREEN_BREATH) {
      while (accumulator >= STEP) {
        if (screen === SCREEN_TITLE) puzzle.step(STEP, 0, null);
        else step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw({ puzzle, breath, screen, muted: sound.muted, time: puzzle.time });
  }

  // Leaving the tab pauses nothing — there is no timer to lose. The night waits.
  announce('Lullock. Turn the ring, settle the fireflies, drift off. Click or press Space to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
